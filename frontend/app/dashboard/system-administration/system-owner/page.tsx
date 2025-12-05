'use client';

import { useState, useEffect } from 'react';
import { Plus, Building2, Users, Activity, Settings, Shield, FileText } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { CompaniesManagement } from '@/components/system-owner/CompaniesManagement';
import { ModuleAssignment } from '@/components/system-owner/ModuleAssignment';
import { FeatureControl } from '@/components/system-owner/FeatureControl';
import { RBACTemplates } from '@/components/system-owner/RBACTemplates';
import { AuditLogging } from '@/components/system-owner/AuditLogging';

export default function SystemOwnerPanel() {
  const [activeTab, setActiveTab] = useState('companies');
  const [stats, setStats] = useState({
    totalCompanies: 0,
    activeCompanies: 0,
    totalUsers: 0,
    totalModules: 15,
  });

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const response = await fetch('/api/companies');
      const companies = await response.json();
      
      setStats({
        totalCompanies: companies.length,
        activeCompanies: companies.filter((c: any) => c.status === 'active').length,
        totalUsers: companies.reduce((sum: number, c: any) => sum + (c.userCount || 0), 0),
        totalModules: 15,
      });
    } catch (error) {
      console.error('Failed to fetch stats:', error);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 p-8">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
              System Owner Panel
            </h1>
            <p className="text-slate-600 mt-2">
              Complete control over your multi-tenant SaaS platform
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Button variant="outline" size="sm">
              <Settings className="w-4 h-4 mr-2" />
              Settings
            </Button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <Card className="border-none shadow-lg bg-gradient-to-br from-blue-500 to-blue-600 text-white">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium opacity-90">Total Companies</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                <div className="text-3xl font-bold">{stats.totalCompanies}</div>
                <Building2 className="w-8 h-8 opacity-80" />
              </div>
              <p className="text-xs opacity-80 mt-2">{stats.activeCompanies} active</p>
            </CardContent>
          </Card>

          <Card className="border-none shadow-lg bg-gradient-to-br from-green-500 to-green-600 text-white">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium opacity-90">Total Users</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                <div className="text-3xl font-bold">{stats.totalUsers}</div>
                <Users className="w-8 h-8 opacity-80" />
              </div>
              <p className="text-xs opacity-80 mt-2">Across all companies</p>
            </CardContent>
          </Card>

          <Card className="border-none shadow-lg bg-gradient-to-br from-purple-500 to-purple-600 text-white">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium opacity-90">Modules</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                <div className="text-3xl font-bold">{stats.totalModules}</div>
                <Activity className="w-8 h-8 opacity-80" />
              </div>
              <p className="text-xs opacity-80 mt-2">Available modules</p>
            </CardContent>
          </Card>

          <Card className="border-none shadow-lg bg-gradient-to-br from-orange-500 to-orange-600 text-white">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium opacity-90">RBAC Templates</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                <div className="text-3xl font-bold">5</div>
                <Shield className="w-8 h-8 opacity-80" />
              </div>
              <p className="text-xs opacity-80 mt-2">Global role templates</p>
            </CardContent>
          </Card>
        </div>

        {/* Main Content Tabs */}
        <Card className="border-none shadow-xl">
          <CardContent className="p-6">
            <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
              <TabsList className="grid w-full grid-cols-5 bg-slate-100 p-1 rounded-lg">
                <TabsTrigger 
                  value="companies" 
                  className="data-[state=active]:bg-white data-[state=active]:shadow-sm"
                >
                  <Building2 className="w-4 h-4 mr-2" />
                  Companies
                </TabsTrigger>
                <TabsTrigger 
                  value="modules"
                  className="data-[state=active]:bg-white data-[state=active]:shadow-sm"
                >
                  <Activity className="w-4 h-4 mr-2" />
                  Modules
                </TabsTrigger>
                <TabsTrigger 
                  value="features"
                  className="data-[state=active]:bg-white data-[state=active]:shadow-sm"
                >
                  <Settings className="w-4 h-4 mr-2" />
                  Features
                </TabsTrigger>
                <TabsTrigger 
                  value="rbac"
                  className="data-[state=active]:bg-white data-[state=active]:shadow-sm"
                >
                  <Shield className="w-4 h-4 mr-2" />
                  RBAC
                </TabsTrigger>
                <TabsTrigger 
                  value="audit"
                  className="data-[state=active]:bg-white data-[state=active]:shadow-sm"
                >
                  <FileText className="w-4 h-4 mr-2" />
                  Audit Logs
                </TabsTrigger>
              </TabsList>

              <TabsContent value="companies" className="space-y-4">
                <CompaniesManagement onStatsUpdate={fetchStats} />
              </TabsContent>

              <TabsContent value="modules" className="space-y-4">
                <ModuleAssignment />
              </TabsContent>

              <TabsContent value="features" className="space-y-4">
                <FeatureControl />
              </TabsContent>

              <TabsContent value="rbac" className="space-y-4">
                <RBACTemplates />
              </TabsContent>

              <TabsContent value="audit" className="space-y-4">
                <AuditLogging />
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
