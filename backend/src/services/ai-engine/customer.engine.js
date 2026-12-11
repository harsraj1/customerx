import { geminiService } from './gemini.service.js';
import { buildCustomerOpeningPrompt, buildCustomerResponsePrompt } from './prompt.builder.js';
import { AppError } from '../../middleware/errorHandler.js';
import { safeJsonParse } from '../../utils/json.js';

const CUSTOMER_RESPONSE_SCHEMA = {
  type: 'object',
  properties: {
    message: { type: 'string' },
    stateUpdates: {
      type: 'object',
      properties: {
        objectiveCompleted: { type: 'boolean' },
        disclosedFacts: { type: 'object' },
        patienceChange: { type: 'integer', minimum: -2, maximum: 2 },
        agentCommitments: { type: 'array', items: { type: 'string' } }
      }
    }
  },
  required: ['message', 'stateUpdates']
};

export class CustomerEngine {
  async generateOpeningMessage(scenario, persona, difficulty) {
    const prompt = buildCustomerOpeningPrompt(scenario, persona, difficulty);
    const response = await geminiService.generateContent(prompt, {
      config: { temperature: 0.7, maxOutputTokens: 200 }
    });

    if (!response || response.trim().length === 0) {
      throw new AppError('GEMINI_EMPTY_RESPONSE', 'AI customer generated empty opening message', {}, 500);
    }

    return response.trim();
  }

  async generateResponse(scenario, state, history, agentMessage, persona, difficulty) {
    const prompt = buildCustomerResponsePrompt(scenario, persona, difficulty, state, history, agentMessage);

    try {
      const result = await geminiService.generateStructuredOutput(
        CUSTOMER_RESPONSE_SCHEMA,
        prompt,
        { config: { temperature: 0.7, maxOutputTokens: 300 } }
      );

      if (!result.message || result.message.trim().length === 0) {
        throw new AppError('GEMINI_EMPTY_RESPONSE', 'AI customer generated empty response', {}, 500);
      }

      return {
        message: result.message.trim(),
        stateUpdates: result.stateUpdates || {}
      };
    } catch (error) {
      // Fallback for invalid structured output or other non-fatal errors
      if (error instanceof AppError && error.code === 'GEMINI_INVALID_OUTPUT') {
        // Fall through to fallback
      } else if (error instanceof AppError) {
        throw error;
      }

      // Fallback: try unstructured generation
      const fallbackPrompt = prompt + '\n\nRespond naturally as the customer. Return only your message.';
      const response = await geminiService.generateContent(fallbackPrompt, {
        config: { temperature: 0.7, maxOutputTokens: 300 }
      });

      return {
        message: response.trim(),
        stateUpdates: {}
      };
    }
  }

  updateState(currentState, stateUpdates, agentMessage) {
    const newState = JSON.parse(JSON.stringify(currentState));

    // Update turn count
    newState.conversation.turnCount += 1;

    // Update objective
    if (stateUpdates.objectiveCompleted) {
      newState.objective.completed = true;
      newState.conversation.status = 'completed';
    }

    // Update disclosed facts
    if (stateUpdates.disclosedFacts) {
      newState.disclosedFacts = { ...newState.disclosedFacts, ...stateUpdates.disclosedFacts };
    }

    // Update patience
    if (typeof stateUpdates.patienceChange === 'number') {
      newState.customer.patience = Math.max(0, Math.min(5, newState.customer.patience + stateUpdates.patienceChange));
    }

    // Update agent commitments
    if (stateUpdates.agentCommitments) {
      newState.agentCommitments = [...(newState.agentCommitments || []), ...stateUpdates.agentCommitments];
    }

    return newState;
  }

  buildInitialState(scenario, persona, difficulty, conversationId) {
    return {
      customer: {
        name: this.getCustomerName(persona),
        personality: persona,
        patience: this.getInitialPatience(difficulty)
      },
      scenario: {
        product: scenario.product,
        problem: scenario.complaint,
        ...safeJsonParse(scenario.scenario_data, {})
      },
      objective: {
        primary: scenario.objective,
        completed: false
      },
      conversation: {
        turnCount: 0,
        status: 'active',
        id: conversationId
      },
      disclosedFacts: {},
      agentCommitments: []
    };
  }

  getCustomerName(persona) {
    const names = {
      polite: 'Rahul',
      frustrated: 'Priya',
      persistent: 'Amit'
    };
    return names[persona] || 'Customer';
  }

  getInitialPatience(difficulty) {
    const patience = { easy: 5, medium: 3, hard: 2 };
    return patience[difficulty] || 3;
  }

  checkEndConditions(state, maxTurns) {
    const reasons = [];

    if (state.objective.completed) {
      reasons.push('objective_achieved');
    }

    if (state.conversation.turnCount >= maxTurns) {
      reasons.push('turn_limit');
    }

    if (state.customer.patience <= 0) {
      reasons.push('patience_exhausted');
    }

    if (state.conversation.status === 'ended') {
      reasons.push('user_ended');
    }

    return reasons;
  }
}

export const customerEngine = new CustomerEngine();