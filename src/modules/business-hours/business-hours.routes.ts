import { Router } from 'express'
import { BusinessHoursController } from './business-hours.controller'
import { authMiddleware } from '@/shared/middlewares/auth.middleware'
import { validateMiddleware } from '@/shared/middlewares/validate.middleware'
import { 
  bulkUpdateBusinessHoursSchema, 
  patchBusinessHourSchema 
} from './business-hours.validator'

const router = Router()
const controller = new BusinessHoursController()

// All routes require authentication
router.use(authMiddleware)

/**
 * @swagger
 * tags:
 *   name: BusinessHours
 *   description: Start managing business hours
 */

/**
 * @swagger
 * components:
 *   schemas:
 *     BusinessHour:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *           format: uuid
 *         business_id:
 *           type: string
 *           format: uuid
 *         day_of_week:
 *           type: integer
 *           minimum: 0
 *           maximum: 6
 *         is_open:
 *           type: boolean
 *         open_time:
 *           type: string
 *           pattern: '^([0-1][0-9]|2[0-3]):[0-5][0-9]$'
 *         close_time:
 *           type: string
 *           pattern: '^([0-1][0-9]|2[0-3]):[0-5][0-9]$'
 *         created_at:
 *           type: string
 *           format: date-time
 *         updated_at:
 *           type: string
 *           format: date-time
 */

/**
 * @swagger
 * /api/business-hours:
 *   get:
 *     summary: Get all business hours for a business
 *     tags: [BusinessHours]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: business_id
 *         schema:
 *           type: string
 *           format: uuid
 *         required: true
 *         description: Business ID
 *     responses:
 *       200:
 *         description: List of business hours (7 days)
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/BusinessHour'
 *   put:
 *     summary: Update all business hours (7 days)
 *     tags: [BusinessHours]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [business_id, hours]
 *             properties:
 *               business_id:
 *                 type: string
 *                 format: uuid
 *               hours:
 *                 type: array
 *                 items:
 *                   type: object
 *                   required: [day_of_week, open_time, close_time]
 *                   properties:
 *                     day_of_week:
 *                       type: integer
 *                     is_open:
 *                       type: boolean
 *                     open_time:
 *                       type: string
 *                     close_time:
 *                       type: string
 *     responses:
 *       200:
 *         description: Business hours updated
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/BusinessHour'
 */
router.get('/', controller.getHours)
router.put('/', validateMiddleware(bulkUpdateBusinessHoursSchema), controller.updateAllHours)

/**
 * @swagger
 * /api/business-hours/{day}:
 *   patch:
 *     summary: Update hours for a specific day
 *     tags: [BusinessHours]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: day
 *         schema:
 *           type: integer
 *           minimum: 0
 *           maximum: 6
 *         required: true
 *         description: Day of week (0=Sunday, 6=Saturday)
 *       - in: query
 *         name: business_id
 *         schema:
 *           type: string
 *           format: uuid
 *         required: true
 *         description: Business ID
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               is_open:
 *                 type: boolean
 *               open_time:
 *                 type: string
 *               close_time:
 *                 type: string
 *     responses:
 *       200:
 *         description: Business hour updated
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   $ref: '#/components/schemas/BusinessHour'
 */
router.patch('/:day', validateMiddleware(patchBusinessHourSchema), controller.updateSingleDay)

export default router
