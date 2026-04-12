import { Router } from 'express'
import { AppointmentsController } from './appointments.controller'
import { authMiddleware } from '@/shared/middlewares/auth.middleware'
import { validateMiddleware } from '@/shared/middlewares/validate.middleware'
import { 
  createAppointmentSchema, 
  updateAppointmentSchema, 
  updateStatusSchema,
  appointmentFiltersSchema
} from './appointments.validator'

const router = Router()
const controller = new AppointmentsController()

// All routes require authentication
router.use(authMiddleware)

/**
 * @swagger
 * tags:
 *   name: Appointments
 *   description: Appointment management endpoints
 */

/**
 * @swagger
 * components:
 *   schemas:
 *     Appointment:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *           format: uuid
 *         business_id:
 *           type: string
 *           format: uuid
 *         service_id:
 *           type: string
 *           format: uuid
 *         appointment_date:
 *           type: string
 *           format: date
 *         start_time:
 *           type: string
 *         end_time:
 *           type: string
 *         status:
 *           type: string
 *           enum: [pending, confirmed, completed, cancelled, no_show]
 *         client_name:
 *           type: string
 *         client_phone:
 *           type: string
 *         client_email:
 *           type: string
 *         client_notes:
 *           type: string
 *         cancellation_token:
 *           type: string
 *         cancellation_reason:
 *           type: string
 *         cancelled_at:
 *           type: string
 *           format: date-time
 *         created_at:
 *           type: string
 *           format: date-time
 */

/**
 * @swagger
 * /api/appointments:
 *   get:
 *     summary: List appointments
 *     tags: [Appointments]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: business_id
 *         schema:
 *           type: string
 *           format: uuid
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [pending, confirmed, completed, cancelled, no_show]
 *       - in: query
 *         name: date
 *         schema:
 *           type: string
 *           format: date
 *     responses:
 *       200:
 *         description: List of appointments
 *   post:
 *     summary: Create appointment
 *     tags: [Appointments]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [business_id, service_id, appointment_date, start_time, client_name, client_phone]
 *             properties:
 *               business_id: 
 *                 type: string
 *                 format: uuid
 *               service_id:
 *                 type: string
 *                 format: uuid
 *               appointment_date:
 *                 type: string
 *                 format: date
 *               start_time:
 *                 type: string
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
 */
router.get('/', validateMiddleware(appointmentFiltersSchema), controller.listAppointments)
router.post('/', validateMiddleware(createAppointmentSchema), controller.createAppointment)

/**
 * @swagger
 * /api/appointments/{id}:
 *   get:
 *     summary: Get appointment details
 *     tags: [Appointments]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: string
 *           format: uuid
 *         required: true
 *     responses:
 *       200:
 *         description: Appointment details
 *   patch:
 *     summary: Update appointment (reschedule, client info)
 *     tags: [Appointments]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               appointment_date: 
 *                 type: string
 *               start_time:
 *                 type: string
 *               client_name:
 *                 type: string
 *               client_phone:
 *                 type: string
 *               client_email:
 *                 type: string
 *               client_notes:
 *                 type: string
 *     responses:
 *       200:
 *         description: Appointment updated
 *   delete:
 *     summary: Delete appointment (soft delete)
 *     tags: [Appointments]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *     responses:
 *       200:
 *         description: Appointment deleted
 */
router.get('/:id', controller.getAppointment)
router.patch('/:id', validateMiddleware(updateAppointmentSchema), controller.updateAppointment)
router.delete('/:id', controller.deleteAppointment)

/**
 * @swagger
 * /api/appointments/{id}/status:
 *   patch:
 *     summary: Update appointment status
 *     tags: [Appointments]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [status]
 *             properties:
 *               status:
 *                 type: string
 *                 enum: [pending, confirmed, completed, cancelled, no_show]
 *               cancellation_reason:
 *                 type: string
 *     responses:
 *       200:
 *         description: Status updated
 */
router.patch('/:id/status', validateMiddleware(updateStatusSchema), controller.updateStatus)

export default router
