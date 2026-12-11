import { geminiService } from './gemini.service.js';
import { getEvaluationSchema, buildEvaluatorPrompt } from './prompt.builder.js';
import { AppError } from '../../middleware/errorHandler.js';
import { z } from 'zod';

const EvaluationOutputSchema = z.object({
  overallScore: z.number().int().min(0).max(100),
  objectiveAchieved: z.boolean(),
  scores: z.object({
    issueUnderstanding: z.number().int().min(0).max(100),
    communication: z.number().int().min(0).max(100),
    professionalism: z.number().int().min(0).max(100),
    resolution: z.number().int().min(0).max(100),
    policyCompliance: z.number().int().min(0).max(100)
  }),
  strengths: z.array(z.string()),
  improvements: z.array(z.string()),
  summary: z.string(),
  evidence: z.array(z.object({
    dimension: z.string(),
    quote: z.string(),
    interpretation: z.string()
  }))
});

const RUBRIC = `
DIMENSION DEFINITIONS:
1. Issue Understanding (0-100): How well did the agent comprehend the customer's complaint, context, and underlying need?
   - 90-100: Demonstrates complete understanding, references specific details
   - 70-89: Good understanding, minor gaps
   - 50-69: Partial understanding, missed key details
   - Below 50: Failed to understand core issue

2. Communication (0-100): Clarity, relevance, and structure of agent responses
   - 90-100: Clear, concise, well-structured, empathetic tone
   - 70-89: Clear with minor issues
   - 50-69: Unclear or rambling at times
   - Below 50: Confusing, unprofessional, or dismissive

3. Professionalism (0-100): Respect, empathy, and appropriateness
   - 90-100: Highly professional, empathetic, de-escalates well
   - 70-89: Professional with minor lapses
   - 50-69: Somewhat dismissive or robotic
   - Below 50: Rude, argumentative, or unprofessional

4. Resolution Effectiveness (0-100): Did the agent provide a useful solution?
   - 90-100: Fully resolved per acceptance criteria
   - 70-89: Good progress, minor gaps
   - 50-69: Partial solution, significant gaps
   - Below 50: No meaningful solution offered

5. Policy Compliance (0-100): Adherence to supplied company policies
   - 90-100: Fully compliant, references policy appropriately
   - 70-89: Mostly compliant
   - 50-69: Some policy violations
   - Below 50: Significant policy violations
`;

export class EvaluatorEngine {
  async evaluateConversation(scenario, transcript) {
    const prompt = buildEvaluatorPrompt(scenario, transcript, RUBRIC, scenario.test_policy);

    const result = await geminiService.generateStructuredOutput(
      getEvaluationSchema(),
      prompt,
      { config: { temperature: 0.3, maxOutputTokens: 1500 } }
    );

    const validated = EvaluationOutputSchema.parse(result);
    return validated;
  }

  calculateOverallScore(scores) {
    const weights = {
      issueUnderstanding: 0.2,
      communication: 0.2,
      professionalism: 0.15,
      resolution: 0.3,
      policyCompliance: 0.15
    };

    let weightedSum = 0;
    let totalWeight = 0;

    for (const [dimension, weight] of Object.entries(weights)) {
      if (scores[dimension] !== undefined) {
        weightedSum += scores[dimension] * weight;
        totalWeight += weight;
      }
    }

    return totalWeight > 0 ? Math.round(weightedSum / totalWeight) : 0;
  }

  validateEvaluation(report) {
    // Ensure overall score matches calculated
    const calculated = this.calculateOverallScore(report.scores);
    if (Math.abs(report.overallScore - calculated) > 5) {
      report.overallScore = calculated;
    }

    // Clamp all scores
    for (const key of Object.keys(report.scores)) {
      report.scores[key] = Math.max(0, Math.min(100, report.scores[key]));
    }
    report.overallScore = Math.max(0, Math.min(100, report.overallScore));

    return report;
  }
}

export const evaluatorEngine = new EvaluatorEngine();