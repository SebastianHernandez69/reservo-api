import { z } from 'zod'

export const createBlockedTimeSchema = z.object({
  body: z.object({
    business_id: z.string().uuid('Invalid business ID'),
    start_datetime: z.string().datetime('start_datetime must be a valid ISO datetime'),
    end_datetime: z.string().datetime('end_datetime must be a valid ISO datetime'),
    reason: z.string().max(255).optional()
  }).refine(
    (data) => new Date(data.start_datetime) < new Date(data.end_datetime),
    { message: 'start_datetime must be before end_datetime', path: ['end_datetime'] }
  )
})

export const blockedTimeFiltersSchema = z.object({
  query: z.object({
    business_id: z.string().uuid('Invalid business ID'),
    start_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'start_date must be YYYY-MM-DD').optional(),
    end_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'end_date must be YYYY-MM-DD').optional()
  })
})

export type CreateBlockedTimeDTO = z.infer<typeof createBlockedTimeSchema>['body']
export type BlockedTimeFiltersDTO = z.infer<typeof blockedTimeFiltersSchema>['query']
