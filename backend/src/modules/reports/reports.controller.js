import { reportsService } from './reports.service.js';

export const reportsController = {
  async getReport(req, res) {
    const report = await reportsService.getReport(req.params.id);
    if (!report) {
      return res.status(404).json({
        error: { code: 'NOT_FOUND', message: 'Report not found', details: {} }
      });
    }
    res.json({ report });
  }
};