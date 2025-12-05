'use client';

import { useEffect, useState } from 'react';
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

export default function ActivitiesPage() {
  const router = useRouter();
  const { canCreate, canEdit, canDelete } = usePermissions();
  const [activities, setActivities] = useState<any[]>([]);
  const [vendors, setVendors] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [selectedActivity, setSelectedActivity] = useState<any>(null);
  const [formData, setFormData] = useState({
    vendorId: '',
    destination: '',
    cityName: '',
    category: 'Hotel',
    activityName: '',
    activityDescription: '',
    baseRate: '',
    markupPercentage: '15',
    currency: 'INR',
    status: 'Active',
  });

  useEffect(() => {
    fetchActivities();
    fetchVendors();
  }, []);

  const fetchActivities = async () => {
    try {
      setLoading(true);
      const response = await apiClient.getActivities({ page: 1, limit: 100 });
      setActivities(response.data || []);
    } catch (error) {
      console.error('Failed to fetch activities:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchVendors = async () => {
    try {
      const response = await apiClient.getVendors({ page: 1, limit: 100 });
      setVendors(response.data || []);
    } catch (error) {
      console.error('Failed to fetch vendors:', error);
    }
  };

  const handleCreate = async () => {
    try {
      await apiClient.createActivity(formData);
      setShowCreateDialog(false);
      setFormData({
        vendorId: '',
        destination: '',
        cityName: '',
        category: 'Hotel',
        activityName: '',
        activityDescription: '',
        baseRate: '',
        markupPercentage: '15',
        currency: 'INR',
        status: 'Active',
      });
      fetchActivities();
    } catch (error) {
      console.error('Failed to create activity:', error);
      alert('Failed to create activity');
    }
  };

  const handleEdit = async () => {
    try {
      await apiClient.updateActivity(selectedActivity.id, formData);
      setShowEditDialog(false);
      setSelectedActivity(null);
      fetchActivities();
    } catch (error) {
      console.error('Failed to update activity:', error);
      alert('Failed to update activity');
    }
  };

  const handleDelete = async () => {
    try {
      await apiClient.deleteActivity(selectedActivity.id);
      setShowDeleteDialog(false);
      setSelectedActivity(null);
      fetchActivities();
    } catch (error) {
      console.error('Failed to delete activity:', error);
      alert('Failed to delete activity');
    }
  };

  const openEditDialog = (activity: any) => {
    setSelectedActivity(activity);
    setFormData({
      vendorId: activity.vendorId || '',
      destination: activity.destination,
      cityName: activity.cityName,
      category: activity.category,
      activityName: activity.activityName,
      activityDescription: activity.activityDescription || '',
      baseRate: activity.baseRate,
      markupPercentage: activity.markupPercentage,
      currency: activity.currency,
      status: activity.status,
    });
    setShowEditDialog(true);
  };

  const openDeleteDialog = (activity: any) => {
    setSelectedActivity(activity);
    setShowDeleteDialog(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">Activity Master</h1>
        {canCreate('activities') && (
          <Button onClick={() => setShowCreateDialog(true)}>Create Activity</Button>
        )}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>All Activities</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <p>Loading activities...</p>
          ) : activities.length === 0 ? (
            <p>No activities found. Create your first activity to get started.</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Activity Name</TableHead>
                  <TableHead>Destination</TableHead>
                  <TableHead>Vendor</TableHead>
                  <TableHead>Base Rate</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {activities.map((activity) => (
                  <TableRow key={activity.id}>
                    <TableCell>{activity.activityName}</TableCell>
                    <TableCell>{activity.destination}</TableCell>
                    <TableCell>{activity.vendorName}</TableCell>
                    <TableCell>{activity.currency} {activity.baseRate}</TableCell>
                    <TableCell>{activity.status}</TableCell>
                    <TableCell className="space-x-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => router.push(`/dashboard/activities/${activity.id}`)}
                      >
                        View
                      </Button>
                      {canEdit('activities') && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => openEditDialog(activity)}
                        >
                          Edit
                        </Button>
                      )}
                      {canDelete('activities') && (
                        <Button
                          variant="destructive"
                          size="sm"
                          onClick={() => openDeleteDialog(activity)}
                        >
                          Delete
                        </Button>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Create Dialog */}
      <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
        <DialogContent className="max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Create New Activity</DialogTitle>
            <DialogDescription>Add a new activity to the master list</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="activityName">Activity Name</Label>
              <Input
                id="activityName"
                value={formData.activityName}
                onChange={(e) => setFormData({ ...formData, activityName: e.target.value })}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="vendor">Vendor</Label>
              <select
                id="vendor"
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                value={formData.vendorId}
                onChange={(e) => setFormData({ ...formData, vendorId: e.target.value })}
              >
                <option value="">Select Vendor</option>
                {vendors.map((vendor) => (
                  <option key={vendor.id} value={vendor.id}>
                    {vendor.vendorName}
                  </option>
                ))}
              </select>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="destination">Destination</Label>
              <Input
                id="destination"
                value={formData.destination}
                onChange={(e) => setFormData({ ...formData, destination: e.target.value })}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="cityName">City</Label>
              <Input
                id="cityName"
                value={formData.cityName}
                onChange={(e) => setFormData({ ...formData, cityName: e.target.value })}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="category">Category</Label>
              <select
                id="category"
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
              >
                <option value="Hotel">Hotel</option>
                <option value="Transport">Transport</option>
                <option value="Activity">Activity</option>
                <option value="Restaurant">Restaurant</option>
                <option value="Sightseeing">Sightseeing</option>
              </select>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="activityDescription">Description</Label>
              <Input
                id="activityDescription"
                value={formData.activityDescription}
                onChange={(e) => setFormData({ ...formData, activityDescription: e.target.value })}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="baseRate">Base Rate</Label>
              <Input
                id="baseRate"
                type="number"
                value={formData.baseRate}
                onChange={(e) => setFormData({ ...formData, baseRate: e.target.value })}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="markupPercentage">Markup %</Label>
              <Input
                id="markupPercentage"
                type="number"
                value={formData.markupPercentage}
                onChange={(e) => setFormData({ ...formData, markupPercentage: e.target.value })}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="currency">Currency</Label>
              <select
                id="currency"
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                value={formData.currency}
                onChange={(e) => setFormData({ ...formData, currency: e.target.value })}
              >
                <option value="INR">INR</option>
                <option value="USD">USD</option>
                <option value="EUR">EUR</option>
              </select>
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
        <DialogContent className="max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit Activity</DialogTitle>
            <DialogDescription>Update activity information</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="edit-activityName">Activity Name</Label>
              <Input
                id="edit-activityName"
                value={formData.activityName}
                onChange={(e) => setFormData({ ...formData, activityName: e.target.value })}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="edit-destination">Destination</Label>
              <Input
                id="edit-destination"
                value={formData.destination}
                onChange={(e) => setFormData({ ...formData, destination: e.target.value })}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="edit-cityName">City</Label>
              <Input
                id="edit-cityName"
                value={formData.cityName}
                onChange={(e) => setFormData({ ...formData, cityName: e.target.value })}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="edit-category">Category</Label>
              <select
                id="edit-category"
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
              >
                <option value="Hotel">Hotel</option>
                <option value="Transport">Transport</option>
                <option value="Activity">Activity</option>
                <option value="Restaurant">Restaurant</option>
                <option value="Sightseeing">Sightseeing</option>
              </select>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="edit-activityDescription">Description</Label>
              <Input
                id="edit-activityDescription"
                value={formData.activityDescription}
                onChange={(e) => setFormData({ ...formData, activityDescription: e.target.value })}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="edit-baseRate">Base Rate</Label>
              <Input
                id="edit-baseRate"
                type="number"
                value={formData.baseRate}
                onChange={(e) => setFormData({ ...formData, baseRate: e.target.value })}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="edit-markupPercentage">Markup %</Label>
              <Input
                id="edit-markupPercentage"
                type="number"
                value={formData.markupPercentage}
                onChange={(e) => setFormData({ ...formData, markupPercentage: e.target.value })}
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
            <DialogTitle>Delete Activity</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete {selectedActivity?.activityName}? This action cannot be undone.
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
