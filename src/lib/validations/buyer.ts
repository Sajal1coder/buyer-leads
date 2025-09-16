import { z } from 'zod';

// Enums for validation
export const cityEnum = z.enum(['Chandigarh', 'Mohali', 'Zirakpur', 'Panchkula', 'Other']);
export const propertyTypeEnum = z.enum(['Apartment', 'Villa', 'Plot', 'Office', 'Retail']);
export const bhkEnum = z.enum(['1', '2', '3', '4', 'Studio']);
export const purposeEnum = z.enum(['Buy', 'Rent']);
export const timelineEnum = z.enum(['0-3m', '3-6m', '>6m', 'Exploring']);
export const sourceEnum = z.enum(['Website', 'Referral', 'Walk-in', 'Call', 'Other']);
export const statusEnum = z.enum(['New', 'Qualified', 'Contacted', 'Visited', 'Negotiation', 'Converted', 'Dropped']);

// Base buyer object schema (without refinements)
const baseBuyerSchema = z.object({
  fullName: z.string()
    .min(2, 'Full name must be at least 2 characters')
    .max(80, 'Full name must be at most 80 characters'),
  email: z.string()
    .email('Invalid email format')
    .optional()
    .or(z.literal('')),
  phone: z.string()
    .regex(/^\d{10,15}$/, 'Phone must be 10-15 digits'),
  city: cityEnum,
  propertyType: propertyTypeEnum,
  bhk: bhkEnum.nullable().optional(),
  purpose: purposeEnum,
  budgetMin: z.number()
    .int()
    .positive('Budget minimum must be positive')
    .optional(),
  budgetMax: z.number()
    .int()
    .positive('Budget maximum must be positive')
    .optional(),
  timeline: timelineEnum,
  source: sourceEnum,
  status: statusEnum.default('New'),
  notes: z.string()
    .max(1000, 'Notes must be at most 1000 characters')
    .optional(),
  tags: z.array(z.string()).optional(),
});

// Add refinements to create the main buyer schema
export const buyerSchema = baseBuyerSchema.refine((data) => {
  // BHK required for Apartment and Villa
  if (['Apartment', 'Villa'].includes(data.propertyType) && !data.bhk) {
    return false;
  }
  return true;
}, {
  message: 'BHK is required for Apartment and Villa property types',
  path: ['bhk'],
}).refine((data) => {
  // Budget max must be >= budget min when both present
  if (data.budgetMin && data.budgetMax && data.budgetMax < data.budgetMin) {
    return false;
  }
  return true;
}, {
  message: 'Budget maximum must be greater than or equal to budget minimum',
  path: ['budgetMax'],
});

// Schema for creating a new buyer
export const createBuyerSchema = buyerSchema;

// Schema for updating a buyer (includes ID and updatedAt for concurrency)
export const updateBuyerSchema = baseBuyerSchema.extend({
  id: z.string(),
  updatedAt: z.string().or(z.date()),
}).refine((data) => {
  // BHK required for Apartment and Villa
  if (['Apartment', 'Villa'].includes(data.propertyType) && !data.bhk) {
    return false;
  }
  return true;
}, {
  message: 'BHK is required for Apartment and Villa property types',
  path: ['bhk'],
}).refine((data) => {
  // Budget max must be >= budget min when both present
  if (data.budgetMin && data.budgetMax && data.budgetMax < data.budgetMin) {
    return false;
  }
  return true;
}, {
  message: 'Budget maximum must be greater than or equal to budget minimum',
  path: ['budgetMax'],
});

// Schema for CSV import
export const csvBuyerSchema = baseBuyerSchema.extend({
  tags: z.string().optional().transform((val) => {
    if (!val) return [];
    try {
      return val.split(',').map(tag => tag.trim()).filter(Boolean);
    } catch {
      return [];
    }
  }),
}).refine((data) => {
  // BHK required for Apartment and Villa
  if (['Apartment', 'Villa'].includes(data.propertyType) && !data.bhk) {
    return false;
  }
  return true;
}, {
  message: 'BHK is required for Apartment and Villa property types',
  path: ['bhk'],
}).refine((data) => {
  // Budget max must be >= budget min when both present
  if (data.budgetMin && data.budgetMax && data.budgetMax < data.budgetMin) {
    return false;
  }
  return true;
}, {
  message: 'Budget maximum must be greater than or equal to budget minimum',
  path: ['budgetMax'],
});

// Search and filter schemas
export const buyerFiltersSchema = z.object({
  search: z.string().optional(),
  city: cityEnum.optional(),
  propertyType: propertyTypeEnum.optional(),
  status: statusEnum.optional(),
  timeline: timelineEnum.optional(),
  page: z.number().int().positive().default(1),
  limit: z.number().int().positive().max(50).default(10),
  sortBy: z.enum(['updatedAt', 'createdAt', 'fullName']).default('updatedAt'),
  sortOrder: z.enum(['asc', 'desc']).default('desc'),
});

// Types
export type BuyerFormData = z.infer<typeof buyerSchema>;
export type CreateBuyerData = z.infer<typeof createBuyerSchema>;
export type UpdateBuyerData = z.infer<typeof updateBuyerSchema>;
export type CsvBuyerData = z.infer<typeof csvBuyerSchema>;
export type BuyerFilters = z.infer<typeof buyerFiltersSchema>;

export type City = z.infer<typeof cityEnum>;
export type PropertyType = z.infer<typeof propertyTypeEnum>;
export type BHK = z.infer<typeof bhkEnum>;
export type Purpose = z.infer<typeof purposeEnum>;
export type Timeline = z.infer<typeof timelineEnum>;
export type Source = z.infer<typeof sourceEnum>;
export type Status = z.infer<typeof statusEnum>;
