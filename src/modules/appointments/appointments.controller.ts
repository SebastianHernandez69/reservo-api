import type { Request, Response } from 'express'
import { AppointmentsService } from './appointments.service'
import { ApiResponse } from '@/shared/utils/api-response'
import { asyncHandler } from '@/shared/utils/async-handler'
import { ApiError } from '@/shared/utils/api-error'

export class AppointmentsController {
  private getService(req: Request): AppointmentsService {
    return new AppointmentsService(req.supabase!)
  }

  listAppointments = asyncHandler(async (req: Request, res: Response) => {
    const userId = req.user!.id
    const filters = req.query as any // Validator handles type coercion
    
    const result = await this.getService(req).listAppointments(filters, userId)
    res.json(new ApiResponse(200, result, 'Appointments list'))
  })

  getAppointment = asyncHandler(async (req: Request, res: Response) => {
    const userId = req.user!.id
    const { id } = req.params

    const appointment = await this.getService(req).getAppointmentById(id as string, userId)
    res.json(new ApiResponse(200, appointment, 'Appointment details'))
  })

  createAppointment = asyncHandler(async (req: Request, res: Response) => {
    const userId = req.user!.id
    const data = req.body

    const result = await this.getService(req).createAppointment(data, userId)
    res.status(201).json(new ApiResponse(201, result, 'Appointment created successfully'))
  })

  updateAppointment = asyncHandler(async (req: Request, res: Response) => {
    const userId = req.user!.id
    const { id } = req.params
    const data = req.body

    const updatedAppointment = await this.getService(req).updateAppointment(id as string, data, userId)
    res.json(new ApiResponse(200, updatedAppointment, 'Appointment updated successfully'))
  })

  updateStatus = asyncHandler(async (req: Request, res: Response) => {
    const userId = req.user!.id
    const { id } = req.params
    const data = req.body

    const updatedAppointment = await this.getService(req).updateStatus(id as string, data, userId)
    res.json(new ApiResponse(200, updatedAppointment, 'Appointment status updated successfully'))
  })

  deleteAppointment = asyncHandler(async (req: Request, res: Response) => {
    const userId = req.user!.id
    const { id } = req.params

    await this.getService(req).deleteAppointment(id as string, userId)
    res.json(new ApiResponse(200, null, 'Appointment deleted successfully'))
  })
}
