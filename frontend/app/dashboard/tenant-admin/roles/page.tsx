'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Shield, Edit, Lock, Users, ChevronRight } from 'lucide-react';
import { apiClient } from '@/lib/api';

interface CompanyRole {
  id: number;
  companyId: number;
  departmentId: number | null;
  department: {
    id: number;
    name: string;
    code: string;
  } | null;
  name: string;
  description: string;
  isLocked: boolean;
  permissionsVersion: number;
  createdAt: string;
  updatedAt: string;
}

export default function RoleManagementPage() {
  const [roles, setRoles] = useState<CompanyRole[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    console.log('[RBAC DEBUG] RoleManagementPage component mounted');
    console.log('[RBAC DEBUG] Component file path:', __filename || 'new-frontend/app/dashboard/tenant-admin/roles/page.tsx');
    loadRoles();
  }, []);

  const loadRoles = async () => {
    try {
      setLoading(true);
      setError(null);
      console.log('[RBAC DEBUG] Starting to load roles...');
      
      const roles = await apiClient.getCompanyRoles();
      console.log('[RBAC DEBUG] Roles loaded successfully:', roles);
      setRoles(roles);
    } catch (err) {
      console.error('[RBAC DEBUG] Error loading roles:', err);
      console.error('[RBAC DEBUG] Error details:', {
        message: err instanceof Error ? err.message : 'Unknown error',
        status: (err as any)?.status,
        response: (err as any)?.response
      });
      setError(err instanceof Error ? err.message : 'Failed to load roles');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="container mx-auto py-8">
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p className="text-gray-600">Loading roles...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container mx-auto py-8">
        <Card className="border-red-200 bg-red-50">
          <CardContent className="pt-6">
            <p className="text-red-600">{error}</p>
            <Button onClick={loadRoles} className="mt-4">
              Retry
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const rolesByDepartment = roles.reduce((acc, role) => {
    const deptKey = role.department ? role.department.id.toString() : 'no-department';
    const deptName = role.department ? role.department.name : 'No Department';
    
    if (!acc[deptKey]) {
      acc[deptKey] = {
        name: deptName,
        roles: []
      };
    }
    acc[deptKey].roles.push(role);
    return acc;
  }, {} as Record<string, { name: string; roles: CompanyRole[] }>);

  return (
    <div className="container mx-auto py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Role Permissions</h1>
        <p className="text-gray-600">
          Manage roles and permissions for your company. Control what each role can access and do.
        </p>
      </div>

      {/* Info Card */}
      <Card className="mb-6 border-blue-200 bg-blue-50">
        <CardContent className="pt-6">
          <div className="flex items-start gap-3">
            <Shield className="h-5 w-5 text-blue-600 mt-0.5" />
            <div>
              <h3 className="font-semibold text-blue-900 mb-1">About Role Permissions</h3>
              <p className="text-sm text-blue-800">
                Roles define what modules and features users can access. You can only grant permissions 
                for modules that have been enabled for your company by the Super Admin.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Roles Grouped by Department */}
      {Object.entries(rolesByDepartment).map(([deptKey, dept]) => (
        <div key={deptKey} className="mb-8">
          <h2 className="text-2xl font-semibold mb-4 flex items-center gap-2">
            <Shield className="h-6 w-6" />
            {dept.name}
          </h2>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {dept.roles.map((role) => (
              <Card key={role.id} className="hover:shadow-lg transition-shadow">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <CardTitle className="flex items-center gap-2">
                        {role.name}
                        {role.isLocked && (
                          <Lock className="h-4 w-4 text-gray-400" />
                        )}
                      </CardTitle>
                      <CardDescription className="mt-1.5">
                        {role.description}
                      </CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {/* Metadata */}
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <Users className="h-4 w-4" />
                      <span>Version {role.permissionsVersion}</span>
                    </div>

                    {/* Status Badge */}
                    <div>
                      {role.isLocked ? (
                        <Badge variant="secondary" className="bg-gray-100">
                          System Role
                        </Badge>
                      ) : (
                        <Badge variant="default" className="bg-green-100 text-green-800">
                          Custom Role
                        </Badge>
                      )}
                    </div>

                    {/* Actions */}
                    <div className="pt-2">
                      <Link href={`/dashboard/tenant-admin/roles/${role.id}`}>
                        <Button className="w-full" variant="outline">
                          <Edit className="h-4 w-4 mr-2" />
                          Edit Permissions
                          <ChevronRight className="h-4 w-4 ml-auto" />
                        </Button>
                      </Link>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      ))}

      {/* Empty State */}
      {roles.length === 0 && (
        <Card>
          <CardContent className="py-12 text-center">
            <Shield className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">No Roles Found</h3>
            <p className="text-gray-600">
              No roles have been created for your company yet.
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
