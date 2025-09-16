'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { BuyerForm } from '@/components/buyer-form';
import { formatBudgetRange, formatDate } from '@/lib/utils';
import { type BuyerFormData } from '@/lib/validations/buyer';
import { ArrowLeft, Edit, Trash2, History } from 'lucide-react';

interface BuyerDetailProps {
  buyer: {
    id: string;
    fullName: string;
    email?: string;
    phone: string;
    city: string;
    propertyType: string;
    bhk?: string;
    purpose: string;
    budgetMin?: number;
    budgetMax?: number;
    timeline: string;
    source: string;
    status: string;
    notes?: string;
    tags: string[];
    ownerId: string;
    updatedAt: string;
    createdAt: string;
  };
  history: Array<{
    id: string;
    changedBy: string;
    changedAt: string;
    diff: any;
    userName?: string;
    userEmail?: string;
  }>;
}

export function BuyerDetail({ buyer, history }: BuyerDetailProps) {
  const router = useRouter();
  const [isEditing, setIsEditing] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleUpdate = async (data: BuyerFormData) => {
    setIsLoading(true);
    setError(null);

    try {
      console.log('Submitting update data:', data);
      
      const response = await fetch(`/api/buyers/${buyer.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...data,
          id: buyer.id,
          updatedAt: buyer.updatedAt,
        }),
      });

      console.log('Response status:', response.status);
      
      if (!response.ok) {
        const errorData = await response.json();
        console.error('Update failed:', errorData);
        throw new Error(errorData.error || 'Failed to update buyer');
      }

      const result = await response.json();
      console.log('Update successful:', result);

      // Show success message
      alert('Updated successfully');
      
      // Refresh the page to show updated data
      router.refresh();
      setIsEditing(false);
    } catch (error) {
      console.error('Error updating buyer:', error);
      setError(error instanceof Error ? error.message : 'An error occurred');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm('Are you sure you want to delete this buyer? This action cannot be undone.')) {
      return;
    }

    setIsLoading(true);
    try {
      const response = await fetch(`/api/buyers/${buyer.id}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to delete buyer');
      }

      router.push('/buyers');
    } catch (error) {
      console.error('Error deleting buyer:', error);
      setError(error instanceof Error ? error.message : 'An error occurred');
    } finally {
      setIsLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    const colors = {
      'New': 'bg-blue-100 text-blue-800',
      'Qualified': 'bg-green-100 text-green-800',
      'Contacted': 'bg-yellow-100 text-yellow-800',
      'Visited': 'bg-purple-100 text-purple-800',
      'Negotiation': 'bg-orange-100 text-orange-800',
      'Converted': 'bg-emerald-100 text-emerald-800',
      'Dropped': 'bg-red-100 text-red-800',
    };
    return colors[status as keyof typeof colors] || 'bg-gray-100 text-gray-800';
  };

  if (isEditing) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <Link href="/buyers">
              <Button variant="outline" size="sm">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back to Leads
              </Button>
            </Link>
            <h1 className="text-3xl font-bold text-gray-900">Edit Lead</h1>
          </div>
          <Button
            variant="outline"
            onClick={() => setIsEditing(false)}
            disabled={isLoading}
          >
            Cancel
          </Button>
        </div>

        {error && (
          <div className="p-4 bg-red-50 border border-red-200 rounded-md" role="alert">
            <p className="text-red-800">{error}</p>
          </div>
        )}

        <div className="bg-white shadow-sm border rounded-lg p-6">
          <BuyerForm
            initialData={{
              ...buyer,
              status: buyer.status as any,
              city: buyer.city as any,
              propertyType: buyer.propertyType as any,
              purpose: buyer.purpose as any,
              timeline: buyer.timeline as any,
              source: buyer.source as any,
              bhk: buyer.bhk as any
            }}
            onSubmit={handleUpdate}
            isLoading={isLoading}
            submitLabel="Update Lead"
          />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <Link href="/buyers">
            <Button variant="outline" size="sm">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Leads
            </Button>
          </Link>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">{buyer.fullName}</h1>
            <p className="text-gray-600 mt-1">Lead Details</p>
          </div>
        </div>
        <div className="flex space-x-3">
          <Button variant="outline" onClick={() => setIsEditing(true)}>
            <Edit className="w-4 h-4 mr-2" />
            Edit
          </Button>
          <Button variant="destructive" onClick={handleDelete} disabled={isLoading}>
            <Trash2 className="w-4 h-4 mr-2" />
            Delete
          </Button>
        </div>
      </div>

      {error && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-md" role="alert">
          <p className="text-red-800">{error}</p>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Details */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white shadow-sm border rounded-lg p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Contact Information</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium text-gray-500">Full Name</label>
                <p className="text-gray-900">{buyer.fullName}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-500">Phone</label>
                <p className="text-gray-900">{buyer.phone}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-500">Email</label>
                <p className="text-gray-900">{buyer.email || 'Not provided'}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-500">City</label>
                <p className="text-gray-900">{buyer.city}</p>
              </div>
            </div>
          </div>

          <div className="bg-white shadow-sm border rounded-lg p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Property Requirements</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium text-gray-500">Property Type</label>
                <p className="text-gray-900">{buyer.propertyType}</p>
              </div>
              {buyer.bhk && (
                <div>
                  <label className="text-sm font-medium text-gray-500">BHK</label>
                  <p className="text-gray-900">{buyer.bhk}</p>
                </div>
              )}
              <div>
                <label className="text-sm font-medium text-gray-500">Purpose</label>
                <p className="text-gray-900">{buyer.purpose}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-500">Budget</label>
                <p className="text-gray-900">
                  {formatBudgetRange(buyer.budgetMin, buyer.budgetMax) || 'Not specified'}
                </p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-500">Timeline</label>
                <p className="text-gray-900">{buyer.timeline}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-500">Source</label>
                <p className="text-gray-900">{buyer.source}</p>
              </div>
            </div>
          </div>

          {buyer.notes && (
            <div className="bg-white shadow-sm border rounded-lg p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Notes</h2>
              <p className="text-gray-700 whitespace-pre-wrap">{buyer.notes}</p>
            </div>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Status */}
          <div className="bg-white shadow-sm border rounded-lg p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Status</h2>
            <span className={`inline-flex px-3 py-1 text-sm font-semibold rounded-full ${getStatusColor(buyer.status)}`}>
              {buyer.status}
            </span>
          </div>

          {/* Tags */}
          {(() => {
            let tagsArray: string[] = [];
            
            try {
              if (Array.isArray(buyer.tags)) {
                tagsArray = buyer.tags;
              } else if (typeof buyer.tags === 'string' && buyer.tags.trim()) {
                const tagsString = buyer.tags as string;
                // Try to parse as JSON first
                try {
                  tagsArray = JSON.parse(tagsString);
                } catch {
                  // If JSON parsing fails, treat as comma-separated string
                  tagsArray = tagsString.split(',').map(tag => tag.trim()).filter(Boolean);
                }
              }
            } catch (error) {
              console.error('Error parsing tags:', error);
              tagsArray = [];
            }
            
            return tagsArray.length > 0 && (
              <div className="bg-white shadow-sm border rounded-lg p-6">
                <h2 className="text-xl font-semibold text-gray-900 mb-4">Tags</h2>
                <div className="flex flex-wrap gap-2">
                  {tagsArray.map((tag: string) => (
                    <span
                      key={tag}
                      className="inline-flex px-2 py-1 rounded-full text-xs bg-blue-100 text-blue-800"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            );
          })()}

          {/* Timestamps */}
          <div className="bg-white shadow-sm border rounded-lg p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Timeline</h2>
            <div className="space-y-3">
              <div>
                <label className="text-sm font-medium text-gray-500">Created</label>
                <p className="text-gray-900">{formatDate(buyer.createdAt)}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-500">Last Updated</label>
                <p className="text-gray-900">{formatDate(buyer.updatedAt)}</p>
              </div>
            </div>
          </div>

          {/* History */}
          {history.length > 0 && (
            <div className="bg-white shadow-sm border rounded-lg p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center">
                <History className="w-5 h-5 mr-2" />
                Recent Changes
              </h2>
              <div className="space-y-3">
                {history.map((entry) => (
                  <div key={entry.id} className="border-l-2 border-gray-200 pl-3">
                    <div className="text-sm text-gray-600">
                      {formatDate(entry.changedAt)}
                    </div>
                    <div className="text-sm text-gray-900">
                      Changed by {entry.userName || entry.userEmail || 'Unknown'}
                    </div>
                    {entry.diff?.action && (
                      <div className="text-xs text-gray-500 mt-1">
                        Action: {entry.diff.action}
                      </div>
                    )}
                    {entry.diff?.changes && Object.keys(entry.diff.changes).length > 0 && (
                      <div className="text-xs text-gray-500 mt-1">
                        Fields changed: {Object.keys(entry.diff.changes).join(', ')}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
