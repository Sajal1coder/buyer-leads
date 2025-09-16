import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth';
import { createBuyersBulk } from '@/lib/db/operations';
import { csvBuyerSchema } from '@/lib/validations/buyer';
import csv from 'csv-parser';
import { Readable } from 'stream';

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const formData = await request.formData();
    const file = formData.get('file') as File;
    
    if (!file) {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 });
    }

    if (!file.name.endsWith('.csv')) {
      return NextResponse.json({ error: 'File must be a CSV' }, { status: 400 });
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const stream = Readable.from(buffer);

    const rows: any[] = [];
    const errors: { row: number; message: string }[] = [];

    return new Promise((resolve) => {
      stream
        .pipe(csv())
        .on('data', (data) => {
          rows.push(data);
        })
        .on('end', async () => {
          if (rows.length > 200) {
            resolve(NextResponse.json({ error: 'Maximum 200 rows allowed' }, { status: 400 }));
            return;
          }

          const validRows: any[] = [];
          
          // Validate each row
          rows.forEach((row, index) => {
            try {
              const validatedRow = csvBuyerSchema.parse({
                fullName: row.fullName,
                email: row.email || undefined,
                phone: row.phone,
                city: row.city,
                propertyType: row.propertyType,
                bhk: row.bhk || undefined,
                purpose: row.purpose,
                budgetMin: row.budgetMin ? parseInt(row.budgetMin) : undefined,
                budgetMax: row.budgetMax ? parseInt(row.budgetMax) : undefined,
                timeline: row.timeline,
                source: row.source,
                status: row.status || 'New',
                notes: row.notes || undefined,
                tags: row.tags || undefined,
              });

              validRows.push({
                ...validatedRow,
                ownerId: session.user.id,
              });
            } catch (error: any) {
              errors.push({
                row: index + 1,
                message: error.errors?.map((e: any) => `${e.path.join('.')}: ${e.message}`).join(', ') || 'Invalid data',
              });
            }
          });

          try {
            // Insert valid rows in transaction
            if (validRows.length > 0) {
              await createBuyersBulk(validRows);
            }

            resolve(NextResponse.json({
              success: true,
              imported: validRows.length,
              errors: errors,
              total: rows.length,
            }));
          } catch (dbError) {
            console.error('Database error during import:', dbError);
            resolve(NextResponse.json({ error: 'Database error during import' }, { status: 500 }));
          }
        })
        .on('error', (error) => {
          console.error('CSV parsing error:', error);
          resolve(NextResponse.json({ error: 'Invalid CSV format' }, { status: 400 }));
        });
    });
  } catch (error) {
    console.error('Error importing CSV:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
