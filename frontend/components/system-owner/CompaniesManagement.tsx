'use client';

import { useState, useEffect } from 'react';
import { Plus, Search, Building2, Users, HardDrive, Activity, Eye, Power, Edit, Trash2, Key, Copy, EyeOff, RefreshCw } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { useToast } from '@/hooks/use-toast';
import { Alert, AlertDescription } from '@/components/ui/alert';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000/api';

interface Company {
  id: number;
  name: string;
  slug: string;
  logoUrl?: string;
  primaryContactName?: string;
  primaryEmail?: string;
  phone?: string;
  status: 'active' | 'suspended' | 'deleted';
  planId?: number;
  createdAt: string;
  userCount?: number;
  storageUsage?: number;
}

interface CompaniesManagementProps {
  onStatsUpdate?: () => void;
}

export function CompaniesManagement({ onStatsUpdate }: CompaniesManagementProps) {
  const [companies, setCompanies] = useState<Company[]>([]);
  const [filteredCompanies, setFilteredCompanies] = useState<Company[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isCredentialsDialogOpen, setIsCredentialsDialogOpen] = useState(false);
  const [selectedCompany, setSelectedCompany] = useState<Company | null>(null);
  const [tenantAdminData, setTenantAdminData] = useState<{
    email: string;
    name: string;
    password?: string;
    passwordAvailable: boolean;
  } | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [isResettingPassword, setIsResettingPassword] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    slug: '',
    logoUrl: '',
    primaryContactName: '',
    primaryEmail: '',
    phone: '',
    status: 'active',
  });
  const { toast } = useToast();

  useEffect(() => {
    fetchCompanies();
  }, []);

  useEffect(() => {
    filterCompanies();
  }, [companies, searchQuery, statusFilter]);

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
      setCompanies(data);
      if (onStatsUpdate) onStatsUpdate();
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to fetch companies',
        variant: 'destructive',
      });
    }
  };

  const filterCompanies = () => {
    let filtered = companies;

    if (searchQuery) {
      filtered = filtered.filter(
        (c) =>
          c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          c.slug.toLowerCase().includes(searchQuery.toLowerCase()) ||
          c.primaryEmail?.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    if (statusFilter !== 'all') {
      filtered = filtered.filter((c) => c.status === statusFilter);
    }

    setFilteredCompanies(filtered);
  };

  const handleAddCompany = async () => {
    try {
      const token = localStorage.getItem('accessToken');
      const response = await fetch(`${API_URL}/companies`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token && { Authorization: `Bearer ${token}` }),
        },
        body: JSON.stringify(formData),
      });

      if (!response.ok) {
        const errorData = await response.json();
        const errorMessage = Array.isArray(errorData.message)
          ? errorData.message.join('\n')
          : errorData.message || 'Failed to create company';
        throw new Error(errorMessage);
      }

      const data = await response.json();

      setIsAddDialogOpen(false);
      resetForm();
      fetchCompanies();

      if (data.tenantAdminCredentials) {
        setTenantAdminData({
          email: data.tenantAdminCredentials.email,
          name: data.tenantAdminCredentials.name,
          password: data.tenantAdminCredentials.password,
          passwordAvailable: true,
        });
        setSelectedCompany(data);
        setShowPassword(true);
        setIsCredentialsDialogOpen(true);

        toast({
          title: 'Company Created Successfully',
          description: 'Tenant admin credentials are displayed. Please copy them now.',
          duration: 5000,
        });
      } else {
        toast({
          title: 'Success',
          description: 'Company created successfully',
        });
      }
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to create company',
        variant: 'destructive',
      });
    }
  };

  const handleEditCompany = async () => {
    if (!selectedCompany) return;

    try {
      const token = localStorage.getItem('accessToken');
      const response = await fetch(`${API_URL}/companies/${selectedCompany.id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          ...(token && { Authorization: `Bearer ${token}` }),
        },
        body: JSON.stringify(formData),
      });

      if (!response.ok) throw new Error('Failed to update company');

      toast({
        title: 'Success',
        description: 'Company updated successfully',
      });

      setIsEditDialogOpen(false);
      setSelectedCompany(null);
      resetForm();
      fetchCompanies();
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to update company',
        variant: 'destructive',
      });
    }
  };

  const handleSuspendCompany = async (companyId: number, suspend: boolean) => {
    try {
      const token = localStorage.getItem('accessToken');
      const endpoint = suspend ? 'suspend' : 'activate';
      const response = await fetch(`${API_URL}/companies/${companyId}/${endpoint}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token && { Authorization: `Bearer ${token}` }),
        },
      });

      if (!response.ok) throw new Error(`Failed to ${endpoint} company`);

      toast({
        title: 'Success',
        description: `Company ${suspend ? 'suspended' : 'activated'} successfully`,
      });

      fetchCompanies();
    } catch (error) {
      toast({
        title: 'Error',
        description: `Failed to ${suspend ? 'suspend' : 'activate'} company`,
        variant: 'destructive',
      });
    }
  };

  const handleDeleteCompany = async (companyId: number) => {
    if (!confirm('Are you sure you want to delete this company? This action cannot be undone.')) {
      return;
    }

    try {
      const token = localStorage.getItem('accessToken');
      const response = await fetch(`${API_URL}/companies/${companyId}`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
          ...(token && { Authorization: `Bearer ${token}` }),
        },
      });

      if (!response.ok) throw new Error('Failed to delete company');

      toast({
        title: 'Success',
        description: 'Company deleted successfully',
      });

      fetchCompanies();
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to delete company',
        variant: 'destructive',
      });
    }
  };

  const openEditDialog = (company: Company) => {
    setSelectedCompany(company);
    setFormData({
      name: company.name,
      slug: company.slug,
      logoUrl: company.logoUrl || '',
      primaryContactName: company.primaryContactName || '',
      primaryEmail: company.primaryEmail || '',
      phone: company.phone || '',
      status: company.status,
    });
    setIsEditDialogOpen(true);
  };

  const resetForm = () => {
    setFormData({
      name: '',
      slug: '',
      logoUrl: '',
      primaryContactName: '',
      primaryEmail: '',
      phone: '',
      status: 'active',
    });
  };

  const openCredentialsDialog = async (company: Company) => {
    setSelectedCompany(company);
    setIsCredentialsDialogOpen(true);
    setShowPassword(false);
    
    try {
      const token = localStorage.getItem('accessToken');
      const response = await fetch(`${API_URL}/companies/${company.id}/tenant-admin`, {
        headers: {
          'Content-Type': 'application/json',
          ...(token && { Authorization: `Bearer ${token}` }),
        },
      });

      if (!response.ok) throw new Error('Failed to fetch tenant admin');

      const data = await response.json();
      setTenantAdminData(data);
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to fetch tenant admin credentials',
        variant: 'destructive',
      });
    }
  };

  const handleResetPassword = async () => {
    if (!selectedCompany) return;

    setIsResettingPassword(true);
    try {
      const token = localStorage.getItem('accessToken');
      const response = await fetch(`${API_URL}/companies/${selectedCompany.id}/reset-tenant-admin-password`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token && { Authorization: `Bearer ${token}` }),
        },
      });

      if (!response.ok) throw new Error('Failed to reset password');

      const data = await response.json();
      setTenantAdminData({
        ...data,
        passwordAvailable: true,
      });
      setShowPassword(true);

      toast({
        title: 'Password Reset Successful',
        description: `New Tenant Admin Password: ${data.password}\n\nPlease copy this password now. It will not be shown again.`,
        duration: 10000,
      });
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to reset tenant admin password',
        variant: 'destructive',
      });
    } finally {
      setIsResettingPassword(false);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text).then(() => {
      toast({
        title: 'Copied',
        description: 'Copied to clipboard',
      });
    }).catch(() => {
      toast({
        title: 'Error',
        description: 'Failed to copy to clipboard',
        variant: 'destructive',
      });
    });
  };

  const getStatusBadge = (status: string) => {
    const variants: Record<string, { variant: any; label: string }> = {
      active: { variant: 'default', label: 'Active' },
      suspended: { variant: 'destructive', label: 'Suspended' },
      deleted: { variant: 'secondary', label: 'Deleted' },
    };

    const config = variants[status] || variants.active;
    return <Badge variant={config.variant}>{config.label}</Badge>;
  };

  return (
    <div className="space-y-6">
      {/* Header Actions */}
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-4 flex-1">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-4 h-4" />
            <Input
              placeholder="Search companies..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-40">
              <SelectValue placeholder="Filter by status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="active">Active</SelectItem>
              <SelectItem value="suspended">Suspended</SelectItem>
              <SelectItem value="deleted">Deleted</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogTrigger asChild>
            <Button className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700">
              <Plus className="w-4 h-4 mr-2" />
              Add Company
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Add New Company</DialogTitle>
              <DialogDescription>
                Create a new company in your multi-tenant platform
              </DialogDescription>
            </DialogHeader>
            <div className="grid grid-cols-2 gap-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="name">Company Name *</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="Acme Corporation"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="slug">Slug *</Label>
                <Input
                  id="slug"
                  value={formData.slug}
                  onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
                  placeholder="acme-corp"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="contactName">Primary Contact</Label>
                <Input
                  id="contactName"
                  value={formData.primaryContactName}
                  onChange={(e) => setFormData({ ...formData, primaryContactName: e.target.value })}
                  placeholder="John Doe"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  value={formData.primaryEmail}
                  onChange={(e) => setFormData({ ...formData, primaryEmail: e.target.value })}
                  placeholder="john@acme.com"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="phone">Phone</Label>
                <Input
                  id="phone"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  placeholder="+1 234 567 8900"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="logoUrl">Logo URL</Label>
                <Input
                  id="logoUrl"
                  value={formData.logoUrl}
                  onChange={(e) => setFormData({ ...formData, logoUrl: e.target.value })}
                  placeholder="https://..."
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsAddDialogOpen(false)}>
                Cancel
              </Button>
              <Button onClick={handleAddCompany}>Create Company</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {/* Companies Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredCompanies.map((company) => (
          <Card key={company.id} className="hover:shadow-lg transition-shadow">
            <CardHeader className="pb-3">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  {company.logoUrl ? (
                    <img src={company.logoUrl} alt={company.name} className="w-10 h-10 rounded-lg object-cover" />
                  ) : (
                    <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-blue-500 to-indigo-500 flex items-center justify-center text-white font-bold">
                      {company.name.charAt(0)}
                    </div>
                  )}
                  <div>
                    <CardTitle className="text-lg">{company.name}</CardTitle>
                    <CardDescription className="text-xs">@{company.slug}</CardDescription>
                  </div>
                </div>
                {getStatusBadge(company.status)}
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2 text-sm">
                {company.primaryContactName && (
                  <div className="flex items-center gap-2 text-slate-600">
                    <Users className="w-4 h-4" />
                    <span>{company.primaryContactName}</span>
                  </div>
                )}
                {company.primaryEmail && (
                  <div className="flex items-center gap-2 text-slate-600">
                    <span className="text-xs">{company.primaryEmail}</span>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3 pt-3 border-t">
                <div className="text-center">
                  <div className="text-2xl font-bold text-blue-600">{company.userCount || 0}</div>
                  <div className="text-xs text-slate-500">Users</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-green-600">{company.storageUsage || 0} GB</div>
                  <div className="text-xs text-slate-500">Storage</div>
                </div>
              </div>

              <div className="flex items-center gap-2 pt-3 border-t">
                <Button
                  variant="outline"
                  size="sm"
                  className="flex-1"
                  onClick={() => openCredentialsDialog(company)}
                >
                  <Key className="w-3 h-3 mr-1" />
                  Credentials
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  className="flex-1"
                  onClick={() => openEditDialog(company)}
                >
                  <Edit className="w-3 h-3 mr-1" />
                  Edit
                </Button>
              </div>
              <div className="flex items-center gap-2 pt-2">
                <Button
                  variant="outline"
                  size="sm"
                  className="flex-1"
                  onClick={() => handleSuspendCompany(company.id, company.status === 'active')}
                  disabled={company.slug === 'default'}
                >
                  <Power className="w-3 h-3 mr-1" />
                  {company.status === 'active' ? 'Suspend' : 'Activate'}
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleDeleteCompany(company.id)}
                  disabled={company.slug === 'default'}
                >
                  <Trash2 className="w-3 h-3" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Edit Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Edit Company</DialogTitle>
            <DialogDescription>
              Update company information
            </DialogDescription>
          </DialogHeader>
          <div className="grid grid-cols-2 gap-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="edit-name">Company Name *</Label>
              <Input
                id="edit-name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-slug">Slug *</Label>
              <Input
                id="edit-slug"
                value={formData.slug}
                onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-contactName">Primary Contact</Label>
              <Input
                id="edit-contactName"
                value={formData.primaryContactName}
                onChange={(e) => setFormData({ ...formData, primaryContactName: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-email">Email</Label>
              <Input
                id="edit-email"
                type="email"
                value={formData.primaryEmail}
                onChange={(e) => setFormData({ ...formData, primaryEmail: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-phone">Phone</Label>
              <Input
                id="edit-phone"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-logoUrl">Logo URL</Label>
              <Input
                id="edit-logoUrl"
                value={formData.logoUrl}
                onChange={(e) => setFormData({ ...formData, logoUrl: e.target.value })}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsEditDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleEditCompany}>Update Company</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {filteredCompanies.length === 0 && (
        <Card className="p-12 text-center">
          <Building2 className="w-12 h-12 mx-auto text-slate-300 mb-4" />
          <h3 className="text-lg font-semibold text-slate-600 mb-2">No companies found</h3>
          <p className="text-sm text-slate-500">
            {searchQuery || statusFilter !== 'all'
              ? 'Try adjusting your filters'
              : 'Get started by adding your first company'}
          </p>
        </Card>
      )}

      {/* Tenant Admin Credentials Dialog */}
      <Dialog open={isCredentialsDialogOpen} onOpenChange={setIsCredentialsDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Tenant Admin Credentials</DialogTitle>
            <DialogDescription>
              Manage tenant administrator access for {selectedCompany?.name}
            </DialogDescription>
          </DialogHeader>
          
          {tenantAdminData && (
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label>Tenant Admin Name</Label>
                <div className="flex items-center gap-2">
                  <Input value={tenantAdminData.name} readOnly className="flex-1" />
                </div>
              </div>

              <div className="space-y-2">
                <Label>Tenant Admin Email</Label>
                <div className="flex items-center gap-2">
                  <Input value={tenantAdminData.email} readOnly className="flex-1" />
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => copyToClipboard(tenantAdminData.email)}
                  >
                    <Copy className="w-4 h-4" />
                  </Button>
                </div>
              </div>

              <div className="space-y-2">
                <Label>Password</Label>
                {tenantAdminData.passwordAvailable && tenantAdminData.password ? (
                  <div className="flex items-center gap-2">
                    <Input
                      type={showPassword ? 'text' : 'password'}
                      value={tenantAdminData.password}
                      readOnly
                      className="flex-1"
                    />
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setShowPassword(!showPassword)}
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => copyToClipboard(tenantAdminData.password!)}
                    >
                      <Copy className="w-4 h-4" />
                    </Button>
                  </div>
                ) : (
                  <Alert>
                    <AlertDescription>
                      Password not available. Reset password to generate a new one.
                    </AlertDescription>
                  </Alert>
                )}
              </div>

              {tenantAdminData.passwordAvailable && tenantAdminData.password && (
                <Alert className="bg-amber-50 border-amber-200">
                  <AlertDescription className="text-amber-800 text-sm">
                    This password will only be shown once. Please copy it now before closing this dialog.
                  </AlertDescription>
                </Alert>
              )}
            </div>
          )}

          <DialogFooter className="flex-col sm:flex-row gap-2">
            <Button
              variant="outline"
              onClick={() => setIsCredentialsDialogOpen(false)}
              className="w-full sm:w-auto"
            >
              Close
            </Button>
            <Button
              onClick={handleResetPassword}
              disabled={isResettingPassword}
              className="w-full sm:w-auto bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700"
            >
              {isResettingPassword ? (
                <>
                  <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                  Resetting...
                </>
              ) : (
                <>
                  <RefreshCw className="w-4 h-4 mr-2" />
                  Reset Password
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
