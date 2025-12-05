'use client';

import { useState, useEffect } from 'react';
import { Search, Activity, Check, X } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000/api';

interface Module {
  key: string;
  name: string;
  description: string;
  category: string;
  enabled: boolean;
  displayOrder: number;
}

interface Company {
  id: number;
  name: string;
  slug: string;
}

export function ModuleAssignment() {
  const [companies, setCompanies] = useState<Company[]>([]);
  const [selectedCompanyId, setSelectedCompanyId] = useState<number | null>(null);
  const [modules, setModules] = useState<Module[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    fetchCompanies();
  }, []);

  useEffect(() => {
    if (selectedCompanyId) {
      fetchModules(selectedCompanyId);
    }
  }, [selectedCompanyId]);

  const fetchCompanies = async () => {
    try {
      const token = localStorage.getItem('accessToken');
      const response = await fetch(`${API_URL}/companies`, {
        headers: {
          'Content-Type': 'application/json',
          ...(token && { Authorization: `Bearer ${token}` }),
        },
      });
      const data = await response.json();
      setCompanies(data.filter((c: any) => c.status === 'active'));
      if (data.length > 0) {
        setSelectedCompanyId(data[0].id);
      }
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to fetch companies',
        variant: 'destructive',
      });
    }
  };

  const fetchModules = async (companyId: number) => {
    setLoading(true);
    try {
      const token = localStorage.getItem('accessToken');
      const response = await fetch(`${API_URL}/companies/${companyId}/modules`, {
        headers: {
          'Content-Type': 'application/json',
          ...(token && { Authorization: `Bearer ${token}` }),
        },
      });
      const data = await response.json();
      setModules(data);
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to fetch modules',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleToggleModule = async (moduleKey: string, enabled: boolean) => {
    if (!selectedCompanyId) return;

    try {
      const token = localStorage.getItem('accessToken');
      const response = await fetch(`${API_URL}/companies/${selectedCompanyId}/modules/toggle`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token && { Authorization: `Bearer ${token}` }),
        },
        body: JSON.stringify({ moduleKey, enabled }),
      });

      if (!response.ok) throw new Error('Failed to toggle module');

      toast({
        title: 'Success',
        description: `Module ${enabled ? 'enabled' : 'disabled'} successfully`,
      });

      fetchModules(selectedCompanyId);
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to toggle module',
        variant: 'destructive',
      });
    }
  };

  const handleEnableAll = async () => {
    if (!selectedCompanyId) return;

    setLoading(true);
    try {
      for (const module of modules) {
        if (!module.enabled) {
          await handleToggleModule(module.key, true);
        }
      }
      toast({
        title: 'Success',
        description: 'All modules enabled successfully',
      });
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to enable all modules',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleDisableAll = async () => {
    if (!selectedCompanyId) return;

    setLoading(true);
    try {
      for (const module of modules) {
        if (module.enabled) {
          await handleToggleModule(module.key, false);
        }
      }
      toast({
        title: 'Success',
        description: 'All modules disabled successfully',
      });
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to disable all modules',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const filteredModules = modules.filter((m) =>
    m.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    m.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const categoryLabels: Record<string, string> = {
    crm: 'CRM Modules',
    enhanced: 'Enhanced Business Modules',
    ai: 'AI-Enhanced & Predictive Modules',
  };

  const groupedModules: Record<string, Module[]> = {
    crm: [],
    enhanced: [],
    ai: [],
  };

  filteredModules.forEach((module) => {
    if (groupedModules[module.category]) {
      groupedModules[module.category].push(module);
    }
  });

  const selectedCompany = companies.find((c) => c.id === selectedCompanyId);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-4 flex-1">
          <Select
            value={selectedCompanyId?.toString()}
            onValueChange={(value) => setSelectedCompanyId(parseInt(value))}
          >
            <SelectTrigger className="w-64">
              <SelectValue placeholder="Select company" />
            </SelectTrigger>
            <SelectContent>
              {companies.map((company) => (
                <SelectItem key={company.id} value={company.id.toString()}>
                  {company.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-4 h-4" />
            <Input
              placeholder="Search modules..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={handleEnableAll}
            disabled={loading}
          >
            <Check className="w-4 h-4 mr-2" />
            Enable All
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={handleDisableAll}
            disabled={loading}
          >
            <X className="w-4 h-4 mr-2" />
            Disable All
          </Button>
        </div>
      </div>

      {selectedCompany && (
        <Card className="bg-gradient-to-r from-blue-50 to-indigo-50 border-blue-200">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold text-slate-800">
                  Managing modules for: {selectedCompany.name}
                </h3>
                <p className="text-sm text-slate-600 mt-1">
                  {modules.filter((m) => m.enabled).length} of {modules.length} modules enabled
                </p>
              </div>
              <Activity className="w-8 h-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>
      )}

      {/* Modules Grid - Grouped by Category */}
      {Object.entries(groupedModules).map(([category, categoryModules]) => {
        if (categoryModules.length === 0) return null;
        
        return (
          <div key={category} className="space-y-4">
            <div className="border-b border-slate-200 pb-2">
              <h2 className="text-lg font-semibold text-slate-800">
                {categoryLabels[category]}
              </h2>
              <p className="text-sm text-slate-600 mt-1">
                Select modules for this category
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {categoryModules.map((module) => (
                <Card
                  key={module.key}
                  className={`transition-all ${
                    module.enabled
                      ? 'border-green-200 bg-green-50/50'
                      : 'border-slate-200 bg-slate-50/50'
                  }`}
                >
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <CardTitle className="text-base flex items-center gap-2">
                          {module.name}
                          {module.enabled && (
                            <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-green-100 text-green-800">
                              Active
                            </span>
                          )}
                        </CardTitle>
                        <CardDescription className="text-xs mt-1">
                          {module.description}
                        </CardDescription>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-slate-600">
                        {module.enabled ? 'Enabled' : 'Disabled'}
                      </span>
                      <Switch
                        checked={module.enabled}
                        onCheckedChange={(checked) => handleToggleModule(module.key, checked)}
                        disabled={loading}
                      />
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        );
      })}

      {filteredModules.length === 0 && (
        <Card className="p-12 text-center">
          <Activity className="w-12 h-12 mx-auto text-slate-300 mb-4" />
          <h3 className="text-lg font-semibold text-slate-600 mb-2">No modules found</h3>
          <p className="text-sm text-slate-500">
            {searchQuery ? 'Try adjusting your search' : 'No modules available'}
          </p>
        </Card>
      )}
    </div>
  );
}
