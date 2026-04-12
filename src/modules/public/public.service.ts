import { SupabaseClient } from '@supabase/supabase-js'
import crypto from 'crypto'
import type { Database } from '@/types/database.types'
import { AvailabilityService } from '../availability/availability.service'
import { ServiceRepository } from '../service/service.repository'
import { BusinessHoursRepository } from '../business-hours/business-hours.repository'
import { ApiError } from '@/shared/utils/api-error'
import type { PublicBookingDTO, CancelBookingDTO } from './public.validator'

type BusinessRow = Database['public']['Tables']['businesses']['Row']
type ServiceRow = Database['public']['Tables']['services']['Row']

export class PublicService {
  private client: SupabaseClient<Database>
  private availabilityService: AvailabilityService
  private serviceRepository: ServiceRepository
  private businessHoursRepository: BusinessHoursRepository

  constructor(client: SupabaseClient<Database>) {
    this.client = client
    this.availabilityService = new AvailabilityService(client)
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

  private timeToMinutes(time: string): number {
    const [hours = 0, minutes = 0] = time.split(':').map(Number)
    return hours * 60 + minutes
  }

  /**
   * Get business by slug (public info only)
   */
  async getBusinessBySlug(slug: string): Promise<Partial<BusinessRow>> {
    const { data: business, error } = await this.client
      .from('businesses')
      .select('id, name, description, logo_url, phone, address, email')
      .eq('slug', slug)
      .eq('is_active', true)
      .single()

    if (error || !business) {
      throw new ApiError(404, 'Business not found')
    }

    return business
  }

  /**
   * Get business ID from slug
   */
  private async getBusinessIdBySlug(slug: string): Promise<string> {
    const { data: business, error } = await this.client
      .from('businesses')
      .select('id')
      .eq('slug', slug)
      .eq('is_active', true)
      .single()

    if (error || !business) {
      throw new ApiError(404, 'Business not found')
    }

    return business.id
  }

  /**
   * Get active services for a business (public view - no buffer_time exposed)
   */
  async getServicesBySlug(slug: string): Promise<Partial<ServiceRow>[]> {
    const businessId = await this.getBusinessIdBySlug(slug)

    const { data: services, error } = await this.client
      .from('services')
      .select('id, name, description, duration_minutes, price, display_order')
      .eq('business_id', businessId)
      .eq('is_active', true)
      .order('display_order', { ascending: true })
      .order('name', { ascending: true })

    if (error) throw new ApiError(500, error.message)

    return services || []
  }

  /**
   * Get availability for a business (reuses AvailabilityService)
   */
  async getAvailabilityBySlug(slug: string, serviceId: string, date: string) {
    const businessId = await this.getBusinessIdBySlug(slug)
    return this.availabilityService.getAvailableSlots(businessId, serviceId, date)
  }

  /**
   * Create a public booking
   */
  async createBooking(slug: string, data: PublicBookingDTO) {
    const businessId = await this.getBusinessIdBySlug(slug)

    // 1. Get service info
    const { data: service, error: serviceError } = await this.serviceRepository.findById(data.service_id)
    if (serviceError || !service) {
      throw new ApiError(404, 'Service not found')
    }
    if (service.business_id !== businessId) {
      throw new ApiError(400, 'Service does not belong to this business')
    }
    if (service.is_active === false) {
      throw new ApiError(422, 'Service is not active')
    }

    // 2. Calculate end time
    const endTime = this.calculateEndTime(data.start_time, service.duration_minutes)

    // 3. Validate date is not in the past
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    const appointmentDate = new Date(data.appointment_date)
    if (appointmentDate < today) {
      throw new ApiError(400, 'Cannot book appointments in the past')
    }

    // 4. Validate business hours
    const [year = 0, month = 0, day = 0] = data.appointment_date.split('-').map(Number)
    const dateObj = new Date(year, month - 1, day)
    const dayOfWeek = dateObj.getDay()

    const { data: businessHours } = await this.businessHoursRepository.findByBusinessAndDay(
      businessId,
      dayOfWeek
    )

    if (!businessHours || !businessHours.is_open) {
      throw new ApiError(422, 'Business is closed on this date')
    }

    if (data.start_time < businessHours.open_time || endTime > businessHours.close_time) {
      throw new ApiError(422, `Appointment time must be between ${businessHours.open_time} and ${businessHours.close_time}`)
    }

    // 5. Check for conflicts (CRITICAL: all appointments for business, not filtered by service)
    const { data: conflictingApts } = await this.client
      .from('appointments')
      .select('id, start_time, end_time')
      .eq('business_id', businessId)
      .eq('appointment_date', data.appointment_date)
      .not('status', 'in', '(cancelled,no_show)')
      .lt('start_time', endTime)
      .gt('end_time', data.start_time)

    if (conflictingApts && conflictingApts.length > 0) {
      throw new ApiError(409, 'Time slot is not available')
    }

    // 6. Check blocked times
    const startOfDay = `${data.appointment_date}T00:00:00`
    const endOfDay = `${data.appointment_date}T23:59:59`

    const { data: blockedTimes } = await this.client
      .from('blocked_times')
      .select('*')
      .eq('business_id', businessId)
      .lt('start_datetime', endOfDay)
      .gt('end_datetime', startOfDay)

    if (blockedTimes && blockedTimes.length > 0) {
      const slotStartMinutes = this.timeToMinutes(data.start_time)
      const slotEndMinutes = this.timeToMinutes(endTime)

      for (const blocked of blockedTimes) {
        const blockedStartTime = blocked.start_datetime.split('T')[1]?.substring(0, 5) || '00:00'
        const blockedEndTime = blocked.end_datetime.split('T')[1]?.substring(0, 5) || '23:59'
        const blockedStart = this.timeToMinutes(blockedStartTime)
        const blockedEnd = this.timeToMinutes(blockedEndTime)

        if (slotStartMinutes < blockedEnd && slotEndMinutes > blockedStart) {
          throw new ApiError(409, 'Time slot is blocked')
        }
      }
    }

    // 7. Generate cancellation token
    const cancellationToken = this.generateCancellationToken()

    // 8. Create appointment
    const { data: newAppointment, error: createError } = await this.client
      .from('appointments')
      .insert({
        business_id: businessId,
        service_id: data.service_id,
        appointment_date: data.appointment_date,
        start_time: data.start_time,
        end_time: endTime,
        client_name: data.client_name,
        client_phone: data.client_phone,
        client_email: data.client_email || null,
        client_notes: data.client_notes || null,
        cancellation_token: cancellationToken,
        status: 'pending'
      })
      .select()
      .single()

    if (createError) throw new ApiError(500, createError.message)

    return {
      appointment: newAppointment,
      cancellation_url: `https://reservo.app/cancel/${cancellationToken}`
    }
  }

  /**
   * Cancel an appointment by token
   */
  async cancelByToken(token: string, data: CancelBookingDTO) {
    // Find appointment by token
    const { data: appointment, error: findError } = await this.client
      .from('appointments')
      .select('id, status')
      .eq('cancellation_token', token)
      .single()

    if (findError || !appointment) {
      throw new ApiError(404, 'Appointment not found or invalid token')
    }

    // Check if already in final state
    const finalStates = ['completed', 'cancelled', 'no_show']
    if (appointment.status && finalStates.includes(appointment.status)) {
      throw new ApiError(422, 'Appointment cannot be cancelled')
    }

    // Update status to cancelled
    const { error: updateError } = await this.client
      .from('appointments')
      .update({
        status: 'cancelled',
        cancellation_reason: data.reason || 'Cancelled by client',
        cancelled_at: new Date().toISOString()
      })
      .eq('id', appointment.id)

    if (updateError) throw new ApiError(500, updateError.message)

    return { message: 'Appointment cancelled successfully' }
  }
}
