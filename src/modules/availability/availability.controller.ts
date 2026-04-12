import type { Request, Response } from 'express'
import { AvailabilityService } from './availability.service'
import { asyncHandler } from '@/shared/utils/async-handler'
import { ApiResponse } from '@/shared/utils/api-response'
import { ApiError } from '@/shared/utils/api-error'
import { supabase } from '@/config/database'

export class AvailabilityController {
  getSlots = asyncHandler(async (req: Request, res: Response) => {
    const { business_id, service_id, date } = req.query

    if (!business_id || typeof business_id !== 'string') {
      throw new ApiError(400, 'business_id is required')
    }
    if (!service_id || typeof service_id !== 'string') {
      throw new ApiError(400, 'service_id is required')
    }
    if (!date || typeof date !== 'string') {
      throw new ApiError(400, 'date is required')
    }

    // Validate date format
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      throw new ApiError(400, 'date must be in YYYY-MM-DD format')
    }

    const service = new AvailabilityService(supabase)
    const result = await service.getAvailableSlots(business_id, service_id, date)

    res.json(new ApiResponse(200, result))
  })
}
