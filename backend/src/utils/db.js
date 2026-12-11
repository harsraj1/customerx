import { db } from '../config/database.js';
import { safeJsonParse, safeJsonStringify } from './json.js';

// Re-export for convenience
export { safeJsonParse, safeJsonStringify };

export function getRow(stmt, ...params) {
  return stmt.get(...params);
}

export function getAll(stmt, ...params) {
  return stmt.all(...params);
}

export function runStmt(stmt, ...params) {
  return stmt.run(...params);
}

export function parseJsonField(row, field) {
  if (row && row[field]) {
    return safeJsonParse(row[field]);
  }
  return null;
}

export function stringifyJsonField(obj) {
  return safeJsonStringify(obj);
}

export function withTransaction(fn) {
  const transaction = db.transaction(fn);
  return transaction();
}