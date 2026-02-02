import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import { authRoutes } from '@/modules/auth'
import { businessRoutes } from '@/modules/business'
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