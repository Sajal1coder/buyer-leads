'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Loading } from '@/components/ui/loading';
import { Upload, Download, AlertCircle, CheckCircle, ArrowLeft } from 'lucide-react';

export default function ImportPage() {
  const router = useRouter();
  const { data: session, status } = useSession();
  const [file, setFile] = useState<File | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<{
    success: boolean;
    imported: number;
    total: number;
    errors: Array<{ row: number; message: string }>;
  } | null>(null);

  if (status === 'loading') {
    return <Loading fullScreen text="Loading page..." size="lg" />;
  }

  if (!session) {
    router.push('/auth/signin');
    return null;
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile && selectedFile.type === 'text/csv') {
      setFile(selectedFile);
      setResult(null);
    } else {
      alert('Please select a valid CSV file');
    }
  };

  const handleImport = async () => {
    if (!file) return;

    setIsLoading(true);
    try {
      const formData = new FormData();
      formData.append('file', file);

      const response = await fetch('/api/buyers/import', {
        method: 'POST',
        body: formData,
      });

      const data = await response.json();
      
      if (response.ok) {
        setResult(data);
      } else {
        alert(data.error || 'Import failed');
      }
    } catch (error) {
      console.error('Import error:', error);
      alert('Import failed');
    } finally {
      setIsLoading(false);
    }
  };

  const downloadTemplate = () => {
    const csvContent = `fullName,email,phone,city,propertyType,bhk,purpose,budgetMin,budgetMax,timeline,source,notes,tags,status
John Doe,john@example.com,9876543210,Chandigarh,Apartment,2,Buy,5000000,7000000,0-3m,Website,"Looking for 2BHK apartment","urgent,first-time-buyer",New
Jane Smith,jane@example.com,9876543211,Mohali,Villa,3,Rent,,50000,3-6m,Referral,"Prefers gated community","family,pets",Qualified`;

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'buyer-leads-template.csv';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <div className="mb-8">
        <div className="flex items-center space-x-4 mb-4">
          <Link href="/buyers">
            <Button variant="outline" size="sm">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Leads
            </Button>
          </Link>
          <h1 className="text-3xl font-bold text-gray-900">Import Buyer Leads</h1>
        </div>
        <p className="text-gray-600">Upload a CSV file to import multiple buyer leads at once</p>
      </div>

      <div className="space-y-6">
        {/* Instructions */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
          <h2 className="text-lg font-semibold text-blue-900 mb-3">Import Instructions</h2>
          <ul className="text-blue-800 space-y-2 text-sm">
            <li>• Maximum 200 rows per import</li>
            <li>• CSV must include headers: fullName, email, phone, city, propertyType, bhk, purpose, budgetMin, budgetMax, timeline, source, notes, tags, status</li>
            <li>• Required fields: fullName, phone, city, propertyType, purpose, timeline, source</li>
            <li>• BHK is required for Apartment and Villa property types</li>
            <li>• Tags should be comma-separated within the cell</li>
            <li>• Budget amounts should be in INR (numbers only)</li>
          </ul>
          <div className="mt-4">
            <Button variant="outline" onClick={downloadTemplate}>
              <Download className="w-4 h-4 mr-2" />
              Download Template
            </Button>
          </div>
        </div>

        {/* File Upload */}
        <div className="bg-white shadow-sm border rounded-lg p-6">
          <div className="space-y-4">
            <div>
              <Label htmlFor="csvFile">Select CSV File</Label>
              <Input
                id="csvFile"
                type="file"
                accept=".csv"
                onChange={handleFileChange}
                className="mt-2"
              />
            </div>

            {file && (
              <div className="p-4 bg-gray-50 rounded-lg">
                <p className="text-sm text-gray-700">
                  <strong>Selected file:</strong> {file.name} ({(file.size / 1024).toFixed(1)} KB)
                </p>
              </div>
            )}

            <div className="flex justify-end">
              <Button 
                onClick={handleImport} 
                disabled={!file || isLoading}
                className="min-w-[120px]"
              >
                {isLoading ? (
                  'Importing...'
                ) : (
                  <>
                    <Upload className="w-4 h-4 mr-2" />
                    Import CSV
                  </>
                )}
              </Button>
            </div>
          </div>
        </div>

        {/* Results */}
        {result && (
          <div className="bg-white shadow-sm border rounded-lg p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Import Results</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
              <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                <div className="flex items-center">
                  <CheckCircle className="w-5 h-5 text-green-600 mr-2" />
                  <div>
                    <p className="text-sm text-green-600">Successfully Imported</p>
                    <p className="text-2xl font-bold text-green-900">{result.imported}</p>
                  </div>
                </div>
              </div>
              
              <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                <div className="flex items-center">
                  <AlertCircle className="w-5 h-5 text-red-600 mr-2" />
                  <div>
                    <p className="text-sm text-red-600">Errors</p>
                    <p className="text-2xl font-bold text-red-900">{result.errors.length}</p>
                  </div>
                </div>
              </div>
              
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <div className="flex items-center">
                  <div>
                    <p className="text-sm text-blue-600">Total Rows</p>
                    <p className="text-2xl font-bold text-blue-900">{result.total}</p>
                  </div>
                </div>
              </div>
            </div>

            {result.errors.length > 0 && (
              <div>
                <h3 className="text-md font-semibold text-gray-900 mb-3">Import Errors</h3>
                <div className="bg-red-50 border border-red-200 rounded-lg p-4 max-h-60 overflow-y-auto">
                  <div className="space-y-2">
                    {result.errors.map((error, index) => (
                      <div key={index} className="text-sm">
                        <span className="font-medium text-red-900">Row {error.row}:</span>
                        <span className="text-red-700 ml-2">{error.message}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {result.imported > 0 && (
              <div className="mt-6 flex justify-end">
                <Link href="/buyers">
                  <Button>
                    View Imported Leads
                  </Button>
                </Link>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
