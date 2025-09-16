import { sql } from 'drizzle-orm';
import { pgTable, text, integer, timestamp, varchar } from 'drizzle-orm/pg-core';

// Users table for authentication
export const users = pgTable('users', {
  id: text('id').primaryKey(),
  email: text('email').notNull().unique(),
  name: text('name'),
  password: text('password').notNull(), // For register/login auth
  image: text('image'),
  createdAt: timestamp('created_at').notNull().defaultNow(),
});

// Buyers table
export const buyers = pgTable('buyers', {
  id: text('id').primaryKey(),
  fullName: text('full_name').notNull(),
  email: text('email'),
  phone: text('phone').notNull(),
  city: text('city').notNull(),
  propertyType: text('property_type').notNull(),
  bhk: text('bhk'),
  purpose: text('purpose').notNull(),
  budgetMin: integer('budget_min'),
  budgetMax: integer('budget_max'),
  timeline: text('timeline').notNull(),
  source: text('source').notNull(),
  status: text('status').notNull().default('New'),
  notes: text('notes'),
  tags: text('tags'), // JSON string
  ownerId: text('owner_id').notNull(),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
});

// Buyer history table for tracking changes
export const buyerHistory = pgTable('buyer_history', {
  id: text('id').primaryKey(),
  buyerId: text('buyer_id').notNull(),
  changedBy: text('changed_by').notNull(),
  changedAt: timestamp('changed_at').notNull().defaultNow(),
  changes: text('changes').notNull(), // JSON string of changes
});

// NextAuth tables
export const accounts = pgTable('accounts', {
  userId: text('user_id').notNull(),
  type: text('type').notNull(),
  provider: text('provider').notNull(),
  providerAccountId: text('provider_account_id').notNull(),
  refresh_token: text('refresh_token'),
  access_token: text('access_token'),
  expires_at: integer('expires_at'),
  token_type: text('token_type'),
  scope: text('scope'),
  id_token: text('id_token'),
  session_state: text('session_state'),
});

export const sessions = pgTable('sessions', {
  sessionToken: text('session_token').notNull().primaryKey(),
  userId: text('user_id').notNull(),
  expires: timestamp('expires').notNull(),
});


export type User = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;
export type Buyer = typeof buyers.$inferSelect;
export type NewBuyer = typeof buyers.$inferInsert;
export type BuyerHistory = typeof buyerHistory.$inferSelect;
export type NewBuyerHistory = typeof buyerHistory.$inferInsert;
