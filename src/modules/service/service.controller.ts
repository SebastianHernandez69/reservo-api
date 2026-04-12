import type { Request, Response } from 'express'
import { ServiceService } from './service.service'
import { ApiResponse } from '@/shared/utils/api-response'
import { asyncHandler } from '@/shared/utils/async-handler'

export class ServiceController {
  private getService(req: Request): ServiceService {
    return new ServiceService(req.supabase!)
  }

  create = asyncHandler(async (req: Request, res: Response) => {
    const userId = req.user!.id
    const service = await this.getService(req).create(userId, req.body)
    res.status(201).json(new ApiResponse(201, service, 'Service created successfully'))
  })

  getAll = asyncHandler(async (req: Request, res: Response) => {
    const userId = req.user!.id
    const business_id = req.query.business_id as string
    const services = await this.getService(req).getByBusinessId(userId, business_id)
    res.json(new ApiResponse(200, services, 'Services retrieved successfully'))
  })

  getById = asyncHandler(async (req: Request, res: Response) => {
    const userId = req.user!.id
    const service = await this.getService(req).getById(userId, req.params.id as string)
    res.json(new ApiResponse(200, service, 'Service retrieved successfully'))
  })

  update = asyncHandler(async (req: Request, res: Response) => {
    const userId = req.user!.id
    const service = await this.getService(req).update(userId, req.params.id as string, req.body)
    res.json(new ApiResponse(200, service, 'Service updated successfully'))
  })

  delete = asyncHandler(async (req: Request, res: Response) => {
    const userId = req.user!.id
    await this.getService(req).delete(userId, req.params.id as string)
    res.json(new ApiResponse(200, null, 'Service deleted successfully'))
  })
}
