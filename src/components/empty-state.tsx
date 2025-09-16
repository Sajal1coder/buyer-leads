'use client';

import React from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Plus, Search, Users, FileText, Upload } from 'lucide-react';

interface EmptyStateProps {
  type: 'buyers' | 'search' | 'import' | 'general';
  title?: string;
  description?: string;
  actionLabel?: string;
  actionHref?: string;
  onAction?: () => void;
  icon?: React.ReactNode;
}

export function EmptyState({
  type,
  title,
  description,
  actionLabel,
  actionHref,
  onAction,
  icon
}: EmptyStateProps) {
  const getDefaultContent = () => {
    switch (type) {
      case 'buyers':
        return {
          icon: <Users className="w-12 h-12 text-gray-400" />,
          title: 'No buyer leads yet',
          description: 'Get started by creating your first buyer lead or importing from a CSV file.',
          actionLabel: 'Create New Lead',
          actionHref: '/buyers/new'
        };
      case 'search':
        return {
          icon: <Search className="w-12 h-12 text-gray-400" />,
          title: 'No results found',
          description: 'Try adjusting your search criteria or filters to find what you\'re looking for.',
          actionLabel: 'Clear Filters',
          onAction: () => window.location.href = '/buyers'
        };
      case 'import':
        return {
          icon: <Upload className="w-12 h-12 text-gray-400" />,
          title: 'Ready to import',
          description: 'Upload a CSV file to import multiple buyer leads at once. Download our template to get started.',
          actionLabel: 'Download Template'
        };
      default:
        return {
          icon: <FileText className="w-12 h-12 text-gray-400" />,
          title: 'No data available',
          description: 'There\'s nothing to show here right now.',
          actionLabel: 'Go Back',
          actionHref: '/buyers'
        };
    }
  };

  const defaultContent = getDefaultContent();
  const finalIcon = icon || defaultContent.icon;
  const finalTitle = title || defaultContent.title;
  const finalDescription = description || defaultContent.description;
  const finalActionLabel = actionLabel || defaultContent.actionLabel;
  const finalActionHref = actionHref || defaultContent.actionHref;
  const finalOnAction = onAction || defaultContent.onAction;

  return (
    <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
      <div className="mb-4" role="img" aria-hidden="true">
        {finalIcon}
      </div>
      <h3 className="text-lg font-semibold text-gray-900 mb-2">
        {finalTitle}
      </h3>
      <p className="text-gray-600 mb-6 max-w-md">
        {finalDescription}
      </p>
      
      {type === 'buyers' && (
        <div className="flex flex-col sm:flex-row gap-3">
          <Link href="/buyers/new">
            <Button className="flex items-center gap-2">
              <Plus className="w-4 h-4" />
              Create New Lead
            </Button>
          </Link>
          <Link href="/buyers/import">
            <Button variant="outline" className="flex items-center gap-2">
              <Upload className="w-4 h-4" />
              Import CSV
            </Button>
          </Link>
        </div>
      )}
      
      {type !== 'buyers' && (finalActionHref || finalOnAction) && (
        <div>
          {finalActionHref ? (
            <Link href={finalActionHref}>
              <Button>{finalActionLabel}</Button>
            </Link>
          ) : (
            <Button onClick={finalOnAction}>
              {finalActionLabel}
            </Button>
          )}
        </div>
      )}
    </div>
  );
}

// Specific empty state components for common use cases
export function BuyersEmptyState() {
  return <EmptyState type="buyers" />;
}

export function SearchEmptyState({ onClearFilters }: { onClearFilters?: () => void }) {
  return (
    <EmptyState 
      type="search" 
      onAction={onClearFilters}
    />
  );
}

export function ImportEmptyState({ onDownloadTemplate }: { onDownloadTemplate?: () => void }) {
  return (
    <EmptyState 
      type="import" 
      onAction={onDownloadTemplate}
    />
  );
}
