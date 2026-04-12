import { SupabaseClient } from '@supabase/supabase-js'
import type { Database } from '@/types/database.types'
import { ServiceRepository } from '../service/service.repository'
import { BusinessHoursRepository } from '../business-hours/business-hours.repository'
import { ApiError } from '@/shared/utils/api-error'

type AppointmentRow = Database['public']['Tables']['appointments']['Row']
type BlockedTimeRow = Database['public']['Tables']['blocked_times']['Row']

interface TimeSlot {
  time: string
  available: boolean
}

interface AvailabilityResult {
  date: string
  service: {
    id: string
    name: string
    duration_minutes: number
    buffer_time_minutes: number | null
  }
  slots: TimeSlot[]
}

export class AvailabilityService {
  private client: SupabaseClient<Database>
  private serviceRepository: ServiceRepository
  private businessHoursRepository: BusinessHoursRepository

  constructor(client: SupabaseClient<Database>) {
    this.client = client
    this.serviceRepository = new ServiceRepository(client)
    this.businessHoursRepository = new BusinessHoursRepository(client)
  }

  /**
   * Convert time string (HH:MM) to minutes since midnight
   */
  private timeToMinutes(time: string): number {
    const [hours = 0, minutes = 0] = time.split(':').map(Number)
    return hours * 60 + minutes
  }

  /**
   * Convert minutes since midnight to time string (HH:MM)
   */
  private minutesToTime(minutes: number): string {
    const hours = Math.floor(minutes / 60) % 24
    const mins = minutes % 60
    return `${String(hours).padStart(2, '0')}:${String(mins).padStart(2, '0')}`
  }

  /**
   * Check if two time ranges overlap
   * Overlap exists if: slotStart < existingEnd AND slotEnd > existingStart
   */
  private hasOverlap(
    slotStart: number,
    slotEnd: number,
    existingStart: number,
    existingEnd: number
  ): boolean {
    return slotStart < existingEnd && slotEnd > existingStart
  }

  /**
   * Get all appointments for a business on a specific date
   * CRITICAL: Does NOT filter by service_id (single employee model)
   */
  private async getAppointmentsByBusinessAndDate(
    businessId: string,
    date: string
  ): Promise<AppointmentRow[]> {
    const { data, error } = await this.client
      .from('appointments')
      .select('*')
      .eq('business_id', businessId)
      .eq('appointment_date', date)
      .not('status', 'in', '(cancelled,no_show)')

    if (error) throw new ApiError(500, error.message)
    return data || []
  }

  /**
   * Get blocked times for a business on a specific date
   */
  private async getBlockedTimes(
    businessId: string,
    date: string
  ): Promise<BlockedTimeRow[]> {
    // blocked_times uses datetime, we need to filter by date portion
    const startOfDay = `${date}T00:00:00`
    const endOfDay = `${date}T23:59:59`

    const { data, error } = await this.client
      .from('blocked_times')
      .select('*')
      .eq('business_id', businessId)
      .lt('start_datetime', endOfDay)
      .gt('end_datetime', startOfDay)

    if (error) throw new ApiError(500, error.message)
    return data || []
  }

  /**
   * Extract time from datetime string
   */
  private extractTimeFromDatetime(datetime: string): string {
    const timePart = datetime.split('T')[1]
    if (!timePart) return '00:00'
    return timePart.substring(0, 5)
  }

  /**
   * Get available slots for a business, service, and date
   */
  async getAvailableSlots(
    businessId: string,
    serviceId: string,
    date: string
  ): Promise<AvailabilityResult> {
    // 1. Get service info
    const { data: service, error: serviceError } = await this.serviceRepository.findById(serviceId)
    if (serviceError || !service) {
      throw new ApiError(404, 'Service not found')
    }
    if (service.business_id !== businessId) {
      throw new ApiError(400, 'Service does not belong to this business')
    }
    if (service.is_active === false) {
      throw new ApiError(422, 'Service is not active')
    }

    // 2. Get business hours for the day
    const [year = 0, month = 0, day = 0] = date.split('-').map(Number)
    const dateObj = new Date(year, month - 1, day)
    const dayOfWeek = dateObj.getDay()

    const { data: businessHours } = await this.businessHoursRepository.findByBusinessAndDay(
      businessId,
      dayOfWeek
    )

    if (!businessHours || !businessHours.is_open) {
      return {
        date,
        service: {
          id: service.id,
          name: service.name,
          duration_minutes: service.duration_minutes,
          buffer_time_minutes: service.buffer_time_minutes
        },
        slots: []
      }
    }

    // 3. Get ALL appointments for this business on this date (not filtered by service)
    const appointments = await this.getAppointmentsByBusinessAndDate(businessId, date)

    // 4. Get blocked times
    const blockedTimes = await this.getBlockedTimes(businessId, date)

    // 5. Generate slots
    const duration = service.duration_minutes
    const buffer = service.buffer_time_minutes || 0
    const interval = duration + buffer

    const openMinutes = this.timeToMinutes(businessHours.open_time)
    const closeMinutes = this.timeToMinutes(businessHours.close_time)

    const slots: TimeSlot[] = []

    for (let slotStart = openMinutes; slotStart + duration <= closeMinutes; slotStart += interval) {
      const slotEnd = slotStart + duration
      let isAvailable = true

      // Check overlap with appointments
      for (const apt of appointments) {
        const aptStart = this.timeToMinutes(apt.start_time)
        const aptEnd = this.timeToMinutes(apt.end_time)

        if (this.hasOverlap(slotStart, slotEnd, aptStart, aptEnd)) {
          isAvailable = false
          break
        }
      }

      // Check overlap with blocked times
      if (isAvailable) {
        for (const blocked of blockedTimes) {
          const blockedStart = this.timeToMinutes(this.extractTimeFromDatetime(blocked.start_datetime))
          const blockedEnd = this.timeToMinutes(this.extractTimeFromDatetime(blocked.end_datetime))

          if (this.hasOverlap(slotStart, slotEnd, blockedStart, blockedEnd)) {
            isAvailable = false
            break
          }
        }
      }

      slots.push({
        time: this.minutesToTime(slotStart),
        available: isAvailable
      })
    }

    return {
      date,
      service: {
        id: service.id,
        name: service.name,
        duration_minutes: service.duration_minutes,
        buffer_time_minutes: service.buffer_time_minutes
      },
      slots
    }
  }
}
