import { z } from 'zod'

export const createBusinessSchema = z.object({
  body: z.object({
    name: z.string().min(3).max(100),
    slug: z.string().min(3).max(100).optional(), // Optional, auto-generated if missing
    description: z.string().optional(),
    logo_url: z.string().url().optional(),
    phone: z.string().optional(),
    email: z.string().email().optional(),
    address: z.string().optional(),
    currency: z.string().length(3).optional(), // ISO 4217
    timezone: z.string().optional(),
  })
})

export const updateBusinessSchema = z.object({
  params: z.object({
    id: z.string().uuid()
  }),
  body: z.object({
    name: z.string().min(3).max(100).optional(),
    slug: z.string().min(3).max(100).optional(),
    description: z.string().optional(),
    logo_url: z.string().url().optional(),
    phone: z.string().optional(),
    email: z.string().email().optional(),
    address: z.string().optional(),
    currency: z.string().length(3).optional(),
    timezone: z.string().optional(),
    is_active: z.boolean().optional(),
  })
})

export type CreateBusinessDTO = z.infer<typeof createBusinessSchema>['body']
export type UpdateBusinessDTO = z.infer<typeof updateBusinessSchema>['body']
