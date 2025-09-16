'use client';

import { Plus, X } from './icons';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { 
  buyerSchema, 
  type BuyerFormData,
  cityEnum,
  propertyTypeEnum,
  bhkEnum,
  purposeEnum,
  timelineEnum,
  sourceEnum,
  statusEnum
} from '@/lib/validations/buyer';

interface BuyerFormProps {
  initialData?: Partial<BuyerFormData>;
  onSubmit: (data: BuyerFormData) => Promise<void>;
  isLoading?: boolean;
  submitLabel?: string;
}

export function BuyerForm({ initialData, onSubmit, isLoading, submitLabel = 'Save Lead' }: BuyerFormProps) {
  // Parse tags from initialData safely
  const parseInitialTags = (tagsData: any): string[] => {
    if (!tagsData) return [];
    if (Array.isArray(tagsData)) return tagsData;
    if (typeof tagsData === 'string') {
      try {
        const parsed = JSON.parse(tagsData);
        return Array.isArray(parsed) ? parsed : [];
      } catch {
        return tagsData.split(',').map(tag => tag.trim()).filter(Boolean);
      }
    }
    return [];
  };

  const [tags, setTags] = useState<string[]>(parseInitialTags(initialData?.tags));
  const [tagInput, setTagInput] = useState('');

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
    setValue,
  } = useForm<BuyerFormData>({
    resolver: zodResolver(buyerSchema),
    defaultValues: {
      status: 'New',
      ...initialData,
    },
  });

  const propertyType = watch('propertyType');
  const isResidential = propertyType === 'Apartment' || propertyType === 'Villa';

  const handleAddTag = () => {
    if (tagInput.trim() && !tags.includes(tagInput.trim())) {
      const newTags = [...tags, tagInput.trim()];
      setTags(newTags);
      setValue('tags', newTags);
      setTagInput('');
    }
  };

  const handleRemoveTag = (tagToRemove: string) => {
    const newTags = tags.filter(tag => tag !== tagToRemove);
    setTags(newTags);
    setValue('tags', newTags);
  };

  const onFormSubmit = async (data: BuyerFormData) => {
    console.log('Form submitted with data:', { ...data, tags });
    try {
      await onSubmit({ ...data, tags });
    } catch (error) {
      console.error('Form submission error:', error);
    }
  };

  return (
    <form onSubmit={handleSubmit(onFormSubmit)} className="space-y-6" noValidate>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Full Name */}
        <div className="space-y-2">
          <Label htmlFor="fullName">Full Name *</Label>
          <Input
            id="fullName"
            {...register('fullName')}
            placeholder="Enter full name"
            aria-describedby={errors.fullName ? 'fullName-error' : undefined}
          />
          {errors.fullName && (
            <p id="fullName-error" className="text-sm text-red-600" role="alert">
              {errors.fullName.message}
            </p>
          )}
        </div>

        {/* Email */}
        <div className="space-y-2">
          <Label htmlFor="email">Email</Label>
          <Input
            id="email"
            type="email"
            {...register('email')}
            placeholder="Enter email address"
            aria-describedby={errors.email ? 'email-error' : undefined}
          />
          {errors.email && (
            <p id="email-error" className="text-sm text-red-600" role="alert">
              {errors.email.message}
            </p>
          )}
        </div>

        {/* Phone */}
        <div className="space-y-2">
          <Label htmlFor="phone">Phone *</Label>
          <Input
            id="phone"
            {...register('phone')}
            placeholder="Enter phone number (10-15 digits)"
            aria-describedby={errors.phone ? 'phone-error' : undefined}
          />
          {errors.phone && (
            <p id="phone-error" className="text-sm text-red-600" role="alert">
              {errors.phone.message}
            </p>
          )}
        </div>

        {/* City */}
        <div className="space-y-2">
          <Label htmlFor="city">City *</Label>
          <Select
            id="city"
            {...register('city')}
            aria-describedby={errors.city ? 'city-error' : undefined}
          >
            <option value="">Select city</option>
            {cityEnum.options.map(city => (
              <option key={city} value={city}>{city}</option>
            ))}
          </Select>
          {errors.city && (
            <p id="city-error" className="text-sm text-red-600" role="alert">
              {errors.city.message}
            </p>
          )}
        </div>

        {/* Property Type */}
        <div className="space-y-2">
          <Label htmlFor="propertyType">Property Type *</Label>
          <Select
            id="propertyType"
            {...register('propertyType')}
            aria-describedby={errors.propertyType ? 'propertyType-error' : undefined}
          >
            <option value="">Select property type</option>
            {propertyTypeEnum.options.map(type => (
              <option key={type} value={type}>{type}</option>
            ))}
          </Select>
          {errors.propertyType && (
            <p id="propertyType-error" className="text-sm text-red-600" role="alert">
              {errors.propertyType.message}
            </p>
          )}
        </div>

        {/* BHK (conditional) */}
        {isResidential && (
          <div className="space-y-2">
            <Label htmlFor="bhk">BHK *</Label>
            <Select
              id="bhk"
              {...register('bhk')}
              aria-describedby={errors.bhk ? 'bhk-error' : undefined}
            >
              <option value="">Select BHK</option>
              {bhkEnum.options.map(bhk => (
                <option key={bhk} value={bhk}>{bhk}</option>
              ))}
            </Select>
            {errors.bhk && (
              <p id="bhk-error" className="text-sm text-red-600" role="alert">
                {errors.bhk.message}
              </p>
            )}
          </div>
        )}

        {/* Purpose */}
        <div className="space-y-2">
          <Label htmlFor="purpose">Purpose *</Label>
          <Select
            id="purpose"
            {...register('purpose')}
            aria-describedby={errors.purpose ? 'purpose-error' : undefined}
          >
            <option value="">Select purpose</option>
            {purposeEnum.options.map(purpose => (
              <option key={purpose} value={purpose}>{purpose}</option>
            ))}
          </Select>
          {errors.purpose && (
            <p id="purpose-error" className="text-sm text-red-600" role="alert">
              {errors.purpose.message}
            </p>
          )}
        </div>

        {/* Budget Min */}
        <div className="space-y-2">
          <Label htmlFor="budgetMin">Budget Min (INR)</Label>
          <Input
            id="budgetMin"
            type="number"
            {...register('budgetMin', { valueAsNumber: true })}
            placeholder="Minimum budget"
            aria-describedby={errors.budgetMin ? 'budgetMin-error' : undefined}
          />
          {errors.budgetMin && (
            <p id="budgetMin-error" className="text-sm text-red-600" role="alert">
              {errors.budgetMin.message}
            </p>
          )}
        </div>

        {/* Budget Max */}
        <div className="space-y-2">
          <Label htmlFor="budgetMax">Budget Max (INR)</Label>
          <Input
            id="budgetMax"
            type="number"
            {...register('budgetMax', { valueAsNumber: true })}
            placeholder="Maximum budget"
            aria-describedby={errors.budgetMax ? 'budgetMax-error' : undefined}
          />
          {errors.budgetMax && (
            <p id="budgetMax-error" className="text-sm text-red-600" role="alert">
              {errors.budgetMax.message}
            </p>
          )}
        </div>

        {/* Timeline */}
        <div className="space-y-2">
          <Label htmlFor="timeline">Timeline *</Label>
          <Select
            id="timeline"
            {...register('timeline')}
            aria-describedby={errors.timeline ? 'timeline-error' : undefined}
          >
            <option value="">Select timeline</option>
            {timelineEnum.options.map(timeline => (
              <option key={timeline} value={timeline}>{timeline}</option>
            ))}
          </Select>
          {errors.timeline && (
            <p id="timeline-error" className="text-sm text-red-600" role="alert">
              {errors.timeline.message}
            </p>
          )}
        </div>

        {/* Source */}
        <div className="space-y-2">
          <Label htmlFor="source">Source *</Label>
          <Select
            id="source"
            {...register('source')}
            aria-describedby={errors.source ? 'source-error' : undefined}
          >
            <option value="">Select source</option>
            {sourceEnum.options.map(source => (
              <option key={source} value={source}>{source}</option>
            ))}
          </Select>
          {errors.source && (
            <p id="source-error" className="text-sm text-red-600" role="alert">
              {errors.source.message}
            </p>
          )}
        </div>

        {/* Status */}
        <div className="space-y-2">
          <Label htmlFor="status">Status</Label>
          <Select
            id="status"
            {...register('status')}
            aria-describedby={errors.status ? 'status-error' : undefined}
          >
            {statusEnum.options.map(status => (
              <option key={status} value={status}>{status}</option>
            ))}
          </Select>
          {errors.status && (
            <p id="status-error" className="text-sm text-red-600" role="alert">
              {errors.status.message}
            </p>
          )}
        </div>
      </div>

      {/* Notes */}
      <div className="space-y-2">
        <Label htmlFor="notes">Notes</Label>
        <Textarea
          id="notes"
          {...register('notes')}
          placeholder="Additional notes (max 1000 characters)"
          rows={4}
          aria-describedby={errors.notes ? 'notes-error' : undefined}
        />
        {errors.notes && (
          <p id="notes-error" className="text-sm text-red-600" role="alert">
            {errors.notes.message}
          </p>
        )}
      </div>

      {/* Tags */}
      <div className="space-y-2">
        <Label htmlFor="tags">Tags</Label>
        <div className="flex gap-2">
          <Input
            id="tags"
            value={tagInput}
            onChange={(e) => setTagInput(e.target.value)}
            placeholder="Add a tag"
            onKeyPress={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                handleAddTag();
              }
            }}
          />
          <Button type="button" onClick={handleAddTag} variant="outline">
            Add
          </Button>
        </div>
        {tags.length > 0 && (
          <div className="flex flex-wrap gap-2 mt-2">
            {tags.map((tag) => (
              <span
                key={tag}
                className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-blue-100 text-blue-800"
              >
                {tag}
                <button
                  type="button"
                  onClick={() => handleRemoveTag(tag)}
                  className="ml-1 text-blue-600 hover:text-blue-800"
                  aria-label={`Remove ${tag} tag`}
                >
                  ×
                </button>
              </span>
            ))}
          </div>
        )}
      </div>

      <div className="flex justify-end">
        <Button 
          type="submit" 
          disabled={isLoading}
          onClick={(e) => {
            console.log('Submit button clicked');
            console.log('Form errors:', errors);
            // Don't prevent default - let form handle submission
          }}
        >
          {isLoading ? 'Saving...' : submitLabel}
        </Button>
      </div>
    </form>
  );
}
