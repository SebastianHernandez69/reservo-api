import { Router } from 'express'
import { AuthController } from './auth.controller'
import { authMiddleware } from '@/shared/middlewares/auth.middleware'

const router = Router()
const controller = new AuthController()

/**
 * Auth Routes
 * Only GET /me endpoint - all other auth is handled by frontend directly with Supabase
 *
/**
 * @swagger
 * tags:
 *   name: Auth
 *   description: Authentication related endpoints
 */

/**
 * @swagger
 * /api/auth/me:
 *   get:
 *     summary: Get current user profile
 *     tags: [Auth]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: User profile retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 statusCode:
 *                   type: number
 *                   example: 200
 *                 data:
 *                   type: object
 *                   properties:
 *                     id:
 *                       type: string
 *                       format: uuid
 *                     email:
 *                       type: string
 *                       format: email
 *                     role:
 *                       type: string
 *                 message:
 *                   type: string
 *       401:
 *         description: Unauthorized
 */
router.get('/me', authMiddleware, controller.getProfile)


export { router as authRoutes }
