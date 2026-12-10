import axios from 'axios';
import { ENV } from '../config/env';
import {
  DatasetModel,
  LearnerStateModel,
  ModelMetricModel,
  ModelVersionModel,
  StudentProfileModel,
  TrainingRunModel,
} from '../models';
import { notDeleted } from '../utils/mongoHelpers';
import { recordAuditLog } from '../utils/audit';
import { NotFoundError } from '../middleware/error.middleware';

const ML_URL = ENV.ML_SERVICE_URL;

export const getHealth = async () => {
  try {
    const { data } = await axios.get(`${ML_URL}/health`, { timeout: 2500 });
    return data;
  } catch {
    return { status: 'unreachable', mode: 'fallback', mlUrl: ML_URL };
  }
};

export const getMetrics = async () => {
  const latestVersion = await ModelVersionModel.findOne({ isActive: true })
    .sort({ trainedAt: -1 })
    .lean();

  let dbMetrics: any = null;
  if (latestVersion) {
    dbMetrics = await ModelMetricModel.findOne({ modelVersionId: latestVersion._id })
      .sort({ evaluatedAt: -1 })
      .lean();
  }

  try {
    const { data } = await axios.get(`${ML_URL}/metrics`, { timeout: 3000 });
    return { ...data, activeMongoVersion: latestVersion, mongoMetrics: dbMetrics };
  } catch {
    return {
      status: 'ml_service_offline',
      activeMongoVersion: latestVersion,
      mongoMetrics: dbMetrics,
    };
  }
};

export const listVersions = async () => {
  const mongoVersions = await ModelVersionModel.find({})
    .sort({ trainedAt: -1 })
    .limit(30)
    .lean();

  const metrics = await ModelMetricModel.find({
    modelVersionId: { $in: mongoVersions.map((v: any) => v._id) },
  }).lean();

  return mongoVersions.map((v: any) => ({
    ...v,
    id: v._id.toString(),
    metrics: metrics.find((m: any) => m.modelVersionId.toString() === v._id.toString()) || null,
  }));
};

export const listTrainingRuns = async () => {
  return TrainingRunModel.find({})
    .sort({ createdAt: -1 })
    .limit(25)
    .populate('datasetId', 'name sourceName mlTask isSimulated')
    .lean();
};

export const listDatasets = async () => {
  return DatasetModel.find({ ...notDeleted }).sort({ createdAt: -1 }).lean();
};

export const registerDataset = async (input: {
  name: string;
  sourceName: string;
  sourceUrl: string;
  license: string;
  permittedUsage: string;
  mlTask:
    | 'READABILITY_REGRESSION'
    | 'MODALITY_CLASSIFICATION'
    | 'DIFFICULTY_CLASSIFICATION'
    | 'PERFORMANCE_PREDICTION'
    | 'EYE_TRACKING_BENCHMARK';
  featureSchema: string[];
  recordCount: number;
  participantCount: number;
  storagePath: string;
  isSimulated?: boolean;
}) => {
  return DatasetModel.findOneAndUpdate(
    { name: input.name },
    { ...input, validationStatus: 'VALIDATED', deletedAt: null },
    { upsert: true, returnDocument: 'after' }
  );
};

async function executeTrainingJob(runId: string, config: {
  mlTask: string;
  modelType: string;
  nSamples?: number;
  seed?: number;
  datasetId: string;
  triggeredByUserId?: string;
}) {
  await TrainingRunModel.updateOne(
    { _id: runId },
    { $set: { status: 'RUNNING', startedAt: new Date() } }
  );

  try {
    const { data } = await axios.post(
      `${ML_URL}/train`,
      {
        ml_task: config.mlTask,
        model_type: config.modelType,
        n_samples: config.nSamples || 300,
        seed: config.seed ?? 42,
      },
      { timeout: 60000 }
    );

    const m = data.metrics || {};
    const versionTag = data.version_tag || `v-${Date.now()}`;

    await ModelVersionModel.updateMany(
      { mlTask: config.mlTask, isActive: true },
      { $set: { isActive: false, deploymentStatus: 'ARCHIVED' } }
    );

    const modelVersion = await ModelVersionModel.create({
      trainingRunId: runId,
      datasetId: config.datasetId,
      mlTask: config.mlTask,
      versionTag,
      modelType: m.model_backend || config.modelType,
      artifactPath: data.artifact_path || `ml-service/models/versions/${versionTag}`,
      featureSchema: data.feature_schema || [],
      randomSeed: config.seed ?? 42,
      isActive: true,
      deploymentStatus: 'DEPLOYED',
      mlflowRunId: data.mlflow_run_id || null,
      trainedAt: new Date(),
    });

    await ModelMetricModel.create({
      modelVersionId: modelVersion._id,
      mlTask: config.mlTask,
      splitType: m.split_type || 'participant_group_kfold',
      accuracy: m.modality_test_accuracy ?? m.test_accuracy ?? null,
      precisionMacro: m.precision_macro ?? null,
      recallMacro: m.recall_macro ?? null,
      f1Macro: m.f1_macro ?? null,
      rocAuc: m.roc_auc ?? null,
      calibrationBrier: m.calibration_brier ?? null,
      mae: m.mae ?? null,
      rmse: m.rmse ?? null,
      r2: m.r2 ?? null,
      cvMean: m.modality_cv_mean ?? m.cv_mean ?? null,
      cvStd: m.modality_cv_std ?? m.cv_std ?? null,
      confusionMatrix: m.confusion_matrix ?? null,
      featureImportances: m.feature_importances ?? {},
      evaluatedAt: new Date(),
    });

    await TrainingRunModel.updateOne(
      { _id: runId },
      {
        $set: {
          status: 'COMPLETED',
          completedAt: new Date(),
          mlflowRunId: data.mlflow_run_id || null,
        },
      }
    );

    await recordAuditLog({
      actorUserId: config.triggeredByUserId || null,
      actorRole: 'ADMIN',
      action: 'ML_TRAINING_COMPLETED',
      targetCollection: 'model_versions',
      targetId: modelVersion._id.toString(),
      metadata: { mlTask: config.mlTask, versionTag },
    });
  } catch (err: any) {
    await TrainingRunModel.updateOne(
      { _id: runId },
      {
        $set: {
          status: 'FAILED',
          completedAt: new Date(),
          errorMessage: err?.message || 'ML Service training failed',
        },
      }
    );
  }
}

export const queueTrainingRun = async (params: {
  mlTask?: string;
  modelType?: string;
  nSamples?: number;
  seed?: number;
  datasetId?: string;
  triggeredByUserId?: string;
}) => {
  const mlTask = params.mlTask || 'MODALITY_CLASSIFICATION';
  const modelType = params.modelType || 'xgboost';

  let dataset = params.datasetId
    ? await DatasetModel.findById(params.datasetId)
    : await DatasetModel.findOne({ mlTask, ...notDeleted });
  if (!dataset) {
    dataset = await DatasetModel.findOne({ ...notDeleted });
  }
  if (!dataset) {
    throw new NotFoundError('No dataset registered for training');
  }

  const runDoc = await TrainingRunModel.create({
    datasetId: dataset._id,
    mlTask,
    modelType,
    status: 'QUEUED',
    config: { nSamples: params.nSamples || 300, seed: params.seed ?? 42 },
    triggeredByUserId: params.triggeredByUserId || null,
  });

  // Schedule non-blocking background execution immediately so API returns HTTP 202
  setImmediate(() => {
    void executeTrainingJob(runDoc._id.toString(), {
      mlTask,
      modelType,
      nSamples: params.nSamples,
      seed: params.seed,
      datasetId: dataset!._id.toString(),
      triggeredByUserId: params.triggeredByUserId,
    });
  });

  return {
    status: 'QUEUED',
    runId: runDoc._id.toString(),
    mlTask,
    modelType,
  };
};

export const syncLearnerDataAndTrain = async (triggeredByUserId?: string) => {
  const profiles = await StudentProfileModel.find({ ...notDeleted }).lean();
  const states = await LearnerStateModel.find({
    studentId: { $in: profiles.map((p: any) => p._id) },
  }).lean();

  const records: Record<string, unknown>[] = [];
  const modMap: Record<string, number> = { TEXT: 0, AUDIO_TEXT: 1, HIGHLIGHTED_TEXT: 2 };
  const diffMap: Record<string, number> = { EASY: 0, MEDIUM: 1, HARD: 2 };

  for (const profile of profiles as any[]) {
    const ls = states.find((s: any) => s.studentId.toString() === profile._id.toString());
    if (!ls) continue;
    records.push({
      participantId: profile.anonymizedResearchId,
      readingAccuracy: ls.readingAccuracy,
      comprehensionScore: ls.comprehensionScore,
      averageResponseTime: ls.averageResponseTime,
      errorRate: ls.errorRate,
      audioPerformance: ls.audioPerformance,
      textPerformance: ls.textPerformance,
      recentPerformance: (ls.readingAccuracy + ls.comprehensionScore) / 2,
      modality_label: modMap[ls.preferredModality] ?? 1,
      difficulty_label: diffMap[ls.currentDifficulty] ?? 1,
    });
  }

  try {
    await axios.post(`${ML_URL}/data`, { data: records }, { timeout: 6000 });
  } catch (e) {
    console.warn('Could not push learner cohort snapshot to ML service:', (e as Error)?.message);
  }

  const job = await queueTrainingRun({
    mlTask: 'MODALITY_CLASSIFICATION',
    modelType: 'xgboost',
    triggeredByUserId,
  });

  return {
    ...job,
    studentsSynced: records.length,
  };
};

export const setActiveModelVersion = async (
  versionId: string,
  action: 'PROMOTE' | 'ROLLBACK',
  actorUserId?: string
) => {
  const target = await ModelVersionModel.findById(versionId);
  if (!target) throw new NotFoundError('Model version not found');

  await ModelVersionModel.updateMany(
    { mlTask: target.mlTask, isActive: true },
    {
      $set: {
        isActive: false,
        deploymentStatus: action === 'ROLLBACK' ? 'ROLLED_BACK' : 'ARCHIVED',
      },
    }
  );

  target.isActive = true;
  target.deploymentStatus = 'DEPLOYED';
  await target.save();

  await recordAuditLog({
    actorUserId: actorUserId || null,
    actorRole: 'ADMIN',
    action: action === 'ROLLBACK' ? 'MODEL_VERSION_ROLLED_BACK' : 'MODEL_VERSION_PROMOTED',
    targetCollection: 'model_versions',
    targetId: target._id.toString(),
    metadata: { versionTag: target.versionTag, mlTask: target.mlTask },
  });

  return target;
};

export const predictReadability = async (text: string) => {
  try {
    const { data } = await axios.post(`${ML_URL}/predict-readability`, { text }, { timeout: 3500 });
    return { ...data, available: true };
  } catch (e: any) {
    return {
      available: false,
      predicted_bt_easiness: null,
      suggested_difficulty: null,
      shapValues: {},
      shapAvailable: false,
      reason: e?.message || 'ML readability service offline',
    };
  }
};

export const predictStudentPerformance = async (studentOrUserId: string) => {
  const { LearnerService } = await import('./learner.service');
  const profile = await LearnerService.resolveStudentProfile(studentOrUserId);
  const ls = await LearnerService.getLearnerState(profile._id.toString());

  try {
    const { data } = await axios.post(
      `${ML_URL}/predict-performance`,
      {
        readingAccuracy: ls.readingAccuracy,
        comprehensionScore: ls.comprehensionScore,
        averageResponseTime: ls.averageResponseTime,
        errorRate: ls.errorRate,
        audioPerformance: ls.audioPerformance,
        textPerformance: ls.textPerformance,
        recentPerformance: ls.readingAccuracy * 0.5 + ls.comprehensionScore * 0.5,
      },
      { timeout: 3500 }
    );
    return { ...data, studentId: profile._id.toString(), available: true };
  } catch (e: any) {
    return {
      available: false,
      studentId: profile._id.toString(),
      predicted_next_accuracy: null,
      current_accuracy: ls.readingAccuracy,
      expected_delta: null,
      shapValues: {},
      shapAvailable: false,
      reason: e?.message || 'ML temporal forecast service offline',
    };
  }
};
