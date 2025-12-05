'use client';

import { useState, useEffect } from 'react';
import { Search, Settings, Check, X, ChevronDown, ChevronRight } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { useToast } from '@/hooks/use-toast';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000/api';

interface Feature {
  key: string;
  moduleKey: string;
  name: string;
  description: string;
  featureType: string;
  enabled: boolean;
  displayOrder: number;
}

interface Module {
  key: string;
  name: string;
  category: string;
  features: Feature[];
}

interface CategoryGroup {
  category: string;
  categoryLabel: string;
  modules: Module[];
}

interface Company {
  id: number;
  name: string;
  slug: string;
}

export function FeatureControl() {
  const [companies, setCompanies] = useState<Company[]>([]);
  const [selectedCompanyId, setSelectedCompanyId] = useState<number | null>(null);
  const [modules, setModules] = useState<Module[]>([]);
  const [groups, setGroups] = useState<CategoryGroup[]>([]);
  const [expandedModules, setExpandedModules] = useState<Set<string>>(new Set());
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    fetchCompanies();
  }, []);

  useEffect(() => {
    if (selectedCompanyId) {
      fetchEntitlementsMatrix(selectedCompanyId);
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

  const fetchEntitlementsMatrix = async (companyId: number) => {
    setLoading(true);
    try {
      const token = localStorage.getItem('accessToken');
      const response = await fetch(`${API_URL}/companies/${companyId}/entitlements-matrix`, {
        headers: {
          'Content-Type': 'application/json',
          ...(token && { Authorization: `Bearer ${token}` }),
        },
      });
      const data = await response.json();
      setModules(data.modules || []);
      setGroups(data.groups || []);
      
      const allModuleKeys = new Set<string>(data.modules.map((m: Module) => m.key));
      setExpandedModules(allModuleKeys);
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to fetch features',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleToggleFeature = async (featureKey: string, enabled: boolean) => {
    if (!selectedCompanyId) return;

    try {
      const token = localStorage.getItem('accessToken');
      const response = await fetch(`${API_URL}/companies/${selectedCompanyId}/features/toggle`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token && { Authorization: `Bearer ${token}` }),
        },
        body: JSON.stringify({ featureKey, enabled }),
      });

      if (!response.ok) throw new Error('Failed to toggle feature');

      toast({
        title: 'Success',
        description: `Feature ${enabled ? 'enabled' : 'disabled'} successfully`,
      });

      fetchEntitlementsMatrix(selectedCompanyId);
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to toggle feature',
        variant: 'destructive',
      });
    }
  };

  const handleEnableAllInModule = async (moduleKey: string) => {
    if (!selectedCompanyId) return;

    const module = modules.find((m) => m.key === moduleKey);
    if (!module) return;

    setLoading(true);
    try {
      for (const feature of module.features) {
        if (!feature.enabled) {
          await handleToggleFeature(feature.key, true);
        }
      }
      toast({
        title: 'Success',
        description: `All features in ${module.name} enabled successfully`,
      });
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to enable all features',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleDisableAllInModule = async (moduleKey: string) => {
    if (!selectedCompanyId) return;

    const module = modules.find((m) => m.key === moduleKey);
    if (!module) return;

    setLoading(true);
    try {
      for (const feature of module.features) {
        if (feature.enabled) {
          await handleToggleFeature(feature.key, false);
        }
      }
      toast({
        title: 'Success',
        description: `All features in ${module.name} disabled successfully`,
      });
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to disable all features',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const toggleModuleExpansion = (moduleKey: string) => {
    const newExpanded = new Set(expandedModules);
    if (newExpanded.has(moduleKey)) {
      newExpanded.delete(moduleKey);
    } else {
      newExpanded.add(moduleKey);
    }
    setExpandedModules(newExpanded);
  };

  const filteredGroups = groups.map((group) => ({
    ...group,
    modules: group.modules
      .map((module) => ({
        ...module,
        features: module.features.filter(
          (f) =>
            f.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            f.description.toLowerCase().includes(searchQuery.toLowerCase())
        ),
      }))
      .filter((module) => module.features.length > 0 || !searchQuery),
  })).filter((group) => group.modules.length > 0);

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
              placeholder="Search features..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
        </div>
      </div>

      {selectedCompany && (
        <Card className="bg-gradient-to-r from-purple-50 to-pink-50 border-purple-200">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold text-slate-800">
                  Managing features for: {selectedCompany.name}
                </h3>
                <p className="text-sm text-slate-600 mt-1">
                  Granular control over module features
                </p>
              </div>
              <Settings className="w-8 h-8 text-purple-600" />
            </div>
          </CardContent>
        </Card>
      )}

      {/* Modules with Features - Grouped by Category */}
      {filteredGroups.map((group) => (
        <div key={group.category} className="space-y-4">
          <div className="border-b border-slate-200 pb-2">
            <h2 className="text-lg font-semibold text-slate-800">
              {group.categoryLabel}
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Manage features for modules in this category
            </p>
          </div>

          <div className="space-y-4">
            {group.modules.map((module) => {
              const isExpanded = expandedModules.has(module.key);
              const enabledCount = module.features.filter((f) => f.enabled).length;
              const totalCount = module.features.length;

              return (
                <Card key={module.key} className="overflow-hidden">
                  <Collapsible open={isExpanded} onOpenChange={() => toggleModuleExpansion(module.key)}>
                    <CollapsibleTrigger asChild>
                      <CardHeader className="cursor-pointer hover:bg-slate-50 transition-colors">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            {isExpanded ? (
                              <ChevronDown className="w-5 h-5 text-slate-500" />
                            ) : (
                              <ChevronRight className="w-5 h-5 text-slate-500" />
                            )}
                            <div>
                              <CardTitle className="text-lg">{module.name}</CardTitle>
                              <CardDescription className="text-xs mt-1">
                                {enabledCount} of {totalCount} features enabled
                              </CardDescription>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleEnableAllInModule(module.key);
                              }}
                              disabled={loading}
                            >
                              <Check className="w-4 h-4 mr-1" />
                              Enable All
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleDisableAllInModule(module.key);
                              }}
                              disabled={loading}
                            >
                              <X className="w-4 h-4 mr-1" />
                              Disable All
                            </Button>
                          </div>
                        </div>
                      </CardHeader>
                    </CollapsibleTrigger>

                    <CollapsibleContent>
                      <CardContent className="pt-0">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          {module.features.map((feature) => (
                            <div
                              key={feature.key}
                              className={`p-4 rounded-lg border transition-all ${
                                feature.enabled
                                  ? 'border-green-200 bg-green-50/50'
                                  : 'border-slate-200 bg-slate-50/50'
                              }`}
                            >
                              <div className="flex items-start justify-between gap-3">
                                <div className="flex-1">
                                  <div className="flex items-center gap-2">
                                    <h4 className="font-medium text-sm">{feature.name}</h4>
                                    {feature.enabled && (
                                      <span className="inline-flex items-center px-1.5 py-0.5 rounded text-xs font-medium bg-green-100 text-green-800">
                                        ON
                                      </span>
                                    )}
                                  </div>
                                  <p className="text-xs text-slate-600 mt-1">{feature.description}</p>
                                  <span className="inline-block mt-2 text-xs text-slate-500 bg-slate-100 px-2 py-0.5 rounded">
                                    {feature.featureType}
                                  </span>
                                </div>
                                <Switch
                                  checked={feature.enabled}
                                  onCheckedChange={(checked) => handleToggleFeature(feature.key, checked)}
                                  disabled={loading}
                                />
                              </div>
                            </div>
                          ))}
                        </div>
                      </CardContent>
                    </CollapsibleContent>
                  </Collapsible>
                </Card>
              );
            })}
          </div>
        </div>
      ))}

      {filteredGroups.length === 0 && (
        <Card className="p-12 text-center">
          <Settings className="w-12 h-12 mx-auto text-slate-300 mb-4" />
          <h3 className="text-lg font-semibold text-slate-600 mb-2">No features found</h3>
          <p className="text-sm text-slate-500">
            {searchQuery ? 'Try adjusting your search' : 'No features available'}
          </p>
        </Card>
      )}
    </div>
  );
}
