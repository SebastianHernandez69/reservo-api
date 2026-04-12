import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import { authRoutes } from '@/modules/auth'
import { businessRoutes } from '@/modules/business'
import serviceRoutes from '@/modules/service'
import businessHoursRoutes from '@/modules/business-hours'
import appointmentsRoutes from '@/modules/appointments'
import { availabilityRoutes } from '@/modules/availability'
import { publicRoutes } from '@/modules/public'
import { blockedTimesRoutes } from '@/modules/blocked-times'
import { errorMiddleware } from '@/shared/middlewares/error.middleware'

import swaggerUi from 'swagger-ui-express'
import { swaggerSpec } from './config/swagger'

const app = express()

// Security middleware
app.use(helmet())
app.use(cors())

// Body parser middleware
app.use(express.json())
app.use(express.urlencoded({ extended: true }))

// Health check endpoint (public)
app.get('/health', (_req, res) => {
  res.json({ 
    status: 'ok',
    timestamp: new Date().toISOString()
  })
})

// Swagger UI
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec))

// API Routes
app.use('/api/auth', authRoutes)
app.use('/api/businesses', businessRoutes)
app.use('/api/services', serviceRoutes)
app.use('/api/business-hours', businessHoursRoutes)
app.use('/api/appointments', appointmentsRoutes)
app.use('/api/availability', availabilityRoutes)
app.use('/api/public', publicRoutes)
app.use('/api/blocked-times', blockedTimesRoutes)

// 404 handler for undefined routes
app.use((_req, res) => {
  res.status(404).json({
    success: false,
    statusCode: 404,
    message: 'Route not found'
  })
})

// Global error handler (must be last)
app.use(errorMiddleware)

export default app