import { scenariosService } from './scenarios.service.js';

export const scenariosController = {
  async list(req, res) {
    const scenarios = await scenariosService.getAll();
    res.json({ scenarios });
  },

  async get(req, res) {
    const scenario = await scenariosService.getById(req.params.id);
    res.json({ scenario });
  },

  async create(req, res) {
    const scenario = await scenariosService.create(req.body);
    res.status(201).json({ scenario });
  },

  async update(req, res) {
    const scenario = await scenariosService.update(req.params.id, req.body);
    res.json({ scenario });
  },

  async delete(req, res) {
    await scenariosService.delete(req.params.id);
    res.status(204).send();
  },

  async getPredefined(req, res) {
    const scenarios = await scenariosService.getPredefined();
    res.json({ scenarios });
  }
};