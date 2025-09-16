'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { BuyerForm } from '@/components/buyer-form';
import { Loading } from '@/components/ui/loading';
import { type BuyerFormData } from '@/lib/validations/buyer';

export default function NewBuyerPage() {
  const router = useRouter();
  const { data: session, status } = useSession();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (status === 'loading') {
    return <Loading fullScreen text="Loading page..." size="lg" />;
  }

  if (!session) {
    router.push('/auth/signin');
    return null;
  }

  const handleSubmit = async (data: BuyerFormData) => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/buyers', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to create buyer');
      }

      const buyer = await response.json();
      router.push(`/buyers/${buyer.id}`);
    } catch (error) {
      console.error('Error creating buyer:', error);
      setError(error instanceof Error ? error.message : 'An error occurred');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Create New Lead</h1>
        <p className="text-gray-600 mt-2">Add a new buyer lead to the system</p>
      </div>

      {error && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-md" role="alert">
          <p className="text-red-800">{error}</p>
        </div>
      )}

      <div className="bg-white shadow-sm border rounded-lg p-6">
        <BuyerForm
          onSubmit={handleSubmit}
          isLoading={isLoading}
          submitLabel="Create Lead"
        />
      </div>
    </div>
  );
}
