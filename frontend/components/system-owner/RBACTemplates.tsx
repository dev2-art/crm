'use client';

import { useState, useEffect } from 'react';
import { Shield, Eye, Copy, Check, X } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';

interface RoleTemplate {
  id: number;
  key: string;
  name: string;
  description: string;
  isSystemDefault: boolean;
  permissionsVersion: number;
  permissions: TemplatePermission[];
}

interface TemplatePermission {
  moduleKey: string;
  moduleName: string;
  actions: {
    view: boolean;
    create: boolean;
    edit: boolean;
    delete: boolean;
  };
}

export function RBACTemplates() {
  const [templates, setTemplates] = useState<RoleTemplate[]>([]);
  const [selectedTemplate, setSelectedTemplate] = useState<RoleTemplate | null>(null);
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    fetchTemplates();
  }, []);

  const fetchTemplates = async () => {
    setLoading(true);
    try {
      const mockTemplates: RoleTemplate[] = [
        {
          id: 1,
          key: 'company_admin',
          name: 'Company Administrator',
          description: 'Full access to all company modules and features',
          isSystemDefault: true,
          permissionsVersion: 1,
          permissions: [
            {
              moduleKey: 'leads',
              moduleName: 'Leads',
              actions: { view: true, create: true, edit: true, delete: true },
            },
            {
              moduleKey: 'quotes',
              moduleName: 'Quotes',
              actions: { view: true, create: true, edit: true, delete: true },
            },
            {
              moduleKey: 'vendors',
              moduleName: 'Vendors',
              actions: { view: true, create: true, edit: true, delete: true },
            },
            {
              moduleKey: 'hr',
              moduleName: 'HR',
              actions: { view: true, create: true, edit: true, delete: true },
            },
            {
              moduleKey: 'hr_payroll',
              moduleName: 'HR Payroll',
              actions: { view: true, create: true, edit: true, delete: true },
            },
          ],
        },
        {
          id: 2,
          key: 'hr_head',
          name: 'HR Head',
          description: 'Full access to HR and payroll modules',
          isSystemDefault: true,
          permissionsVersion: 1,
          permissions: [
            {
              moduleKey: 'hr',
              moduleName: 'HR',
              actions: { view: true, create: true, edit: true, delete: true },
            },
            {
              moduleKey: 'hr_payroll',
              moduleName: 'HR Payroll',
              actions: { view: true, create: true, edit: true, delete: true },
            },
          ],
        },
        {
          id: 3,
          key: 'manager',
          name: 'Manager',
          description: 'Access to leads, quotes, vendors, and team management',
          isSystemDefault: true,
          permissionsVersion: 1,
          permissions: [
            {
              moduleKey: 'leads',
              moduleName: 'Leads',
              actions: { view: true, create: true, edit: true, delete: false },
            },
            {
              moduleKey: 'quotes',
              moduleName: 'Quotes',
              actions: { view: true, create: true, edit: true, delete: false },
            },
            {
              moduleKey: 'vendors',
              moduleName: 'Vendors',
              actions: { view: true, create: true, edit: true, delete: false },
            },
            {
              moduleKey: 'team',
              moduleName: 'Team',
              actions: { view: true, create: true, edit: true, delete: false },
            },
          ],
        },
        {
          id: 4,
          key: 'executive',
          name: 'Executive',
          description: 'Access to leads, quotes, and customer management',
          isSystemDefault: true,
          permissionsVersion: 1,
          permissions: [
            {
              moduleKey: 'leads',
              moduleName: 'Leads',
              actions: { view: true, create: true, edit: true, delete: false },
            },
            {
              moduleKey: 'quotes',
              moduleName: 'Quotes',
              actions: { view: true, create: true, edit: true, delete: false },
            },
            {
              moduleKey: 'customer',
              moduleName: 'Customer',
              actions: { view: true, create: true, edit: true, delete: false },
            },
          ],
        },
        {
          id: 5,
          key: 'viewer',
          name: 'Viewer',
          description: 'Read-only access to selected modules',
          isSystemDefault: true,
          permissionsVersion: 1,
          permissions: [
            {
              moduleKey: 'leads',
              moduleName: 'Leads',
              actions: { view: true, create: false, edit: false, delete: false },
            },
            {
              moduleKey: 'quotes',
              moduleName: 'Quotes',
              actions: { view: true, create: false, edit: false, delete: false },
            },
            {
              moduleKey: 'vendors',
              moduleName: 'Vendors',
              actions: { view: true, create: false, edit: false, delete: false },
            },
          ],
        },
      ];

      setTemplates(mockTemplates);
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to fetch role templates',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleViewTemplate = (template: RoleTemplate) => {
    setSelectedTemplate(template);
    setIsViewDialogOpen(true);
  };

  const getPermissionIcon = (allowed: boolean) => {
    return allowed ? (
      <Check className="w-4 h-4 text-green-600" />
    ) : (
      <X className="w-4 h-4 text-slate-300" />
    );
  };

  const getTemplateColor = (key: string) => {
    const colors: Record<string, string> = {
      company_admin: 'from-blue-500 to-blue-600',
      hr_head: 'from-green-500 to-green-600',
      manager: 'from-purple-500 to-purple-600',
      executive: 'from-orange-500 to-orange-600',
      viewer: 'from-slate-500 to-slate-600',
    };
    return colors[key] || 'from-slate-500 to-slate-600';
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card className="bg-gradient-to-r from-indigo-50 to-purple-50 border-indigo-200">
        <CardContent className="pt-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold text-slate-800">
                Global RBAC Templates
              </h3>
              <p className="text-sm text-slate-600 mt-1">
                System-wide role templates that companies can use but cannot modify
              </p>
            </div>
            <Shield className="w-8 h-8 text-indigo-600" />
          </div>
        </CardContent>
      </Card>

      {/* Templates Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {templates.map((template) => (
          <Card key={template.id} className="hover:shadow-lg transition-shadow">
            <CardHeader className="pb-3">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className={`w-12 h-12 rounded-lg bg-gradient-to-br ${getTemplateColor(template.key)} flex items-center justify-center text-white`}>
                    <Shield className="w-6 h-6" />
                  </div>
                  <div>
                    <CardTitle className="text-base">{template.name}</CardTitle>
                    {template.isSystemDefault && (
                      <Badge variant="secondary" className="mt-1 text-xs">
                        System Default
                      </Badge>
                    )}
                  </div>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm text-slate-600">{template.description}</p>

              <div className="pt-3 border-t">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-slate-600">Modules:</span>
                  <span className="font-semibold text-slate-800">
                    {template.permissions.length}
                  </span>
                </div>
                <div className="flex items-center justify-between text-sm mt-2">
                  <span className="text-slate-600">Version:</span>
                  <span className="font-semibold text-slate-800">
                    v{template.permissionsVersion}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2 pt-3 border-t">
                <Button
                  variant="outline"
                  size="sm"
                  className="flex-1"
                  onClick={() => handleViewTemplate(template)}
                >
                  <Eye className="w-3 h-3 mr-1" />
                  View Permissions
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  disabled
                  title="Coming soon"
                >
                  <Copy className="w-3 h-3" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* View Permissions Dialog */}
      <Dialog open={isViewDialogOpen} onOpenChange={setIsViewDialogOpen}>
        <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-3">
              <div className={`w-10 h-10 rounded-lg bg-gradient-to-br ${selectedTemplate ? getTemplateColor(selectedTemplate.key) : 'from-slate-500 to-slate-600'} flex items-center justify-center text-white`}>
                <Shield className="w-5 h-5" />
              </div>
              {selectedTemplate?.name}
            </DialogTitle>
            <DialogDescription>
              {selectedTemplate?.description}
            </DialogDescription>
          </DialogHeader>

          {selectedTemplate && (
            <div className="space-y-4 py-4">
              <div className="bg-slate-50 rounded-lg p-4">
                <h4 className="font-semibold text-sm text-slate-700 mb-3">
                  Permission Matrix
                </h4>
                <div className="space-y-3">
                  {selectedTemplate.permissions.map((permission) => (
                    <div
                      key={permission.moduleKey}
                      className="bg-white rounded-lg p-4 border border-slate-200"
                    >
                      <div className="flex items-center justify-between mb-3">
                        <h5 className="font-semibold text-sm">{permission.moduleName}</h5>
                        <Badge variant="outline" className="text-xs">
                          {permission.moduleKey}
                        </Badge>
                      </div>
                      <div className="grid grid-cols-4 gap-4">
                        <div className="flex items-center gap-2">
                          {getPermissionIcon(permission.actions.view)}
                          <span className="text-sm text-slate-600">View</span>
                        </div>
                        <div className="flex items-center gap-2">
                          {getPermissionIcon(permission.actions.create)}
                          <span className="text-sm text-slate-600">Create</span>
                        </div>
                        <div className="flex items-center gap-2">
                          {getPermissionIcon(permission.actions.edit)}
                          <span className="text-sm text-slate-600">Edit</span>
                        </div>
                        <div className="flex items-center gap-2">
                          {getPermissionIcon(permission.actions.delete)}
                          <span className="text-sm text-slate-600">Delete</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <div className="flex items-start gap-3">
                  <Shield className="w-5 h-5 text-blue-600 mt-0.5" />
                  <div>
                    <h5 className="font-semibold text-sm text-blue-900 mb-1">
                      Global Template
                    </h5>
                    <p className="text-xs text-blue-700">
                      This is a system-wide template. Companies can assign this role to their users,
                      but cannot modify the permissions. Any changes to this template will affect all
                      companies using it.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsViewDialogOpen(false)}>
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {templates.length === 0 && !loading && (
        <Card className="p-12 text-center">
          <Shield className="w-12 h-12 mx-auto text-slate-300 mb-4" />
          <h3 className="text-lg font-semibold text-slate-600 mb-2">No templates found</h3>
          <p className="text-sm text-slate-500">
            No role templates available
          </p>
        </Card>
      )}
    </div>
  );
}
