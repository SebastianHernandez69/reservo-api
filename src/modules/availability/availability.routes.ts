import { Router } from 'express'
import { AvailabilityController } from './availability.controller'

const router = Router()
const controller = new AvailabilityController()

/**
 * @swagger
 * tags:
 *   name: Availability
 *   description: Time slot availability endpoints
 */

/**
 * @swagger
 * /api/availability/slots:
 *   get:
 *     summary: Get available time slots
 *     description: |
 *       Returns available time slots for a specific service on a specific date.
 *       
 *       **IMPORTANT**: Uses single-employee model - availability is calculated per business,
 *       not per service. If the business has any appointment at a time, that slot is
 *       unavailable for ALL services.
 *     tags: [Availability]
 *     parameters:
 *       - in: query
 *         name: business_id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: UUID of the business
 *       - in: query
 *         name: service_id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: UUID of the service (determines slot duration and interval)
 *       - in: query
 *         name: date
 *         required: true
 *         schema:
 *           type: string
 *           format: date
 *         description: Date in YYYY-MM-DD format
 *     responses:
 *       200:
 *         description: Available slots returned successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 statusCode:
 *                   type: integer
 *                   example: 200
 *                 data:
 *                   type: object
 *                   properties:
 *                     date:
 *                       type: string
 *                       format: date
 *                     service:
 *                       type: object
 *                       properties:
 *                         id:
 *                           type: string
 *                         name:
 *                           type: string
 *                         duration_minutes:
 *                           type: integer
 *                         buffer_time_minutes:
 *                           type: integer
 *                     slots:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           time:
 *                             type: string
 *                             example: "09:00"
 *                           available:
 *                             type: boolean
 *       400:
 *         description: Missing or invalid parameters
 *       404:
 *         description: Service not found
 */
router.get('/slots', controller.getSlots)

export default router
