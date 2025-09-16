# Buyer Leads Management

A real estate lead management application for tracking and managing buyer inquiries. Built with Next.js, TypeScript, and SQLite.

## Setup

### Prerequisites
- Node.js 18+
- npm or yarn

### Environment Variables
Create `.env.local`:

```env
# NextAuth Configuration
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=your-secret-key-here

# Database Configuration
DATABASE_URL=your-neon-postgresql-connection-string
```

### Installation & Running Locally

```bash
# Install dependencies
npm install

# Generate database schema
npm run db:generate

# Run database migrations
npm run db:migrate

# Start development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

### Database Commands

```bash
# Generate new migration after schema changes
npm run db:generate

# Apply migrations to database
npm run db:migrate

# Open Drizzle Studio (database GUI)
npm run db:studio
```

## Design Notes

### Validation Strategy
- **Location**: Validation schemas live in `src/lib/validations/`
- **Client-side**: React Hook Form + Zod for immediate feedback
- **Server-side**: Same Zod schemas for security validation
- **Context-specific**: Separate schemas for create, update, and CSV import

### SSR vs Client Rendering
- **SSR**: List pages (`/buyers`) for SEO and initial load performance
- **Client**: Interactive components (forms, modals) for better UX
- **URL State**: Filters and pagination synced with URL parameters
- **Server State**: Data fetching via SSR and API routes

### Ownership Enforcement
- **Database Level**: `ownerId` foreign key constraint
- **API Level**: Ownership checks in all CRUD operations
- **UI Level**: Users only see their own data
- **Admin Override**: Special `admin` user can access all records
- **Session**: NextAuth session provides user context for authorization

## Implementation Status

### ✅ Data Model (Complete)
**Buyers Table**: All required fields implemented
- `id` (UUID), `fullName` (2-80 chars), `email` (optional), `phone` (10-15 digits)
- `city`, `propertyType`, `bhk` (conditional), `purpose`, `budgetMin/Max`, `timeline`, `source`, `status`, `notes`, `tags`, `ownerId`, `updatedAt`

**Buyer History**: Change tracking implemented
- `id`, `buyerId`, `changedBy`, `changedAt`, `diff` (JSON)

### ✅ Pages & Flows (Complete)
1. **Create Lead** (`/buyers/new`) - Full form with all validations
2. **List & Search** (`/buyers`) - SSR pagination, URL-synced filters, debounced search
3. **View & Edit** (`/buyers/[id]`) - Full CRUD with concurrency control and history
4. **Import/Export** - CSV import (200 rows max) with validation, filtered export

### ✅ Ownership & Auth (Complete)
- Username/password authentication (admin: admin/admin123)
- Users can only edit/delete their own leads
- Admin can access all records

### ✅ Nice-to-haves (3/5 Implemented)
- ✅ Tag chips with add/remove functionality
- ✅ Status tracking with visual indicators
- ✅ Full-text search (basic string matching only)
-    Optimistic updates
- ❌ File upload for attachments(Required Time )

### ✅ Quality Bar (Complete)
- ✅ Unit tests for CSV and budget validation
- ✅ Rate limiting on create/update operations
- ✅ Error boundaries and empty states
- ✅ Accessibility: labels, keyboard focus, form error announcements
