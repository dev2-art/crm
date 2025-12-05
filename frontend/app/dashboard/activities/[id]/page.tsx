'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { apiClient } from '@/lib/api';

export default function ActivityDetailPage() {
  const params = useParams();
  const router = useRouter();
  const [activity, setActivity] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchActivity = async () => {
      try {
        const id = parseInt(params.id as string);
        const response = await apiClient.getActivity(id);
        setActivity(response);
      } catch (error) {
        console.error('Failed to fetch activity:', error);
      } finally {
        setLoading(false);
      }
    };

    if (params.id) {
      fetchActivity();
    }
  }, [params.id]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <p>Loading activity details...</p>
      </div>
    );
  }

  if (!activity) {
    return (
      <div className="flex items-center justify-center h-64">
        <p>Activity not found</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">Activity Details</h1>
        <Button variant="outline" onClick={() => router.push('/dashboard/activities')}>
          Back to Activities
        </Button>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Basic Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <p className="text-sm font-medium text-gray-500">Activity Name</p>
              <p className="text-lg font-semibold">{activity.activityName}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500">Category</p>
              <p className="text-lg">{activity.category}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500">Description</p>
              <p className="text-lg">{activity.activityDescription || '-'}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500">Status</p>
              <p className="text-lg">
                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                  activity.status === 'Active' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                }`}>
                  {activity.status}
                </span>
              </p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Location Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <p className="text-sm font-medium text-gray-500">Destination</p>
              <p className="text-lg">{activity.destination}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500">City</p>
              <p className="text-lg">{activity.cityName || '-'}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500">Location</p>
              <p className="text-lg">{activity.activityLocation || '-'}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500">Vendor</p>
              <p className="text-lg">{activity.vendorName || '-'}</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Pricing Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <p className="text-sm font-medium text-gray-500">Currency</p>
              <p className="text-lg">{activity.currency}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500">Base Rate</p>
              <p className="text-lg font-semibold">{activity.currency} {activity.baseRate}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500">Markup Percentage</p>
              <p className="text-lg">{activity.markupPercentage}%</p>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500">Final Rate</p>
              <p className="text-lg font-semibold text-green-600">{activity.currency} {activity.finalRate}</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Additional Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <p className="text-sm font-medium text-gray-500">Hotel Category</p>
              <p className="text-lg">{activity.hotelCategory || '-'}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500">Room Category</p>
              <p className="text-lg">{activity.roomCategory || '-'}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500">Cancellation Days</p>
              <p className="text-lg">{activity.cancellationDays || '-'} days</p>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500">Rating</p>
              <p className="text-lg">{activity.rating || '0'} / 5</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
