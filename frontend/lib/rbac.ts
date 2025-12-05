/**
 * RBAC Helper Utilities
 * 
 * Provides reusable functions for checking user permissions across the application.
 * Uses entitlements stored in localStorage after login.
 */

import { getEntitlements } from './entitlements';

// Types
export interface Entitlements {
  modules: string[];
  features: string[];
}

export interface Permission {
  module: string;
  action: 'view' | 'create' | 'edit' | 'delete';
}

/**
 * Check if user has access to a specific module
 * @param moduleKey - Module identifier (e.g., 'leads', 'system', 'vendors')
 * @returns true if user has access to the module
 */
export function hasModule(moduleKey: string): boolean {
  const entitlements = getEntitlements();
  return entitlements.modules?.includes(moduleKey) ?? false;
}

/**
 * Check if user has access to a specific feature
 * @param featureKey - Feature identifier
 * @returns true if user has access to the feature
 */
export function hasFeature(featureKey: string): boolean {
  const entitlements = getEntitlements();
  return entitlements.features?.includes(featureKey) ?? false;
}

/**
 * Check if user has a specific permission (module + action)
 * @param module - Module identifier
 * @param action - Action type (view, create, edit, delete)
 * @returns true if user has the permission
 */
export function hasPermission(module: string, action: 'view' | 'create' | 'edit' | 'delete'): boolean {
  const entitlements = getEntitlements();
  const permissionKey = `${module}:${action}`;
  return entitlements.features?.includes(permissionKey) ?? false;
}

/**
 * Check if user can view a module
 * @param module - Module identifier
 * @returns true if user can view the module
 */
export function canView(module: string): boolean {
  return hasModule(module) || hasPermission(module, 'view');
}

/**
 * Check if user can create in a module
 * @param module - Module identifier
 * @returns true if user can create in the module
 */
export function canCreate(module: string): boolean {
  return hasPermission(module, 'create');
}

/**
 * Check if user can edit in a module
 * @param module - Module identifier
 * @returns true if user can edit in the module
 */
export function canEdit(module: string): boolean {
  return hasPermission(module, 'edit');
}

/**
 * Check if user can delete in a module
 * @param module - Module identifier
 * @returns true if user can delete in the module
 */
export function canDelete(module: string): boolean {
  return hasPermission(module, 'delete');
}

/**
 * Check if user has ANY of the specified modules
 * @param modules - Array of module identifiers
 * @returns true if user has access to at least one module
 */
export function hasAnyModule(modules: string[]): boolean {
  return modules.some(module => hasModule(module));
}

/**
 * Check if user has ALL of the specified modules
 * @param modules - Array of module identifiers
 * @returns true if user has access to all modules
 */
export function hasAllModules(modules: string[]): boolean {
  return modules.every(module => hasModule(module));
}

/**
 * Get all modules the user has access to
 * @returns Array of module identifiers
 */
export function getUserModules(): string[] {
  const entitlements = getEntitlements();
  return entitlements.modules ?? [];
}

/**
 * Get all features the user has access to
 * @returns Array of feature identifiers
 */
export function getUserFeatures(): string[] {
  const entitlements = getEntitlements();
  return entitlements.features ?? [];
}

/**
 * Check if user is a system owner (has access to system module)
 * @returns true if user is system owner
 */
export function isSystemOwner(): boolean {
  return hasModule('system');
}

/**
 * Check if user is a tenant admin (has access to tenant admin features)
 * @returns true if user is tenant admin
 */
export function isTenantAdmin(): boolean {
  return hasModule('tenant_admin') || hasFeature('tenant_admin');
}

/**
 * Get user's permission level for a module
 * @param module - Module identifier
 * @returns Object with boolean flags for each permission level
 */
export function getModulePermissions(module: string) {
  return {
    view: canView(module),
    create: canCreate(module),
    edit: canEdit(module),
    delete: canDelete(module),
  };
}

/**
 * Check if user has full CRUD access to a module
 * @param module - Module identifier
 * @returns true if user can view, create, edit, and delete
 */
export function hasFullAccess(module: string): boolean {
  return canView(module) && canCreate(module) && canEdit(module) && canDelete(module);
}

/**
 * Check if user has read-only access to a module
 * @param module - Module identifier
 * @returns true if user can only view (no create/edit/delete)
 */
export function hasReadOnlyAccess(module: string): boolean {
  return canView(module) && !canCreate(module) && !canEdit(module) && !canDelete(module);
}
