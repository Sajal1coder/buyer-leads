import { migrate } from 'drizzle-orm/neon-http/migrator';
import { db } from './index';

export async function runMigrations() {
  try {
    await migrate(db, { migrationsFolder: './src/lib/db/migrations' });
    console.log('Migrations completed successfully');
  } catch (error) {
    console.error('Migration failed:', error);
    throw error;
  }
}
