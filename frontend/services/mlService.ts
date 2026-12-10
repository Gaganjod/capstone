import { apiClient } from '../lib/apiClient';

export const mlService = {
  getHealth: () => apiClient.getMLHealth(),
  getMetrics: () => apiClient.getMLMetrics(),
  getVersions: () => apiClient.getModelVersions(),
  getDatasets: () => apiClient.getDatasets(),
  getRuns: () => apiClient.getTrainingRuns(),
  trainModel: (params: { mlTask?: string; modelType?: string; nSamples?: number; seed?: number } = {}) =>
    apiClient.trainModel(params),
  retrain: (modelType = 'xgboost') =>
    apiClient.trainModel({ mlTask: 'MODALITY_CLASSIFICATION', modelType }),
  syncAndTrain: () => apiClient.syncAndTrain(),
};
