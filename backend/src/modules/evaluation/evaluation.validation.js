import { z } from 'zod';

export const evaluateConversationSchema = z.object({});

export const conversationParamsSchema = z.object({
  id: z.string().transform(val => parseInt(val, 10)).refine(val => !isNaN(val) && val > 0, 'Invalid conversation ID')
});