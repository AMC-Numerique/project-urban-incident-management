import { Response } from 'express';
import { asyncHandler } from '../../shared/middleware/asyncHandler';
import statisticsService from './statistics.service';

class StatisticsController {
  /**
   * GET /statistics/global
   * Récupérer les statistiques globales
   */
  getGlobal = asyncHandler(async (_req, res: Response) => {
    const statistics = await statisticsService.getGlobalStatistics();

    res.json({
      success: true,
      data: statistics,
    });
  });
}

export default new StatisticsController();

