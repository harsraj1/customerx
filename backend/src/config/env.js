import { z } from 'zod';

const envSchema = z.object({
  GEMINI_API_KEY: z.string().min(1, 'GEMINI_API_KEY is required'),
  GEMINI_MODEL: z.string().default('gemini-1.5-flash'),
  PORT: z.coerce.number().default(5000),
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  FRONTEND_URL: z.string().url().default('http://localhost:5173'),
  MAX_TURNS: z.coerce.number().default(20),
  GEMINI_TIMEOUT_MS: z.coerce.number().default(30000),
  // Turso (optional for local development with fallback)
  LIBSQL_CONNECTION_URL: z.string().url().optional(),
  LIBSQL_AUTH_TOKEN: z.string().optional(),
});

export const env = envSchema.parse(process.env);