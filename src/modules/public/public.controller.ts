import type { Request, Response } from 'express'
import { PublicService } from './public.service'
import { asyncHandler } from '@/shared/utils/async-handler'
import { ApiResponse } from '@/shared/utils/api-response'
import { ApiError } from '@/shared/utils/api-error'
import { supabase } from '@/config/database'

export class PublicController {
  private getService(): PublicService {
    return new PublicService(supabase)
  }

  getBusiness = asyncHandler(async (req: Request, res: Response) => {
    const slug = req.params.slug as string
    if (!slug) throw new ApiError(400, 'slug is required')

    const service = this.getService()
    const business = await service.getBusinessBySlug(slug)

    res.json(new ApiResponse(200, { business }))
  })

  getServices = asyncHandler(async (req: Request, res: Response) => {
    const slug = req.params.slug as string
    if (!slug) throw new ApiError(400, 'slug is required')

    const service = this.getService()
    const services = await service.getServicesBySlug(slug)

    res.json(new ApiResponse(200, services))
  })

  getAvailability = asyncHandler(async (req: Request, res: Response) => {
    const slug = req.params.slug as string
    const { service_id, date } = req.query

    if (!slug) throw new ApiError(400, 'slug is required')
    if (!service_id || typeof service_id !== 'string') {
      throw new ApiError(400, 'service_id is required')
    }
    if (!date || typeof date !== 'string') {
      throw new ApiError(400, 'date is required')
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      throw new ApiError(400, 'date must be in YYYY-MM-DD format')
    }

    const service = this.getService()
    const availability = await service.getAvailabilityBySlug(slug, service_id, date)

    res.json(new ApiResponse(200, availability))
  })

  createBooking = asyncHandler(async (req: Request, res: Response) => {
    const slug = req.params.slug as string
    if (!slug) throw new ApiError(400, 'slug is required')

    const service = this.getService()
    const result = await service.createBooking(slug, req.body)

    res.status(201).json(new ApiResponse(201, result, 'Appointment booked successfully'))
  })

  cancelBooking = asyncHandler(async (req: Request, res: Response) => {
    const token = req.params.token as string
    if (!token) throw new ApiError(400, 'token is required')

    const service = this.getService()
    const result = await service.cancelByToken(token, req.body || {})

    res.json(new ApiResponse(200, null, result.message))
  })
}
