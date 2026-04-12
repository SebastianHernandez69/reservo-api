import { z } from 'zod'

// Time validation regex (HH:MM 24-hour format)
const timeRegex = /^([0-1][0-9]|2[0-3]):[0-5][0-9]$/

// Reusable time schema
const timeSchema = z.string().regex(
  timeRegex,
  'Time must be in HH:MM format (24-hour)'
)

// Single Business Hour Schema (without business_id, as it's separate context)
const businessHourSchema = z.object({
  day_of_week: z.number().int().min(0).max(6, 'Day must be between 0 (Sunday) and 6 (Saturday)'),
  is_open: z.boolean().nullable().default(true),
  open_time: timeSchema,
  close_time: timeSchema
}).refine((data) => {
  const [openHour = 0, openMin = 0] = data.open_time.split(':').map(Number)
  const [closeHour = 0, closeMin = 0] = data.close_time.split(':').map(Number)
  
  const openMinutes = openHour * 60 + openMin
  const closeMinutes = closeHour * 60 + closeMin
  
  return closeMinutes > openMinutes
}, {
  message: 'close_time must be after open_time',
  path: ['close_time']
})

// Schema for bulk update (PUT)
export const bulkUpdateBusinessHoursSchema = z.object({
  body: z.object({
    business_id: z.string().uuid('Invalid business ID format'),
    hours: z.array(businessHourSchema)
      .length(7, 'Must provide hours for exactly 7 days')
      .refine((hours) => {
        const days = hours.map(h => h.day_of_week)
        const uniqueDays = new Set(days)
        return uniqueDays.size === 7
      }, 'Duplicate days are not allowed')
      .refine((hours) => {
        // Ensure all days 0-6 are present
        const days = new Set(hours.map(h => h.day_of_week))
        for (let i = 0; i <= 6; i++) {
          if (!days.has(i)) return false
        }
        return true
      }, 'Must provide hours for all days (0-6)')
  })
})

// Schema for single day update (PATCH)
export const patchBusinessHourSchema = z.object({
  body: z.object({
    is_open: z.boolean().nullable().optional(),
    open_time: timeSchema.optional(),
    close_time: timeSchema.optional()
  }).refine((data) => {
    // If both times are provided, validate order
    if (data.open_time && data.close_time) {
      const [openHour = 0, openMin = 0] = data.open_time.split(':').map(Number)
      const [closeHour = 0, closeMin = 0] = data.close_time.split(':').map(Number)
      return (closeHour * 60 + closeMin) > (openHour * 60 + openMin)
    }
    return true
  }, {
    message: 'close_time must be after open_time',
    path: ['close_time']
  })
})

export type CreateBusinessHourDTO = z.infer<typeof businessHourSchema>
export type BulkUpdateBusinessHoursDTO = z.infer<typeof bulkUpdateBusinessHoursSchema>['body']
export type UpdateBusinessHourDTO = z.infer<typeof patchBusinessHourSchema>['body']

