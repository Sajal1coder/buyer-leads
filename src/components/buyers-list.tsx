'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useSession } from 'next-auth/react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { Loading } from '@/components/ui/loading';
import { EmptyState, SearchEmptyState } from '@/components/empty-state';
import { formatBudgetRange, formatDate, debounce } from '@/lib/utils';
import { 
  cityEnum, 
  propertyTypeEnum, 
  statusEnum, 
  timelineEnum,
  type BuyerFilters 
} from '@/lib/validations/buyer';
import { Search, Filter, Download, Eye, Edit, Trash2, Upload, Plus, ChevronLeft, ChevronRight } from './icons';

interface Buyer {
  id: string;
  fullName: string;
  phone: string;
  email?: string;
  city: string;
  propertyType: string;
  budgetMin?: number;
  budgetMax?: number;
  timeline: string;
  status: string;
  updatedAt: string;
}

interface BuyersListProps {
  initialData: {
    buyers: Buyer[];
    totalCount: number;
    totalPages: number;
    currentPage: number;
  };
  initialFilters: BuyerFilters;
}

export function BuyersList({ initialData, initialFilters }: BuyersListProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [data, setData] = useState(initialData);
  const [filters, setFilters] = useState(initialFilters);
  const [isLoading, setIsLoading] = useState(false);
  const [searchInput, setSearchInput] = useState(initialFilters.search || '');

  // Debounced search function
  const debouncedSearch = debounce((searchTerm: string) => {
    updateFilters({ search: searchTerm, page: 1 });
  }, 500);

  useEffect(() => {
    debouncedSearch(searchInput);
  }, [searchInput]);

  const updateFilters = (newFilters: Partial<BuyerFilters>) => {
    const updatedFilters = { ...filters, ...newFilters };
    setFilters(updatedFilters);
    
    // Update URL
    const params = new URLSearchParams();
    Object.entries(updatedFilters).forEach(([key, value]) => {
      if (value !== undefined && value !== '' && value !== 1) {
        params.set(key, value.toString());
      }
    });
    
    router.push(`/buyers?${params.toString()}`);
    fetchData(updatedFilters);
  };

  const fetchData = async (currentFilters: BuyerFilters) => {
    setIsLoading(true);
    try {
      const params = new URLSearchParams();
      Object.entries(currentFilters).forEach(([key, value]) => {
        if (value !== undefined && value !== '') {
          params.set(key, value.toString());
        }
      });

      const response = await fetch(`/api/buyers?${params.toString()}`);
      if (response.ok) {
        const newData = await response.json();
        setData(newData);
      }
    } catch (error) {
      console.error('Error fetching buyers:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleExport = async () => {
    try {
      const params = new URLSearchParams();
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== '' && key !== 'page' && key !== 'limit') {
          params.set(key, value.toString());
        }
      });

      const response = await fetch(`/api/buyers/export?${params.toString()}`);
      if (response.ok) {
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `buyers-export-${new Date().toISOString().split('T')[0]}.csv`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        window.URL.revokeObjectURL(url);
      }
    } catch (error) {
      console.error('Error exporting data:', error);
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

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Buyer Leads</h1>
          <p className="text-gray-600 mt-1">
            {data.totalCount} total leads
          </p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline" onClick={handleExport}>
            <Download className="w-4 h-4 mr-2" />
            Export CSV
          </Button>
          <Link href="/buyers/import">
            <Button variant="outline">
              <Upload className="w-4 h-4 mr-2" />
              Import CSV
            </Button>
          </Link>
          <Link href="/buyers/new">
            <Button>
              <Plus className="w-4 h-4 mr-2" />
              New Lead
            </Button>
          </Link>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white p-6 rounded-lg border shadow-sm">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <Input
              placeholder="Search by name, phone, email..."
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              className="pl-10"
            />
          </div>

          {/* City Filter */}
          <Select
            value={filters.city}
            onChange={(value) => updateFilters({ city: value as any })}
          >
            <option value="">All Cities</option>
            {cityEnum.options.map(city => (
              <option key={city} value={city}>{city}</option>
            ))}
          </Select>

          {/* Property Type Filter */}
          <Select
            value={filters.propertyType || ''}
            onChange={(value) => updateFilters({ propertyType: value as any })}
          >
            <option value="">All Types</option>
            {propertyTypeEnum.options.map(type => (
              <option key={type} value={type}>{type}</option>
            ))}
          </Select>

          {/* Status Filter */}
          <Select
            value={filters.status || ''}
            onChange={(value) => updateFilters({ status: value as any })}
          >
            <option value="">All Status</option>
            {statusEnum.options.map(status => (
              <option key={status} value={status}>{status}</option>
            ))}
          </Select>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {/* Timeline Filter */}
          <Select
            value={filters.timeline || ''}
            onChange={(value) => updateFilters({ timeline: value as any })}
          >
            <option value="">All Timeline</option>
            {timelineEnum.options.map(timeline => (
              <option key={timeline} value={timeline}>{timeline}</option>
            ))}
          </Select>

          {/* Sort By */}
          <Select
            value={filters.sortBy}
            onChange={(e) => updateFilters({ sortBy: e.target.value as any, page: 1 })}
          >
            <option value="updatedAt">Sort by Updated</option>
            <option value="createdAt">Sort by Created</option>
            <option value="fullName">Sort by Name</option>
          </Select>

          {/* Sort Order */}
          <Select
            value={filters.sortOrder}
            onChange={(e) => updateFilters({ sortOrder: e.target.value as any, page: 1 })}
          >
            <option value="desc">Newest First</option>
            <option value="asc">Oldest First</option>
          </Select>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-lg border shadow-sm overflow-hidden">
        {isLoading && (
          <div className="absolute inset-0 bg-white/50 flex items-center justify-center z-10">
            <div className="text-lg">Loading...</div>
          </div>
        )}
        
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Name
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Phone
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  City
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Property Type
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Budget
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Timeline
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Updated
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {data?.buyers?.length > 0 ? data.buyers.map((buyer) => (
                <tr key={buyer.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div>
                      <div className="text-sm font-medium text-gray-900">
                        {buyer.fullName}
                      </div>
                      {buyer.email && (
                        <div className="text-sm text-gray-500">{buyer.email}</div>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {buyer.phone}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {buyer.city}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {buyer.propertyType}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {formatBudgetRange(buyer.budgetMin, buyer.budgetMax)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                      buyer.status === 'New' ? 'bg-blue-100 text-blue-800' :
                      buyer.status === 'Qualified' ? 'bg-green-100 text-green-800' :
                      buyer.status === 'Contacted' ? 'bg-yellow-100 text-yellow-800' :
                      buyer.status === 'Visited' ? 'bg-purple-100 text-purple-800' :
                      buyer.status === 'Negotiation' ? 'bg-orange-100 text-orange-800' :
                      buyer.status === 'Converted' ? 'bg-green-100 text-green-800' :
                      'bg-red-100 text-red-800'
                    }`}>
                      {buyer.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {formatDate(buyer.updatedAt)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <Link href={`/buyers/${buyer.id}`} className="text-indigo-600 hover:text-indigo-900">
                      View
                    </Link>
                  </td>
                </tr>
              )) : (
                <tr>
                  <td colSpan={8} className="p-0">
                    {filters.search || filters.city || filters.propertyType || filters.status || filters.timeline ? (
                      <SearchEmptyState onClearFilters={() => {
                        setFilters({
                          search: '',
                          city: undefined,
                          propertyType: undefined,
                          status: undefined,
                          timeline: undefined,
                          page: 1,
                          limit: 10,
                          sortBy: 'updatedAt',
                          sortOrder: 'desc'
                        });
                      }} />
                    ) : (
                      <EmptyState type="buyers" />
                    )}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

      </div>

      {/* Pagination */}
      {isLoading ? (
        <Loading text="Loading buyers..." size="md" />
      ) : (
        <div className="flex items-center justify-between">
          <div className="text-sm text-gray-700">
            Showing {((data.currentPage - 1) * filters.limit) + 1} to{' '}
            {Math.min(data.currentPage * filters.limit, data.totalCount)} of{' '}
            {data.totalCount} results
          </div>
          <div className="flex items-center space-x-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => updateFilters({ page: data.currentPage - 1 })}
              disabled={data.currentPage <= 1}
            >
              <ChevronLeft className="w-4 h-4" />
              Previous
            </Button>
            
            <div className="flex items-center space-x-1">
              {Array.from({ length: Math.min(5, data.totalPages) }, (_, i) => {
                const pageNum = Math.max(1, Math.min(data.totalPages - 4, data.currentPage - 2)) + i;
                return (
                  <Button
                    key={pageNum}
                    variant={pageNum === data.currentPage ? "default" : "outline"}
                    size="sm"
                    onClick={() => updateFilters({ page: pageNum })}
                  >
                    {pageNum}
                  </Button>
                );
              })}
            </div>

            <Button
              variant="outline"
              size="sm"
              onClick={() => updateFilters({ page: data.currentPage + 1 })}
              disabled={data.currentPage >= data.totalPages}
            >
              Next
              <ChevronRight className="w-4 h-4" />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
