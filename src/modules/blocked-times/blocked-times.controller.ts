import type { Request, Response } from 'express'
import { BlockedTimesService } from './blocked-times.service'
import { asyncHandler } from '@/shared/utils/async-handler'
import { ApiResponse } from '@/shared/utils/api-response'
import { ApiError } from '@/shared/utils/api-error'

export class BlockedTimesController {
  private getService(req: Request): BlockedTimesService {
    return new BlockedTimesService(req.supabase!)
  }

  listBlockedTimes = asyncHandler(async (req: Request, res: Response) => {
    const userId = req.user!.id
    const filters = req.query as any

    if (!filters.business_id) {
      throw new ApiError(400, 'business_id is required')
    }

    const blockedTimes = await this.getService(req).listBlockedTimes(filters, userId)
    res.json(new ApiResponse(200, blockedTimes))
  })

  createBlockedTime = asyncHandler(async (req: Request, res: Response) => {
    const userId = req.user!.id
    const data = req.body

    const blockedTime = await this.getService(req).createBlockedTime(data, userId)
    res.status(201).json(new ApiResponse(201, blockedTime, 'Time blocked successfully'))
  })

  deleteBlockedTime = asyncHandler(async (req: Request, res: Response) => {
    const userId = req.user!.id
    const id = req.params.id as string

    if (!id) {
      throw new ApiError(400, 'id is required')
    }

    await this.getService(req).deleteBlockedTime(id, userId)
    res.json(new ApiResponse(200, null, 'Blocked time deleted successfully'))
  })
}
