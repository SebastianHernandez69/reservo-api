import { SupabaseClient } from '@supabase/supabase-js'

// Extend Express Request to include user from authentication
declare global {
  namespace Express {
    export interface Request {
      user?: {
        id: string
        email: string
      }
      supabase?: SupabaseClient
      accessToken?: string
    }
  }
}

export {}
