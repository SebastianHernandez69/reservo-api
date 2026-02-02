import { getSupabaseClient } from '@/config/database'
import type { Database } from '@/types/database.types'
import type { CreateBusinessDTO, UpdateBusinessDTO } from './business.validator'
import type { SupabaseClient } from '@supabase/supabase-js'

export class BusinessRepository {
  private client: SupabaseClient<Database>

  constructor(client: SupabaseClient<Database>) {
    this.client = client
  }

  /**
   * Find all businesses owned by user
   */
  async findAll(ownerId: string) {
    return this.client
      .from('businesses')
      .select('*')
      .eq('owner_id', ownerId)
  }

  /**
   * Find user business by ID
   */
  async findById(id: string, ownerId: string) {
    return this.client
      .from('businesses')
      .select('*')
      .eq('id', id)
      .eq('owner_id', ownerId)
      .single()
  }

  /**
   * Check if slug exists (globally unique check for generation)
   */
  async findBySlug(slug: string) {
    return this.client
      .from('businesses')
      .select('id')
      .eq('slug', slug)
      .maybeSingle()
  }

  /**
   * Create new business
   */
  async create(data: CreateBusinessDTO & { owner_id: string; slug: string }) {
    return this.client
      .from('businesses')
      .insert(data)
      .select()
      .single()
  }

  /**
   * Update existing business
   */
  async update(id: string, ownerId: string, data: UpdateBusinessDTO) {
    return this.client
      .from('businesses')
      .update(data)
      .eq('id', id)
      .eq('owner_id', ownerId)
      .select()
      .single()
  }

  /**
   * Soft delete business
   * Note: Using is_active=false as deleted_at is missing from schema
   */
  async softDelete(id: string, ownerId: string) {
    return this.client
      .from('businesses')
      .update({ is_active: false })
      .eq('id', id)
      .eq('owner_id', ownerId)
  }
}
