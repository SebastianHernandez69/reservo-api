import { Router } from 'express'
import { PublicController } from './public.controller'
import { validateMiddleware } from '@/shared/middlewares/validate.middleware'
import { publicBookingSchema, cancelBookingSchema } from './public.validator'

const router = Router()
const controller = new PublicController()

/**
 * @swagger
 * tags:
 *   name: Public
 *   description: Public booking endpoints (no authentication required)
 */

/**
 * @swagger
 * /api/public/{slug}:
 *   get:
 *     summary: Get public business information
 *     tags: [Public]
 *     parameters:
 *       - in: path
 *         name: slug
 *         required: true
 *         schema:
 *           type: string
 *         description: Business URL slug
 *     responses:
 *       200:
 *         description: Business information
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   type: object
 *                   properties:
 *                     business:
 *                       type: object
 *                       properties:
 *                         id:
 *                           type: string
 *                         name:
 *                           type: string
 *                         description:
 *                           type: string
 *                         logo_url:
 *                           type: string
 *                         phone:
 *                           type: string
 *                         address:
 *                           type: string
 *       404:
 *         description: Business not found
 */
router.get('/:slug', controller.getBusiness)

/**
 * @swagger
 * /api/public/{slug}/services:
 *   get:
 *     summary: Get available services for a business
 *     tags: [Public]
 *     parameters:
 *       - in: path
 *         name: slug
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: List of active services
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
 *                     type: object
 *                     properties:
 *                       id:
 *                         type: string
 *                       name:
 *                         type: string
 *                       description:
 *                         type: string
 *                       duration_minutes:
 *                         type: integer
 *                       price:
 *                         type: number
 *                       display_order:
 *                         type: integer
 */
router.get('/:slug/services', controller.getServices)

/**
 * @swagger
 * /api/public/{slug}/availability:
 *   get:
 *     summary: Get available time slots
 *     description: |
 *       Returns available time slots for a specific service on a date.
 *       Uses single-employee model - slots blocked by ANY service affect ALL services.
 *     tags: [Public]
 *     parameters:
 *       - in: path
 *         name: slug
 *         required: true
 *         schema:
 *           type: string
 *       - in: query
 *         name: service_id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *       - in: query
 *         name: date
 *         required: true
 *         schema:
 *           type: string
 *           format: date
 *     responses:
 *       200:
 *         description: Available slots
 */
router.get('/:slug/availability', controller.getAvailability)

/**
 * @swagger
 * /api/public/{slug}/book:
 *   post:
 *     summary: Create a public booking
 *     description: |
 *       Creates an appointment. Validates slot availability against ALL business appointments
 *       (single-employee model). Returns a cancellation URL with token.
 *     tags: [Public]
 *     parameters:
 *       - in: path
 *         name: slug
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - service_id
 *               - appointment_date
 *               - start_time
 *               - client_name
 *               - client_phone
 *             properties:
 *               service_id:
 *                 type: string
 *                 format: uuid
 *               appointment_date:
 *                 type: string
 *                 format: date
 *                 description: YYYY-MM-DD
 *               start_time:
 *                 type: string
 *                 description: HH:MM format
 *               client_name:
 *                 type: string
 *               client_phone:
 *                 type: string
 *               client_email:
 *                 type: string
 *               client_notes:
 *                 type: string
 *     responses:
 *       201:
 *         description: Appointment created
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
 *                   type: object
 *                   properties:
 *                     appointment:
 *                       type: object
 *                     cancellation_url:
 *                       type: string
 *                 message:
 *                   type: string
 *       409:
 *         description: Time slot not available
 */
router.post('/:slug/book', validateMiddleware(publicBookingSchema), controller.createBooking)

/**
 * @swagger
 * /api/public/cancel/{token}:
 *   post:
 *     summary: Cancel an appointment using cancellation token
 *     tags: [Public]
 *     parameters:
 *       - in: path
 *         name: token
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               reason:
 *                 type: string
 *                 description: Optional cancellation reason
 *     responses:
 *       200:
 *         description: Appointment cancelled
 *       404:
 *         description: Invalid token
 *       422:
 *         description: Appointment already cancelled or completed
 */
router.post('/cancel/:token', validateMiddleware(cancelBookingSchema), controller.cancelBooking)

export default router
