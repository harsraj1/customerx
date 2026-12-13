import { safeJsonParse, safeJsonStringify } from './json.js';

// Re-export for convenience
export { safeJsonParse, safeJsonStringify };

// Transaction support using Turso
// Note: Turso supports transactions via BEGIN/COMMIT in SQL
// Actual transaction handling should be done via SQL in the executeSql function
export async function withTransaction(fn) {
  try {
    return await fn();
  } catch (error) {
    console.error('? Transaction error:', error.message);
    throw error;
  }
}
