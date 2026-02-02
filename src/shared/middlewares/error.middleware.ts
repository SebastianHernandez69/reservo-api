import type { Request, Response, NextFunction } from 'express'
import { ApiError } from '@/shared/utils/api-error'
import { ApiResponse } from '@/shared/utils/api-response'
import { env } from '@/config/env'

/**
 * Global error handling middleware
 * Catches all errors and formats them into standardized API responses
 */
export const errorMiddleware = (
  err: Error | ApiError,
  req: Request,
  res: Response,
  next: NextFunction
) => {
  // Default error values
  let statusCode = 500
  let message = 'Internal server error'
  let errors: any[] | undefined

  // Handle ApiError instances
  if (err instanceof ApiError) {
    statusCode = err.statusCode
    message = err.message
    errors = err.errors
  } else if (err instanceof Error) {
    // Handle standard errors
    message = err.message
  }

  // Log errors in development
  if (env.NODE_ENV === 'development') {
    console.error('❌ Error:', {
      statusCode,
      message,
      errors,
      stack: err.stack
    })
  }

  // Send error response
  res.status(statusCode).json({
    success: false,
    statusCode,
    message,
    ...(errors && { errors }),
    ...(env.NODE_ENV === 'development' && { stack: err.stack })
  })
}
