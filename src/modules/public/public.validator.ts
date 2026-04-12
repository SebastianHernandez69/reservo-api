import { z } from 'zod'

export const publicBookingSchema = z.object({
  body: z.object({
    service_id: z.string().uuid('Invalid service ID'),
    appointment_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be in YYYY-MM-DD format'),
    start_time: z.string().regex(/^\d{2}:\d{2}$/, 'Time must be in HH:MM format'),
    client_name: z.string().min(2, 'Name must be at least 2 characters').max(100),
    client_phone: z.string().min(8, 'Phone must be at least 8 characters').max(20),
    client_email: z.string().email('Invalid email format').optional().or(z.literal('')),
    client_notes: z.string().max(500).optional()
  })
})

export const cancelBookingSchema = z.object({
  body: z.object({
    reason: z.string().max(500).optional()
  })
})

export const availabilityQuerySchema = z.object({
  query: z.object({
    service_id: z.string().uuid('Invalid service ID'),
    date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be in YYYY-MM-DD format')
  })
})

export type PublicBookingDTO = z.infer<typeof publicBookingSchema>['body']
export type CancelBookingDTO = z.infer<typeof cancelBookingSchema>['body']
export type AvailabilityQueryDTO = z.infer<typeof availabilityQuerySchema>['query']
