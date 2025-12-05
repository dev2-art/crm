'use client';

import { useState, useEffect } from 'react';
import { FileText, Search, Filter, Download, Calendar } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';

interface AuditLog {
  id: number;
  scope: 'system' | 'company';
  actorUserId?: number;
  actorUserName?: string;
  actorCompanyId?: number;
  actorCompanyName?: string;
  action: string;
  resourceType?: string;
  resourceId?: number;
  meta?: Record<string, any>;
  ipAddress?: string;
  createdAt: string;
}

export function AuditLogging() {
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [filteredLogs, setFilteredLogs] = useState<AuditLog[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [scopeFilter, setScopeFilter] = useState('all');
  const [actionFilter, setActionFilter] = useState('all');
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    fetchLogs();
  }, []);

  useEffect(() => {
    filterLogs();
  }, [logs, searchQuery, scopeFilter, actionFilter]);

  const fetchLogs = async () => {
    setLoading(true);
    try {
      const mockLogs: AuditLog[] = [
        {
          id: 1,
          scope: 'system',
          actorUserId: 1,
          actorUserName: 'System Admin',
          action: 'company.create',
          resourceType: 'company',
          resourceId: 1,
          meta: {
            name: 'Default Company',
            slug: 'default',
            status: 'active',
          },
          ipAddress: '192.168.1.1',
          createdAt: new Date().toISOString(),
        },
        {
          id: 2,
          scope: 'system',
          actorUserId: 1,
          actorUserName: 'System Admin',
          actorCompanyId: 2,
          actorCompanyName: 'Acme Corp',
          action: 'module.toggle',
          resourceType: 'company_module',
          resourceId: 15,
          meta: {
            companyId: 2,
            companyName: 'Acme Corp',
            moduleKey: 'hr',
            enabled: true,
          },
          ipAddress: '192.168.1.1',
          createdAt: new Date(Date.now() - 3600000).toISOString(),
        },
        {
          id: 3,
          scope: 'system',
          actorUserId: 1,
          actorUserName: 'System Admin',
          actorCompanyId: 2,
          actorCompanyName: 'Acme Corp',
          action: 'feature.toggle',
          resourceType: 'company_feature',
          resourceId: 42,
          meta: {
            companyId: 2,
            companyName: 'Acme Corp',
            featureKey: 'hr.employees.add',
            enabled: false,
          },
          ipAddress: '192.168.1.1',
          createdAt: new Date(Date.now() - 7200000).toISOString(),
        },
        {
          id: 4,
          scope: 'system',
          actorUserId: 1,
          actorUserName: 'System Admin',
          action: 'company.suspend',
          resourceType: 'company',
          resourceId: 3,
          meta: {
            name: 'Beta Company',
            slug: 'beta-co',
          },
          ipAddress: '192.168.1.1',
          createdAt: new Date(Date.now() - 86400000).toISOString(),
        },
        {
          id: 5,
          scope: 'system',
          actorUserId: 1,
          actorUserName: 'System Admin',
          action: 'company.update',
          resourceType: 'company',
          resourceId: 2,
          meta: {
            old: { name: 'Acme Corporation' },
            new: { name: 'Acme Corp' },
            changes: ['name'],
          },
          ipAddress: '192.168.1.1',
          createdAt: new Date(Date.now() - 172800000).toISOString(),
        },
      ];

      setLogs(mockLogs);
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to fetch audit logs',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const filterLogs = () => {
    let filtered = logs;

    if (searchQuery) {
      filtered = filtered.filter(
        (log) =>
          log.action.toLowerCase().includes(searchQuery.toLowerCase()) ||
          log.actorUserName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
          log.actorCompanyName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
          log.resourceType?.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    if (scopeFilter !== 'all') {
      filtered = filtered.filter((log) => log.scope === scopeFilter);
    }

    if (actionFilter !== 'all') {
      filtered = filtered.filter((log) => log.action.startsWith(actionFilter));
    }

    setFilteredLogs(filtered);
  };

  const getActionBadge = (action: string) => {
    if (action.includes('create')) {
      return <Badge className="bg-green-100 text-green-800">Create</Badge>;
    }
    if (action.includes('update') || action.includes('toggle')) {
      return <Badge className="bg-blue-100 text-blue-800">Update</Badge>;
    }
    if (action.includes('delete') || action.includes('suspend')) {
      return <Badge className="bg-red-100 text-red-800">Delete/Suspend</Badge>;
    }
    if (action.includes('activate')) {
      return <Badge className="bg-green-100 text-green-800">Activate</Badge>;
    }
    return <Badge variant="secondary">{action}</Badge>;
  };

  const getScopeBadge = (scope: string) => {
    return scope === 'system' ? (
      <Badge variant="default">System</Badge>
    ) : (
      <Badge variant="outline">Company</Badge>
    );
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return date.toLocaleDateString();
  };

  const handleExport = () => {
    toast({
      title: 'Export Started',
      description: 'Audit logs are being exported...',
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-4 flex-1">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-4 h-4" />
            <Input
              placeholder="Search logs..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
          <Select value={scopeFilter} onValueChange={setScopeFilter}>
            <SelectTrigger className="w-40">
              <SelectValue placeholder="Scope" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Scopes</SelectItem>
              <SelectItem value="system">System</SelectItem>
              <SelectItem value="company">Company</SelectItem>
            </SelectContent>
          </Select>
          <Select value={actionFilter} onValueChange={setActionFilter}>
            <SelectTrigger className="w-40">
              <SelectValue placeholder="Action" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Actions</SelectItem>
              <SelectItem value="company">Company</SelectItem>
              <SelectItem value="module">Module</SelectItem>
              <SelectItem value="feature">Feature</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <Button variant="outline" size="sm" onClick={handleExport}>
          <Download className="w-4 h-4 mr-2" />
          Export
        </Button>
      </div>

      {/* Stats Card */}
      <Card className="bg-gradient-to-r from-orange-50 to-red-50 border-orange-200">
        <CardContent className="pt-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold text-slate-800">
                System Audit Logs
              </h3>
              <p className="text-sm text-slate-600 mt-1">
                {filteredLogs.length} log entries found
              </p>
            </div>
            <FileText className="w-8 h-8 text-orange-600" />
          </div>
        </CardContent>
      </Card>

      {/* Logs List */}
      <div className="space-y-3">
        {filteredLogs.map((log) => (
          <Card key={log.id} className="hover:shadow-md transition-shadow">
            <CardContent className="p-4">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 space-y-2">
                  <div className="flex items-center gap-2 flex-wrap">
                    {getScopeBadge(log.scope)}
                    {getActionBadge(log.action)}
                    {log.resourceType && (
                      <Badge variant="outline" className="text-xs">
                        {log.resourceType}
                      </Badge>
                    )}
                  </div>

                  <div className="space-y-1">
                    <div className="flex items-center gap-2 text-sm">
                      <span className="font-semibold text-slate-700">
                        {log.actorUserName || 'Unknown User'}
                      </span>
                      <span className="text-slate-500">performed</span>
                      <span className="font-semibold text-slate-700">{log.action}</span>
                    </div>

                    {log.actorCompanyName && (
                      <div className="text-sm text-slate-600">
                        Company: <span className="font-medium">{log.actorCompanyName}</span>
                      </div>
                    )}

                    {log.meta && Object.keys(log.meta).length > 0 && (
                      <div className="mt-2 p-2 bg-slate-50 rounded text-xs font-mono text-slate-600">
                        {JSON.stringify(log.meta, null, 2)}
                      </div>
                    )}
                  </div>
                </div>

                <div className="text-right space-y-1">
                  <div className="text-xs text-slate-500 flex items-center gap-1">
                    <Calendar className="w-3 h-3" />
                    {formatDate(log.createdAt)}
                  </div>
                  {log.ipAddress && (
                    <div className="text-xs text-slate-400">
                      {log.ipAddress}
                    </div>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {filteredLogs.length === 0 && !loading && (
        <Card className="p-12 text-center">
          <FileText className="w-12 h-12 mx-auto text-slate-300 mb-4" />
          <h3 className="text-lg font-semibold text-slate-600 mb-2">No logs found</h3>
          <p className="text-sm text-slate-500">
            {searchQuery || scopeFilter !== 'all' || actionFilter !== 'all'
              ? 'Try adjusting your filters'
              : 'No audit logs available'}
          </p>
        </Card>
      )}
    </div>
  );
}
