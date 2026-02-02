import type { Request, Response } from 'express'
import { AuthService } from './auth.service'
import { ApiResponse } from '@/shared/utils/api-response'
import { asyncHandler } from '@/shared/utils/async-handler'

/**
 * Auth Controller
 * Handles HTTP requests for auth endpoints
 */
export class AuthController {
  private authService: AuthService

  constructor() {
    this.authService = new AuthService()
  }

  /**
   * GET /auth/me
   * Returns current authenticated user's profile
   */
  getProfile = asyncHandler(async (req: Request, res: Response) => {
    const userId = req.user!.id

    const profile = await this.authService.getProfile(userId)

    res.json(new ApiResponse(200, profile, 'User profile retrieved successfully'))
  })
}
