'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Plus, Pencil, Trash2, Search, Briefcase, Eye, Users, TrendingUp, Building2 } from 'lucide-react';
import { apiClient } from '@/lib/api';
import { useToast } from '@/hooks/use-toast';
import { Switch } from '@/components/ui/switch';

interface HRRole {
  id: number;
  code: string;
  name: string;
  description?: string;
  departmentId?: number;
  department?: {
    id: number;
    name: string;
    code: string;
  };
  level?: number;
  isActive: boolean;
  employeeCount?: number;
  createdAt: string;
  updatedAt: string;
}

interface Department {
  id: number;
  code: string;
  name: string;
  isActive: boolean;
}

export default function RolesPage() {
  const [roles, setRoles] = useState<HRRole[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false);
  const [selectedRole, setSelectedRole] = useState<HRRole | null>(null);
  const [editingRole, setEditingRole] = useState<HRRole | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    departmentId: undefined as number | undefined,
    isActive: true,
  });
  const { toast } = useToast();

  useEffect(() => {
    fetchRoles();
    fetchDepartments();
  }, []);

  const fetchDepartments = async () => {
    try {
      const data = await apiClient.getDepartments();
      setDepartments(Array.isArray(data) ? data : (data.data || []));
    } catch (error) {
      console.error('Failed to fetch departments:', error);
    }
  };

  const fetchRoles = async () => {
    try {
      setLoading(true);
      const data = await apiClient.getHRRoles();
      setRoles(Array.isArray(data) ? data : (data.data || []));
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to fetch HR roles',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const generateRoleCode = () => {
    if (roles.length === 0) return 'ROL0001';
    
    const roleCodes = roles
      .map(r => r.code)
      .filter(code => code.startsWith('ROL'))
      .map(code => parseInt(code.replace('ROL', '')) || 0);
    
    const maxCode = Math.max(0, ...roleCodes);
    const nextCode = maxCode + 1;
    return `ROL${nextCode.toString().padStart(4, '0')}`;
  };

  const handleOpenDialog = (role?: HRRole) => {
    if (role) {
      setEditingRole(role);
      setFormData({
        name: role.name,
        description: role.description || '',
        departmentId: role.departmentId,
        isActive: role.isActive,
      });
    } else {
      setEditingRole(null);
      setFormData({
        name: '',
        description: '',
        departmentId: undefined,
        isActive: true,
      });
    }
    setIsDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setIsDialogOpen(false);
    setEditingRole(null);
    setFormData({
      name: '',
      description: '',
      departmentId: undefined,
      isActive: true,
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.departmentId) {
      toast({
        title: 'Error',
        description: 'Please select a department',
        variant: 'destructive',
      });
      return;
    }

    try {
      const payload: any = {
        name: formData.name,
        description: formData.description || undefined,
        departmentId: Number(formData.departmentId),
        isActive: formData.isActive,
      };

      if (editingRole) {
        await apiClient.updateHRRole(editingRole.id, payload);
        toast({
          title: 'Success',
          description: 'Role updated successfully',
        });
      } else {
        payload.code = generateRoleCode();
        await apiClient.createHRRole(payload);
        toast({
          title: 'Success',
          description: 'Role created successfully',
        });
      }
      handleCloseDialog();
      fetchRoles();
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to save role',
        variant: 'destructive',
      });
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Are you sure you want to delete this role?')) {
      return;
    }

    try {
      await apiClient.deleteHRRole(id);
      toast({
        title: 'Success',
        description: 'Role deleted successfully',
      });
      fetchRoles();
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to delete role',
        variant: 'destructive',
      });
    }
  };

  const handleViewDetails = (role: HRRole) => {
    setSelectedRole(role);
    setIsDetailsModalOpen(true);
  };

  const handleToggleStatus = async (role: HRRole) => {
    try {
      await apiClient.updateHRRole(role.id, { isActive: !role.isActive });
      toast({
        title: 'Success',
        description: `Role ${!role.isActive ? 'activated' : 'deactivated'} successfully`,
      });
      fetchRoles();
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to update role status',
        variant: 'destructive',
      });
    }
  };

  const filteredRoles = roles.filter(
    (role) =>
      role.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      role.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (role.description && role.description.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const activeRoles = roles.filter(role => role.isActive).length;
  const totalEmployees = roles.reduce((sum, role) => sum + (role.employeeCount || 0), 0);

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight flex items-center gap-2">
            <Briefcase className="h-8 w-8" />
            Role Management
          </h1>
          <p className="text-muted-foreground mt-1">
            Manage job roles and designations across your organization
          </p>
        </div>
        <Button onClick={() => handleOpenDialog()} className="gap-2">
          <Plus className="h-4 w-4" />
          Add Role
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-3 mb-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Roles</CardTitle>
            <Briefcase className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{roles.length}</div>
            <p className="text-xs text-muted-foreground">
              {activeRoles} active
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Roles</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{activeRoles}</div>
            <p className="text-xs text-muted-foreground">
              Currently in use
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Assigned Employees</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalEmployees}</div>
            <p className="text-xs text-muted-foreground">
              Across all roles
            </p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>All Roles</CardTitle>
          <CardDescription>
            View and manage all job roles and designations
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="mb-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search roles by name, code or description..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>

          {loading ? (
            <div className="text-center py-8 text-muted-foreground">Loading roles...</div>
          ) : filteredRoles.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              {searchQuery ? 'No roles found matching your search' : 'No roles yet. Create your first role!'}
            </div>
          ) : (
            <div className="border rounded-lg">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Code</TableHead>
                    <TableHead>Name</TableHead>
                    <TableHead>Department</TableHead>
                    <TableHead>Employees</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredRoles.map((role) => (
                    <TableRow key={role.id}>
                      <TableCell className="font-mono font-medium">{role.code}</TableCell>
                      <TableCell className="font-medium">{role.name}</TableCell>
                      <TableCell>
                        {role.department ? (
                          <div className="flex items-center gap-2">
                            <Building2 className="h-4 w-4 text-muted-foreground" />
                            {role.department.name}
                          </div>
                        ) : (
                          <span className="text-muted-foreground">Not assigned</span>
                        )}
                      </TableCell>
                      <TableCell>{role.employeeCount || 0}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Switch
                            checked={role.isActive}
                            onCheckedChange={() => handleToggleStatus(role)}
                          />
                          <Badge variant={role.isActive ? 'default' : 'secondary'}>
                            {role.isActive ? 'Active' : 'Inactive'}
                          </Badge>
                        </div>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleViewDetails(role)}
                            title="View Details"
                          >
                            <Eye className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleOpenDialog(role)}
                            title="Edit"
                          >
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDelete(role.id)}
                            title="Delete"
                          >
                            <Trash2 className="h-4 w-4 text-destructive" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>
              {editingRole ? 'Edit Role' : 'Add New Role'}
            </DialogTitle>
            <DialogDescription>
              {editingRole
                ? 'Update the role information below'
                : 'Fill in the details to create a new role'}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit}>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="name">Role Name *</Label>
                <Input
                  id="name"
                  placeholder="e.g., Senior Manager, Software Engineer"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                  maxLength={150}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  placeholder="Brief description of the role and responsibilities"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  rows={3}
                  maxLength={500}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="department">Department *</Label>
                <Select
                  value={formData.departmentId?.toString() || ''}
                  onValueChange={(value) => setFormData({ ...formData, departmentId: value ? Number(value) : undefined })}
                  required
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select department" />
                  </SelectTrigger>
                  <SelectContent>
                    {departments.map((dept) => (
                      <SelectItem key={dept.id} value={dept.id.toString()}>
                        {dept.name} ({dept.code})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="flex items-center space-x-2">
                <Switch
                  id="isActive"
                  checked={formData.isActive}
                  onCheckedChange={(checked) => setFormData({ ...formData, isActive: checked })}
                />
                <Label htmlFor="isActive">Active</Label>
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={handleCloseDialog}>
                Cancel
              </Button>
              <Button type="submit">
                {editingRole ? 'Update Role' : 'Create Role'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={isDetailsModalOpen} onOpenChange={setIsDetailsModalOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Briefcase className="h-5 w-5" />
              {selectedRole?.name}
            </DialogTitle>
            <DialogDescription>
              Role Code: {selectedRole?.code} | Status: {' '}
              <Badge variant={selectedRole?.isActive ? 'default' : 'secondary'}>
                {selectedRole?.isActive ? 'Active' : 'Inactive'}
              </Badge>
            </DialogDescription>
          </DialogHeader>
          {selectedRole && (
            <div className="space-y-4">
              <div>
                <h3 className="font-semibold mb-2">Description</h3>
                <p className="text-sm text-muted-foreground">
                  {selectedRole.description || 'No description provided'}
                </p>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <h3 className="font-semibold mb-2">Department</h3>
                  <p className="text-sm text-muted-foreground">
                    {selectedRole.department ? selectedRole.department.name : 'Not assigned'}
                  </p>
                </div>
                <div>
                  <h3 className="font-semibold mb-2">Assigned Employees</h3>
                  <p className="text-sm text-muted-foreground">
                    {selectedRole.employeeCount || 0} employees
                  </p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <h3 className="font-semibold mb-2">Created</h3>
                  <p className="text-sm text-muted-foreground">
                    {new Date(selectedRole.createdAt).toLocaleString()}
                  </p>
                </div>
                <div>
                  <h3 className="font-semibold mb-2">Last Updated</h3>
                  <p className="text-sm text-muted-foreground">
                    {new Date(selectedRole.updatedAt).toLocaleString()}
                  </p>
                </div>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button onClick={() => setIsDetailsModalOpen(false)}>Close</Button>
            <Button onClick={() => {
              setIsDetailsModalOpen(false);
              if (selectedRole) handleOpenDialog(selectedRole);
            }}>
              Edit Role
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
