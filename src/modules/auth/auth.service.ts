import { supabaseAdmin } from '@/config/database'
import { ApiError } from '@/shared/utils/api-error'

/**
 * Auth Service
 * Handles authentication-related business logic
 */
export class AuthService {
  /**
   * Get user profile by user ID
   */
  async getProfile(userId: string) {
    const { data: user, error } = await supabaseAdmin.auth.admin.getUserById(userId)

    if (error || !user) {
      throw new ApiError(404, 'User not found')
    }

    // Return sanitized user data
    return {
      id: user.user.id,
      email: user.user.email,
      created_at: user.user.created_at,
      user_metadata: user.user.user_metadata,
      last_sign_in_at: user.user.last_sign_in_at
    }
  }
}
