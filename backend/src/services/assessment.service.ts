import { AnalyticsService } from './analytics.service';

export class AssessmentService {
  static async submitAssessment(data: {
    studentId: string;
    readingScore: number;
    comprehensionScore: number;
    averageResponseTimeMs: number;
    errorCount: number;
  }) {
    return AnalyticsService.submitAssessment(data);
  }
}
