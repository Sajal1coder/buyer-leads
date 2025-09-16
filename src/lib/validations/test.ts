import { describe, it, expect } from '@jest/globals';
import { buyerSchema, csvBuyerSchema } from './buyer';

describe('Buyer Validation', () => {
  it('should validate a complete buyer object', () => {
    const validBuyer = {
      fullName: 'John Doe',
      email: 'john@example.com',
      phone: '9876543210',
      city: 'Chandigarh',
      propertyType: 'Apartment',
      bhk: '2',
      purpose: 'Buy',
      budgetMin: 5000000,
      budgetMax: 7000000,
      timeline: '0-3m',
      source: 'Website',
      status: 'New',
      notes: 'Looking for a 2BHK apartment',
      tags: ['urgent', 'first-time-buyer'],
    };

    const result = buyerSchema.safeParse(validBuyer);
    expect(result.success).toBe(true);
  });

  it('should require BHK for Apartment property type', () => {
    const invalidBuyer = {
      fullName: 'John Doe',
      phone: '9876543210',
      city: 'Chandigarh',
      propertyType: 'Apartment',
      purpose: 'Buy',
      timeline: '0-3m',
      source: 'Website',
    };

    const result = buyerSchema.safeParse(invalidBuyer);
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues.some(issue => 
        issue.path.includes('bhk') && issue.message.includes('required')
      )).toBe(true);
    }
  });

  it('should validate budget range correctly', () => {
    const invalidBuyer = {
      fullName: 'John Doe',
      phone: '9876543210',
      city: 'Chandigarh',
      propertyType: 'Plot',
      purpose: 'Buy',
      budgetMin: 7000000,
      budgetMax: 5000000, // Max less than min
      timeline: '0-3m',
      source: 'Website',
    };

    const result = buyerSchema.safeParse(invalidBuyer);
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues.some(issue => 
        issue.message.includes('Budget maximum must be greater than or equal to budget minimum')
      )).toBe(true);
    }
  });

  it('should validate phone number format', () => {
    const invalidBuyer = {
      fullName: 'John Doe',
      phone: '123', // Too short
      city: 'Chandigarh',
      propertyType: 'Plot',
      purpose: 'Buy',
      timeline: '0-3m',
      source: 'Website',
    };

    const result = buyerSchema.safeParse(invalidBuyer);
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues.some(issue => 
        issue.path.includes('phone')
      )).toBe(true);
    }
  });

  it('should parse CSV tags correctly', () => {
    const csvData = {
      fullName: 'John Doe',
      phone: '9876543210',
      city: 'Chandigarh',
      propertyType: 'Plot',
      purpose: 'Buy',
      timeline: '0-3m',
      source: 'Website',
      tags: 'urgent, first-time-buyer, family',
    };

    const result = csvBuyerSchema.safeParse(csvData);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.tags).toEqual(['urgent', 'first-time-buyer', 'family']);
    }
  });
});
