import { SupabaseClient } from '@supabase/supabase-js'
import { getSupabaseClient } from '@/config/database'
import type { Database } from '@/types/database.types'
import type { CreateServiceDTO, UpdateServiceDTO } from './service.validator'

export class ServiceRepository {
  private client: SupabaseClient<Database>

  constructor(client: SupabaseClient<Database>) {
    this.client = client
  }

  async create(data: CreateServiceDTO & { display_order: number }) {
    return this.client
      .from('services')
      .insert(data)
      .select()
      .single()
  }

  async findById(id: string) {
    return this.client
      .from('services')
      .select('*')
      .eq('id', id)
      .single()
  }

  async findByBusinessId(businessId: string) {
    return this.client
      .from('services')
      .select('*')
      .eq('business_id', businessId)
      .eq('is_active', true)
      .order('display_order', { ascending: true, nullsFirst: false })
      .order('name', { ascending: true })
  }

  async update(id: string, data: UpdateServiceDTO) {
    return this.client
      .from('services')
      .update(data)
      .eq('id', id)
      .select()
      .single()
  }

  async softDelete(id: string) {
    return this.client
      .from('services')
      .update({ is_active: false })
      .eq('id', id)
  }

  async getMaxDisplayOrder(businessId: string) {
    return this.client
      .from('services')
      .select('display_order')
      .eq('business_id', businessId)
      .order('display_order', { ascending: false })
      .limit(1)
      .maybeSingle()
  }
}
