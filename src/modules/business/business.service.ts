import { BusinessRepository } from './business.repository'
import { ApiError } from '@/shared/utils/api-error'
import { generateSlug } from '@/shared/utils/slug.util'
import type { CreateBusinessDTO, UpdateBusinessDTO } from './business.validator'
import type { SupabaseClient } from '@supabase/supabase-js'
import type { Database } from '@/types/database.types'

export class BusinessService {
  private repository: BusinessRepository

  constructor(supabaseClient: SupabaseClient<Database>) {
    this.repository = new BusinessRepository(supabaseClient)
  }

  async getAll(ownerId: string) {
    const { data, error } = await this.repository.findAll(ownerId)
    
    if (error) {
      throw new ApiError(500, error.message)
    }
    
    return data
  }

  async getById(id: string, ownerId: string) {
    const { data, error } = await this.repository.findById(id, ownerId)

    if (error || !data) {
      throw new ApiError(404, 'Business not found')
    }

    return data
  }

  async create(data: CreateBusinessDTO, ownerId: string) {
    let slug = data.slug

    // Generate slug if not provided
    if (!slug) {
      slug = await this.generateUniqueSlug(data.name)
    } else {
      // Validar que el slug manual sea único
      const { data: existing } = await this.repository.findBySlug(slug)
      if (existing) {
        throw new ApiError(409, 'Slug already exists')
      }
    }

    const { data: business, error } = await this.repository.create({
      ...data,
      slug,
      owner_id: ownerId
    })

    if (error) {
      throw new ApiError(500, error.message)
    }

    return business
  }

  async update(id: string, ownerId: string, data: UpdateBusinessDTO) {
    // Verify existence first
    await this.getById(id, ownerId)

    if (data.slug) {
       const { data: existing } = await this.repository.findBySlug(data.slug)
       if (existing && existing.id !== id) {
         throw new ApiError(409, 'Slug already exists')
       }
    }

    const { data: business, error } = await this.repository.update(id, ownerId, data)

    if (error) {
      throw new ApiError(500, error.message)
    }

    return business
  }

  async delete(id: string, ownerId: string) {
    // Verify existence first
    await this.getById(id, ownerId)

    const { error } = await this.repository.softDelete(id, ownerId)

    if (error) {
      throw new ApiError(500, error.message)
    }
  }

  /**
   * Helper to generate unique slugs
   * Recursively tries slugs like name, name-1, name-2 until unique
   */
  private async generateUniqueSlug(name: string, suffix = 0): Promise<string> {
    const baseSlug = generateSlug(name)
    const slug = suffix === 0 ? baseSlug : `${baseSlug}-${suffix}`

    const { data: existing } = await this.repository.findBySlug(slug)

    if (!existing) {
      return slug
    }

    return this.generateUniqueSlug(name, suffix + 1)
  }
}
