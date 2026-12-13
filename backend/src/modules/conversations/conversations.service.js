import { conversationsRepository } from './conversations.repository.js';
import { scenariosRepository } from '../scenarios/scenarios.repository.js';
import { customerEngine } from '../../services/ai-engine/customer.engine.js';
import { AppError } from '../../middleware/errorHandler.js';
import { env } from '../../config/env.js';
import { withTransaction } from '../../utils/db.js';

export const conversationsService = {
  async start(data) {
    const scenario = await scenariosRepository.findById(data.scenario_id);
    if (!scenario) {
      throw new AppError('NOT_FOUND', 'Scenario not found', { scenario_id: data.scenario_id }, 404);
    }

    const initialState = customerEngine.buildInitialState(scenario, data.persona, data.difficulty, null);

    // Generate opening message
    const openingMessage = await customerEngine.generateOpeningMessage(scenario, data.persona, data.difficulty);

    return withTransaction(async () => {
      // Create conversation
      const conversation = await conversationsRepository.create({
        scenario_id: data.scenario_id,
        status: 'active',
        turn_count: 0,
        state_json: initialState,
        objective_achieved: false
      });

      // Add customer opening message
      const updatedState = { ...initialState, conversation: { ...initialState.conversation, id: conversation.id } };
      await conversationsRepository.update(conversation.id, { state_json: updatedState });
      await conversationsRepository.addMessage(conversation.id, 'customer', openingMessage);

      return conversationsRepository.getWithMessages(conversation.id);
    });
  },

  async sendMessage(conversationId, agentMessage) {
    const conversation = await conversationsRepository.findById(conversationId);
    if (!conversation) {
      throw new AppError('NOT_FOUND', 'Conversation not found', { id: conversationId }, 404);
    }

    if (conversation.status !== 'active') {
      throw new AppError('CONVERSATION_ENDED', 'Conversation is not active', { status: conversation.status }, 400);
    }

    const state = conversation.state_json;
    if (!state) {
      throw new AppError('INVALID_STATE', 'Conversation state is missing', {}, 500);
    }

    // Check turn limit
    if (state.conversation.turnCount >= env.MAX_TURNS) {
      throw new AppError('TURN_LIMIT', `Maximum turns (${env.MAX_TURNS}) reached`, { turnCount: state.conversation.turnCount }, 400);
    }

    const scenario = await scenariosRepository.findById(conversation.scenario_id);
    if (!scenario) {
      throw new AppError('NOT_FOUND', 'Scenario not found', {}, 500);
    }

    const history = await conversationsRepository.getMessages(conversationId);

    // Generate customer response
    const { message: customerMessage, stateUpdates } = await customerEngine.generateResponse(
      scenario,
      state,
      history,
      agentMessage,
      state.customer.personality,
      'medium' // difficulty stored in state ideally
    );

    // Update state
    const newState = customerEngine.updateState(state, stateUpdates, agentMessage);

    // Check end conditions
    const endReasons = customerEngine.checkEndConditions(newState, env.MAX_TURNS);
    if (endReasons.length > 0) {
      newState.conversation.status = endReasons.includes('objective_achieved') ? 'completed' : 'ended';
    }

    return withTransaction(async () => {
      await conversationsRepository.addMessage(conversationId, 'agent', agentMessage);
      await conversationsRepository.update(conversationId, {
        turn_count: newState.conversation.turnCount,
        state_json: newState,
        objective_achieved: newState.objective.completed ? 1 : 0,
        status: newState.conversation.status,
        ended_at: newState.conversation.status !== 'active' ? new Date().toISOString() : null
      });

      await conversationsRepository.addMessage(conversationId, 'customer', customerMessage);

      return conversationsRepository.getWithMessages(conversationId);
    });
  },

  async end(conversationId) {
    const conversation = await conversationsRepository.findById(conversationId);
    if (!conversation) {
      throw new AppError('NOT_FOUND', 'Conversation not found', { id: conversationId }, 404);
    }

    await conversationsRepository.update(conversationId, {
      status: 'ended',
      ended_at: new Date().toISOString()
    });

    return conversationsRepository.getWithMessages(conversationId);
  },

  async getById(id) {
    const conversation = await conversationsRepository.getWithMessages(id);
    if (!conversation) {
      throw new AppError('NOT_FOUND', 'Conversation not found', { id }, 404);
    }
    return conversation;
  },

  async list(filters = {}) {
    const limit = filters.limit || 20;
    const page = filters.page || 1;
    const offset = (page - 1) * limit;

    const [conversations, total, stats] = await Promise.all([
      conversationsRepository.findAll({ ...filters, limit, offset }),
      conversationsRepository.countAll(filters),
      conversationsRepository.countByStatus()
    ]);

    return {
      conversations,
      pagination: { page, limit, total, pages: Math.ceil(total / limit) },
      stats
    };
  }
};