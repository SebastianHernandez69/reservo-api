# Reservo Backend - Especificaciones Técnicas

## 📋 Tabla de Contenidos

1. [Estructura del Proyecto](#estructura-del-proyecto)
2. [Autenticación con Supabase](#autenticación-con-supabase)
3. [Lista de Endpoints](#lista-de-endpoints)

---

# 🏗️ Estructura del Proyecto

## Arquitectura General

**Stack Tecnológico:**
- **Runtime:** Bun
- **Framework:** Express.js
- **Base de Datos:** Supabase (PostgreSQL)
- **Lenguaje:** TypeScript
- **Validación:** Zod
- **Auth:** Supabase Auth (Frontend → Supabase directo)

## Estructura de Carpetas (Por Módulos)

```
reservo-api/
│
├── src/
│   ├── index.ts                      # Entry point - Inicia el servidor
│   ├── app.ts                        # Configuración de Express
│   │
│   ├── config/                       # Configuraciones globales
│   │   ├── database.ts              # Cliente de Supabase (anon + admin)
│   │   ├── env.ts                   # Variables de entorno validadas
│   │   └── constants.ts             # Constantes de la aplicación
│   │
│   ├── shared/                       # Código compartido entre módulos
│   │   ├── middlewares/
│   │   │   ├── auth.middleware.ts
│   │   │   ├── error.middleware.ts
│   │   │   ├── validate.middleware.ts
│   │   │   └── rate-limit.middleware.ts
│   │   │
│   │   ├── utils/
│   │   │   ├── async-handler.ts
│   │   │   ├── api-error.ts
│   │   │   ├── api-response.ts
│   │   │   ├── date-utils.ts
│   │   │   └── logger.ts
│   │   │
│   │   └── types/
│   │       ├── database.types.ts     # Auto-generado de Supabase
│   │       ├── express.d.ts
│   │       └── index.ts
│   │
│   └── modules/                      # Módulos de la aplicación (feature-based)
│       │
│       ├── auth/                     # Módulo de autenticación
│       │   ├── auth.controller.ts   # Solo /me endpoint
│       │   ├── auth.service.ts
│       │   ├── auth.routes.ts
│       │   └── index.ts
│       │
│       ├── business/                 # Módulo de negocios
│       │   ├── business.controller.ts
│       │   ├── business.service.ts
│       │   ├── business.repository.ts
│       │   ├── business.routes.ts
│       │   ├── business.validator.ts
│       │   └── index.ts
│       │
│       ├── service/                  # Módulo de servicios
│       │   ├── service.controller.ts
│       │   ├── service.service.ts
│       │   ├── service.repository.ts
│       │   ├── service.routes.ts
│       │   ├── service.validator.ts
│       │   └── index.ts
│       │
│       ├── appointment/              # Módulo de citas
│       │   ├── appointment.controller.ts
│       │   ├── appointment.service.ts
│       │   ├── appointment.repository.ts
│       │   ├── appointment.routes.ts
│       │   ├── appointment.validator.ts
│       │   └── index.ts
│       │
│       ├── business-hours/           # Módulo de horarios
│       │   ├── business-hours.controller.ts
│       │   ├── business-hours.service.ts
│       │   ├── business-hours.repository.ts
│       │   ├── business-hours.routes.ts
│       │   ├── business-hours.validator.ts
│       │   └── index.ts
│       │
│       ├── availability/             # Módulo de disponibilidad
│       │   ├── availability.controller.ts
│       │   ├── availability.service.ts
│       │   ├── availability.routes.ts
│       │   └── index.ts
│       │
│       └── public/                   # Módulo público (booking)
│           ├── public.controller.ts
│           ├── public.service.ts
│           ├── public.routes.ts
│           ├── public.validator.ts
│           └── index.ts
│
├── scripts/
│   └── generate-types.ts            # Script para generar types desde Supabase
│
├── .env.example                      # Variables de entorno de ejemplo
├── .env                              # Variables de entorno (NO subir a git)
├── .gitignore
├── package.json
├── tsconfig.json
├── bun.lockb
└── README.md
```

---

## Flujo de Datos (Capas)

```
Request
   ↓
[Routes] → Define endpoints y métodos HTTP
   ↓
[Middlewares] → Validación, autenticación
   ↓
[Controllers] → Maneja req/res, llama a services
   ↓
[Services] → Lógica de negocio
   ↓
[Repositories] → Queries a la base de datos
   ↓
[Supabase] → Base de datos PostgreSQL
   ↓
Response
```

---

## Archivos Clave

### **src/index.ts**
- Entry point de la aplicación
- Inicia el servidor Express
- Maneja señales de cierre (SIGTERM, SIGINT)

### **src/app.ts**
- Configuración de Express
- Middlewares globales (cors, helmet, json)
- Montaje de rutas
- Error handling

### **src/config/database.ts**
- Cliente de Supabase con `anon key` (público, respeta RLS)
- Cliente de Supabase con `service_role key` (admin, bypass RLS)

### **src/config/env.ts**
- Validación de variables de entorno con Zod
- Type-safe access a env vars

### **src/types/database.types.ts**
- Auto-generado desde Supabase
- Provee type-safety para todas las queries

### **src/middlewares/auth.middleware.ts**
- Verifica JWT en header `Authorization: Bearer <token>`
- Extrae user del token
- Adjunta `req.user` para uso en controllers

### **src/utils/asyncHandler.ts**
- Wrapper para funciones async que evita try-catch en cada controller
- Pasa errores automáticamente al error middleware

---

## Patrones y Convenciones

### **Naming Conventions**

**Archivos:** `kebab-case` con sufijos descriptivos
```
user.controller.ts
business.service.ts
appointment.repository.ts
business-hours.validator.ts
async-handler.ts
api-error.ts
```

**Carpetas:** `kebab-case`
```
modules/appointment/
modules/business-hours/
shared/middlewares/
```

**Clases:** `PascalCase`
```typescript
class UserController { }
class BusinessHoursService { }
class AppointmentRepository { }
```

**Funciones/variables:** `camelCase`
```typescript
const userName = "Juan"
const getBusinessHours = () => {}
const isAvailable = true
```

**Constantes:** `SCREAMING_SNAKE_CASE`
```typescript
const MAX_RETRY_ATTEMPTS = 3
const DEFAULT_TIMEZONE = "America/Tegucigalpa"
const API_BASE_URL = "http://localhost:3000"
```

**Tipos/Interfaces:** `PascalCase` con sufijo cuando sea necesario
```typescript
interface User { }
type CreateUserDTO = { }
type AppointmentStatus = 'pending' | 'confirmed'
```

**Columnas de BD:** `snake_case` (por estándar SQL)
```sql
created_at
appointment_date
business_id
```

**URLs/Rutas:** `kebab-case`
```
/api/business-hours
/api/appointments
/api/public/barberia-el-clasico
```

### **Imports**
```typescript
// Usar path aliases (configurar en tsconfig.json)
import { supabase } from '@/config/database'
import { ApiError } from '@/shared/utils/api-error'
import { AppointmentService } from '@/modules/appointment'
import { authMiddleware } from '@/shared/middlewares/auth.middleware'

// Configuración en tsconfig.json:
{
  "compilerOptions": {
    "baseUrl": "./src",
    "paths": {
      "@/*": ["./*"],
      "@/config/*": ["./config/*"],
      "@/shared/*": ["./shared/*"],
      "@/modules/*": ["./modules/*"]
    }
  }
}
```

### **Error Handling**
```typescript
// Todos los errores usan ApiError
throw new ApiError(404, 'Appointment not found')
throw new ApiError(400, 'Invalid input', validationErrors)
```

### **Response Format**
```typescript
// Éxito
{
  "success": true,
  "statusCode": 200,
  "data": { ... },
  "message": "Success"
}

// Error
{
  "success": false,
  "statusCode": 400,
  "message": "Error message",
  "errors": [ ... ] // Opcional
}
```

---

# 🔐 Autenticación con Supabase

## Conceptos Clave

### Arquitectura de Autenticación

**Reservo usa autenticación Frontend → Supabase DIRECTO:**

- ✅ **Frontend** maneja todo el flujo de auth (login, registro, logout)
- ✅ **Backend** solo valida JWT en requests protegidos
- ✅ Más simple, menos código, mejor experiencia

### ¿Por qué no pasar por el Backend?

**Ventajas de ir directo a Supabase:**
1. ✅ Menos latencia (1 request vs 2)
2. ✅ Menos código en backend
3. ✅ Más rápido de implementar
4. ✅ Arquitectura oficial de Supabase
5. ✅ RLS funciona automáticamente
6. ✅ Refresh tokens manejados por Supabase

**Cuándo SÍ usar Backend como proxy:**
- Necesitas lógica custom al registrar usuarios
- Necesitas logging detallado de auth
- Necesitas integraciones complejas con otros sistemas
- Planeas cambiar de auth provider en el futuro

**Para Reservo, directo a Supabase es la mejor opción.**

---

## Flujo Completo de Autenticación

```
┌─────────────┐                                      ┌──────────────┐
│   Frontend  │                                      │   Supabase   │
└──────┬──────┘                                      └──────┬───────┘
       │                                                    │
       │  1. signUp/signIn (email/password)                │
       │───────────────────────────────────────────────────>│
       │                                                    │
       │  2. Devuelve JWT + refresh token                  │
       │<───────────────────────────────────────────────────│
       │                                                    │
       │  3. Guarda en localStorage/cookie                 │
       │                                                    │
       │                                                    │
       │                  ┌─────────────┐                  │
       │  4. Request      │   Backend   │                  │
       │  + JWT header    └──────┬──────┘                  │
       │─────────────────────────>│                        │
       │                          │                        │
       │                          │  5. Valida JWT         │
       │                          │───────────────────────>│
       │                          │                        │
       │                          │  6. User data          │
       │                          │<───────────────────────│
       │                          │                        │
       │                          │  7. Ejecuta query      │
       │                          │  (RLS aplica auto)     │
       │                          │                        │
       │  8. Response             │                        │
       │<─────────────────────────│                        │
```

---

## Responsabilidades

### Frontend (React/Next.js)
- ✅ Registro con `supabase.auth.signUp()`
- ✅ Login con `supabase.auth.signInWithPassword()`
- ✅ Logout con `supabase.auth.signOut()`
- ✅ Forgot password con `supabase.auth.resetPasswordForEmail()`
- ✅ Guardar JWT en localStorage o cookies
- ✅ Enviar JWT en header `Authorization: Bearer <token>`
- ✅ Renovar token automáticamente (Supabase lo hace)
- ✅ OAuth social (Google, etc.) con `supabase.auth.signInWithOAuth()`

### Backend (Express + Bun)
- ✅ Recibir JWT en header `Authorization`
- ✅ Validar JWT con `supabase.auth.getUser(token)`
- ✅ Extraer `user_id` del JWT
- ✅ Adjuntar `user` al request (`req.user`)
- ✅ Las queries respetan RLS automáticamente
- ✅ Endpoint `/auth/me` para obtener datos del usuario (opcional)

---

## Implementación

### Frontend (React/Next.js)

#### Instalación
```bash
npm install @supabase/supabase-js
# o
bun add @supabase/supabase-js
```

#### Configurar Cliente Supabase

```typescript
// lib/supabase.ts
import { createClient } from '@supabase/supabase-js'
import type { Database } from '@/types/database.types'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

export const supabase = createClient<Database>(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true
  }
})
```

#### Hook de Autenticación

```typescript
// hooks/useAuth.ts
import { supabase } from '@/lib/supabase'
import { useState, useEffect } from 'react'
import type { User } from '@supabase/supabase-js'

export const useAuth = () => {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Obtener sesión inicial
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null)
      setLoading(false)
    })

    // Escuchar cambios de auth
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null)
    })

    return () => subscription.unsubscribe()
  }, [])

  const signUp = async (email: string, password: string, fullName: string) => {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: fullName
        }
      }
    })
    
    if (error) throw error
    return data
  }

  const signIn = async (email: string, password: string) => {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password
    })
    
    if (error) throw error
    return data
  }

  const signOut = async () => {
    const { error } = await supabase.auth.signOut()
    if (error) throw error
  }

  const signInWithGoogle = async () => {
    const { data, error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${window.location.origin}/auth/callback`
      }
    })
    
    if (error) throw error
    return data
  }

  const resetPassword = async (email: string) => {
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/auth/reset-password`
    })
    
    if (error) throw error
  }

  const updatePassword = async (newPassword: string) => {
    const { error } = await supabase.auth.updateUser({
      password: newPassword
    })
    
    if (error) throw error
  }

  return {
    user,
    loading,
    signUp,
    signIn,
    signOut,
    signInWithGoogle,
    resetPassword,
    updatePassword
  }
}
```

#### Ejemplo de Uso en Componentes

```typescript
// components/LoginForm.tsx
'use client'

import { useAuth } from '@/hooks/useAuth'
import { useState } from 'react'
import { useRouter } from 'next/navigation'

export function LoginForm() {
  const { signIn } = useAuth()
  const router = useRouter()
  const [error, setError] = useState('')

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setError('')
    
    const formData = new FormData(e.currentTarget)
    const email = formData.get('email') as string
    const password = formData.get('password') as string
    
    try {
      await signIn(email, password)
      router.push('/dashboard')
    } catch (err: any) {
      setError(err.message)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && <div className="text-red-500">{error}</div>}
      
      <input
        name="email"
        type="email"
        placeholder="Email"
        required
        className="w-full px-4 py-2 border rounded"
      />
      
      <input
        name="password"
        type="password"
        placeholder="Password"
        required
        className="w-full px-4 py-2 border rounded"
      />
      
      <button type="submit" className="w-full py-2 bg-blue-500 text-white rounded">
        Iniciar Sesión
      </button>
    </form>
  )
}
```

#### Hacer Requests al Backend con Token

```typescript
// lib/api.ts
import { supabase } from './supabase'

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000'

export const apiClient = {
  async request(endpoint: string, options: RequestInit = {}) {
    // Obtener token de sesión actual
    const { data: { session } } = await supabase.auth.getSession()
    
    const headers = {
      'Content-Type': 'application/json',
      ...(session?.access_token && {
        'Authorization': `Bearer ${session.access_token}`
      }),
      ...options.headers
    }

    const response = await fetch(`${API_URL}${endpoint}`, {
      ...options,
      headers
    })

    if (!response.ok) {
      const error = await response.json()
      throw new Error(error.message || 'Request failed')
    }

    return response.json()
  },

  get(endpoint: string) {
    return this.request(endpoint, { method: 'GET' })
  },

  post(endpoint: string, data: any) {
    return this.request(endpoint, {
      method: 'POST',
      body: JSON.stringify(data)
    })
  },

  patch(endpoint: string, data: any) {
    return this.request(endpoint, {
      method: 'PATCH',
      body: JSON.stringify(data)
    })
  },

  delete(endpoint: string) {
    return this.request(endpoint, { method: 'DELETE' })
  }
}

// Uso:
// const businesses = await apiClient.get('/api/businesses')
// const newBusiness = await apiClient.post('/api/businesses', { name: '...' })
```

#### Proteger Rutas (Next.js App Router)

```typescript
// middleware.ts (Next.js 13+)
import { createMiddlewareClient } from '@supabase/auth-helpers-nextjs'
import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

export async function middleware(req: NextRequest) {
  const res = NextResponse.next()
  const supabase = createMiddlewareClient({ req, res })

  const {
    data: { session },
  } = await supabase.auth.getSession()

  // Si no hay sesión y la ruta requiere auth
  if (!session && req.nextUrl.pathname.startsWith('/dashboard')) {
    return NextResponse.redirect(new URL('/login', req.url))
  }

  // Si hay sesión y está en login, redirigir a dashboard
  if (session && req.nextUrl.pathname === '/login') {
    return NextResponse.redirect(new URL('/dashboard', req.url))
  }

  return res
}

export const config = {
  matcher: ['/dashboard/:path*', '/login']
}
```

---

### Backend (Express + Bun)

### Backend (Express + Bun)

El backend SOLO valida JWT, no maneja login/registro.

#### Archivo: `src/config/database.ts`

```typescript
import { createClient } from '@supabase/supabase-js'
import type { Database } from '@/shared/types/database.types'
import { env } from './env'

// Cliente para requests con JWT del usuario (respeta RLS)
export const supabase = createClient<Database>(
  env.SUPABASE_URL,
  env.SUPABASE_ANON_KEY
)

// Cliente admin (bypass RLS) - usar SOLO cuando sea necesario
export const supabaseAdmin = createClient<Database>(
  env.SUPABASE_URL,
  env.SUPABASE_SERVICE_KEY,
  {
    auth: {
      autoRefreshToken: false,
      persistSession: false
    }
  }
)
```

#### Archivo: `src/shared/middlewares/auth.middleware.ts`

```typescript
import { Request, Response, NextFunction } from 'express'
import { supabase } from '@/config/database'
import { ApiError } from '@/shared/utils/api-error'

export interface AuthRequest extends Request {
  user?: {
    id: string
    email: string
    role?: string
  }
}

export const authMiddleware = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    // Extraer token del header
    const authHeader = req.headers.authorization
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new ApiError(401, 'No authorization token provided')
    }

    const token = authHeader.split(' ')[1]

    // Verificar token con Supabase
    const { data: { user }, error } = await supabase.auth.getUser(token)

    if (error || !user) {
      throw new ApiError(401, 'Invalid or expired token')
    }

    // Adjuntar user al request
    req.user = {
      id: user.id,
      email: user.email!,
      role: user.role
    }

    next()
  } catch (error) {
    next(error)
  }
}

// Middleware opcional: verificar que el usuario sea owner de un recurso
export const ownerMiddleware = (resourceIdParam: string = 'id') => {
  return async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const resourceId = req.params[resourceIdParam]
      const userId = req.user!.id

      // Aquí verificarías que el recurso pertenece al usuario
      // Ejemplo: business.owner_id === userId
      // Este es un ejemplo genérico, se implementa en cada módulo

      next()
    } catch (error) {
      next(error)
    }
  }
}
```

#### Archivo: `src/shared/types/express.d.ts`

```typescript
// Extender tipos de Express para incluir user
declare namespace Express {
  export interface Request {
    user?: {
      id: string
      email: string
      role?: string
    }
  }
}
```

#### Archivo: `src/modules/auth/auth.controller.ts`

```typescript
import { Response } from 'express'
import { AuthRequest } from '@/shared/middlewares/auth.middleware'
import { AuthService } from './auth.service'
import { asyncHandler } from '@/shared/utils/async-handler'
import { ApiResponse } from '@/shared/utils/api-response'

export class AuthController {
  private authService: AuthService

  constructor() {
    this.authService = new AuthService()
  }

  // Único endpoint: obtener datos del usuario autenticado
  me = asyncHandler(async (req: AuthRequest, res: Response) => {
    const userId = req.user!.id
    
    const profile = await this.authService.getProfile(userId)
    
    res.json(new ApiResponse(200, profile))
  })
}
```

#### Archivo: `src/modules/auth/auth.service.ts`

```typescript
import { supabase } from '@/config/database'
import { ApiError } from '@/shared/utils/api-error'

export class AuthService {
  async getProfile(userId: string) {
    const { data: profile, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .single()

    if (error) {
      throw new ApiError(404, 'Profile not found')
    }

    return profile
  }
}
```

#### Archivo: `src/modules/auth/auth.routes.ts`

```typescript
import { Router } from 'express'
import { AuthController } from './auth.controller'
import { authMiddleware } from '@/shared/middlewares/auth.middleware'

const router = Router()
const controller = new AuthController()

// Único endpoint de auth en el backend
router.get('/me', authMiddleware, controller.me)

export { router as authRoutes }
```

#### Archivo: `src/modules/auth/index.ts`

```typescript
export * from './auth.controller'
export * from './auth.service'
export * from './auth.routes'
```

#### Uso en Otros Módulos

```typescript
// src/modules/business/business.routes.ts
import { Router } from 'express'
import { BusinessController } from './business.controller'
import { authMiddleware } from '@/shared/middlewares/auth.middleware'
import { validate } from '@/shared/middlewares/validate.middleware'
import { createBusinessSchema } from './business.validator'

const router = Router()
const controller = new BusinessController()

// Todas las rutas de business requieren autenticación
router.use(authMiddleware)

router.get('/', controller.getMyBusinesses)
router.post('/', validate(createBusinessSchema), controller.create)
router.get('/:id', controller.getById)
router.patch('/:id', controller.update)
router.delete('/:id', controller.delete)

export { router as businessRoutes }
```

---

## Prompt para Configurar Auth con Supabase MCP

```markdown
# Configurar Autenticación en Supabase para Reservo

Necesito configurar la autenticación en mi proyecto Supabase para la aplicación **Reservo**.

## Contexto
- Proyecto: SaaS multi-tenant de reserva de turnos
- Usuarios: Dueños de negocios (pequeños comercios)
- Arquitectura: Frontend se conecta DIRECTO a Supabase Auth
- Backend: Solo valida JWT, no maneja login/registro
- No necesito autenticación de clientes finales (ellos reservan sin login)

## Configuración Requerida

### 1. Email/Password Authentication
Habilita autenticación por email y password con las siguientes configuraciones:

**Email confirmación:**
- Deshabilitar confirmación de email (para desarrollo/testing)
- En producción: habilitar y configurar template personalizado

**Site URL:**
- Desarrollo: `http://localhost:3000`
- Producción: `https://reservo.app` (actualizar cuando esté listo)

**Redirect URLs (permitidas):**
- `http://localhost:3000/**` (desarrollo)
- `https://reservo.app/**` (producción)

**Rate limiting:**
- Mantener configuración estándar de Supabase
- Email: 4 intentos por hora
- Password: 4 intentos por hora

### 2. OAuth Providers
Configurar Google OAuth:

**Google OAuth:**
- Provider: Google
- Enabled: Yes
- Client ID: (proporcionaré después)
- Client Secret: (proporcionaré después)
- Redirect URL: `https://[PROJECT_REF].supabase.co/auth/v1/callback`

**Configuración adicional:**
- Skip nonce check: No
- Request email: Yes
- Request profile: Yes

### 3. JWT Settings
Configuración del JWT:

**JWT expiration:** 
- Access token: 3600 segundos (1 hora)
- Refresh token: 2592000 segundos (30 días)

**JWT Secret:**
- Usar el generado automáticamente por Supabase
- NO cambiar manualmente

### 4. Email Templates
Configurar templates de email para mejor UX:

**Confirmation Email (cuando se habilite en producción):**
```html
<h2>Bienvenido a Reservo</h2>
<p>Hola {{ .Name }},</p>
<p>Gracias por registrarte en Reservo. Por favor confirma tu email:</p>
<p><a href="{{ .ConfirmationURL }}">Confirmar Email</a></p>
```

**Reset Password:**
```html
<h2>Restablecer Contraseña</h2>
<p>Hola,</p>
<p>Recibimos una solicitud para restablecer tu contraseña. Haz clic en el enlace:</p>
<p><a href="{{ .ConfirmationURL }}">Restablecer Contraseña</a></p>
<p>Si no solicitaste esto, ignora este email.</p>
```

**Magic Link (opcional - para futuro):**
```html
<h2>Inicia Sesión en Reservo</h2>
<p>Haz clic en el enlace para iniciar sesión:</p>
<p><a href="{{ .ConfirmationURL }}">Iniciar Sesión</a></p>
```

### 5. Auth Hooks (Opcional - para lógica custom)
Si es posible, configurar hook para crear perfil automáticamente al registrarse:

**Hook: `on_user_created`**
```sql
-- Trigger para crear perfil automáticamente
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name, created_at)
  VALUES (
    NEW.id,
    NEW.email,
    NEW.raw_user_meta_data->>'full_name',
    NOW()
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
```

### 6. Security Settings

**Password Requirements:**
- Minimum length: 8 characters
- Require uppercase: No (opcional)
- Require lowercase: No (opcional)
- Require numbers: No (opcional)
- Require special chars: No (opcional)

**Session Settings:**
- Max sessions per user: ilimitado
- Session timeout: según JWT expiration

**Additional Security:**
- Enable Captcha: No (para desarrollo), Yes (para producción)
- Enable MFA: No (por ahora, agregar en fase 2)

### 7. Verificación y Testing
Después de configurar, verifica que:

✅ Puedo crear usuarios con email/password desde el frontend
✅ Puedo hacer login y recibir access_token
✅ El JWT contiene el user_id correctamente
✅ Las políticas RLS funcionan con el JWT
✅ El auto-refresh funciona correctamente
✅ OAuth con Google funciona (si está configurado)

### 8. Crear Usuarios de Prueba

Crear estos usuarios de prueba:

**Usuario 1 (Admin/Testing):**
- Email: `test@reservo.app`
- Password: `Test123456!`
- Full name: `Usuario de Prueba`

**Usuario 2 (Demo):**
- Email: `demo@barberia.com`
- Password: `Demo123456!`
- Full name: `Barbería Demo`

## Output Esperado

Confírmame cuando:
1. ✅ La autenticación esté configurada correctamente
2. ✅ Los usuarios de prueba estén creados
3. ✅ El trigger de creación de perfil funcione
4. ✅ Puedas mostrarme:
   - Un ejemplo de JWT generado
   - Las redirect URLs configuradas
   - El estado de OAuth (habilitado/no)
5. ✅ Los templates de email estén listos

## Información del Proyecto
- Nombre: Reservo
- Tipo: Multi-tenant SaaS
- Framework Frontend: Next.js 14+
- Framework Backend: Express + Bun
- Región: (especificar si es necesario)
```

---

## Variables de Entorno Necesarias

```env
# Supabase
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_KEY=your-service-role-key

# Para generar types
SUPABASE_PROJECT_ID=your-project-id
SUPABASE_ACCESS_TOKEN=your-service-role-key

# Server
PORT=3000
NODE_ENV=development

# JWT (Supabase lo maneja automáticamente, pero por si acaso)
JWT_SECRET=your-jwt-secret (Supabase lo provee)
```

---

## Testing de Auth

### Desde el Frontend (React/Next.js)

```typescript
// Registro
const { data, error } = await supabase.auth.signUp({
  email: 'test@reservo.app',
  password: 'Test123456!',
  options: {
    data: { full_name: 'Test User' }
  }
})

console.log('Access Token:', data.session?.access_token)

// Login
const { data, error } = await supabase.auth.signInWithPassword({
  email: 'test@reservo.app',
  password: 'Test123456!'
})

// Usar el token en requests al backend
const token = data.session.access_token

const response = await fetch('http://localhost:3000/api/businesses', {
  headers: {
    'Authorization': `Bearer ${token}`
  }
})
```

### Con cURL (después de obtener token)

```bash
# 1. Obtener token desde el frontend primero
# (Supabase devuelve el token al hacer login)

# 2. Verificar token con endpoint /auth/me
curl -X GET http://localhost:3000/api/auth/me \
  -H "Authorization: Bearer eyJhbGci..."

# 3. Usar token en otros endpoints
curl -X GET http://localhost:3000/api/businesses \
  -H "Authorization: Bearer eyJhbGci..."
```

### Verificar JWT

```typescript
// El JWT de Supabase contiene:
{
  "aud": "authenticated",
  "exp": 1706745600,
  "iat": 1706742000,
  "sub": "user-uuid-here",  // ← Este es el user_id
  "email": "test@reservo.app",
  "phone": "",
  "app_metadata": {
    "provider": "email",
    "providers": ["email"]
  },
  "user_metadata": {
    "full_name": "Test User"
  },
  "role": "authenticated"
}
```

---

# 📡 Lista de Endpoints

## Estructura Base de URLs

```
Base URL: http://localhost:3000/api
```

---

## 1️⃣ Autenticación (`/api/auth`)

**IMPORTANTE:** El frontend maneja toda la autenticación directamente con Supabase. El backend solo tiene un endpoint auxiliar.

| Método | Endpoint | Auth | Descripción |
|--------|----------|------|-------------|
| GET | `/auth/me` | Sí | Obtener perfil del usuario actual |

**Nota:** Login, registro, logout, reset password, etc. se hacen desde el frontend usando `@supabase/supabase-js` directamente.

### Detalles

#### GET `/auth/me`
```typescript
Headers:
Authorization: Bearer <token>

Response (200):
{
  "success": true,
  "data": {
    "id": "uuid",
    "email": "juan@example.com",
    "full_name": "Juan Pérez",
    "avatar_url": "https://...",
    "created_at": "2025-01-31T...",
    "updated_at": "2025-01-31T..."
  }
}
```

---

### Autenticación en el Frontend

El frontend usa directamente el SDK de Supabase:

```typescript
import { supabase } from '@/lib/supabase'

// REGISTRO
const { data, error } = await supabase.auth.signUp({
  email: 'user@example.com',
  password: 'SecurePass123!',
  options: {
    data: {
      full_name: 'Juan Pérez'
    }
  }
})

// LOGIN
const { data, error } = await supabase.auth.signInWithPassword({
  email: 'user@example.com',
  password: 'SecurePass123!'
})

// LOGOUT
const { error } = await supabase.auth.signOut()

// FORGOT PASSWORD
const { error } = await supabase.auth.resetPasswordForEmail(
  'user@example.com',
  { redirectTo: 'https://reservo.app/reset-password' }
)

// UPDATE PASSWORD
const { error } = await supabase.auth.updateUser({
  password: 'NewSecurePass123!'
})

// GOOGLE OAUTH
const { data, error } = await supabase.auth.signInWithOAuth({
  provider: 'google',
  options: {
    redirectTo: 'https://reservo.app/auth/callback'
  }
})
```

---

### Validaciones de Auth

El backend valida automáticamente el JWT en todas las rutas protegidas:

```typescript
// Rutas protegidas requieren header:
Authorization: Bearer <access_token>

// El middleware extrae el user:
req.user = {
  id: "uuid",
  email: "user@example.com",
  role: "authenticated"
}
```

---

## 2️⃣ Negocios (`/api/businesses`)

| Método | Endpoint | Auth | Descripción |
|--------|----------|------|-------------|
| GET | `/businesses` | Sí | Obtener negocios del usuario |
| POST | `/businesses` | Sí | Crear nuevo negocio |
| GET | `/businesses/:id` | Sí | Obtener negocio por ID |
| PATCH | `/businesses/:id` | Sí | Actualizar negocio |
| DELETE | `/businesses/:id` | Sí | Eliminar negocio (soft delete) |
| GET | `/businesses/:id/stats` | Sí | Estadísticas del negocio |

### Detalles

#### POST `/businesses`
```typescript
Request:
{
  "name": "Barbería El Clásico",
  "slug": "barberia-el-clasico",
  "description": "La mejor barbería de la ciudad",
  "phone": "+504 9999-9999",
  "email": "info@barberia.com",
  "address": "Calle Principal #123",
  "timezone": "America/Tegucigalpa",
  "currency": "HNL"
}

Response (201):
{
  "success": true,
  "statusCode": 201,
  "data": {
    "id": "uuid",
    "owner_id": "uuid",
    "name": "Barbería El Clásico",
    "slug": "barberia-el-clasico",
    ...
  },
  "message": "Business created successfully"
}

Validaciones:
- name: requerido, 3-100 caracteres
- slug: requerido, único, formato kebab-case
- phone: formato válido
- email: formato email válido
- timezone: timezone válido (ej: America/Tegucigalpa)
```

#### GET `/businesses/:id/stats`
```typescript
Response (200):
{
  "success": true,
  "data": {
    "total_appointments": 150,
    "appointments_today": 8,
    "appointments_upcoming": 23,
    "total_services": 5,
    "completion_rate": 92.5,
    "cancellation_rate": 7.5
  }
}
```

---

## 3️⃣ Servicios (`/api/services`)

| Método | Endpoint | Auth | Descripción |
|--------|----------|------|-------------|
| GET | `/services` | Sí | Obtener servicios del negocio |
| POST | `/services` | Sí | Crear nuevo servicio |
| GET | `/services/:id` | Sí | Obtener servicio por ID |
| PATCH | `/services/:id` | Sí | Actualizar servicio |
| DELETE | `/services/:id` | Sí | Eliminar servicio (soft delete) |
| PATCH | `/services/reorder` | Sí | Reordenar servicios |

### Detalles

#### GET `/services?business_id=uuid`
```typescript
Query Params:
- business_id (requerido): UUID del negocio

Response (200):
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "business_id": "uuid",
      "name": "Corte de cabello",
      "description": "Corte clásico o moderno",
      "duration_minutes": 30,
      "price": 15.00,
      "is_active": true,
      "buffer_time_minutes": 5,
      "display_order": 1
    }
  ]
}
```

#### POST `/services`
```typescript
Request:
{
  "business_id": "uuid",
  "name": "Corte de cabello",
  "description": "Corte clásico o moderno",
  "duration_minutes": 30,
  "price": 15.00,
  "buffer_time_minutes": 5
}

Response (201):
{
  "success": true,
  "statusCode": 201,
  "data": { ... },
  "message": "Service created successfully"
}

Validaciones:
- name: requerido, 3-100 caracteres
- duration_minutes: 5-480 (5 min a 8 horas)
- price: opcional, >= 0
- buffer_time_minutes: opcional, >= 0
```

---

## 4️⃣ Horarios de Atención (`/api/business-hours`)

| Método | Endpoint | Auth | Descripción |
|--------|----------|------|-------------|
| GET | `/business-hours` | Sí | Obtener horarios del negocio |
| PUT | `/business-hours` | Sí | Actualizar todos los horarios |
| PATCH | `/business-hours/:day` | Sí | Actualizar un día específico |

### Detalles

#### GET `/business-hours?business_id=uuid`
```typescript
Response (200):
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "business_id": "uuid",
      "day_of_week": 1, // 0=Domingo, 1=Lunes, ..., 6=Sábado
      "is_open": true,
      "open_time": "09:00",
      "close_time": "18:00"
    },
    // ... resto de días
  ]
}
```

#### PUT `/business-hours`
```typescript
Request:
{
  "business_id": "uuid",
  "hours": [
    { "day_of_week": 0, "is_open": false, "open_time": "09:00", "close_time": "18:00" },
    { "day_of_week": 1, "is_open": true, "open_time": "09:00", "close_time": "18:00" },
    { "day_of_week": 2, "is_open": true, "open_time": "09:00", "close_time": "18:00" },
    { "day_of_week": 3, "is_open": true, "open_time": "09:00", "close_time": "18:00" },
    { "day_of_week": 4, "is_open": true, "open_time": "09:00", "close_time": "18:00" },
    { "day_of_week": 5, "is_open": true, "open_time": "09:00", "close_time": "18:00" },
    { "day_of_week": 6, "is_open": true, "open_time": "09:00", "close_time": "14:00" }
  ]
}

Response (200):
{
  "success": true,
  "data": [ ... ],
  "message": "Business hours updated successfully"
}

Validaciones:
- Debe incluir los 7 días de la semana (0-6)
- open_time < close_time
- Formato de tiempo: "HH:MM"
```

---

## 5️⃣ Citas/Turnos (`/api/appointments`)

| Método | Endpoint | Auth | Descripción |
|--------|----------|------|-------------|
| GET | `/appointments` | Sí | Listar citas del negocio |
| GET | `/appointments/:id` | Sí | Obtener cita por ID |
| POST | `/appointments` | Sí | Crear cita (admin) |
| PATCH | `/appointments/:id` | Sí | Actualizar cita |
| PATCH | `/appointments/:id/status` | Sí | Cambiar estado de cita |
| DELETE | `/appointments/:id` | Sí | Cancelar cita (admin) |

### Detalles

#### GET `/appointments?business_id=uuid&date=2025-02-01&status=pending`
```typescript
Query Params:
- business_id (requerido): UUID del negocio
- date (opcional): YYYY-MM-DD
- status (opcional): pending | confirmed | completed | cancelled | no_show
- start_date (opcional): YYYY-MM-DD (rango inicial)
- end_date (opcional): YYYY-MM-DD (rango final)

Response (200):
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "business_id": "uuid",
      "service_id": "uuid",
      "appointment_date": "2025-02-01",
      "start_time": "09:00",
      "end_time": "09:30",
      "client_name": "María González",
      "client_phone": "+504 9999-8888",
      "client_email": "maria@example.com",
      "client_notes": "Preferencia por estilo moderno",
      "status": "confirmed",
      "created_at": "2025-01-31T...",
      "service": {
        "name": "Corte de cabello",
        "duration_minutes": 30
      }
    }
  ]
}
```

#### PATCH `/appointments/:id/status`
```typescript
Request:
{
  "status": "completed" | "confirmed" | "cancelled" | "no_show"
}

Response (200):
{
  "success": true,
  "data": { ... },
  "message": "Appointment status updated"
}
```

---

## 6️⃣ Disponibilidad (`/api/availability`)

| Método | Endpoint | Auth | Descripción |
|--------|----------|------|-------------|
| GET | `/availability/slots` | No | Obtener horarios disponibles |

### Detalles

#### GET `/availability/slots?business_id=uuid&service_id=uuid&date=2025-02-01`
```typescript
Query Params:
- business_id (requerido)
- service_id (requerido)
- date (requerido): YYYY-MM-DD

Response (200):
{
  "success": true,
  "data": {
    "date": "2025-02-01",
    "service": {
      "id": "uuid",
      "name": "Corte de cabello",
      "duration_minutes": 30
    },
    "slots": [
      { "time": "09:00", "available": true },
      { "time": "09:30", "available": false },
      { "time": "10:00", "available": true },
      { "time": "10:30", "available": true },
      ...
    ]
  }
}

Lógica:
- Consulta business_hours para ver si está abierto
- Consulta appointments existentes para marcar ocupados
- Consulta blocked_times para marcar bloqueados
- Genera slots cada [duration + buffer] minutos
```

---

## 7️⃣ Booking Público (`/api/public`)

Endpoints accesibles sin autenticación para que clientes reserven.

| Método | Endpoint | Auth | Descripción |
|--------|----------|------|-------------|
| GET | `/public/:slug` | No | Info pública del negocio |
| GET | `/public/:slug/services` | No | Servicios disponibles |
| GET | `/public/:slug/availability` | No | Horarios disponibles |
| POST | `/public/:slug/book` | No | Crear reserva pública |
| POST | `/public/cancel/:token` | No | Cancelar reserva con token |

### Detalles

#### GET `/public/:slug`
```typescript
Response (200):
{
  "success": true,
  "data": {
    "business": {
      "id": "uuid",
      "name": "Barbería El Clásico",
      "description": "La mejor barbería de la ciudad",
      "logo_url": "https://...",
      "phone": "+504 9999-9999",
      "address": "Calle Principal #123"
    }
  }
}
```

#### POST `/public/:slug/book`
```typescript
Request:
{
  "service_id": "uuid",
  "appointment_date": "2025-02-01",
  "start_time": "09:00",
  "client_name": "María González",
  "client_phone": "+504 9999-8888",
  "client_email": "maria@example.com",
  "client_notes": "Preferencia por estilo moderno"
}

Response (201):
{
  "success": true,
  "statusCode": 201,
  "data": {
    "appointment": {
      "id": "uuid",
      "appointment_date": "2025-02-01",
      "start_time": "09:00",
      "end_time": "09:30",
      "status": "pending",
      ...
    },
    "cancellation_url": "https://reservo.app/cancel/abc123token"
  },
  "message": "Appointment booked successfully"
}

Validaciones:
- Verificar que el slot esté disponible
- Verificar que el negocio esté activo
- Verificar que el servicio esté activo
- Validar formato de teléfono/email
```

#### POST `/public/cancel/:token`
```typescript
Request:
{
  "reason": "No puedo asistir" // opcional
}

Response (200):
{
  "success": true,
  "message": "Appointment cancelled successfully"
}

Validaciones:
- Token debe ser válido
- La cita no puede estar ya cancelada o completada
```

---

## 8️⃣ Bloqueos de Tiempo (`/api/blocked-times`)

| Método | Endpoint | Auth | Descripción |
|--------|----------|------|-------------|
| GET | `/blocked-times` | Sí | Listar bloqueos |
| POST | `/blocked-times` | Sí | Crear bloqueo |
| DELETE | `/blocked-times/:id` | Sí | Eliminar bloqueo |

### Detalles

#### POST `/blocked-times`
```typescript
Request:
{
  "business_id": "uuid",
  "start_datetime": "2025-02-10T09:00:00Z",
  "end_datetime": "2025-02-10T12:00:00Z",
  "reason": "Reunión de equipo"
}

Response (201):
{
  "success": true,
  "data": { ... },
  "message": "Time blocked successfully"
}
```

---

## Resumen de Requerimientos por Endpoint

### Validaciones Globales
- Todos los UUIDs deben ser válidos
- Fechas en formato ISO 8601 o YYYY-MM-DD
- Tiempos en formato HH:MM
- Emails en formato válido
- Teléfonos con mínimo 8 caracteres

### Headers Requeridos
```
Content-Type: application/json
Authorization: Bearer <token> (para rutas protegidas)
```

### Rate Limiting (Recomendado)
- Rutas públicas: 100 requests/15min por IP
- Rutas autenticadas: 1000 requests/15min por usuario

### CORS
- Permitir origins: `http://localhost:3000`, `https://tu-dominio.com`
- Métodos: GET, POST, PATCH, DELETE, OPTIONS
- Headers: Authorization, Content-Type

---

## Códigos de Estado HTTP

| Código | Uso |
|--------|-----|
| 200 | Éxito (GET, PATCH, DELETE) |
| 201 | Recurso creado (POST) |
| 400 | Bad request (validación fallida) |
| 401 | No autenticado |
| 403 | No autorizado (no es owner del recurso) |
| 404 | Recurso no encontrado |
| 409 | Conflicto (ej: slug duplicado, horario ocupado) |
| 422 | Entidad no procesable (validación de negocio) |
| 500 | Error interno del servidor |

---

## Próximos Pasos

1. **Implementar endpoints en orden de prioridad:**
   - Auth (login/register)
   - Businesses (CRUD)
   - Services (CRUD)
   - Business Hours (CRUD)
   - Public booking flow
   - Appointments (admin)
   - Availability
   - Blocked times

2. **Testing:**
   - Crear collection de Postman/Thunder Client
   - Tests unitarios con Bun test
   - Tests de integración

3. **Documentación:**
   - Swagger/OpenAPI
   - README con ejemplos de uso

4. **Deploy:**
   - Railway, Render o Vercel
   - CI/CD con GitHub Actions
