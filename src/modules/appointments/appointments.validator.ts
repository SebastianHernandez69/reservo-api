import { z } from 'zod'

// Time validation regex (HH:MM 24-hour format)
const timeRegex = /^([0-1][0-9]|2[0-3]):[0-5][0-9]$/

// Reusable time schema
const timeSchema = z.string().regex(
  timeRegex,
  'Time must be in HH:MM format (24-hour)'
)

// Date validation
const dateSchema = z.string().regex(
  /^\d{4}-\d{2}-\d{2}$/,
  'Date must be in YYYY-MM-DD format'
).refine((date) => {
  const appointmentDate = new Date(date)
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  return appointmentDate >= today
}, 'Appointment date cannot be in the past')

// Phone validation
const phoneSchema = z.string()
  .min(8, 'Phone must be at least 8 characters')
  .max(20, 'Phone must be at most 20 characters')

// Status enum
export const statusSchema = z.enum([
  'pending',
  'confirmed',
  'completed',
  'cancelled',
  'no_show'
])

export const createAppointmentSchema = z.object({
  body: z.object({
    business_id: z.string().uuid('Invalid business ID'),
    service_id: z.string().uuid('Invalid service ID'),
    appointment_date: dateSchema,
    start_time: timeSchema,
    client_name: z.string().min(2, 'Client name must be at least 2 characters').max(100),
    client_phone: phoneSchema,
    client_email: z.string().email('Invalid email format').max(255).optional().nullable(),
    client_notes: z.string().max(500).optional().nullable()
  })
})

export const updateAppointmentSchema = z.object({
  body: z.object({
    appointment_date: dateSchema.optional(),
    start_time: timeSchema.optional(),
    client_name: z.string().min(2).max(100).optional(),
    client_phone: phoneSchema.optional(),
    client_email: z.string().email().max(255).optional().nullable(),
    client_notes: z.string().max(500).optional().nullable()
  }).refine((data) => {
    // Ensure at least one field is being updated
    return Object.keys(data).length > 0
  }, 'At least one field must be provided for update')
})

export const updateStatusSchema = z.object({
  body: z.object({
    status: statusSchema,
    cancellation_reason: z.string().max(500).optional()
  }).refine((data) => {
    if (data.status === 'cancelled' && !data.cancellation_reason) {
      return false
    }
    return true
  }, {
    message: 'Cancellation reason is required when status is cancelled',
    path: ['cancellation_reason']
  })
})

export const appointmentFiltersSchema = z.object({
  query: z.object({
    business_id: z.string().uuid().optional(),
    service_id: z.string().uuid().optional(),
    status: statusSchema.optional(),
    date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
    date_from: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
    date_to: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
    page: z.string().regex(/^\d+$/).transform(Number).optional(),
    limit: z.string().regex(/^\d+$/).transform(Number).optional()
  })
})

export type CreateAppointmentDTO = z.infer<typeof createAppointmentSchema>['body']
export type UpdateAppointmentDTO = z.infer<typeof updateAppointmentSchema>['body']
export type UpdateStatusDTO = z.infer<typeof updateStatusSchema>['body']
export type AppointmentFiltersDTO = z.infer<typeof appointmentFiltersSchema>['query']
