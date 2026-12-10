'use client';

import React from 'react';
import { SHAPVisualizer } from './SHAPVisualizer';

interface RecommendationProp {
  modality?: string;
  difficulty?: string;
  pacing?: string;
  confidence?: number;
  engineType?: string;
  explanation?: {
    whatWasRecommended?: string;
    whyRecommended?: string;
    featureImportances?: Record<string, number>;
    SHAPValues?: Record<string, number>;
    shapValues?: Record<string, number>;
    baseValue?: number;
    naturalLanguageReasoning?: string;
    missingInformation?: string[];
    observedData?: Record<string, number>;
    shapAvailable?: boolean;
  };
}

interface XAICardProps {
  recommendation?: RecommendationProp;
  modality?: string;
  difficulty?: string;
  confidence?: number;
  featureImportances?: Record<string, number>;
  naturalLanguageReasoning?: string;
  observedData?: Record<string, number>;
  engineType?: string;
}

export const XAICard: React.FC<XAICardProps> = (props) => {
  const rec = props.recommendation;
  return (
    <SHAPVisualizer
      modality={rec?.modality ?? props.modality ?? 'AUDIO_TEXT'}
      difficulty={rec?.difficulty ?? props.difficulty ?? 'MEDIUM'}
      pacing={rec?.pacing ?? 'STANDARD'}
      confidence={rec?.confidence ?? props.confidence ?? 0.87}
      engineType={rec?.engineType ?? props.engineType ?? 'ML_ADAPTIVE'}
      explanation={
        rec?.explanation ?? {
          featureImportances: props.featureImportances,
          naturalLanguageReasoning: props.naturalLanguageReasoning,
          observedData: props.observedData,
          shapAvailable: Boolean(props.featureImportances && Object.keys(props.featureImportances).length > 0),
        }
      }
    />
  );
};
