import { SetMetadata } from '@nestjs/common';

export const FEATURE_ACCESS_KEY = 'featureAccess';
export const FeatureAccess = (featureKey: string) =>
  SetMetadata(FEATURE_ACCESS_KEY, featureKey);
