import { Router } from 'express'
import { ServiceController } from './service.controller'
import { authMiddleware } from '@/shared/middlewares/auth.middleware'
import { validateMiddleware } from '@/shared/middlewares/validate.middleware'
import { 
  createServiceSchema, 
  updateServiceSchema, 
  businessIdQuerySchema 
} from './service.validator'

const router = Router()
const serviceController = new ServiceController()

// All routes require authentication
router.use(authMiddleware)


/**
 * @swagger
 * tags:
 *   name: Services
 *   description: Service management endpoints
 */

/**
 * @swagger
 * components:
 *   schemas:
 *     Service:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *           format: uuid
 *         business_id:
 *           type: string
 *           format: uuid
 *         name:
 *           type: string
 *         description:
 *           type: string
 *         duration_minutes:
 *           type: integer
 *         price:
 *           type: number
 *         buffer_time_minutes:
 *           type: integer
 *         is_active:
 *           type: boolean
 *         display_order:
 *           type: integer
 *         created_at:
 *           type: string
 *           format: date-time
 *         updated_at:
 *           type: string
 *           format: date-time
 */

/**
 * @swagger
 * /api/services:
 *   post:
 *     summary: Create a new service
 *     tags: [Services]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [business_id, name, duration_minutes]
 *             properties:
 *               business_id:
 *                 type: string
 *                 format: uuid
 *               name:
 *                 type: string
 *               description:
 *                 type: string
 *               duration_minutes:
 *                 type: integer
 *               price:
 *                 type: number
 *               buffer_time_minutes:
 *                 type: integer
 *               display_order:
 *                 type: integer
 *     responses:
 *       201:
 *         description: Service created
 *   get:
 *     summary: Get all services for a business
 *     tags: [Services]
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
 *         description: List of services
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
 *                     $ref: '#/components/schemas/Service'
 */
router.post(
  '/',
  validateMiddleware(createServiceSchema),
  serviceController.create
)

router.get(
  '/',
  validateMiddleware(businessIdQuerySchema),
  serviceController.getAll
)

/**
 * @swagger
 * /api/services/{id}:
 *   get:
 *     summary: Get service by ID
 *     tags: [Services]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: string
 *           format: uuid
 *         required: true
 *         description: Service ID
 *     responses:
 *       200:
 *         description: Service details
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   $ref: '#/components/schemas/Service'
 *   patch:
 *     summary: Update service
 *     tags: [Services]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: string
 *           format: uuid
 *         required: true
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *               description:
 *                 type: string
 *               duration_minutes:
 *                 type: integer
 *               price:
 *                 type: number
 *               buffer_time_minutes:
 *                 type: integer
 *               is_active:
 *                 type: boolean
 *               display_order:
 *                 type: integer
 *     responses:
 *       200:
 *         description: Service updated
 *   delete:
 *     summary: Soft delete service
 *     tags: [Services]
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
 *         description: Service deleted
 */
router.get(
  '/:id',
  serviceController.getById
)

router.patch(
  '/:id',
  validateMiddleware(updateServiceSchema),
  serviceController.update
)

router.delete(
  '/:id',
  serviceController.delete
)

export default router
