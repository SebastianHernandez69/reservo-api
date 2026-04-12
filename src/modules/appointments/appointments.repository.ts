import { SupabaseClient } from '@supabase/supabase-js'
import type { Database } from '@/types/database.types'
import type { AppointmentFiltersDTO } from './appointments.validator'

type AppointmentRow = Database['public']['Tables']['appointments']['Row']
type AppointmentInsert = Database['public']['Tables']['appointments']['Insert']
type AppointmentUpdate = Database['public']['Tables']['appointments']['Update']
type AppointmentStatus = Database['public']['Enums']['appointment_status']

export class AppointmentsRepository {
  private client: SupabaseClient<Database>

  constructor(client: SupabaseClient<Database>) {
    this.client = client
  }

  async findById(id: string) {
    return this.client
      .from('appointments')
      .select('*')
      .eq('id', id)
      .single()
  }

  async findByIdWithRelations(id: string) {
    return this.client
      .from('appointments')
      .select(`
        *,
        service:services (
          id,
          name,
          duration,
          price,
          description
        ),
        business:businesses (
          id,
          name,
          phone,
          address
        )
      `)
      .eq('id', id)
      .single()
  }

  async create(data: AppointmentInsert) {
    return this.client
      .from('appointments')
      .insert(data)
      .select()
      .single()
  }

  async update(id: string, data: AppointmentUpdate) {
    return this.client
      .from('appointments')
      .update(data)
      .eq('id', id)
      .select()
      .single()
  }

  async delete(id: string) {
    return this.client
      .from('appointments')
      .delete()
      .eq('id', id)
  }

  async findAll(filters: AppointmentFiltersDTO) {
    let query = this.client
      .from('appointments')
      .select(`
        *,
        service:services (
          id,
          name,
          duration,
          price
        ),
        business:businesses (
          id,
          name,
          phone
        )
      `, { count: 'exact' })

    if (filters.business_id) {
      query = query.eq('business_id', filters.business_id)
    }

    if (filters.service_id) {
      query = query.eq('service_id', filters.service_id)
    }

    if (filters.status) {
      query = query.eq('status', filters.status)
    }

    if (filters.date) {
      query = query.eq('appointment_date', filters.date)
    } else if (filters.date_from && filters.date_to) {
      query = query
        .gte('appointment_date', filters.date_from)
        .lte('appointment_date', filters.date_to)
    }

    // Order by date DESC, then time ASC
    query = query
      .order('appointment_date', { ascending: false })
      .order('start_time', { ascending: true })

    // Pagination
    const page = filters.page || 1
    const limit = filters.limit || 20
    const offset = (page - 1) * limit

    query = query.range(offset, offset + limit - 1)

    return query
  }

  async checkConflict(
    businessId: string,
    date: string,
    startTime: string,
    endTime: string,
    excludeId?: string
  ) {
    let query = this.client
      .from('appointments')
      .select('id')
      .eq('business_id', businessId)
      .eq('appointment_date', date)
      .neq('status', 'cancelled') // Exclude cancelled appointments
      .lt('start_time', endTime)  // new_start < existing_end
      .gt('end_time', startTime)  // new_end > existing_start

    if (excludeId) {
      query = query.neq('id', excludeId)
    }

    const { data } = await query
    return data && data.length > 0
  }

  async findByBusinessAndDay(businessId: string, dayOfWeek: number) {
    // This belongs to business-hours repository, but we might need cross-repo access or service layer coordination.
    // Since repository pattern separates by table, this shouldn't be here.
    // Check logic moves to service.
    return null
  }
}
