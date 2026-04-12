import type { Request, Response } from 'express'
import { BusinessHoursService } from './business-hours.service'
import { ApiResponse } from '@/shared/utils/api-response'
import { asyncHandler } from '@/shared/utils/async-handler'
import { ApiError } from '@/shared/utils/api-error'

export class BusinessHoursController {
  private getService(req: Request): BusinessHoursService {
    return new BusinessHoursService(req.supabase!)
  }

  getHours = asyncHandler(async (req: Request, res: Response) => {
    const userId = req.user!.id
    const business_id = req.query.business_id as string
    
    if (!business_id) {
      throw new ApiError(400, 'business_id query param is required')
    }

    const hours = await this.getService(req).getBusinessHours(business_id, userId)
    res.json(new ApiResponse(200, hours, 'Business hours retrieved successfully'))
  })

  updateAllHours = asyncHandler(async (req: Request, res: Response) => {
    const userId = req.user!.id
    const updatedHours = await this.getService(req).updateAllHours(req.body, userId)
    res.json(new ApiResponse(200, updatedHours, 'Business hours updated successfully'))
  })

  updateSingleDay = asyncHandler(async (req: Request, res: Response) => {
    const userId = req.user!.id
    const business_id = req.query.business_id as string
    const day = parseInt((req.params.day as string) || '')

    if (!business_id) {
      throw new ApiError(400, 'business_id query param is required')
    }

    if (isNaN(day) || day < 0 || day > 6) {
      throw new ApiError(400, 'Invalid day parameter. Must be between 0 and 6')
    }

    const updatedHour = await this.getService(req).updateSingleDay(business_id, day, req.body, userId)
    res.json(new ApiResponse(200, updatedHour, 'Business hour updated successfully'))
  })
}
