import { scenariosRepository } from './scenarios.repository.js';
import { AppError } from '../../middleware/errorHandler.js';

export const scenariosService = {
  async getAll() {
    return scenariosRepository.findAll();
  },

  async getById(id) {
    const scenario = scenariosRepository.findById(id);
    if (!scenario) {
      throw new AppError('NOT_FOUND', 'Scenario not found', { id }, 404);
    }
    return scenario;
  },

  async create(data) {
    return scenariosRepository.create(data);
  },

  async update(id, data) {
    const existing = scenariosRepository.findById(id);
    if (!existing) {
      throw new AppError('NOT_FOUND', 'Scenario not found', { id }, 404);
    }
    return scenariosRepository.update(id, data);
  },

  async delete(id) {
    const existing = scenariosRepository.findById(id);
    if (!existing) {
      throw new AppError('NOT_FOUND', 'Scenario not found', { id }, 404);
    }
    return scenariosRepository.delete(id);
  },

  async getPredefined() {
    return scenariosRepository.getPredefined();
  }
};