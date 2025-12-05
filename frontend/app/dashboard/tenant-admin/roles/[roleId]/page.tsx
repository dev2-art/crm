'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';
import { Save, ArrowLeft, Lock, AlertCircle, ChevronDown, ChevronRight } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { apiClient } from '@/lib/api';

interface Feature {
  key: string;
  name: string;
  description: string;
  companyEnabled: boolean;
  selected: boolean;
}

interface Module {
  key: string;
  name: string;
  description: string;
  counts: {
    selected: number;
    total: number;
  };
  features: Feature[];
}

interface CategoryGroup {
  category: 'crm' | 'enhanced' | 'ai';
  categoryLabel: string;
  modules: Module[];
}

interface RoleFeaturePermissions {
  role: {
    id: number;
    name: string;
    description: string;
    isLocked: boolean;
  };
  groups: CategoryGroup[];
  moduleActions: Record<string, {
    view: boolean;
    create: boolean;
    edit: boolean;
    delete: boolean;
  }>;
}

export default function EditRolePermissionsPage() {
  const router = useRouter();
  const params = useParams<{ roleId: string | string[] }>();
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [roleData, setRoleData] = useState<RoleFeaturePermissions | null>(null);
  const [selectedFeatures, setSelectedFeatures] = useState<Set<string>>(new Set());
  const [expandedModules, setExpandedModules] = useState<Set<string>>(new Set());

  const roleIdStr = Array.isArray(params.roleId) ? params.roleId[0] : params.roleId;
  const roleIdNum = roleIdStr ? Number(roleIdStr) : NaN;

  useEffect(() => {
    if (!roleIdStr || Number.isNaN(roleIdNum)) {
      setError('Invalid role ID');
      setLoading(false);
      return;
    }
    
    loadRoleFeaturePermissions();
  }, [roleIdStr]);

  const loadRoleFeaturePermissions = async () => {
    try {
      setLoading(true);
      setError(null);

      const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000/api';
      const response = await fetch(`${API_URL}/company-roles/${roleIdNum}/feature-permissions`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('accessToken')}`,
        },
      });

      if (!response.ok) {
        throw new Error('Failed to load feature permissions');
      }

      const data: RoleFeaturePermissions = await response.json();
      setRoleData(data);

      const selected = new Set<string>();
      data.groups.forEach(group => {
        group.modules.forEach(module => {
          module.features.forEach(feature => {
            if (feature.selected) {
              selected.add(feature.key);
            }
          });
        });
      });
      setSelectedFeatures(selected);
    } catch (err) {
      console.error('Error loading feature permissions:', err);
      setError(err instanceof Error ? err.message : 'Failed to load permissions');
    } finally {
      setLoading(false);
    }
  };

  const toggleFeature = (featureKey: string) => {
    if (roleData?.role.isLocked) {
      toast({
        title: 'Cannot Modify',
        description: 'This is a system role and cannot be modified.',
        variant: 'destructive',
      });
      return;
    }

    setSelectedFeatures(prev => {
      const newSet = new Set(prev);
      if (newSet.has(featureKey)) {
        newSet.delete(featureKey);
      } else {
        newSet.add(featureKey);
      }
      return newSet;
    });
  };

  const toggleModule = (moduleKey: string) => {
    setExpandedModules(prev => {
      const newSet = new Set(prev);
      if (newSet.has(moduleKey)) {
        newSet.delete(moduleKey);
      } else {
        newSet.add(moduleKey);
      }
      return newSet;
    });
  };

  const selectAllForModule = (module: Module) => {
    if (roleData?.role.isLocked) return;

    setSelectedFeatures(prev => {
      const newSet = new Set(prev);
      module.features.forEach(feature => {
        if (feature.companyEnabled) {
          newSet.add(feature.key);
        }
      });
      return newSet;
    });
  };

  const clearAllForModule = (module: Module) => {
    if (roleData?.role.isLocked) return;

    setSelectedFeatures(prev => {
      const newSet = new Set(prev);
      module.features.forEach(feature => {
        newSet.delete(feature.key);
      });
      return newSet;
    });
  };

  const handleSave = async () => {
    if (roleData?.role.isLocked) {
      toast({
        title: 'Cannot Save',
        description: 'This is a system role and cannot be modified.',
        variant: 'destructive',
      });
      return;
    }

    try {
      setSaving(true);

      const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000/api';
      const response = await fetch(`${API_URL}/company-roles/${roleIdNum}/feature-permissions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('accessToken')}`,
        },
        body: JSON.stringify({
          selectedFeatureKeys: Array.from(selectedFeatures),
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to save feature permissions');
      }

      const result = await response.json();

      toast({
        title: 'Success',
        description: result.message || 'Feature permissions updated successfully',
      });

      await loadRoleFeaturePermissions();
    } catch (err) {
      console.error('Error saving permissions:', err);
      toast({
        title: 'Error',
        description: err instanceof Error ? err.message : 'Failed to save permissions',
        variant: 'destructive',
      });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="container mx-auto py-8">
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p className="text-gray-600">Loading permissions...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error || !roleData) {
    return (
      <div className="container mx-auto py-8">
        <Card className="border-red-200 bg-red-50">
          <CardContent className="pt-6">
            <p className="text-red-600">{error || 'Failed to load role data'}</p>
            <div className="flex gap-2 mt-4">
              <Button onClick={loadRoleFeaturePermissions}>Retry</Button>
              <Button variant="outline" onClick={() => router.back()}>Go Back</Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-8">
      {/* Header */}
      <div className="mb-6">
        <Button variant="ghost" onClick={() => router.back()} className="mb-4">
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Roles
        </Button>
        
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-3xl font-bold mb-2 flex items-center gap-3">
              {roleData.role.name}
              {roleData.role.isLocked && (
                <Lock className="h-6 w-6 text-gray-400" />
              )}
            </h1>
            <p className="text-gray-600">{roleData.role.description}</p>
          </div>
          <div>
            {roleData.role.isLocked ? (
              <Badge variant="secondary" className="bg-gray-100">
                System Role (Read-Only)
              </Badge>
            ) : (
              <Badge variant="default" className="bg-green-100 text-green-800">
                Custom Role (Editable)
              </Badge>
            )}
          </div>
        </div>
      </div>

      {/* Warning for locked roles */}
      {roleData.role.isLocked && (
        <Card className="mb-6 border-yellow-200 bg-yellow-50">
          <CardContent className="pt-6">
            <div className="flex items-start gap-3">
              <AlertCircle className="h-5 w-5 text-yellow-600 mt-0.5" />
              <div>
                <h3 className="font-semibold text-yellow-900 mb-1">System Role</h3>
                <p className="text-sm text-yellow-800">
                  This is a system-defined role and cannot be modified. You can view the permissions but cannot make changes.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Feature Permissions by Category */}
      <div className="space-y-6">
        {roleData.groups.map((group) => (
          <Card key={group.category}>
            <CardHeader>
              <CardTitle className="text-xl">{group.categoryLabel}</CardTitle>
              <CardDescription>
                Select features for each module in this category
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {group.modules.map((module) => {
                  const isExpanded = expandedModules.has(module.key);
                  const selectedCount = module.features.filter(f => selectedFeatures.has(f.key)).length;
                  
                  return (
                    <div key={module.key} className="border rounded-lg">
                      {/* Module Header */}
                      <div
                        className="flex items-center justify-between p-4 cursor-pointer hover:bg-gray-50"
                        onClick={() => toggleModule(module.key)}
                      >
                        <div className="flex items-center gap-3 flex-1">
                          {isExpanded ? (
                            <ChevronDown className="h-5 w-5 text-gray-500" />
                          ) : (
                            <ChevronRight className="h-5 w-5 text-gray-500" />
                          )}
                          <div>
                            <h3 className="font-semibold">{module.name}</h3>
                            <p className="text-sm text-gray-600">{module.description}</p>
                          </div>
                        </div>
                        <Badge variant="outline" className={selectedCount > 0 ? 'bg-green-50 text-green-700 border-green-300' : ''}>
                          {selectedCount} of {module.counts.total} features
                        </Badge>
                      </div>

                      {/* Module Features (Expanded) */}
                      {isExpanded && (
                        <div className="border-t p-4 bg-gray-50">
                          <div className="flex justify-end gap-2 mb-3">
                            {!roleData.role.isLocked && (
                              <>
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    selectAllForModule(module);
                                  }}
                                >
                                  Select All
                                </Button>
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    clearAllForModule(module);
                                  }}
                                >
                                  Clear All
                                </Button>
                              </>
                            )}
                          </div>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                            {module.features.map((feature) => (
                              <div
                                key={feature.key}
                                className="flex items-start gap-3 p-3 bg-white rounded border hover:border-blue-300 transition-colors"
                              >
                                <Checkbox
                                  checked={selectedFeatures.has(feature.key)}
                                  onCheckedChange={() => toggleFeature(feature.key)}
                                  disabled={roleData.role.isLocked}
                                  className="mt-1"
                                />
                                <div className="flex-1">
                                  <label className="font-medium text-sm cursor-pointer">
                                    {feature.name}
                                  </label>
                                  {feature.description && (
                                    <p className="text-xs text-gray-600 mt-1">
                                      {feature.description}
                                    </p>
                                  )}
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Save Button */}
      {!roleData.role.isLocked && (
        <div className="mt-6 flex justify-end gap-3">
          <Button variant="outline" onClick={() => router.back()}>
            Cancel
          </Button>
          <Button onClick={handleSave} disabled={saving}>
            {saving ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                Saving...
              </>
            ) : (
              <>
                <Save className="h-4 w-4 mr-2" />
                Save Permissions
              </>
            )}
          </Button>
        </div>
      )}
    </div>
  );
}
