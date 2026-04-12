import { z } from 'zod'

export const createServiceSchema = z.object({
  body: z.object({
    business_id: z.string().uuid('Invalid business ID format'),
    name: z.string()
      .min(3, 'Name must be at least 3 characters')
      .max(100, 'Name must not exceed 100 characters'),
    description: z.string()
      .max(500, 'Description must not exceed 500 characters')
      .optional(),
    duration_minutes: z.number()
      .int('Duration must be an integer')
      .min(5, 'Duration must be at least 5 minutes')
      .max(480, 'Duration must not exceed 480 minutes'),
    price: z.number()
      .nonnegative('Price must be non-negative')
      .optional(),
    buffer_time_minutes: z.number()
      .int('Buffer time must be an integer')
      .nonnegative('Buffer time must be non-negative')
      .default(0)
      .optional(),
    display_order: z.number()
      .int('Display order must be an integer')
      .nonnegative('Display order must be non-negative')
      .optional()
  })
})

export const updateServiceSchema = z.object({
  body: z.object({
    name: z.string()
      .min(3, 'Name must be at least 3 characters')
      .max(100, 'Name must not exceed 100 characters')
      .optional(),
    description: z.string()
      .max(500, 'Description must not exceed 500 characters')
      .optional(),
    duration_minutes: z.number()
      .int('Duration must be an integer')
      .min(5, 'Duration must be at least 5 minutes')
      .max(480, 'Duration must not exceed 480 minutes')
      .optional(),
    price: z.number()
      .nonnegative('Price must be non-negative')
      .optional(),
    buffer_time_minutes: z.number()
      .int('Buffer time must be an integer')
      .nonnegative('Buffer time must be non-negative')
      .optional(),
    is_active: z.boolean().optional(),
    display_order: z.number()
      .int('Display order must be an integer')
      .nonnegative('Display order must be non-negative')
      .optional()
  }).refine(data => Object.keys(data).length > 0, {
    message: 'At least one field must be provided for update'
  })
})

export const businessIdQuerySchema = z.object({
  query: z.object({
    business_id: z.string().uuid('Invalid business ID format')
  })
})

export type CreateServiceDTO = z.infer<typeof createServiceSchema>['body']
export type UpdateServiceDTO = z.infer<typeof updateServiceSchema>['body']
