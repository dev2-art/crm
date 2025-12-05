'use client';

import { useEffect, useState } from 'react';
import { canAccessFeature } from '@/lib/entitlements';

export function useFeature(featureKey: string): boolean {
  const [hasAccess, setHasAccess] = useState(false);
  
  useEffect(() => {
    setHasAccess(canAccessFeature(featureKey));
  }, [featureKey]);
  
  return hasAccess;
}
