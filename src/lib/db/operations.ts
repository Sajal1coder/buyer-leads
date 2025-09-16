import { db } from './index';
import { eq, like, and, or, count, desc, asc } from 'drizzle-orm';
import { users, buyers, buyerHistory } from './schema';
import type { Buyer, NewBuyer, User, NewUser, BuyerHistory, NewBuyerHistory } from './schema';
import bcrypt from 'bcryptjs';

// User operations
export async function getUserByEmail(email: string) {
  const [user] = await db.select().from(users).where(eq(users.email, email)).limit(1);
  return user || null;
}

// Register a new user with password
export async function registerUser(userData: { email: string; name?: string; password: string }) {
  const hashedPassword = await bcrypt.hash(userData.password, 12);
  
  const newUser: NewUser = {
    id: Date.now().toString(),
    email: userData.email,
    name: userData.name,
    password: hashedPassword,
    createdAt: new Date(),
  };
  
  const [created] = await db.insert(users).values(newUser).returning();
  return created;
}

// Authenticate user login
export async function authenticateUser(email: string, password: string) {
  const user = await getUserByEmail(email);
  if (!user || !user.password) {
    return null;
  }
  
  const isValid = await bcrypt.compare(password, user.password);
  if (!isValid) {
    return null;
  }
  
  return user;
}

// Buyer operations

// Get a single buyer by ID
export async function getBuyer(id: string, ownerId?: string) {
  const conditions = [eq(buyers.id, id)];
  if (ownerId) {
    conditions.push(eq(buyers.ownerId, ownerId));
  }
  
  const [buyer] = await db.select().from(buyers).where(and(...conditions)).limit(1);
  return buyer || null;
}

// Create a new buyer
export async function createBuyer(buyerData: Omit<NewBuyer, 'id' | 'createdAt' | 'updatedAt'>) {
  const newBuyer: NewBuyer = {
    ...buyerData,
    id: Date.now().toString(),
    createdAt: new Date(),
    updatedAt: new Date(),
  };
  
  const [created] = await db.insert(buyers).values(newBuyer).returning();
  return created;
}

// Update a buyer
export async function updateBuyer(id: string, buyerData: Partial<Omit<Buyer, 'id' | 'createdAt'>>, changedBy?: string) {
  const updatedData = {
    ...buyerData,
    updatedAt: new Date(),
  };
  
  const [updatedBuyer] = await db.update(buyers)
    .set(updatedData)
    .where(eq(buyers.id, id))
    .returning();
  
  // Create history entry if changedBy is provided
  if (changedBy && updatedBuyer) {
    const changes = Object.keys(buyerData).reduce((acc, key) => {
      acc[key] = {
        from: null, // We'd need to fetch the old value to track this properly
        to: buyerData[key as keyof typeof buyerData],
      };
      return acc;
    }, {} as any);
    
    await createBuyerHistory(id, changedBy, changes);
  }

  return updatedBuyer;
}

// Delete a buyer
export async function deleteBuyer(id: string, ownerId?: string): Promise<boolean> {
  const conditions = [eq(buyers.id, id)];
  if (ownerId) {
    conditions.push(eq(buyers.ownerId, ownerId));
  }
  
  const [deleted] = await db.delete(buyers)
    .where(and(...conditions))
    .returning();
  
  return !!deleted;
}

// Get all buyers with optional filtering and pagination
export async function getBuyers(filters: any, ownerId?: string) {
  const conditions = [];
  
  if (ownerId) {
    conditions.push(eq(buyers.ownerId, ownerId));
  }
  
  // Apply filters
  if (filters.search) {
    conditions.push(
      or(
        like(buyers.fullName, `%${filters.search}%`),
        like(buyers.email, `%${filters.search}%`),
        like(buyers.phone, `%${filters.search}%`),
        like(buyers.city, `%${filters.search}%`)
      )
    );
  }
  
  if (filters.city) {
    conditions.push(eq(buyers.city, filters.city));
  }
  
  if (filters.propertyType) {
    conditions.push(eq(buyers.propertyType, filters.propertyType));
  }
  
  if (filters.status) {
    conditions.push(eq(buyers.status, filters.status));
  }
  
  if (filters.source) {
    conditions.push(eq(buyers.source, filters.source));
  }

  const whereClause = conditions.length > 0 ? and(...conditions) : undefined;
  
  // Apply sorting
  const sortField = filters.sortBy || 'createdAt';
  const sortOrder = filters.sortOrder || 'desc';
  
  // Map sortable fields to their column references
  const sortableFields = {
    id: buyers.id,
    fullName: buyers.fullName,
    email: buyers.email,
    phone: buyers.phone,
    city: buyers.city,
    propertyType: buyers.propertyType,
    status: buyers.status,
    source: buyers.source,
    createdAt: buyers.createdAt,
    updatedAt: buyers.updatedAt,
  };
  
  const column = sortableFields[sortField as keyof typeof sortableFields] || buyers.createdAt;
  const orderBy = sortOrder === 'desc' ? desc(column) : asc(column);

  // Get total count
  const [{ totalCount }] = await db.select({ totalCount: count() })
    .from(buyers)
    .where(whereClause);

  // Apply pagination and get buyers
  const offset = (filters.page - 1) * filters.limit;
  const buyersList = await db.select()
    .from(buyers)
    .where(whereClause)
    .orderBy(orderBy)
    .limit(filters.limit)
    .offset(offset);

  const totalPages = Math.ceil(totalCount / filters.limit);

  return {
    buyers: buyersList,
    totalCount,
    totalPages,
    currentPage: filters.page,
  };
}

// Get a single buyer by ID
export async function getBuyerById(id: string) {
  const [buyer] = await db.select().from(buyers).where(eq(buyers.id, id)).limit(1);
  return buyer || null;
}

// Get buyers by status
export async function getBuyersByStatus(status: string, ownerId?: string) {
  const conditions = [eq(buyers.status, status)];
  if (ownerId) {
    conditions.push(eq(buyers.ownerId, ownerId));
  }
  
  return await db.select().from(buyers).where(and(...conditions));
}

// Get buyers by source
export async function getBuyersBySource(source: string, ownerId?: string) {
  const conditions = [eq(buyers.source, source)];
  if (ownerId) {
    conditions.push(eq(buyers.ownerId, ownerId));
  }
  
  return await db.select().from(buyers).where(and(...conditions));
}

// Search buyers
export async function searchBuyers(query: string, ownerId?: string) {
  const filters = {
    search: query,
    page: 1,
    limit: 50,
    sortBy: 'createdAt',
    sortOrder: 'desc',
  };
  
  return getBuyers(filters, ownerId);
}

// Get buyer statistics
export async function getBuyerStats(ownerId?: string) {
  const whereClause = ownerId ? eq(buyers.ownerId, ownerId) : undefined;
  
  const [{ total }] = await db.select({ total: count() })
    .from(buyers)
    .where(whereClause);
  
  const [{ newCount }] = await db.select({ newCount: count() })
    .from(buyers)
    .where(ownerId ? and(eq(buyers.ownerId, ownerId), eq(buyers.status, 'New')) : eq(buyers.status, 'New'));
  
  const [{ contactedCount }] = await db.select({ contactedCount: count() })
    .from(buyers)
    .where(ownerId ? and(eq(buyers.ownerId, ownerId), eq(buyers.status, 'Contacted')) : eq(buyers.status, 'Contacted'));
  
  const [{ qualifiedCount }] = await db.select({ qualifiedCount: count() })
    .from(buyers)
    .where(ownerId ? and(eq(buyers.ownerId, ownerId), eq(buyers.status, 'Qualified')) : eq(buyers.status, 'Qualified'));
  
  const [{ convertedCount }] = await db.select({ convertedCount: count() })
    .from(buyers)
    .where(ownerId ? and(eq(buyers.ownerId, ownerId), eq(buyers.status, 'Converted')) : eq(buyers.status, 'Converted'));
  
  return {
    total,
    new: newCount,
    contacted: contactedCount,
    qualified: qualifiedCount,
    converted: convertedCount,
  };
}

// Get buyer history
export async function getBuyerHistory(buyerId: string) {
  return await db.select().from(buyerHistory).where(eq(buyerHistory.buyerId, buyerId));
}

// Create buyer history entry
export async function createBuyerHistory(buyerId: string, changedBy: string, changes: any) {
  const historyEntry: NewBuyerHistory = {
    id: Date.now().toString(),
    buyerId,
    changedBy,
    changedAt: new Date(),
    changes: JSON.stringify(changes),
  };
  
  const [created] = await db.insert(buyerHistory).values(historyEntry).returning();
  return created;
}

// Bulk create buyers (used by CSV import)
export async function createBuyersBulk(buyersData: Omit<NewBuyer, 'id' | 'createdAt' | 'updatedAt'>[]) {
  const newBuyers: NewBuyer[] = buyersData.map(buyerData => ({
    ...buyerData,
    id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    createdAt: new Date(),
    updatedAt: new Date(),
  }));
  
  const created = await db.insert(buyers).values(newBuyers).returning();
  return created;
}

// Bulk import buyers from CSV
export async function bulkImportBuyers(buyersData: Omit<NewBuyer, 'id' | 'createdAt' | 'updatedAt'>[], ownerId: string) {
  const results = [];
  
  for (const buyerData of buyersData) {
    try {
      const newBuyer = await createBuyer({ ...buyerData, ownerId });
      results.push({ success: true, buyer: newBuyer });
    } catch (error) {
      results.push({ success: false, error: (error as Error).message, data: buyerData });
    }
  }
  
  return results;
}
