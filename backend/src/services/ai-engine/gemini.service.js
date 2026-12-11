import { ai, GEMINI_MODEL, GEMINI_TIMEOUT_MS, generateContent, generateStructuredOutput } from '../../config/gemini.js';
import { AppError } from '../../middleware/errorHandler.js';

function parseGoogleError(message) {
  try {
    const parsed = JSON.parse(message);
    if (parsed.error) {
      return {
        code: parsed.error.code,
        message: parsed.error.message,
        status: parsed.error.status,
        reason: parsed.error.details?.find(d => d['@type']?.includes('ErrorInfo'))?.reason
      };
    }
  } catch {
    // Not a JSON string
  }
  return null;
}

function isInvalidKeyError(error) {
  const msg = error.message || String(error);
  if (msg.includes('API_KEY_INVALID') || msg.includes('API key not valid') || msg.includes('Invalid Gemini API key')) {
    return true;
  }
  if (error.code === 'API_KEY_INVALID' || error.status === 401) {
    return true;
  }
  const parsed = parseGoogleError(msg);
  if (parsed && (parsed.reason === 'API_KEY_INVALID' || parsed.status === 401 || parsed.message?.includes('API key'))) {
    return true;
  }
  return false;
}

function isQuotaError(error) {
  const msg = error.message || String(error);
  if (msg.includes('quota') || msg.includes('rate limit') || msg.includes('high demand') || error.status === 429 || error.status === 503) {
    return true;
  }
  const parsed = parseGoogleError(msg);
  if (parsed && (parsed.status === 429 || parsed.code === 429 || parsed.status === 503)) {
    return true;
  }
  return false;
}

function isTimeoutError(error) {
  return error.name === 'AbortError' || (error.message || '').includes('timeout');
}

function isModelError(error) {
  const msg = error.message || String(error);
  if (msg.includes('NOT_FOUND') || msg.includes('model') || msg.includes('Model') || error.status === 404) {
    return true;
  }
  const parsed = parseGoogleError(msg);
  if (parsed && (parsed.status === 404 || parsed.code === 404 || parsed.message?.includes('model') || parsed.message?.includes('Model'))) {
    return true;
  }
  return false;
}

export const geminiService = {
  async generateContent(prompt, config = {}) {
    try {
      const response = await generateContent(prompt, config);
      return response.text;
    } catch (error) {
      if (isTimeoutError(error)) {
        throw new AppError('GEMINI_TIMEOUT', 'AI request timed out', {}, 504);
      }
      if (isQuotaError(error)) {
        throw new AppError('QUOTA_EXCEEDED', 'AI service quota exceeded', {}, 429);
      }
      if (isInvalidKeyError(error)) {
        throw new AppError('GEMINI_INVALID_KEY', 'Invalid Gemini API key. Please configure a valid GEMINI_API_KEY in your environment.', {}, 401);
      }
      if (isModelError(error)) {
        throw new AppError('GEMINI_MODEL_ERROR', 'AI model not available. Please check the configured model name.', {}, 503);
      }
      throw new AppError('GEMINI_ERROR', 'AI service error', {}, 500);
    }
  },

  async generateStructuredOutput(schema, prompt, config = {}) {
    try {
      return await generateStructuredOutput(schema, prompt, config);
    } catch (error) {
      if (error.message?.includes('Failed to parse')) {
        throw new AppError('GEMINI_INVALID_OUTPUT', 'AI returned invalid structured output', {}, 500);
      }
      if (isInvalidKeyError(error)) {
        throw new AppError('GEMINI_INVALID_KEY', 'Invalid Gemini API key. Please configure a valid GEMINI_API_KEY in your environment.', {}, 401);
      }
      if (isQuotaError(error)) {
        throw new AppError('QUOTA_EXCEEDED', 'AI service quota exceeded', {}, 429);
      }
      if (isTimeoutError(error)) {
        throw new AppError('GEMINI_TIMEOUT', 'AI request timed out', {}, 504);
      }
      if (isModelError(error)) {
        throw new AppError('GEMINI_MODEL_ERROR', 'AI model not available. Please check the configured model name.', {}, 503);
      }
      throw error;
    }
  }
};