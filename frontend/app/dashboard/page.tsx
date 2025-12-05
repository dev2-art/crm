'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { apiClient } from '@/lib/api';
import { getDashboardPermissions, hasModuleAccess } from '@/lib/permissions';
import { canAccessModule } from '@/lib/entitlements';
import { usePermissions } from '@/contexts/PermissionsContext';
import { 
  Users, TrendingUp, FileText, DollarSign, 
  Sparkles, AlertCircle, Clock, Activity,
  Building2, Calendar, UserCircle, Briefcase,
  ShoppingCart, BarChart3, FileStack, MessageSquare,
  Settings, Target, Heart, TrendingDown,
  FileBarChart, ShoppingBag, LineChart
} from 'lucide-react';
import { BarChart, Bar, LineChart as RechartsLineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

interface DashboardStats {
  totalLeads: number;
  totalQuotes: number;
  totalVendors: number;
  totalActivities: number;
  conversionRate: number;
  totalRevenue: number;
  monthlyRevenue: number;
  ytdRevenue: number;
}

interface SmartActivity {
  id: string;
  type: 'recommendation' | 'new_lead' | 'alert' | 'quote_status';
  title: string;
  description: string;
  timestamp: string;
  link?: string;
  icon: any;
  color: string;
}

interface AIInsight {
  title: string;
  value: string;
  description: string;
  icon: any;
  color: string;
}

export default function DashboardPage() {
  const router = useRouter();
  const { hasModuleAccess: checkModuleAccess, loading: permissionsLoading } = usePermissions();
  const [user, setUser] = useState<any>(null);
  const [isSystemOwner, setIsSystemOwner] = useState(false);
  const [stats, setStats] = useState<DashboardStats>({
    totalLeads: 0,
    totalQuotes: 0,
    totalVendors: 0,
    totalActivities: 0,
    conversionRate: 0,
    totalRevenue: 0,
    monthlyRevenue: 0,
    ytdRevenue: 0,
  });
  const [smartActivities, setSmartActivities] = useState<SmartActivity[]>([]);
  const [aiInsights, setAIInsights] = useState<AIInsight[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeChartTab, setActiveChartTab] = useState('revenue');

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const profile = await apiClient.getProfile();
        setUser(profile);
        setIsSystemOwner(profile.isSystemOwner || false);

        const permissions = getDashboardPermissions(profile.role);

        const [vendorsRes, activitiesRes, leadsRes, quotesRes] = await Promise.all([
          apiClient.getVendors({ page: 1, limit: 1 }),
          apiClient.getActivities({ page: 1, limit: 1 }),
          apiClient.getLeads({ page: 1, limit: 1 }),
          apiClient.getQuotes({ page: 1, limit: 1 }),
        ]);

        const totalLeads = leadsRes.meta?.total || 0;
        const totalQuotes = quotesRes.meta?.total || 0;
        const totalVendors = vendorsRes.meta?.total || 0;
        const totalActivities = activitiesRes.meta?.total || 0;

        const conversionRate = totalQuotes > 0 ? ((totalLeads / totalQuotes) * 100) : 0;

        setStats({
          totalLeads,
          totalQuotes,
          totalVendors,
          totalActivities,
          conversionRate: Math.round(conversionRate * 10) / 10,
          totalRevenue: 350000,
          monthlyRevenue: 420000,
          ytdRevenue: 2500000,
        });

        generateSmartActivities(leadsRes.data || [], quotesRes.data || []);
        generateAIInsights(leadsRes.data || [], quotesRes.data || []);
      } catch (error) {
        console.error('Failed to fetch dashboard data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  const generateSmartActivities = (leads: any[], quotes: any[]) => {
    const activities: SmartActivity[] = [];

    if (leads.length > 0) {
      const recentLead = leads[0];
      activities.push({
        id: '1',
        type: 'new_lead',
        title: 'New Lead Added',
        description: `${recentLead.customerName || 'New customer'} - ${recentLead.destination || 'Package'} interest`,
        timestamp: '15 min ago',
        link: `/dashboard/leads/${recentLead.id}`,
        icon: Users,
        color: 'text-blue-600',
      });
    }

    const idleLeads = leads.filter(lead => {
      const updatedAt = new Date(lead.updatedAt || lead.createdAt);
      const daysSinceUpdate = (Date.now() - updatedAt.getTime()) / (1000 * 60 * 60 * 24);
      return daysSinceUpdate > 5;
    });

    if (idleLeads.length > 0) {
      activities.push({
        id: '2',
        type: 'alert',
        title: 'AI Alert',
        description: `${idleLeads.length} leads haven't been contacted in 5+ days`,
        timestamp: '1 hour ago',
        link: '/dashboard/leads?filter=idle',
        icon: AlertCircle,
        color: 'text-orange-600',
      });
    }

    if (leads.length > 0 && leads[0].conversionProbability) {
      activities.push({
        id: '3',
        type: 'recommendation',
        title: 'AI Recommendation',
        description: `Contact ${leads[0].customerName || 'lead'} - High conversion probability`,
        timestamp: '2 min ago',
        link: `/dashboard/leads/${leads[0].id}`,
        icon: Sparkles,
        color: 'text-purple-600',
      });
    }

    setSmartActivities(activities);
  };

  const generateAIInsights = (leads: any[], quotes: any[]) => {
    let sentiment = 'Neutral';
    let sentimentColor = 'text-gray-600';
    
    const churnRiskLeads = leads.filter(lead => {
      const updatedAt = new Date(lead.updatedAt || lead.createdAt);
      const daysSinceUpdate = (Date.now() - updatedAt.getTime()) / (1000 * 60 * 60 * 24);
      return daysSinceUpdate > 5;
    });

    const churnRisk = churnRiskLeads.length;

    const insights: AIInsight[] = [
      {
        title: 'Customer Sentiment',
        value: '87% Positive',
        description: 'Based on recent communications',
        icon: Heart,
        color: 'text-green-600',
      },
      {
        title: 'Churn Risk',
        value: `${churnRisk} leads at risk`,
        description: 'Require immediate attention',
        icon: TrendingDown,
        color: 'text-red-600',
      },
      {
        title: 'Best Time to Contact',
        value: '2-4 PM',
        description: 'Highest response rate',
        icon: Clock,
        color: 'text-blue-600',
      },
    ];

    setAIInsights(insights);
  };

  const revenueData = [
    { month: 'Jan', actual: 280000, predicted: 290000 },
    { month: 'Feb', actual: 310000, predicted: 320000 },
    { month: 'Mar', actual: 290000, predicted: 295000 },
    { month: 'Apr', actual: 340000, predicted: 350000 },
    { month: 'May', actual: 320000, predicted: 330000 },
    { month: 'Jun', actual: 420000, predicted: 410000 },
  ];

  const conversionData = [
    { month: 'Jan', rate: 3.8 },
    { month: 'Feb', rate: 4.1 },
    { month: 'Mar', rate: 3.9 },
    { month: 'Apr', rate: 4.3 },
    { month: 'May', rate: 4.0 },
    { month: 'Jun', rate: 4.5 },
  ];

  const modules = [
    { name: 'Lead', icon: Users, count: stats.totalLeads, route: '/dashboard/leads', module: 'leads' as const },
    { name: 'Quote', icon: FileText, count: stats.totalQuotes, route: '/dashboard/quotes', module: 'quotes' as const },
    { name: 'Team', icon: UserCircle, count: 4, route: '/dashboard/team', module: 'team' as const },
    { name: 'Marketing', icon: Target, count: 9, route: '/dashboard/marketing', module: 'marketing' as const },
    { name: 'Vendor', icon: Building2, count: stats.totalVendors, route: '/dashboard/vendors', module: 'vendors' as const },
    { name: 'Activity', icon: Calendar, count: stats.totalActivities, route: '/dashboard/activities', module: 'activities' as const },
    { name: 'HR', icon: Briefcase, count: 47, route: '/dashboard/hr', module: 'hr' as const },
    { name: 'Operations', icon: Settings, count: 12, route: '/dashboard/operations', module: 'operations' as const },
    { name: 'Customer', icon: Users, count: 7, route: '/dashboard/customer', module: 'customer' as const },
    { name: 'Finance', icon: DollarSign, count: '₹1.47K', route: '/dashboard/finance', module: 'finance' as const },
    { name: 'Analytics', icon: BarChart3, count: '4.3%', route: '/dashboard/analytics', module: 'analytics' as const },
    { name: 'Documents', icon: FileStack, count: '2K', route: '/dashboard/documents', module: 'documents' as const },
    { name: 'Communication', icon: MessageSquare, count: 23, route: '/dashboard/communication', module: 'communication' as const },
    { name: 'System', icon: Settings, count: 'SYS', route: '/dashboard/system', module: 'system' as const },
  ];

  const enhancedModules = [
    { name: 'Sales', module: 'sales', subtitle: 'Seller Management', description: 'Team tracking & incentive calculation', icon: Users, route: '/dashboard/sales' },
    { name: 'Feedback', module: 'feedback', subtitle: 'Feedback Lifecycle', description: 'Customer feedback & sentiment analysis', icon: MessageSquare, route: '/dashboard/feedback' },
    { name: 'KPI', module: 'kpi', subtitle: 'Performance Analytics', description: 'Metrics & business intelligence', icon: BarChart3, route: '/dashboard/kpi' },
    { name: 'RFQ', module: 'rfq', subtitle: 'Procurement & Booking', description: 'Vendor quotes & vendor comparison', icon: ShoppingCart, route: '/dashboard/rfq' },
    { name: 'Finance', module: 'finance', subtitle: 'Financial Analytics', description: 'Revenue forecasting & insights', icon: DollarSign, route: '/dashboard/finance-analytics' },
  ];

  const aiModules = [
    { name: 'Customer Intelligence', value: '94.2%', subtitle: 'Accuracy', icon: Sparkles, route: '/dashboard/ai/customer' },
    { name: 'Sentiment Analysis', value: '87%', subtitle: 'Positive', icon: Heart, route: '/dashboard/ai/sentiment' },
    { name: 'Predictive Analytics', value: '+23%', subtitle: 'Growth', icon: TrendingUp, route: '/dashboard/ai/predictive' },
    { name: 'Customer Health', value: '94%', subtitle: 'Retention', icon: Activity, route: '/dashboard/ai/health' },
    { name: 'Revenue Forecast', value: '+23%', subtitle: 'Forecast', icon: LineChart, route: '/dashboard/ai/revenue' },
  ];

  const systemTools = [
    { name: 'AI Insights Report', description: 'Predictions & recommendations', icon: Sparkles, route: '/dashboard/system/ai-insights' },
    { name: 'Document Vault', description: 'File manager + e-signature workflow', icon: FileStack, route: '/dashboard/system/documents' },
    { name: 'Super Admin Panel', description: 'Multi-tenant SaaS management', icon: Settings, route: '/dashboard/system-administration/system-owner' },
    { name: 'Tenant Admin', description: 'RBAC, uptime, audit monitoring', icon: Settings, route: '/dashboard/system/admin' },
  ];

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-lg">Loading dashboard...</div>
      </div>
    );
  }

  const permissions = user ? getDashboardPermissions(user.role) : { kpis: [], smartActivities: false, aiInsights: false, charts: [] };

  return (
    <div className="space-y-6 pb-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Welcome back, {user?.name}!</h1>
          <p className="text-sm text-gray-600">Last login: {new Date().toLocaleString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: 'numeric', hour12: true })}</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm">
            <Sparkles className="mr-2 h-4 w-4" />
            Quick Nav
          </Button>
          <Button variant="outline" size="sm">
            {user?.role || 'User'}
          </Button>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {permissions.kpis.includes('leads') && (
          <Card className="cursor-pointer hover:shadow-lg transition-shadow" onClick={() => router.push('/dashboard/leads')}>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">Total Leads</CardTitle>
              <Users className="h-5 w-5 text-pink-500" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{stats.totalLeads}</div>
              <div className="flex items-center text-xs text-green-600 mt-1">
                <TrendingUp className="h-3 w-3 mr-1" />
                +12%
              </div>
              <p className="text-xs text-gray-500 mt-2">
                <span className="text-green-600">↑ +8 leads next week</span>
              </p>
            </CardContent>
          </Card>
        )}

        {permissions.kpis.includes('conversion') && (
          <Card className="cursor-pointer hover:shadow-lg transition-shadow" onClick={() => router.push('/dashboard/analytics')}>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">Conversion Rate</CardTitle>
              <TrendingUp className="h-5 w-5 text-blue-500" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{stats.conversionRate}%</div>
              <div className="flex items-center text-xs text-green-600 mt-1">
                <TrendingUp className="h-3 w-3 mr-1" />
                +4.2%
              </div>
              <p className="text-xs text-gray-500 mt-2">
                <span className="text-red-600">⚡ AI Forecast: 5.1% next month</span>
              </p>
            </CardContent>
          </Card>
        )}

        {permissions.kpis.includes('quotes') && (
          <Card className="cursor-pointer hover:shadow-lg transition-shadow" onClick={() => router.push('/dashboard/quotes')}>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">Total Quotes</CardTitle>
              <FileText className="h-5 w-5 text-purple-500" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{stats.totalQuotes}</div>
              <div className="flex items-center text-xs text-green-600 mt-1">
                <TrendingUp className="h-3 w-3 mr-1" />
                +8%
              </div>
              <p className="text-xs text-gray-500 mt-2">
                <span className="text-purple-600">📊 70% likely to convert</span>
              </p>
            </CardContent>
          </Card>
        )}

        {permissions.kpis.includes('revenue') && (
          <Card className="cursor-pointer hover:shadow-lg transition-shadow" onClick={() => router.push('/dashboard/finance')}>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">Total Revenue</CardTitle>
              <DollarSign className="h-5 w-5 text-green-500" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">₹{(stats.totalRevenue / 1000).toFixed(0)}K</div>
              <div className="flex items-center text-xs text-green-600 mt-1">
                <TrendingUp className="h-3 w-3 mr-1" />
                +15%
              </div>
              <p className="text-xs text-gray-500 mt-2">
                <span className="text-green-600">🎯 AI Target: ₹420,000 next month</span>
              </p>
            </CardContent>
          </Card>
        )}
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="lg:col-span-2">
          {permissions.aiInsights && (
            <Card className="bg-gradient-to-r from-green-500 to-emerald-600 text-white">
              <CardHeader className="flex flex-row items-center justify-between">
                <div className="flex items-center gap-2">
                  <Sparkles className="h-5 w-5" />
                  <CardTitle>AI-Powered Insights</CardTitle>
                </div>
                <span className="text-xs bg-white/20 px-2 py-1 rounded">Live</span>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-3 gap-4">
                  {aiInsights.map((insight, index) => (
                    <div key={index} className="bg-white/10 backdrop-blur-sm rounded-lg p-4">
                      <div className="flex items-center gap-2 mb-2">
                        <insight.icon className="h-5 w-5" />
                        <span className="text-sm font-medium">{insight.title}</span>
                      </div>
                      <div className="text-2xl font-bold mb-1">{insight.value}</div>
                      <p className="text-xs opacity-90">{insight.description}</p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        {permissions.smartActivities && (
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div className="flex items-center gap-2">
                <Activity className="h-5 w-5" />
                <CardTitle>Smart Activities</CardTitle>
              </div>
              <span className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded">Live</span>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {smartActivities.map((activity) => (
                  <div
                    key={activity.id}
                    className="flex items-start gap-3 p-3 rounded-lg hover:bg-gray-50 cursor-pointer transition-colors"
                    onClick={() => activity.link && router.push(activity.link)}
                  >
                    <activity.icon className={`h-5 w-5 ${activity.color} mt-0.5`} />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium">{activity.title}</p>
                      <p className="text-xs text-gray-600">{activity.description}</p>
                      <p className="text-xs text-gray-400 mt-1">{activity.timestamp}</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      <div className="flex gap-2 mb-4">
        <Button variant="default" size="sm" onClick={() => router.push('/dashboard/leads')}>
          <Users className="mr-2 h-4 w-4" />
          Add Lead
        </Button>
        <Button variant="outline" size="sm">
          <FileText className="mr-2 h-4 w-4" />
          Import Leads
        </Button>
        <Button variant="outline" size="sm">
          <Target className="mr-2 h-4 w-4" />
          Campaigns
        </Button>
      </div>

      {permissions.charts.length > 0 && (
        <Card>
          <CardHeader>
            <div className="flex gap-4 border-b">
              {permissions.charts.includes('revenue') && (
                <button
                  className={`pb-2 px-4 ${activeChartTab === 'revenue' ? 'border-b-2 border-blue-500 text-blue-600 font-medium' : 'text-gray-600'}`}
                  onClick={() => setActiveChartTab('revenue')}
                >
                  Revenue Analytics
                </button>
              )}
              {permissions.charts.includes('conversion') && (
                <button
                  className={`pb-2 px-4 ${activeChartTab === 'conversion' ? 'border-b-2 border-blue-500 text-blue-600 font-medium' : 'text-gray-600'}`}
                  onClick={() => setActiveChartTab('conversion')}
                >
                  Lead Conversion
                </button>
              )}
              {permissions.charts.includes('journey') && (
                <button
                  className={`pb-2 px-4 ${activeChartTab === 'journey' ? 'border-b-2 border-blue-500 text-blue-600 font-medium' : 'text-gray-600'}`}
                  onClick={() => setActiveChartTab('journey')}
                >
                  Customer Journey
                </button>
              )}
            </div>
          </CardHeader>
          <CardContent>
            {activeChartTab === 'revenue' && (
              <div>
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold">Revenue Analytics <span className="text-green-600 text-sm">+15%</span></h3>
                </div>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={revenueData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="actual" fill="#10b981" name="Actual" />
                    <Bar dataKey="predicted" fill="#3b82f6" name="Predicted" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
            {activeChartTab === 'conversion' && (
              <div>
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold">Lead Conversion Rate</h3>
                </div>
                <ResponsiveContainer width="100%" height={300}>
                  <RechartsLineChart data={conversionData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Line type="monotone" dataKey="rate" stroke="#8b5cf6" strokeWidth={2} name="Conversion Rate %" />
                  </RechartsLineChart>
                </ResponsiveContainer>
              </div>
            )}
            {activeChartTab === 'journey' && (
              <div className="flex items-center justify-center h-[300px] text-gray-500">
                <p>Customer Journey visualization coming soon</p>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <BarChart3 className="h-5 w-5" />
            <CardTitle>CRM Modules</CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-4">
            {modules.map((module) => {
              const hasAccess = checkModuleAccess(module.module);
              if (!hasAccess) return null;
              
              return (
                <div
                  key={module.name}
                  className="flex flex-col items-center p-4 rounded-lg border hover:shadow-md cursor-pointer transition-all"
                  onClick={() => router.push(module.route)}
                >
                  <module.icon className="h-8 w-8 text-blue-600 mb-2" />
                  <span className="text-sm font-medium text-center">{module.name}</span>
                  <span className="text-xs text-gray-500 mt-1">{module.count}</span>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {!permissionsLoading && enhancedModules.filter(m => checkModuleAccess(m.module)).length > 0 && (
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Briefcase className="h-5 w-5" />
                <CardTitle>Enhanced Business Modules</CardTitle>
              </div>
              <span className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded">Advanced</span>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
              {enhancedModules.filter(m => checkModuleAccess(m.module)).map((module) => (
                <div
                  key={module.name}
                  className="p-4 rounded-lg border hover:shadow-md cursor-pointer transition-all"
                  onClick={() => router.push(module.route)}
                >
                  <module.icon className="h-8 w-8 text-blue-600 mb-3" />
                  <h3 className="font-semibold text-sm mb-1">{module.name}</h3>
                  <p className="text-xs text-gray-600 mb-2">{module.subtitle}</p>
                  <p className="text-xs text-gray-500">{module.description}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {isSystemOwner && (
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-purple-600" />
                <CardTitle>AI-Enhanced & Predictive Modules</CardTitle>
              </div>
              <span className="text-xs bg-purple-100 text-purple-700 px-2 py-1 rounded">New</span>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
              {aiModules.map((module) => (
                <div
                  key={module.name}
                  className="p-4 rounded-lg border border-purple-200 bg-purple-50/50 hover:shadow-md cursor-pointer transition-all"
                  onClick={() => router.push(module.route)}
                >
                  <module.icon className="h-8 w-8 text-purple-600 mb-3" />
                  <h3 className="font-semibold text-sm mb-1">{module.name}</h3>
                  <div className="flex items-baseline gap-2">
                    <span className="text-2xl font-bold text-purple-600">{module.value}</span>
                    <span className="text-xs text-gray-600">{module.subtitle}</span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {isSystemOwner && (
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Settings className="h-5 w-5" />
                <CardTitle>System Tools</CardTitle>
              </div>
              <span className="text-xs bg-gray-100 text-gray-700 px-2 py-1 rounded">Admin</span>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {systemTools.map((tool) => (
                <div
                  key={tool.name}
                  className="p-4 rounded-lg border hover:shadow-md cursor-pointer transition-all"
                  onClick={() => router.push(tool.route)}
                >
                  <tool.icon className="h-8 w-8 text-gray-600 mb-3" />
                  <h3 className="font-semibold text-sm mb-1">{tool.name}</h3>
                  <p className="text-xs text-gray-500">{tool.description}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
