'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { apiClient } from '@/lib/api';

export default function VendorDetailPage() {
  const params = useParams();
  const router = useRouter();
  const [vendor, setVendor] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchVendor = async () => {
      try {
        const id = parseInt(params.id as string);
        const response = await apiClient.getVendor(id);
        setVendor(response);
      } catch (error) {
        console.error('Failed to fetch vendor:', error);
      } finally {
        setLoading(false);
      }
    };

    if (params.id) {
      fetchVendor();
    }
  }, [params.id]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <p>Loading vendor details...</p>
      </div>
    );
  }

  if (!vendor) {
    return (
      <div className="flex items-center justify-center h-64">
        <p>Vendor not found</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">Vendor Details</h1>
        <Button variant="outline" onClick={() => router.push('/dashboard/vendors')}>
          Back to Vendors
        </Button>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Basic Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <p className="text-sm font-medium text-gray-500">Vendor ID</p>
              <p className="text-lg">{vendor.vendorId}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500">Vendor Name</p>
              <p className="text-lg">{vendor.vendorName}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500">Vendor Type</p>
              <p className="text-lg">{vendor.vendorType}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500">Status</p>
              <p className="text-lg">
                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                  vendor.status === 'Active' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                }`}>
                  {vendor.status}
                </span>
              </p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Contact Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <p className="text-sm font-medium text-gray-500">Contact Person</p>
              <p className="text-lg">{vendor.contactPerson || '-'}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500">Email</p>
              <p className="text-lg">{vendor.email || '-'}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500">Phone</p>
              <p className="text-lg">{vendor.phone || '-'}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500">Escalation Contact</p>
              <p className="text-lg">{vendor.escalationContactName || '-'}</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Location Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <p className="text-sm font-medium text-gray-500">City</p>
              <p className="text-lg">{vendor.city || '-'}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500">Country</p>
              <p className="text-lg">{vendor.country || '-'}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500">Address</p>
              <p className="text-lg">{vendor.address || '-'}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500">Website</p>
              <p className="text-lg">{vendor.website || '-'}</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Business Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <p className="text-sm font-medium text-gray-500">Markup Percentage</p>
              <p className="text-lg">{vendor.markupPercentage}%</p>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500">Rating</p>
              <p className="text-lg">{vendor.rating || '0'} / 5</p>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500">Created At</p>
              <p className="text-lg">{new Date(vendor.createdAt).toLocaleDateString()}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500">Updated At</p>
              <p className="text-lg">{new Date(vendor.updatedAt).toLocaleDateString()}</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
