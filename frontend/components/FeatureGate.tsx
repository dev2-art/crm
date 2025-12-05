'use client';

import { ReactNode } from 'react';
import { canAccessFeature } from '@/lib/entitlements';

interface FeatureGateProps {
  featureKey: string;
  children: ReactNode;
  fallback?: ReactNode;
}

export function FeatureGate({ featureKey, children, fallback = null }: FeatureGateProps) {
  const hasAccess = canAccessFeature(featureKey);
  
  if (!hasAccess) {
    return <>{fallback}</>;
  }
  
  return <>{children}</>;
}
