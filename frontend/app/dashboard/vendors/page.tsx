'use client';

import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { apiClient } from '@/lib/api';
import { usePermissions } from '@/contexts/PermissionsContext';

const defaultVendorTypes = ['Hotel', 'Transport', 'Activity', 'Restaurant'];

export default function VendorsPage() {
  const router = useRouter();
  const { canCreate, canEdit, canDelete } = usePermissions();
  const [vendors, setVendors] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [selectedVendor, setSelectedVendor] = useState<any>(null);
  const [vendorTypes, setVendorTypes] = useState<string[]>(defaultVendorTypes);
  const [formData, setFormData] = useState({
    vendorName: '',
    contactPerson: '',
    email: '',
    phone: '',
    vendorType: 'Hotel',
    city: '',
    status: 'Active',
  });
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');

  useEffect(() => {
    fetchVendors();
  }, []);

  const fetchVendors = async () => {
    try {
      setLoading(true);
      const response = await apiClient.getVendors({ page: 1, limit: 100 });
      const fetchedVendors = response.data || [];
      setVendors(fetchedVendors);
      const typesFromApi = fetchedVendors.map((vendor: any) => vendor.vendorType).filter(Boolean);
      setVendorTypes((prev) => Array.from(new Set([...defaultVendorTypes, ...prev, ...typesFromApi])));
    } catch (error) {
      console.error('Failed to fetch vendors:', error);
    } finally {
      setLoading(false);
    }
  };

  const ensureVendorTypeInOptions = (type: string) => {
    if (!type) return;
    setVendorTypes((prev) => (prev.includes(type) ? prev : [...prev, type]));
  };

  const handleCreate = async () => {
    try {
      await apiClient.createVendor(formData);
      setShowCreateDialog(false);
      setFormData({
        vendorName: '',
        contactPerson: '',
        email: '',
        phone: '',
        vendorType: 'Hotel',
        city: '',
        status: 'Active',
      });
      fetchVendors();
    } catch (error) {
      console.error('Failed to create vendor:', error);
      alert('Failed to create vendor');
    }
  };

  const handleEdit = async () => {
    try {
      await apiClient.updateVendor(selectedVendor.id, formData);
      setShowEditDialog(false);
      setSelectedVendor(null);
      fetchVendors();
    } catch (error) {
      console.error('Failed to update vendor:', error);
      alert('Failed to update vendor');
    }
  };

  const handleDelete = async () => {
    try {
      await apiClient.deleteVendor(selectedVendor.id);
      setShowDeleteDialog(false);
      setSelectedVendor(null);
      fetchVendors();
    } catch (error) {
      console.error('Failed to delete vendor:', error);
      alert('Failed to delete vendor');
    }
  };

  const openEditDialog = (vendor: any) => {
    setSelectedVendor(vendor);
    ensureVendorTypeInOptions(vendor.vendorType);
    setFormData({
      vendorName: vendor.vendorName,
      contactPerson: vendor.contactPerson,
      email: vendor.email,
      phone: vendor.phone,
      vendorType: vendor.vendorType,
      city: vendor.city,
      status: vendor.status,
    });
    setShowEditDialog(true);
  };

  const openDeleteDialog = (vendor: any) => {
    setSelectedVendor(vendor);
    setShowDeleteDialog(true);
  };

  const filteredVendors = useMemo(() => {
    return vendors
      .filter((v) => {
        const term = search.toLowerCase();
        if (!term) return true;
        return (
          v.vendorName?.toLowerCase().includes(term) ||
          v.vendorId?.toLowerCase().includes(term) ||
          v.email?.toLowerCase().includes(term)
        );
      })
      .filter((v) => (typeFilter === 'All' ? true : v.vendorType === typeFilter))
      .filter((v) => (statusFilter === 'All' ? true : v.status === statusFilter));
  }, [vendors, search, typeFilter, statusFilter]);

  const stats = useMemo(() => {
    const totalActive = vendors.filter((v) => (v.status || '').toLowerCase() === 'active').length;
    const typeCounts: Record<string, number> = {};
    vendors.forEach((v) => {
      const type = v.vendorType || 'Other';
      typeCounts[type] = (typeCounts[type] || 0) + 1;
    });
    return { totalActive, typeCounts };
  }, [vendors]);

  const clearFilters = () => {
    setSearch('');
    setTypeFilter('All');
    setStatusFilter('All');
  };

  const renderRating = (rating: any) => {
    const value = Number(rating) || 0;
    return (
      <div className="flex items-center gap-1">
        {Array.from({ length: 5 }).map((_, idx) => (
          <span key={idx} className={idx < value ? 'text-amber-400' : 'text-gray-300'}>
            ★
          </span>
        ))}
        <span className="text-xs text-gray-500">{value.toFixed(1)}</span>
      </div>
    );
  };

  const typeOptions = ['All', ...vendorTypes];
  const statusOptions = ['All', 'Active', 'Inactive'];

  return (
    <div className="space-y-6">
      <div className="rounded-3xl bg-gradient-to-r from-purple-600 to-indigo-600 text-white p-8 shadow-lg">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <p className="text-sm opacity-80">Manage vendors with document tracking & expiry alerts</p>
            <h1 className="text-3xl font-bold mt-1">Vendor Management</h1>
          </div>
          <div className="flex items-center gap-3">
            <Button
              variant="secondary"
              className="bg-white text-gray-800 hover:bg-white/90"
              onClick={() => router.push('/dashboard')}
            >
              Dashboard
            </Button>
            {canCreate('vendors') && (
              <Button
                className="bg-white/10 hover:bg-white/20 text-white border border-white/30"
                onClick={() => setShowCreateDialog(true)}
              >
                + Add New Vendor
              </Button>
            )}
          </div>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-4 lg:grid-cols-6">
        <StatCard label="Total Active" value={stats.totalActive} accent="from-purple-500 to-indigo-500" />
        {['Hotel', 'Transport', 'Activity', 'Sightseeing', 'Restaurant'].map((type) => (
          <StatCard
            key={type}
            label={type}
            value={stats.typeCounts[type] || 0}
            accent={type === 'Hotel' ? 'from-purple-400 to-purple-600' : 'from-indigo-400 to-indigo-600'}
          />
        ))}
      </div>

      <Card className="border-0 shadow-lg">
        <CardContent className="space-y-4 pt-6">
          <div className="grid gap-3 md:grid-cols-4">
            <Input
              placeholder="Search vendors..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="bg-white"
            />
            <select
              className="flex h-10 w-full rounded-md border border-input bg-white px-3 py-2 text-sm"
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
            >
              {typeOptions.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
            <select
              className="flex h-10 w-full rounded-md border border-input bg-white px-3 py-2 text-sm"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              {statusOptions.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
            <div className="flex items-center gap-2">
              <Button variant="outline" className="w-full" onClick={clearFilters}>
                Clear Filters
              </Button>
            </div>
          </div>

          {loading ? (
            <p>Loading vendors...</p>
          ) : filteredVendors.length === 0 ? (
            <p>No vendors found. Adjust filters or add a new vendor.</p>
          ) : (
            <div className="overflow-hidden rounded-xl border border-purple-100 shadow-sm">
              <Table>
                <TableHeader className="bg-gradient-to-r from-purple-600 to-indigo-600 text-white">
                  <TableRow>
                    <TableHead className="text-white">Vendor ID</TableHead>
                    <TableHead className="text-white">Name</TableHead>
                    <TableHead className="text-white">Type</TableHead>
                    <TableHead className="text-white">Contact</TableHead>
                    <TableHead className="text-white">Location</TableHead>
                    <TableHead className="text-white">Rating</TableHead>
                    <TableHead className="text-white">Status</TableHead>
                    <TableHead className="text-white text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredVendors.map((vendor) => (
                    <TableRow key={vendor.id} className="hover:bg-purple-50/70">
                      <TableCell className="font-semibold">{vendor.vendorId}</TableCell>
                      <TableCell>
                        <div className="flex flex-col">
                          <span className="font-medium text-gray-900">{vendor.vendorName}</span>
                          {vendor.website && (
                            <span className="text-xs text-blue-600">{vendor.website}</span>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <span className="inline-flex items-center rounded-full bg-purple-100 px-3 py-1 text-xs font-semibold text-purple-700">
                          {vendor.vendorType || 'N/A'}
                        </span>
                      </TableCell>
                      <TableCell>
                        <div className="text-sm text-gray-700 space-y-1">
                          {vendor.email && <div>{vendor.email}</div>}
                          {vendor.phone && <div className="text-gray-500">{vendor.phone}</div>}
                        </div>
                      </TableCell>
                      <TableCell className="text-sm text-gray-700">
                        {vendor.city || vendor.country || 'N/A'}
                      </TableCell>
                      <TableCell>{renderRating(vendor.rating)}</TableCell>
                      <TableCell>
                        <span
                          className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold ${
                            vendor.status === 'Active'
                              ? 'bg-emerald-100 text-emerald-700'
                              : 'bg-rose-100 text-rose-700'
                          }`}
                        >
                          {vendor.status || 'N/A'}
                        </span>
                      </TableCell>
                      <TableCell className="text-right space-x-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => router.push(`/dashboard/vendors/${vendor.id}`)}
                          className="border-sky-200 text-sky-700 hover:bg-sky-50"
                        >
                          View
                        </Button>
                        {canEdit('vendors') && (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => openEditDialog(vendor)}
                            className="border-amber-200 text-amber-700 hover:bg-amber-50"
                          >
                            Edit
                          </Button>
                        )}
                        {canDelete('vendors') && (
                          <Button
                            variant="destructive"
                            size="sm"
                            onClick={() => openDeleteDialog(vendor)}
                            className="bg-rose-600 hover:bg-rose-700"
                          >
                            Delete
                          </Button>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Create Dialog */}
      <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create New Vendor</DialogTitle>
            <DialogDescription>Add a new vendor to the system</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="vendorName">Vendor Name</Label>
              <Input
                id="vendorName"
                value={formData.vendorName}
                onChange={(e) => setFormData({ ...formData, vendorName: e.target.value })}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="contactPerson">Contact Person</Label>
              <Input
                id="contactPerson"
                value={formData.contactPerson}
                onChange={(e) => setFormData({ ...formData, contactPerson: e.target.value })}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="phone">Phone</Label>
              <Input
                id="phone"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="vendorType">Vendor Type</Label>
              <select
                id="vendorType"
                className="flex h-10 w-full flex-1 rounded-md border border-input bg-background px-3 py-2 text-sm"
                value={formData.vendorType}
                onChange={(e) => setFormData({ ...formData, vendorType: e.target.value })}
              >
                {vendorTypes.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="city">City</Label>
              <Input
                id="city"
                value={formData.city}
                onChange={(e) => setFormData({ ...formData, city: e.target.value })}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowCreateDialog(false)}>
              Cancel
            </Button>
            <Button onClick={handleCreate}>Create</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Dialog */}
      <Dialog open={showEditDialog} onOpenChange={setShowEditDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Vendor</DialogTitle>
            <DialogDescription>Update vendor information</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="edit-vendorName">Vendor Name</Label>
              <Input
                id="edit-vendorName"
                value={formData.vendorName}
                onChange={(e) => setFormData({ ...formData, vendorName: e.target.value })}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="edit-contactPerson">Contact Person</Label>
              <Input
                id="edit-contactPerson"
                value={formData.contactPerson}
                onChange={(e) => setFormData({ ...formData, contactPerson: e.target.value })}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="edit-email">Email</Label>
              <Input
                id="edit-email"
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="edit-phone">Phone</Label>
              <Input
                id="edit-phone"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="edit-vendorType">Vendor Type</Label>
              <select
                id="edit-vendorType"
                className="flex h-10 w-full flex-1 rounded-md border border-input bg-background px-3 py-2 text-sm"
                value={formData.vendorType}
                onChange={(e) => setFormData({ ...formData, vendorType: e.target.value })}
              >
                {vendorTypes.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="edit-city">City</Label>
              <Input
                id="edit-city"
                value={formData.city}
                onChange={(e) => setFormData({ ...formData, city: e.target.value })}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowEditDialog(false)}>
              Cancel
            </Button>
            <Button onClick={handleEdit}>Save Changes</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Dialog */}
      <Dialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Vendor</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete {selectedVendor?.vendorName}? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowDeleteDialog(false)}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleDelete}>
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function StatCard({ label, value, accent }: { label: string; value: number; accent: string }) {
  return (
    <div className="rounded-2xl bg-white shadow-md border border-purple-50">
      <div className={`h-2 rounded-t-2xl bg-gradient-to-r ${accent}`} />
      <div className="p-4">
        <div className="text-3xl font-bold text-gray-800">{value}</div>
        <div className="text-xs text-gray-500 mt-1 uppercase tracking-wide">{label}</div>
      </div>
    </div>
  );
}
