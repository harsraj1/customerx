import { z } from 'zod';

export const createScenarioSchema = z.object({
  name: z.string().min(1).max(100),
  company: z.string().min(1).max(100),
  product: z.string().min(1).max(100),
  complaint: z.string().min(1).max(500),
  scenario_data: z.record(z.unknown()).optional(),
  persona: z.enum(['polite', 'frustrated', 'persistent']),
  difficulty: z.enum(['easy', 'medium', 'hard']),
  objective: z.string().min(1).max(200),
  acceptance_criteria: z.string().max(500).optional(),
  test_policy: z.string().max(500).optional()
});

export const scenarioParamsSchema = z.object({
  id: z.string().transform(val => parseInt(val, 10)).refine(val => !isNaN(val) && val > 0, 'Invalid scenario ID')
});

export const listScenariosQuerySchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(50).default(20)
});