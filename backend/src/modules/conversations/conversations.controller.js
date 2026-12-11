import { conversationsService } from './conversations.service.js';

export const conversationsController = {
  async start(req, res) {
    const conversation = await conversationsService.start(req.body);
    res.status(201).json({ conversation });
  },

  async sendMessage(req, res) {
    const conversation = await conversationsService.sendMessage(req.params.id, req.body.message);
    res.json({ conversation });
  },

  async end(req, res) {
    const conversation = await conversationsService.end(req.params.id);
    res.json({ conversation });
  },

  async get(req, res) {
    const conversation = await conversationsService.getById(req.params.id);
    res.json({ conversation });
  },

  async list(req, res) {
    const result = await conversationsService.list(req.query);
    res.json(result);
  }
};