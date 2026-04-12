import { SupabaseClient } from '@supabase/supabase-js'
import type { Database } from '@/types/database.types'
import { BusinessRepository } from '../business/business.repository'
import { ApiError } from '@/shared/utils/api-error'
import type { CreateBlockedTimeDTO, BlockedTimeFiltersDTO } from './blocked-times.validator'

type BlockedTimeRow = Database['public']['Tables']['blocked_times']['Row']
type BlockedTimeInsert = Database['public']['Tables']['blocked_times']['Insert']

export class BlockedTimesService {
  private client: SupabaseClient<Database>
  private businessRepository: BusinessRepository

  constructor(client: SupabaseClient<Database>) {
    this.client = client
    this.businessRepository = new BusinessRepository(client)
  }

  /**
   * Verify user owns the business
   */
  private async verifyOwnership(businessId: string, userId: string) {
    const { data: business } = await this.businessRepository.findById(businessId, userId)
    if (!business) {
      throw new ApiError(403, 'You do not have permission to access resources for this business')
    }
    return business
  }

  /**
   * Check if new blocked time overlaps with existing ones
   * Overlap: newStart < existingEnd AND newEnd > existingStart
   */
  private async checkOverlap(
    businessId: string,
    startDatetime: string,
    endDatetime: string,
    excludeId?: string
  ): Promise<boolean> {
    let query = this.client
      .from('blocked_times')
      .select('id')
      .eq('business_id', businessId)
      .lt('start_datetime', endDatetime)
      .gt('end_datetime', startDatetime)

    if (excludeId) {
      query = query.neq('id', excludeId)
    }

    const { data } = await query
    return data !== null && data.length > 0
  }

  /**
   * List blocked times for a business
   */
  async listBlockedTimes(filters: BlockedTimeFiltersDTO, userId: string): Promise<BlockedTimeRow[]> {
    await this.verifyOwnership(filters.business_id, userId)

    let query = this.client
      .from('blocked_times')
      .select('*')
      .eq('business_id', filters.business_id)
      .order('start_datetime', { ascending: true })

    if (filters.start_date) {
      query = query.gte('start_datetime', `${filters.start_date}T00:00:00`)
    }

    if (filters.end_date) {
      query = query.lte('end_datetime', `${filters.end_date}T23:59:59`)
    }

    const { data, error } = await query

    if (error) throw new ApiError(500, error.message)
    return data || []
  }

  /**
   * Create a blocked time
   */
  async createBlockedTime(data: CreateBlockedTimeDTO, userId: string): Promise<BlockedTimeRow> {
    await this.verifyOwnership(data.business_id, userId)

    // Check for overlap
    const hasOverlap = await this.checkOverlap(
      data.business_id,
      data.start_datetime,
      data.end_datetime
    )

    if (hasOverlap) {
      throw new ApiError(409, 'Blocked time overlaps with an existing blocked time')
    }

    const insertData: BlockedTimeInsert = {
      business_id: data.business_id,
      start_datetime: data.start_datetime,
      end_datetime: data.end_datetime,
      reason: data.reason || null
    }

    const { data: blockedTime, error } = await this.client
      .from('blocked_times')
      .insert(insertData)
      .select()
      .single()

    if (error) throw new ApiError(500, error.message)
    return blockedTime
  }

  /**
   * Delete a blocked time
   */
  async deleteBlockedTime(id: string, userId: string): Promise<void> {
    // First get the blocked time to verify ownership
    const { data: blockedTime, error: findError } = await this.client
      .from('blocked_times')
      .select('*, business:businesses(owner_id)')
      .eq('id', id)
      .single()

    if (findError || !blockedTime) {
      throw new ApiError(404, 'Blocked time not found')
    }

    // Verify ownership
    const business = blockedTime.business as { owner_id: string } | null
    if (!business || business.owner_id !== userId) {
      throw new ApiError(403, 'You do not have permission to delete this blocked time')
    }

    // Hard delete (specs do not specify soft delete for blocked_times)
    const { error: deleteError } = await this.client
      .from('blocked_times')
      .delete()
      .eq('id', id)

    if (deleteError) throw new ApiError(500, deleteError.message)
  }
}
