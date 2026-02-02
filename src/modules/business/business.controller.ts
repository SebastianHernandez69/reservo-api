import type { Request, Response } from 'express'
import { BusinessService } from './business.service'
import { ApiResponse } from '@/shared/utils/api-response'
import { asyncHandler } from '@/shared/utils/async-handler'

export class BusinessController {
  private getService(req: Request): BusinessService {
    return new BusinessService(req.supabase!)
  }

  getAll = asyncHandler(async (req: Request, res: Response) => {
    const ownerId = req.user!.id
    const businesses = await this.getService(req).getAll(ownerId)
    res.json(new ApiResponse(200, businesses))
  })

  getById = asyncHandler(async (req: Request, res: Response) => {
    const ownerId = req.user!.id
    const business = await this.getService(req).getById(req.params.id as string, ownerId)
    res.json(new ApiResponse(200, business))
  })

  create = asyncHandler(async (req: Request, res: Response) => {
    const ownerId = req.user!.id
    const business = await this.getService(req).create(req.body, ownerId)
    res.status(201).json(new ApiResponse(201, business, 'Business created successfully'))
  })

  update = asyncHandler(async (req: Request, res: Response) => {
    const ownerId = req.user!.id
    const business = await this.getService(req).update(req.params.id as string, ownerId, req.body)
    res.json(new ApiResponse(200, business, 'Business updated successfully'))
  })

  delete = asyncHandler(async (req: Request, res: Response) => {
    const ownerId = req.user!.id
    await this.getService(req).delete(req.params.id as string, ownerId)
    res.json(new ApiResponse(200, null, 'Business deleted successfully'))
  })

  getStats = asyncHandler(async (req: Request, res: Response) => {
    // Placeholder - user requested this endpoint
    // In future versions, this would return real stats
    res.json(new ApiResponse(200, { appointments: 0, revenue: 0 }))
  })
}
