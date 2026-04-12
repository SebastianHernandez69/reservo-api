import { SupabaseClient } from '@supabase/supabase-js'
import crypto from 'crypto'
import type { Database } from '@/types/database.types'
import { AppointmentsRepository } from './appointments.repository'
import { BusinessRepository } from '../business/business.repository'
import { BusinessHoursRepository } from '../business-hours/business-hours.repository'
import { ServiceRepository } from '../service/service.repository'
import { ApiError } from '@/shared/utils/api-error'
import type {
  CreateAppointmentDTO,
  UpdateAppointmentDTO,
  UpdateStatusDTO,
  AppointmentFiltersDTO
} from './appointments.validator'

type AppointmentStatus = Database['public']['Enums']['appointment_status']

export class AppointmentsService {
  private repository: AppointmentsRepository
  private businessRepository: BusinessRepository
  private serviceRepository: ServiceRepository
  private businessHoursRepository: BusinessHoursRepository

  constructor(client: SupabaseClient<Database>) {
    this.repository = new AppointmentsRepository(client)
    this.businessRepository = new BusinessRepository(client)
    this.serviceRepository = new ServiceRepository(client)
    this.businessHoursRepository = new BusinessHoursRepository(client)
  }

  private generateCancellationToken(): string {
    return crypto.randomBytes(32).toString('hex')
  }

  private calculateEndTime(startTime: string, durationMinutes: number): string {
    const [hours = 0, minutes = 0] = startTime.split(':').map(Number)
    const startMinutes = hours * 60 + minutes
    const endMinutes = startMinutes + durationMinutes
    
    const endHours = Math.floor(endMinutes / 60) % 24
    const endMins = endMinutes % 60
    
    return `${String(endHours).padStart(2, '0')}:${String(endMins).padStart(2, '0')}`
  }

  private async verifyOwnership(businessId: string, userId: string) {
    const { data: business } = await this.businessRepository.findById(businessId, userId)
    if (!business) {
      throw new ApiError(403, 'You do not have permission to access resources for this business')
    }
    return business
  }

  private async checkTimeSlotAvailability(
    businessId: string,
    appointmentDate: string,
    startTime: string,
    endTime: string,
    excludeId?: string
  ) {
    // 1. Check Business Hours
    const [year = 0, month = 0, day = 0] = appointmentDate.split('-').map(Number)
    const d = new Date(year, month - 1, day)
    const dayOfWeek = d.getDay()

    const { data: businessHours } = await this.businessHoursRepository.findByBusinessAndDay(businessId, dayOfWeek)
    
    if (!businessHours || !businessHours.is_open) {
      throw new ApiError(422, 'Business is closed on this date')
    }

    if (startTime < businessHours.open_time || endTime > businessHours.close_time) {
       throw new ApiError(422, `Appointment time must be between ${businessHours.open_time} and ${businessHours.close_time}`)
    }

    // 2. Check Conflicts
    const hasConflict = await this.repository.checkConflict(
      businessId,
      appointmentDate,
      startTime,
      endTime,
      excludeId
    )

    if (hasConflict) {
      throw new ApiError(409, 'Time slot is already booked')
    }
  }

  async listAppointments(filters: AppointmentFiltersDTO, userId: string) {
    if (filters.business_id) {
      await this.verifyOwnership(filters.business_id, userId)
    }
    
    const { data, error, count } = await this.repository.findAll(filters)
    if (error) throw new ApiError(500, error.message)
    
    return { 
      appointments: data,
      pagination: {
        page: filters.page || 1,
        limit: filters.limit || 20,
        total: count || 0,
        totalPages: Math.ceil((count || 0) / (filters.limit || 20))
      }
    }
  }

  async getAppointmentById(id: string, userId: string) {
    const { data: appointment, error } = await this.repository.findByIdWithRelations(id)
    if (error || !appointment) throw new ApiError(404, 'Appointment not found')

    const { data: business } = await this.businessRepository.findById(appointment.business_id, userId)
    if (!business) throw new ApiError(403, 'You do not have permission to access this appointment')

    return appointment
  }

  async createAppointment(data: CreateAppointmentDTO, userId: string) {
    await this.verifyOwnership(data.business_id, userId)

    const { data: service } = await this.serviceRepository.findById(data.service_id)
    if(!service) throw new ApiError(404, 'Service not found')
    if(service.business_id !== data.business_id) throw new ApiError(400, 'Service does not belong to this business')
    if (service.is_active === false) throw new ApiError(422, 'Service is not active')

    const endTime = this.calculateEndTime(data.start_time, service.duration_minutes)

    await this.checkTimeSlotAvailability(
      data.business_id,
      data.appointment_date,
      data.start_time,
      endTime
    )

    const cancellationToken = this.generateCancellationToken()

    const { data: newAppointment, error } = await this.repository.create({
      business_id: data.business_id,
      service_id: data.service_id,
      appointment_date: data.appointment_date,
      start_time: data.start_time,
      end_time: endTime,
      client_name: data.client_name,
      client_phone: data.client_phone,
      client_email: data.client_email,
      client_notes: data.client_notes,
      cancellation_token: cancellationToken,
      status: 'pending'
    })

    if (error) throw new ApiError(500, error.message)
    return { appointment: newAppointment, cancellation_url: `https://reservo.app/cancel/${cancellationToken}` }
  }

  async updateAppointment(id: string, data: UpdateAppointmentDTO, userId: string) {
    const appointment = await this.getAppointmentById(id, userId)
    
    // Check if appointment is in final state
    const finalStates: AppointmentStatus[] = ['completed', 'cancelled', 'no_show']
    if (appointment.status && finalStates.includes(appointment.status)) {
      throw new ApiError(422, 'Cannot update a completed or cancelled appointment')
    }

    // If rescheduling
    let endTime = appointment.end_time
    if (data.start_time || data.appointment_date) {
      const newDate = data.appointment_date || appointment.appointment_date
      const newStartTime = data.start_time || appointment.start_time
      
      // Need service duration to calc new end time
      const { data: service } = await this.serviceRepository.findById(appointment.service_id)
      if (!service) throw new ApiError(404, 'Service not found') // Should exist if FK constraint holds
      
      endTime = this.calculateEndTime(newStartTime, service.duration_minutes)
      
      await this.checkTimeSlotAvailability(
        appointment.business_id,
        newDate,
        newStartTime,
        endTime,
        id // Exclude current appointment from conflict check
      )
    }

    const { data: updatedAppointment, error } = await this.repository.update(id, {
      ...data,
      end_time: endTime
    })

    if (error) throw new ApiError(500, error.message)
    return updatedAppointment
  }

  async updateStatus(id: string, data: UpdateStatusDTO, userId: string) {
    const appointment = await this.getAppointmentById(id, userId)

    // Validate transition
    const ALLOWED_TRANSITIONS: Record<string, string[]> = {
      pending: ['confirmed', 'cancelled'],
      confirmed: ['completed', 'no_show', 'cancelled'],
      completed: [],
      cancelled: [],
      no_show: []
    }

    const currentStatus = appointment.status || 'pending'
    const validNextStates = ALLOWED_TRANSITIONS[currentStatus]

    if (!validNextStates || !validNextStates.includes(data.status)) {
      throw new ApiError(422, `Invalid status transition from ${currentStatus} to ${data.status}`)
    }

    const updateData: any = { status: data.status }
    if (data.status === 'cancelled') {
      updateData.cancellation_reason = data.cancellation_reason
      updateData.cancelled_at = new Date().toISOString()
    }

    const { data: updatedAppointment, error } = await this.repository.update(id, updateData)
    if (error) throw new ApiError(500, error.message)
    return updatedAppointment
  }

  async deleteAppointment(id: string, userId: string) {
    await this.getAppointmentById(id, userId)
    // We hard delete or soft delete? Spec says: "Soft delete preferred: Set status to cancelled"
    // But route is DELETE /appointments/:id
    // Let's implement Soft Delete via status change first, or repository delete if hard delete is required by some logic.
    // Spec: "Soft delete preferred: Set status to 'cancelled' instead of hard delete"
    // So we just update status to cancelled.

    // But wait, user might want to actually remove it from view?
    // Usually DELETE verb implies removal.
    // If spec says soft delete preferred, let's set status to cancelled.
    // However, if it's already cancelled?
    
    // Actually, let's strictly follow: "Set status to 'cancelled' instead of hard delete"
    const { error } = await this.repository.update(id, { 
      status: 'cancelled', 
      cancelled_at: new Date().toISOString(),
      cancellation_reason: 'Deleted by business owner'
    })
    if (error) throw new ApiError(500, error.message)
  }
}
