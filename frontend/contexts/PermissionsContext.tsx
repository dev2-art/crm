'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { apiClient } from '@/lib/api';

export interface ModulePermission {
  view: boolean;
  create: boolean;
  edit: boolean;
  delete: boolean;
}

export interface UserPermissions {
  modules: Record<string, ModulePermission>;
}

interface PermissionsContextType {
  permissions: UserPermissions | null;
  loading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
  hasModuleAccess: (moduleKey: string) => boolean;
  canCreate: (moduleKey: string) => boolean;
  canEdit: (moduleKey: string) => boolean;
  canDelete: (moduleKey: string) => boolean;
}

const PermissionsContext = createContext<PermissionsContextType | undefined>(undefined);

export function PermissionsProvider({ children }: { children: React.ReactNode }) {
  const [permissions, setPermissions] = useState<UserPermissions | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchPermissions = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const token = localStorage.getItem('accessToken');
      if (!token) {
        setPermissions({ modules: {} });
        setLoading(false);
        return;
      }

      const data = await apiClient.getUserPermissions();
      setPermissions(data);
    } catch (err) {
      console.error('Error fetching permissions:', err);
      setError('Error fetching permissions');
      setPermissions({ modules: {} });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPermissions();
  }, []);

  const hasModuleAccess = (moduleKey: string): boolean => {
    if (!permissions) return true; // Fallback: don't hide UI while permissions load/fail
    const modulePerm = permissions.modules?.[moduleKey];
    if (modulePerm === undefined) return true; // If API doesn't return this module, assume visible
    return modulePerm.view || false;
  };

  const canCreate = (moduleKey: string): boolean => {
    if (!permissions) return true;
    const modulePerm = permissions.modules?.[moduleKey];
    if (modulePerm === undefined) return true;
    return modulePerm.create || false;
  };

  const canEdit = (moduleKey: string): boolean => {
    if (!permissions) return true;
    const modulePerm = permissions.modules?.[moduleKey];
    if (modulePerm === undefined) return true;
    return modulePerm.edit || false;
  };

  const canDelete = (moduleKey: string): boolean => {
    if (!permissions) return true;
    const modulePerm = permissions.modules?.[moduleKey];
    if (modulePerm === undefined) return true;
    return modulePerm.delete || false;
  };

  return (
    <PermissionsContext.Provider
      value={{
        permissions,
        loading,
        error,
        refetch: fetchPermissions,
        hasModuleAccess,
        canCreate,
        canEdit,
        canDelete,
      }}
    >
      {children}
    </PermissionsContext.Provider>
  );
}

export function usePermissions() {
  const context = useContext(PermissionsContext);
  if (context === undefined) {
    throw new Error('usePermissions must be used within a PermissionsProvider');
  }
  return context;
}
