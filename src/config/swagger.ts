import swaggerJsdoc from 'swagger-jsdoc'
import type { Options } from 'swagger-jsdoc'
import { env } from './env'

const options: Options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Reservo API',
      version: '1.0.0',
      description: 'API documentation for Reservo backend application',
      contact: {
        name: 'Reservo Team',
        url: 'https://reservo.app'
      }
    },
    servers: [
      {
        url: `http://localhost:${env.PORT}`,
        description: 'Local Development Server'
      }
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
          description: 'Enter your Supabase JWT access token'
        }
      }
    },
    security: [
      {
        bearerAuth: []
      }
    ]
  },
  apis: ['./src/modules/**/*.routes.ts', './src/shared/utils/api-response.ts']
}

export const swaggerSpec = swaggerJsdoc(options)
