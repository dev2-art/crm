'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { apiClient } from '@/lib/api';

export default function LeadDetailPage() {
  const params = useParams();
  const router = useRouter();
  const [lead, setLead] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchLead = async () => {
      try {
        const id = parseInt(params.id as string);
        const response = await apiClient.getLead(id);
        setLead(response);
      } catch (error) {
        console.error('Failed to fetch lead:', error);
      } finally {
        setLoading(false);
      }
    };

    if (params.id) {
      fetchLead();
    }
  }, [params.id]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <p>Loading lead details...</p>
      </div>
    );
  }

  if (!lead) {
    return (
      <div className="flex items-center justify-center h-64">
        <p>Lead not found</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">Lead Details</h1>
        <div className="space-x-2">
          <Button variant="outline" onClick={() => router.push(`/dashboard/quotes?leadId=${lead.id}`)}>
            View Quotes
          </Button>
          <Button variant="outline" onClick={() => router.push('/dashboard/leads')}>
            Back to Leads
          </Button>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Contact Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <p className="text-sm font-medium text-gray-500">Name</p>
              <p className="text-lg font-semibold">{lead.name}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500">Email</p>
              <p className="text-lg">{lead.email}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500">Mobile</p>
              <p className="text-lg">{lead.mobile}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500">Status</p>
              <p className="text-lg">
                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                  lead.status === 'won' ? 'bg-green-100 text-green-800' :
                  lead.status === 'lost' ? 'bg-red-100 text-red-800' :
                  'bg-blue-100 text-blue-800'
                }`}>
                  {lead.status}
                </span>
              </p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Travel Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <p className="text-sm font-medium text-gray-500">Destination</p>
              <p className="text-lg">{lead.destination}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500">Travel Date</p>
              <p className="text-lg">{lead.travelDate ? new Date(lead.travelDate).toLocaleDateString() : '-'}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500">Source</p>
              <p className="text-lg">{lead.source}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500">Lead Score</p>
              <p className="text-lg">{lead.leadScore || 0}</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Assignment & Tracking</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <p className="text-sm font-medium text-gray-500">Assigned To</p>
              <p className="text-lg">{lead.assignedUser?.name || 'Unassigned'}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500">Priority</p>
              <p className="text-lg capitalize">{lead.priority || 'medium'}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500">Estimated Value</p>
              <p className="text-lg">{lead.estimatedValue || '0'}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500">Conversion Probability</p>
              <p className="text-lg">{lead.conversionProbability || '0'}%</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>UTM Tracking</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <p className="text-sm font-medium text-gray-500">UTM Source</p>
              <p className="text-lg">{lead.utmSource || '-'}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500">UTM Medium</p>
              <p className="text-lg">{lead.utmMedium || '-'}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500">UTM Campaign</p>
              <p className="text-lg">{lead.utmCampaign || '-'}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500">Referral Code</p>
              <p className="text-lg">{lead.referralCode || '-'}</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
