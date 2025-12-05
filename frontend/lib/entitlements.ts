import { hasModuleAccess } from './permissions';

export interface Entitlements {
  modules: string[];
  features: string[];
}

export function getEntitlements(): Entitlements {
  if (typeof window === 'undefined') {
    return { modules: [], features: [] };
  }
  
  const stored = localStorage.getItem('entitlements');
  if (!stored) {
    return { modules: [], features: [] };
  }
  
  try {
    return JSON.parse(stored);
  } catch {
    return { modules: [], features: [] };
  }
}

export function canAccessModule(userRole: string, moduleKey: string): boolean {
  if (typeof window !== 'undefined') {
    const profile = localStorage.getItem('profile');
    if (profile) {
      try {
        const user = JSON.parse(profile);
        if (user.isSystemOwner) {
          return true;
        }
      } catch {}
    }
  }
  
  const hasRoleAccess = hasModuleAccess(userRole, moduleKey as any);
  if (!hasRoleAccess) {
    return false;
  }
  
  const entitlements = getEntitlements();
  return entitlements.modules.includes(moduleKey);
}

export function canAccessFeature(featureKey: string): boolean {
  if (typeof window !== 'undefined') {
    const profile = localStorage.getItem('profile');
    if (profile) {
      try {
        const user = JSON.parse(profile);
        if (user.isSystemOwner) {
          return true;
        }
      } catch {}
    }
  }
  
  const entitlements = getEntitlements();
  return entitlements.features.includes(featureKey);
}
