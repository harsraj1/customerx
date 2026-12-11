import { GoogleGenAI } from '@google/genai';
import { env } from './env.js';

export const ai = new GoogleGenAI({
  apiKey: env.GEMINI_API_KEY
});

export const GEMINI_MODEL = env.GEMINI_MODEL;
export const GEMINI_TIMEOUT_MS = env.GEMINI_TIMEOUT_MS;

export async function generateContent(prompt, config = {}) {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), GEMINI_TIMEOUT_MS);

  try {
    const response = await ai.models.generateContent({
      model: GEMINI_MODEL,
      contents: prompt,
      ...config
    }, { signal: controller.signal });

    return response;
  } catch (error) {
    // Normalize Google API errors
    const message = error.message || String(error);
    if (message.includes('API key not valid') || message.includes('API_KEY_INVALID')) {
      const err = new Error('Invalid Gemini API key');
      err.code = 'API_KEY_INVALID';
      err.status = 401;
      throw err;
    }
    if (message.includes('quota') || message.includes('rate limit') || error.status === 429) {
      const err = new Error('Quota exceeded');
      err.code = 'QUOTA_EXCEEDED';
      err.status = 429;
      throw err;
    }
    throw error;
  } finally {
    clearTimeout(timeoutId);
  }
}

export async function generateStructuredOutput(schema, prompt, config = {}) {
  const response = await generateContent(prompt, {
    ...config,
    config: {
      ...config.config,
      responseMimeType: 'application/json',
      responseSchema: schema
    }
  });

  const text = response.text;
  if (!text) {
    throw new Error('Empty response from Gemini');
  }

  try {
    return JSON.parse(text);
  } catch (e) {
    throw new Error(`Failed to parse Gemini response as JSON: ${e.message}`);
  }
}