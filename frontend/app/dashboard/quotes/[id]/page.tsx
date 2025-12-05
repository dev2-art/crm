'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { apiClient } from '@/lib/api';

export default function QuoteDetailPage() {
  const router = useRouter();
  const params = useParams();
  const quoteId = params.id as string;
  
  const [quote, setQuote] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (quoteId) {
      fetchQuote();
    }
  }, [quoteId]);

  const fetchQuote = async () => {
    try {
      setLoading(true);
      const data = await apiClient.getQuote(parseInt(quoteId));
      setQuote(data);
    } catch (err) {
      setError('Failed to fetch quote');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleDuplicate = async () => {
    try {
      const newQuote = await apiClient.duplicateQuote(parseInt(quoteId));
      router.push(`/dashboard/quotes/${newQuote.id}`);
    } catch (err) {
      setError('Failed to duplicate quote');
      console.error(err);
    }
  };

  const handleStatusChange = async (newStatus: string) => {
    try {
      await apiClient.updateQuote(parseInt(quoteId), { status: newStatus });
      fetchQuote();
    } catch (err) {
      setError('Failed to update quote status');
      console.error(err);
    }
  };

  const handleDownloadPdf = async () => {
    try {
      const blob = await apiClient.downloadQuotePdf(parseInt(quoteId));
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `quote-${quote.quoteNumber}.pdf`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (err) {
      setError('Failed to download PDF');
      console.error(err);
    }
  };

  const handleSendEmail = async () => {
    try {
      await apiClient.sendQuote(parseInt(quoteId), {
        method: 'email',
        recipientEmail: quote.customerEmail,
      });
      alert('Quote sent via email successfully!');
      fetchQuote();
    } catch (err) {
      setError('Failed to send email');
      console.error(err);
    }
  };

  const handleSendWhatsApp = async () => {
    try {
      const result = await apiClient.sendQuote(parseInt(quoteId), {
        method: 'whatsapp',
        recipientMobile: quote.customerMobile,
      });
      alert('Quote prepared for WhatsApp. Share the PDF link with the customer.');
      fetchQuote();
    } catch (err) {
      setError('Failed to prepare WhatsApp share');
      console.error(err);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <p>Loading quote...</p>
      </div>
    );
  }

  if (!quote) {
    return (
      <div className="flex items-center justify-center h-64">
        <p>Quote not found</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">{quote.quoteNumber}</h1>
          <p className="text-gray-500">Version {quote.version}</p>
        </div>
        <div className="flex gap-2">
          <Button onClick={handleDownloadPdf}>
            Download PDF
          </Button>
          <Button variant="outline" onClick={handleSendEmail}>
            Send Email
          </Button>
          <Button variant="outline" onClick={handleSendWhatsApp}>
            Share WhatsApp
          </Button>
          <Button variant="outline" onClick={handleDuplicate}>
            Duplicate
          </Button>
          <Button variant="outline" onClick={() => router.push('/dashboard/quotes')}>
            Back to Quotes
          </Button>
        </div>
      </div>

      {error && (
        <div className="rounded-md bg-red-50 p-3 text-sm text-red-800">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Customer Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <div>
              <span className="font-semibold">Name:</span> {quote.customerName}
            </div>
            <div>
              <span className="font-semibold">Email:</span> {quote.customerEmail || '-'}
            </div>
            <div>
              <span className="font-semibold">Mobile:</span> {quote.customerMobile || '-'}
            </div>
            <div>
              <span className="font-semibold">Destination:</span> {quote.destination || '-'}
            </div>
            <div>
              <span className="font-semibold">Travel Dates:</span>{' '}
              {quote.travelStartDate
                ? `${new Date(quote.travelStartDate).toLocaleDateString()} - ${
                    quote.travelEndDate
                      ? new Date(quote.travelEndDate).toLocaleDateString()
                      : '-'
                  }`
                : '-'}
            </div>
            <div>
              <span className="font-semibold">Pax:</span> {quote.numberOfPax} ({quote.numberOfAdults} adults, {quote.numberOfChildren} children)
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Pricing Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <div>
              <span className="font-semibold">Currency:</span> {quote.currency}
            </div>
            <div>
              <span className="font-semibold">Cost Price:</span> {quote.currency} {Number(quote.totalCostPrice).toFixed(2)}
            </div>
            <div>
              <span className="font-semibold">Profit ({quote.profitPercentage}%):</span> {quote.currency} {Number(quote.profitAmount).toFixed(2)}
            </div>
            <div>
              <span className="font-semibold">Selling Price:</span> {quote.currency} {Number(quote.sellingPrice).toFixed(2)}
            </div>
            <div>
              <span className="font-semibold">{quote.taxType} ({quote.taxPercentage}%):</span> {quote.currency} {Number(quote.taxAmount).toFixed(2)}
            </div>
            <div className="pt-2 border-t">
              <span className="font-bold text-lg">Final Amount:</span>{' '}
              <span className="font-bold text-lg text-green-600">
                {quote.currency} {Number(quote.finalAmount).toFixed(2)}
              </span>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Quote Status</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex gap-2 mb-4">
            <span className="font-semibold">Current Status:</span>
            <span className="capitalize">{quote.status}</span>
          </div>
          <div className="flex gap-2 flex-wrap">
            {quote.status === 'draft' && (
              <Button onClick={() => handleStatusChange('sent')}>Mark as Sent</Button>
            )}
            {quote.status === 'sent' && (
              <Button onClick={() => handleStatusChange('viewed')}>Mark as Viewed</Button>
            )}
            {(quote.status === 'viewed' || quote.status === 'sent') && (
              <Button onClick={() => handleStatusChange('approved')}>Mark as Approved</Button>
            )}
            {quote.status === 'approved' && (
              <Button onClick={() => handleStatusChange('converted')}>Mark as Converted</Button>
            )}
            {quote.status !== 'converted' && quote.status !== 'cancelled' && (
              <Button variant="destructive" onClick={() => handleStatusChange('cancelled')}>
                Cancel Quote
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Quote Items ({quote.items?.length || 0})</CardTitle>
        </CardHeader>
        <CardContent>
          {quote.items && quote.items.length > 0 ? (
            <div className="space-y-4">
              {quote.items.map((item: any, index: number) => (
                <div key={item.id} className="border rounded-lg p-4">
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <span className="font-semibold">Day {item.dayNumber}</span>
                      <span className="ml-2 text-sm text-gray-500 capitalize">({item.itemType})</span>
                    </div>
                    <span className="font-semibold">
                      {item.currency} {Number(item.totalSellingPrice).toFixed(2)}
                    </span>
                  </div>
                  <h3 className="font-medium text-lg">{item.itemName}</h3>
                  {item.description && (
                    <p className="text-sm text-gray-600 mt-1">{item.description}</p>
                  )}
                  {item.location && (
                    <p className="text-sm text-gray-500 mt-1">Location: {item.location}</p>
                  )}
                  <div className="mt-2 text-sm">
                    <span>Quantity: {item.quantity}</span>
                    <span className="ml-4">Unit Price: {item.currency} {Number(item.unitSellingPrice).toFixed(2)}</span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-500">No items in this quote</p>
          )}
        </CardContent>
      </Card>

      {quote.notes && (
        <Card>
          <CardHeader>
            <CardTitle>Notes</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="whitespace-pre-wrap">{quote.notes}</p>
          </CardContent>
        </Card>
      )}

      {quote.history && quote.history.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Quote History</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {quote.history.map((event: any) => (
                <div key={event.id} className="flex justify-between items-center border-b pb-2">
                  <div>
                    <span className="font-medium capitalize">{event.eventType.replace('_', ' ')}</span>
                    {event.notes && <span className="text-sm text-gray-600 ml-2">- {event.notes}</span>}
                  </div>
                  <span className="text-sm text-gray-500">
                    {new Date(event.createdAt).toLocaleString()}
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
