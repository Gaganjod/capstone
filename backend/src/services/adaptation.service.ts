import axios from 'axios';
import { ENV } from '../config/env';
import { withOptionalTransaction } from '../config/mongo';
import {
  LearnerStateModel,
  ModelVersionModel,
  RecommendationModel,
  RecommendationExplanationModel,
} from '../models';
import { LearnerService } from './learner.service';

export interface AdaptationRecommendation {
  recommendationId?: string;
  studentId: string;
  difficulty: 'EASY' | 'MEDIUM' | 'HARD';
  modality: 'TEXT' | 'AUDIO' | 'AUDIO_TEXT' | 'HIGHLIGHTED_TEXT';
  pacing: 'SLOWER' | 'STANDARD' | 'ACCELERATED';
  feedbackStrategy:
    | 'ENCOURAGING_ELABORATE'
    | 'DIRECT_CORRECTIVE'
    | 'CONCEPTUAL_HINT'
    | 'MINIMAL_PROMPT';
  engineType: 'NON_ADAPTIVE' | 'RULE_BASED' | 'ML_ADAPTIVE';
  confidence: number;
  explanation?: {
    whatWasRecommended: string;
    whyRecommended: string;
    featureImportances: Record<string, number>;
    SHAPValues: Record<string, number>;
    baseValue?: number;
    predictedClassIndex?: number;
    predictedClassLabel?: string;
    naturalLanguageReasoning: string;
    missingInformation: string[];
    observedData: Record<string, number>;
    shapAvailable: boolean;
  };
}

export class AdaptationService {
  static async getRecommendation(
    studentOrUserId: string,
    engineType: 'NON_ADAPTIVE' | 'RULE_BASED' | 'ML_ADAPTIVE' = 'ML_ADAPTIVE'
  ): Promise<AdaptationRecommendation> {
    const profile = await LearnerService.resolveStudentProfile(studentOrUserId);
    const learnerState = await LearnerService.getLearnerState(profile._id.toString());

    const observedData = {
      readingAccuracy: learnerState.readingAccuracy,
      audioPerformance: learnerState.audioPerformance,
      textPerformance: learnerState.textPerformance,
      responseTimeMs: learnerState.averageResponseTime,
      comprehension: learnerState.comprehensionScore,
      errorRate: learnerState.errorRate,
    };

    let recommendation: AdaptationRecommendation;
    let activeModelVersionId: any = null;

    if (engineType === 'NON_ADAPTIVE') {
      const what = 'Audio + Text (Bimodal) at static MEDIUM difficulty and STANDARD pacing';
      const why =
        'Non-Adaptive baseline always applies fixed default settings without adapting to individual performance.';
      recommendation = {
        studentId: profile._id.toString(),
        difficulty: 'MEDIUM',
        modality: 'AUDIO_TEXT',
        pacing: 'STANDARD',
        feedbackStrategy: 'ENCOURAGING_ELABORATE',
        engineType: 'NON_ADAPTIVE',
        confidence: 0.5,
        explanation: {
          whatWasRecommended: what,
          whyRecommended: why,
          featureImportances: {
            readingAccuracy: 0,
            audioPerformance: 0,
            averageResponseTime: 0,
            comprehensionScore: 0,
            errorRate: 0,
          },
          SHAPValues: {},
          naturalLanguageReasoning: why,
          missingInformation: [
            'Non-adaptive mode intentionally ignores learner performance features.',
          ],
          observedData,
          shapAvailable: false,
        },
      };
    } else if (engineType === 'RULE_BASED') {
      const difficulty: 'EASY' | 'MEDIUM' | 'HARD' =
        learnerState.readingAccuracy < 60
          ? 'EASY'
          : learnerState.readingAccuracy > 85
          ? 'HARD'
          : 'MEDIUM';

      const audioDelta = learnerState.audioPerformance - learnerState.textPerformance;
      const modality: 'TEXT' | 'AUDIO_TEXT' | 'HIGHLIGHTED_TEXT' =
        audioDelta > 15 ? 'AUDIO_TEXT' : audioDelta > 5 ? 'HIGHLIGHTED_TEXT' : 'TEXT';

      const pacing: 'SLOWER' | 'STANDARD' | 'ACCELERATED' =
        learnerState.averageResponseTime > 8500
          ? 'SLOWER'
          : learnerState.averageResponseTime < 4500 && learnerState.readingAccuracy > 80
          ? 'ACCELERATED'
          : 'STANDARD';

      const feedbackStrategy: AdaptationRecommendation['feedbackStrategy'] =
        learnerState.errorRate > 0.35 ? 'ENCOURAGING_ELABORATE' : 'CONCEPTUAL_HINT';

      const what = `${modality.replace('_', ' + ')} at ${difficulty} difficulty with ${pacing} pacing`;
      const why = `Rule-based thresholds fired on audio delta (+${audioDelta.toFixed(
        1
      )}%), reading accuracy (${learnerState.readingAccuracy.toFixed(0)}%), and response time (${(
        learnerState.averageResponseTime / 1000
      ).toFixed(1)}s).`;

      recommendation = {
        studentId: profile._id.toString(),
        difficulty,
        modality,
        pacing,
        feedbackStrategy,
        engineType: 'RULE_BASED',
        confidence: 0.75,
        explanation: {
          whatWasRecommended: what,
          whyRecommended: why,
          featureImportances: {
            readingAccuracy: 0.4,
            audioPerformance: 0.3,
            averageResponseTime: 0.2,
            comprehensionScore: 0.1,
          },
          SHAPValues: {},
          naturalLanguageReasoning: why,
          missingInformation: [
            'Rule-based engine uses transparent deterministic thresholds instead of SHAP tree attributions.',
          ],
          observedData,
          shapAvailable: false,
        },
      };
    } else {
      const activeVersion = await ModelVersionModel.findOne({
        mlTask: 'MODALITY_CLASSIFICATION',
        isActive: true,
      }).select('_id');
      activeModelVersionId = activeVersion?._id || null;

      try {
        const mlBase = ENV.ML_SERVICE_URL;
        const targetUrl = new URL('explain', mlBase.endsWith('/') ? mlBase : `${mlBase}/`).toString();
        const { data: mlData } = await axios.post(
          targetUrl,
          {
            readingAccuracy: learnerState.readingAccuracy,
            comprehensionScore: learnerState.comprehensionScore,
            averageResponseTime: learnerState.averageResponseTime,
            errorRate: learnerState.errorRate,
            audioPerformance: learnerState.audioPerformance,
            textPerformance: learnerState.textPerformance,
            recentPerformance:
              learnerState.readingAccuracy * 0.5 + learnerState.comprehensionScore * 0.5,
          },
          { timeout: 6000 }
        );

        const rec = mlData.recommendation;
        const shapVals = mlData.shapValues || {};
        const shapComputed = Object.keys(shapVals).length > 0 && Boolean(mlData.shapAvailable ?? true);

        const what = `${String(rec.modality).replace('_', ' + ')} at ${rec.difficulty} difficulty with ${rec.pacing} pacing`;
        const missingInfo: string[] = [
          ...(Array.isArray(mlData.missingInformation) ? mlData.missingInformation : []),
          'Statistical feature attributions indicate model contribution, not medical or causal diagnosis.',
        ];
        if ((learnerState.attemptHistoryCount || 0) < 3) {
          missingInfo.push('Limited longitudinal attempts (< 3); confidence may improve after more reading sessions.');
        }

        recommendation = {
          studentId: profile._id.toString(),
          difficulty: rec.difficulty,
          modality: rec.modality,
          pacing: rec.pacing,
          feedbackStrategy: rec.feedbackStrategy,
          engineType: 'ML_ADAPTIVE',
          confidence: rec.confidence,
          explanation: {
            whatWasRecommended: what,
            whyRecommended: mlData.naturalLanguageExplanation,
            featureImportances: mlData.featureImportances || {},
            SHAPValues: shapVals,
            baseValue: mlData.baseValue ?? 0,
            predictedClassIndex: mlData.predictedClassIndex ?? 1,
            predictedClassLabel: mlData.predictedClassLabel ?? rec.modality,
            naturalLanguageReasoning: mlData.naturalLanguageExplanation,
            missingInformation: missingInfo,
            observedData: mlData.observedData || observedData,
            shapAvailable: shapComputed,
          },
        };
      } catch (err: any) {
        // Explicit transparent degradation — NEVER fabricate SHAP values if ML/SHAP service is offline
        const audioDiff = learnerState.audioPerformance - learnerState.textPerformance;
        const modality: 'TEXT' | 'AUDIO_TEXT' | 'HIGHLIGHTED_TEXT' =
          audioDiff > 15 ? 'AUDIO_TEXT' : audioDiff > 5 ? 'HIGHLIGHTED_TEXT' : 'TEXT';
        const difficulty: 'EASY' | 'MEDIUM' | 'HARD' =
          learnerState.readingAccuracy < 60
            ? 'EASY'
            : learnerState.readingAccuracy > 85
            ? 'HARD'
            : 'MEDIUM';
        const pacing: 'SLOWER' | 'STANDARD' | 'ACCELERATED' =
          learnerState.averageResponseTime > 8500 ? 'SLOWER' : 'STANDARD';

        const what = `${modality.replace('_', ' + ')} at ${difficulty} difficulty (heuristic fallback)`;
        const why = `ML XAI service was unavailable (${err?.message || 'unreachable'}). Fallback policy selected ${modality} using observed audio delta (+${audioDiff.toFixed(1)}%) and accuracy (${learnerState.readingAccuracy.toFixed(0)}%).`;

        recommendation = {
          studentId: profile._id.toString(),
          difficulty,
          modality,
          pacing,
          feedbackStrategy: learnerState.errorRate > 0.35 ? 'ENCOURAGING_ELABORATE' : 'CONCEPTUAL_HINT',
          engineType: 'ML_ADAPTIVE',
          confidence: 0.72,
          explanation: {
            whatWasRecommended: what,
            whyRecommended: why,
            featureImportances: {},
            SHAPValues: {},
            naturalLanguageReasoning: why,
            missingInformation: [
              'SHAP TreeExplainer service offline — no SHAP values fabricated.',
              'Start ml-service to inspect exact SHAP feature attributions.',
            ],
            observedData,
            shapAvailable: false,
          },
        };
      }
    }

    const persisted = await withOptionalTransaction(async (session) => {
      const [dbRec] = await RecommendationModel.create(
        [
          {
            studentId: profile._id,
            targetDifficulty: recommendation.difficulty,
            targetModality: recommendation.modality,
            targetPacing: recommendation.pacing,
            targetFeedback: recommendation.feedbackStrategy,
            engineType: recommendation.engineType,
            confidence: recommendation.confidence,
            modelVersionId: activeModelVersionId,
          },
        ],
        { session }
      );

      if (recommendation.explanation) {
        await RecommendationExplanationModel.create(
          [
            {
              recommendationId: dbRec._id,
              featureImportances: recommendation.explanation.featureImportances,
              shapValues: recommendation.explanation.SHAPValues,
              baseValue: recommendation.explanation.baseValue ?? 0,
              predictedClassIndex: recommendation.explanation.predictedClassIndex ?? 1,
              predictedClassLabel:
                recommendation.explanation.predictedClassLabel ?? recommendation.modality,
              whatWasRecommended: recommendation.explanation.whatWasRecommended,
              whyRecommended: recommendation.explanation.whyRecommended,
              naturalLanguageReasoning: recommendation.explanation.naturalLanguageReasoning,
              missingInformation: recommendation.explanation.missingInformation,
              observedData: recommendation.explanation.observedData,
              modelConfidence: recommendation.confidence,
              shapAvailable: recommendation.explanation.shapAvailable,
            },
          ],
          { session }
        );
      }

      // Sync latest recommended learner targets back to LearnerState
      await LearnerStateModel.updateOne(
        { studentId: profile._id },
        {
          $set: {
            currentDifficulty: recommendation.difficulty,
            preferredModality: recommendation.modality,
            pacingMode: recommendation.pacing,
            feedbackStrategy: recommendation.feedbackStrategy,
          },
        },
        { session }
      );

      return dbRec;
    });

    recommendation.recommendationId = persisted._id.toString();
    return recommendation;
  }
}
