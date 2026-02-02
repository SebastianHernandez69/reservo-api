import type { Request, Response, NextFunction } from 'express'
import { getSupabaseClient } from '@/config/database'
import { ApiError } from '@/shared/utils/api-error'

/**
 * Authentication middleware
 * Validates JWT token from Authorization header and attaches user to request
 */
export const authMiddleware = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    // Extract token from Authorization header
    const authHeader = req.headers.authorization

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new ApiError(401, 'No authorization token provided')
    }

    const token = authHeader.split(' ')[1]

    if (!token) {
      throw new ApiError(401, 'Invalid authorization header format')
    }

    // Create authenticated Supabase client
    const supabase = getSupabaseClient(token)

    // Verify token with Supabase
    const { data: { user }, error } = await supabase.auth.getUser()

    if (error || !user) {
      throw new ApiError(401, 'Invalid or expired token')
    }

    // Attach user and authenticated client to request
    req.user = {
      id: user.id,
      email: user.email!
    }
    req.supabase = supabase
    req.accessToken = token

    next()
  } catch (error) {
    next(error)
  }
}
