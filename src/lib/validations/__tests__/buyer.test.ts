import { describe, it, expect } from 'vitest';
import { csvBuyerSchema, buyerSchema } from '../buyer';

describe('Buyer Validation', () => {
  describe('CSV Buyer Schema', () => {
    it('should validate a valid CSV buyer row', () => {
      const validCsvRow = {
        fullName: 'John Doe',
        email: 'john@example.com',
        phone: '9876543210',
        city: 'Chandigarh',
        propertyType: 'Apartment',
        bhk: '3',
        purpose: 'Buy',
        budgetMin: 5000000,
        budgetMax: 7000000,
        timeline: '0-3m',
        source: 'Website',
        status: 'New',
        notes: 'Looking for a spacious apartment',
        tags: 'family,urgent'
      };

      const result = csvBuyerSchema.safeParse(validCsvRow);
      expect(result.success).toBe(true);
      
      if (result.success) {
        expect(result.data.tags).toEqual(['family', 'urgent']);
        expect(result.data.fullName).toBe('John Doe');
        expect(result.data.budgetMin).toBe(5000000);
      }
    });

    it('should fail validation for invalid enum values', () => {
      const invalidCsvRow = {
        fullName: 'John Doe',
        phone: '9876543210',
        city: 'InvalidCity',
        propertyType: 'Apartment',
        bhk: '3',
        purpose: 'Buy',
        timeline: '0-3m',
        source: 'Website',
        status: 'New'
      };

      const result = csvBuyerSchema.safeParse(invalidCsvRow);
      expect(result.success).toBe(false);
      
      if (!result.success) {
        expect(result.error.issues).toContainEqual(
          expect.objectContaining({
            path: ['city'],
            code: 'invalid_enum_value'
          })
        );
      }
    });

    it('should transform tags string to array', () => {
      const csvRowWithTags = {
        fullName: 'Jane Smith',
        phone: '9876543211',
        city: 'Mohali',
        propertyType: 'Villa',
        bhk: '4',
        purpose: 'Buy',
        timeline: '3-6m',
        source: 'Referral',
        status: 'Qualified',
        tags: 'luxury, garden, family'
      };

      const result = csvBuyerSchema.safeParse(csvRowWithTags);
      expect(result.success).toBe(true);
      
      if (result.success) {
        expect(result.data.tags).toEqual(['luxury', 'garden', 'family']);
      }
    });

    it('should handle empty tags string', () => {
      const csvRowEmptyTags = {
        fullName: 'Bob Wilson',
        phone: '9876543212',
        city: 'Zirakpur',
        propertyType: 'Plot',
        purpose: 'Buy',
        timeline: '>6m',
        source: 'Other',
        status: 'New',
        tags: ''
      };

      const result = csvBuyerSchema.safeParse(csvRowEmptyTags);
      expect(result.success).toBe(true);
      
      if (result.success) {
        expect(result.data.tags).toEqual([]);
      }
    });
  });

  describe('Budget Validation', () => {
    it('should validate when budget max is greater than budget min', () => {
      const validBuyer = {
        fullName: 'Alice Johnson',
        phone: '9876543213',
        city: 'Panchkula',
        propertyType: 'Apartment',
        bhk: '2',
        purpose: 'Rent',
        budgetMin: 15000,
        budgetMax: 25000,
        timeline: '0-3m',
        source: 'Walk-in',
        status: 'New'
      };

      const result = buyerSchema.safeParse(validBuyer);
      expect(result.success).toBe(true);
    });

    it('should fail when budget max is less than budget min', () => {
      const invalidBuyer = {
        fullName: 'Charlie Brown',
        phone: '9876543214',
        city: 'Chandigarh',
        propertyType: 'Apartment',
        bhk: '3',
        purpose: 'Buy',
        budgetMin: 7000000,
        budgetMax: 5000000, // Less than min
        timeline: '3-6m',
        source: 'Website',
        status: 'New'
      };

      const result = buyerSchema.safeParse(invalidBuyer);
      expect(result.success).toBe(false);
      
      if (!result.success) {
        expect(result.error.issues).toContainEqual(
          expect.objectContaining({
            path: ['budgetMax'],
            message: 'Budget maximum must be greater than or equal to budget minimum'
          })
        );
      }
    });

    it('should require BHK for Apartment and Villa property types', () => {
      const apartmentWithoutBhk = {
        fullName: 'David Lee',
        phone: '9876543215',
        city: 'Mohali',
        propertyType: 'Apartment',
        purpose: 'Buy',
        timeline: '0-3m',
        source: 'Referral',
        status: 'New'
      };

      const result = buyerSchema.safeParse(apartmentWithoutBhk);
      expect(result.success).toBe(false);
      
      if (!result.success) {
        expect(result.error.issues).toContainEqual(
          expect.objectContaining({
            path: ['bhk'],
            message: 'BHK is required for Apartment and Villa property types'
          })
        );
      }
    });

    it('should not require BHK for Plot property type', () => {
      const plotWithoutBhk = {
        fullName: 'Eva Martinez',
        phone: '9876543216',
        city: 'Zirakpur',
        propertyType: 'Plot',
        purpose: 'Buy',
        timeline: '>6m',
        source: 'Other',
        status: 'New'
      };

      const result = buyerSchema.safeParse(plotWithoutBhk);
      expect(result.success).toBe(true);
    });
  });
});
