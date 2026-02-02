/**
 * Custom API Error class
 * Extends Error to include HTTP status code and optional validation errors
 */
export class ApiError extends Error {
  public statusCode: number
  public errors?: any[]

  constructor(statusCode: number, message: string, errors?: any[]) {
    super(message)
    this.name = 'ApiError'
    this.statusCode = statusCode
    this.errors = errors

    // Maintains proper stack trace for where error was thrown (V8 only)
    if (Error.captureStackTrace) {
      Error.captureStackTrace(this, this.constructor)
    }
  }
}
