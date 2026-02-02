import type { Request, Response, NextFunction } from 'express'
import type { AnyZodObject } from 'zod'
import { ApiError } from '@/shared/utils/api-error'

/**
 * Middleware factory for Zod validation
 * Validates request body, query, and params against a Zod schema
 */
export const validateMiddleware = (schema: AnyZodObject) => 
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      await schema.parseAsync({
        body: req.body,
        query: req.query,
        params: req.params,
      })
      next()
    } catch (error: any) {
      // Format Zod errors
      if (error.issues) {
        const validationErrors = error.issues.map((issue: any) => ({
          path: issue.path.join('.'),
          message: issue.message
        }))
        next(new ApiError(400, 'Validation failed', validationErrors))
      } else {
        next(error)
      }
    }
  }
