import { Router } from 'express'
import { BlockedTimesController } from './blocked-times.controller'
import { authMiddleware } from '@/shared/middlewares/auth.middleware'
import { validateMiddleware } from '@/shared/middlewares/validate.middleware'
import { createBlockedTimeSchema, blockedTimeFiltersSchema } from './blocked-times.validator'

const router = Router()
const controller = new BlockedTimesController()

// All routes require authentication
router.use(authMiddleware)

/**
 * @swagger
 * tags:
 *   name: Blocked Times
 *   description: Time blocking management (vacations, breaks, unavailable times)
 */

/**
 * @swagger
 * components:
 *   schemas:
 *     BlockedTime:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *           format: uuid
 *         business_id:
 *           type: string
 *           format: uuid
 *         start_datetime:
 *           type: string
 *           format: date-time
 *         end_datetime:
 *           type: string
 *           format: date-time
 *         reason:
 *           type: string
 *         created_at:
 *           type: string
 *           format: date-time
 *         updated_at:
 *           type: string
 *           format: date-time
 */

/**
 * @swagger
 * /api/blocked-times:
 *   get:
 *     summary: List blocked times for a business
 *     tags: [Blocked Times]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: business_id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Business ID
 *       - in: query
 *         name: start_date
 *         schema:
 *           type: string
 *           format: date
 *         description: Filter by start date (YYYY-MM-DD)
 *       - in: query
 *         name: end_date
 *         schema:
 *           type: string
 *           format: date
 *         description: Filter by end date (YYYY-MM-DD)
 *     responses:
 *       200:
 *         description: List of blocked times
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 statusCode:
 *                   type: integer
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/BlockedTime'
 *       403:
 *         description: Not authorized to access this business
 *   post:
 *     summary: Create a blocked time
 *     description: |
 *       Creates a new time block for the business. This prevents any appointments
 *       from being booked during this time period. Validates that the new block
 *       does not overlap with existing blocks.
 *     tags: [Blocked Times]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - business_id
 *               - start_datetime
 *               - end_datetime
 *             properties:
 *               business_id:
 *                 type: string
 *                 format: uuid
 *               start_datetime:
 *                 type: string
 *                 format: date-time
 *                 description: ISO 8601 datetime (e.g., 2025-02-10T09:00:00Z)
 *               end_datetime:
 *                 type: string
 *                 format: date-time
 *                 description: ISO 8601 datetime (must be after start_datetime)
 *               reason:
 *                 type: string
 *                 description: Optional reason for the block (e.g., "Vacation", "Lunch break")
 *     responses:
 *       201:
 *         description: Blocked time created
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 statusCode:
 *                   type: integer
 *                 data:
 *                   $ref: '#/components/schemas/BlockedTime'
 *                 message:
 *                   type: string
 *       400:
 *         description: Invalid input (start_datetime >= end_datetime)
 *       409:
 *         description: Overlaps with existing blocked time
 */
router.get('/', validateMiddleware(blockedTimeFiltersSchema), controller.listBlockedTimes)
router.post('/', validateMiddleware(createBlockedTimeSchema), controller.createBlockedTime)

/**
 * @swagger
 * /api/blocked-times/{id}:
 *   delete:
 *     summary: Delete a blocked time
 *     tags: [Blocked Times]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Blocked time ID
 *     responses:
 *       200:
 *         description: Blocked time deleted
 *       404:
 *         description: Blocked time not found
 *       403:
 *         description: Not authorized to delete this blocked time
 */
router.delete('/:id', controller.deleteBlockedTime)

export default router
