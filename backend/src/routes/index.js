import scenariosRoutes from '../modules/scenarios/scenarios.routes.js';
import conversationsRoutes from '../modules/conversations/conversations.routes.js';
import evaluationRoutes from '../modules/evaluation/evaluation.routes.js';
import reportsRoutes from '../modules/reports/reports.routes.js';

export function registerRoutes(app) {
  app.use('/api/scenarios', scenariosRoutes);
  app.use('/api/conversations', conversationsRoutes);
  app.use('/api/conversations', evaluationRoutes);
  app.use('/api/reports', reportsRoutes);

  // Health check
  app.get('/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
  });
}