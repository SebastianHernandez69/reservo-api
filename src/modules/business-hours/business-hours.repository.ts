import { SupabaseClient } from '@supabase/supabase-js'
import type { Database } from '@/types/database.types'

type BusinessHourRow = Database['public']['Tables']['business_hours']['Row']
type BusinessHourInsert = Database['public']['Tables']['business_hours']['Insert']
type BusinessHourUpdate = Database['public']['Tables']['business_hours']['Update']

export class BusinessHoursRepository {
  private client: SupabaseClient<Database>

  constructor(client: SupabaseClient<Database>) {
    this.client = client
  }

  async findByBusiness(businessId: string) {
    return this.client
      .from('business_hours')
      .select('*')
      .eq('business_id', businessId)
      .order('day_of_week', { ascending: true })
  }

  async findByBusinessAndDay(businessId: string, day: number) {
    return this.client
      .from('business_hours')
      .select('*')
      .eq('business_id', businessId)
      .eq('day_of_week', day)
      .maybeSingle()
  }

  async upsertBulk(hours: BusinessHourInsert[]) {
    return this.client
      .from('business_hours')
      .upsert(hours, {
        onConflict: 'business_id,day_of_week'
      })
      .select()
      .order('day_of_week', { ascending: true })
  }

  async upsertSingle(data: BusinessHourInsert) {
    return this.client
      .from('business_hours')
      .upsert(data, {
        onConflict: 'business_id,day_of_week'
      })
      .select()
      .single()
  }
}
