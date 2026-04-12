import { SupabaseClient } from '@supabase/supabase-js'
import type { Database } from '@/types/database.types'
import { ServiceRepository } from './service.repository'
import { BusinessRepository } from '../business/business.repository'
import { ApiError } from '@/shared/utils/api-error'
import type { CreateServiceDTO, UpdateServiceDTO } from './service.validator'

export class ServiceService {
  private repository: ServiceRepository
  private businessRepository: BusinessRepository

  constructor(client: SupabaseClient<Database>) {
    this.repository = new ServiceRepository(client)
    this.businessRepository = new BusinessRepository(client)
  }

  async create(userId: string, data: CreateServiceDTO) {
    // 1. Verify business ownership
    const { data: business } = await this.businessRepository.findById(data.business_id, userId)
    
    if (!business) {
      throw new ApiError(403, 'You do not have permission to access this business')
    }

    // 2. Calculate display_order if not provided
    let displayOrder = data.display_order
    if (displayOrder === undefined) {
      const { data: maxOrderData } = await this.repository.getMaxDisplayOrder(data.business_id)
      const maxOrder = maxOrderData?.display_order ?? 0
      displayOrder = maxOrder + 1
    }

    // 3. Create service
    const { data: service, error } = await this.repository.create({
      ...data,
      display_order: displayOrder
    })

    if (error) throw new ApiError(500, error.message)
    return service
  }

  async getByBusinessId(userId: string, businessId: string) {
    // Verify ownership
    const { data: business } = await this.businessRepository.findById(businessId, userId)
    if (!business) {
      throw new ApiError(403, 'You do not have permission to access this business')
    }

    const { data: services, error } = await this.repository.findByBusinessId(businessId)
    if (error) throw new ApiError(500, (error as any).message)
    return services
  }

  async getById(userId: string, id: string) {
    const { data: service, error } = await this.repository.findById(id)
    if (!service || error) throw new ApiError(404, 'Service not found')

    // Verify ownership
    const { data: business } = await this.businessRepository.findById(service.business_id, userId)
    if (!business) {
      throw new ApiError(403, 'You do not have permission to access this service')
    }

    return service
  }

  async update(userId: string, id: string, data: UpdateServiceDTO) {
    // Verify existence and ownership
    await this.getById(userId, id)

    const { data: service, error } = await this.repository.update(id, data)
    if (error) throw new ApiError(500, error.message)
    return service
  }

  async delete(userId: string, id: string) {
    // Verify existence and ownership
    await this.getById(userId, id)

    const { error } = await this.repository.softDelete(id)
    if (error) throw new ApiError(500, error.message)
  }
}
