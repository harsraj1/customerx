import { env } from '../config/env.js';

export class AppError extends Error {
  constructor(code, message, details = {}, statusCode = 400) {
    super(message);
    this.code = code;
    this.details = details;
    this.statusCode = statusCode;
    this.name = 'AppError';
  }
}

export function errorHandler(err, req, res, next) {
  console.error(`[ERROR] ${req.method} ${req.path}:`, err.message);

  if (err instanceof AppError) {
    return res.status(err.statusCode).json({
      error: {
        code: err.code,
        message: err.message,
        details: err.details
      }
    });
  }

  if (err.name === 'ZodError') {
    return res.status(400).json({
      error: {
        code: 'VALIDATION_ERROR',
        message: 'Invalid request data',
        details: err.flatten().fieldErrors
      }
    });
  }

  if (err.code === 'ECONNREFUSED' || err.code === 'ENOTFOUND') {
    return res.status(503).json({
      error: {
        code: 'SERVICE_UNAVAILABLE',
        message: 'Unable to connect to external service',
        details: {}
      }
    });
  }

  if (err.message?.includes('quota') || err.message?.includes('rate limit')) {
    return res.status(429).json({
      error: {
        code: 'QUOTA_EXCEEDED',
        message: 'AI service quota exceeded. Please try again later.',
        details: {}
      }
    });
  }

  if (err.name === 'AbortError' || err.message?.includes('timeout')) {
    return res.status(504).json({
      error: {
        code: 'GEMINI_TIMEOUT',
        message: 'AI service request timed out',
        details: {}
      }
    });
  }

  const statusCode = err.statusCode || 500;
  const message = env.NODE_ENV === 'production' ? 'Internal server error' : err.message;

  res.status(statusCode).json({
    error: {
      code: 'INTERNAL_ERROR',
      message,
      details: env.NODE_ENV === 'development' ? { stack: err.stack } : {}
    }
  });
}

export function notFoundHandler(req, res) {
  res.status(404).json({
    error: {
      code: 'NOT_FOUND',
      message: `Route ${req.method} ${req.path} not found`,
      details: {}
    }
  });
}