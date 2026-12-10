import { Request, Response } from 'express';
import { AuthRequest } from '../middleware/auth.middleware';
import { asyncHandler } from '../middleware/error.middleware';
import { AnalyticsService } from '../services/analytics.service';
import { AssessmentService } from '../services/assessment.service';
import { ExperimentModel } from '../models';
import { recordAuditLog } from '../utils/audit';

export class AnalyticsController {
  static getStudentAnalytics = asyncHandler(async (req: Request, res: Response) => {
    const days = Math.min(365, Math.max(1, Number(req.query.days) || 30));
    const data = await AnalyticsService.getStudentAnalytics(req.params.studentId, days);
    res.status(200).json(data);
  });

  static getExperimentComparison = asyncHandler(async (req: Request, res: Response) => {
    const includeDemo = req.query.includeDemo !== 'false';
    const data = await AnalyticsService.getResearchExperimentComparison(includeDemo);
    res.status(200).json(data);
  });

  static createExperiment = asyncHandler(async (req: AuthRequest, res: Response) => {
    const doc = await ExperimentModel.create({
      ...req.body,
      isDemoData: false,
      createdByUserId: req.user?.id || null,
    });
    await recordAuditLog({
      actorUserId: req.user?.id || null,
      actorRole: req.user?.role || 'RESEARCHER',
      action: 'EXPERIMENT_CREATED',
      targetCollection: 'experiments',
      targetId: doc._id.toString(),
      metadata: { name: doc.name },
    });
    res.status(201).json(doc);
  });

  static submitAssessment = asyncHandler(async (req: Request, res: Response) => {
    const result = await AssessmentService.submitAssessment(req.body);
    res.status(201).json(result);
  });

  static getTeacherDashboard = asyncHandler(async (req: Request, res: Response) => {
    const days = Math.min(365, Math.max(1, Number(req.query.days) || 30));
    const dashboard = await AnalyticsService.getTeacherCohortDashboard(days);
    res.status(200).json(dashboard);
  });

  static exportTeacherReport = asyncHandler(async (req: AuthRequest, res: Response) => {
    const days = Math.min(365, Math.max(1, Number(req.query.days) || 30));
    const format = req.query.format === 'csv' ? 'csv' : 'json';
    const dashboard = await AnalyticsService.getTeacherCohortDashboard(days);

    await recordAuditLog({
      actorUserId: req.user?.id || null,
      actorRole: req.user?.role || 'TEACHER',
      action: 'TEACHER_REPORT_EXPORTED',
      ipAddress: req.ip,
      metadata: { format, studentCount: dashboard.roster.length },
    });

    if (format === 'csv') {
      const header =
        'Name,Grade,Severity,ReadingAccuracy,Comprehension,AudioPerformance,TextPerformance,AvgResponseMs,Difficulty,Modality,Trend,NeedsSupport\n';
      const rows = dashboard.roster
        .map((r) =>
          [
            `"${(r.name || '').replace(/"/g, '""')}"`,
            `"${r.gradeLevel}"`,
            r.dyslexiaSeverity,
            r.readingAccuracy,
            r.comprehensionScore,
            r.audioPerformance,
            r.textPerformance,
            r.averageResponseTime,
            r.currentDifficulty,
            r.preferredModality,
            r.trend,
            r.needsSupport,
          ].join(',')
        )
        .join('\n');
      res.setHeader('Content-Type', 'text/csv; charset=utf-8');
      res.setHeader('Content-Disposition', 'attachment; filename="adaptlearn-classroom-report.csv"');
      return res.status(200).send(header + rows);
    }

    res.setHeader('Content-Disposition', 'attachment; filename="adaptlearn-classroom-report.json"');
    return res.status(200).json(dashboard);
  });

  static exportResearchDataset = asyncHandler(async (req: AuthRequest, res: Response) => {
    const includeDemo = req.query.includeDemo === 'true';
    const data = await AnalyticsService.exportAnonymizedResearchDataset(includeDemo);

    await recordAuditLog({
      actorUserId: req.user?.id || null,
      actorRole: req.user?.role || 'RESEARCHER',
      action: 'RESEARCH_DATASET_EXPORTED',
      ipAddress: req.ip,
      metadata: {
        includeDemo,
        learnerCount: data.anonymizedLearnerCount,
        sessionCount: data.experimentSessionCount,
      },
    });

    res.setHeader(
      'Content-Disposition',
      'attachment; filename="adaptlearn-anonymized-research.json"'
    );
    res.status(200).json(data);
  });
}
