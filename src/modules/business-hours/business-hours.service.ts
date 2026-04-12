import { SupabaseClient } from '@supabase/supabase-js'
import type { Database } from '@/types/database.types'
import { BusinessHoursRepository } from './business-hours.repository'
import { BusinessRepository } from '../business/business.repository'
import { ApiError } from '@/shared/utils/api-error'
import type { BulkUpdateBusinessHoursDTO, UpdateBusinessHourDTO } from './business-hours.validator'

type BusinessHourRow = Database['public']['Tables']['business_hours']['Row']
type BusinessHourInsert = Database['public']['Tables']['business_hours']['Insert']

const DEFAULT_HOURS = [
  { day_of_week: 0, is_open: false, open_time: '09:00', close_time: '18:00' },
  { day_of_week: 1, is_open: true, open_time: '09:00', close_time: '18:00' },
  { day_of_week: 2, is_open: true, open_time: '09:00', close_time: '18:00' },
  { day_of_week: 3, is_open: true, open_time: '09:00', close_time: '18:00' },
  { day_of_week: 4, is_open: true, open_time: '09:00', close_time: '18:00' },
  { day_of_week: 5, is_open: true, open_time: '09:00', close_time: '18:00' },
  { day_of_week: 6, is_open: true, open_time: '09:00', close_time: '14:00' }
]

export class BusinessHoursService {
  private repository: BusinessHoursRepository
  private businessRepository: BusinessRepository

  constructor(client: SupabaseClient<Database>) {
    this.repository = new BusinessHoursRepository(client)
    this.businessRepository = new BusinessRepository(client)
  }

  private async verifyOwnership(businessId: string, userId: string) {
    const { data: business } = await this.businessRepository.findById(businessId, userId)
    
    if (!business) {
      throw new ApiError(403, 'You do not have permission to access this business')
    }
    return business
  }

  private getDefaultHours(businessId: string): Omit<BusinessHourRow, 'id' | 'created_at' | 'updated_at'>[] {
    return DEFAULT_HOURS.map(h => ({
      business_id: businessId,
      ...h
    })) as any
  }

  async getBusinessHours(businessId: string, userId: string) {
    await this.verifyOwnership(businessId, userId)
    
    const { data: hours, error } = await this.repository.findByBusiness(businessId)
    if (error) throw new ApiError(500, error.message)

    if (!hours || hours.length === 0) {
      return this.getDefaultHours(businessId)
    }

    return hours
  }

  async updateAllHours(data: BulkUpdateBusinessHoursDTO, userId: string) {
    await this.verifyOwnership(data.business_id, userId)

    const upsertData: BusinessHourInsert[] = data.hours.map(h => ({
      business_id: data.business_id,
      day_of_week: h.day_of_week,
      is_open: h.is_open ?? true,
      open_time: h.open_time,
      close_time: h.close_time
    }))

    const { data: updatedHours, error } = await this.repository.upsertBulk(upsertData)
    if (error) throw new ApiError(500, error.message)
    return updatedHours
  }

  async updateSingleDay(businessId: string, day: number, data: UpdateBusinessHourDTO, userId: string) {
    await this.verifyOwnership(businessId, userId)

    // Check if it exists to preserve open/close times if only toggling is_open
    const { data: existing } = await this.repository.findByBusinessAndDay(businessId, day)
    
    // Ensure business_id and day_of_week are always present for the upsert key
    const defaultDay = DEFAULT_HOURS.find(h => h.day_of_week === day)!
    
    // Construct the full object to ensure all required fields are present for new inserts
    // and to preserve existing values for partial updates where applicable,
    // although upsert usually replaces. We must merge manually to ensure we don't lose data 
    // or violate non-null constraints on insert.
    const upsertData: BusinessHourInsert = {
      business_id: businessId,
      day_of_week: day,
      // Use incoming data -> existing data -> default data
      is_open: data.is_open !== undefined ? data.is_open : (existing?.is_open ?? defaultDay.is_open),
      open_time: data.open_time || existing?.open_time || defaultDay.open_time,
      close_time: data.close_time || existing?.close_time || defaultDay.close_time
    }

    const { data: updatedHour, error } = await this.repository.upsertSingle(upsertData)
    if (error) throw new ApiError(500, error.message)
    return updatedHour
  }
}
