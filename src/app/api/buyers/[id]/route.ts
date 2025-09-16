import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth';
import { getBuyerById, updateBuyer, deleteBuyer, getBuyerHistory } from '@/lib/db/operations';
import { updateBuyerSchema } from '@/lib/validations/buyer';
import { z } from 'zod';

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    const userId = (session?.user as any)?.id;
    if (!session?.user || !userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const buyer = await getBuyerById(params.id);
    if (!buyer) {
      return NextResponse.json({ error: 'Buyer not found' }, { status: 404 });
    }

    // Get buyer history
    const history = await getBuyerHistory(params.id);

    return NextResponse.json({ buyer, history });
  } catch (error) {
    console.error('Error fetching buyer:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    const userId = (session?.user as any)?.id;
    if (!session?.user || !userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Check if buyer exists and user owns it
    const existingBuyer = await getBuyerById(params.id);
    if (!existingBuyer) {
      return NextResponse.json({ error: 'Buyer not found' }, { status: 404 });
    }

    // Check ownership (admin can edit all)
    if (existingBuyer.ownerId !== userId && userId !== 'admin') {
      return NextResponse.json({ error: 'Forbidden: You can only edit your own leads' }, { status: 403 });
    }

    const body = await request.json();
    console.log('Received update data:', body);
    
    const validatedData = updateBuyerSchema.parse(body);
    console.log('Validated data:', validatedData);

    // Convert tags array to JSON string for database and handle updatedAt
    const updateData = {
      ...validatedData,
      tags: validatedData.tags ? JSON.stringify(validatedData.tags) : null,
      updatedAt: typeof validatedData.updatedAt === 'string' ? new Date(validatedData.updatedAt) : validatedData.updatedAt
    };

    console.log('Final update data:', updateData);

    const buyer = await updateBuyer(
      params.id,
      updateData,
      userId
    );

    console.log('Updated buyer:', buyer);
    return NextResponse.json(buyer);
  } catch (error) {
    console.error('Error updating buyer:', error);
    if (error instanceof z.ZodError) {
      console.error('Validation errors:', error.errors);
      return NextResponse.json({ error: 'Validation failed', details: error.errors }, { status: 400 });
    }
    if (error instanceof Error && error.message.includes('modified by another user')) {
      return NextResponse.json({ error: error.message }, { status: 409 });
    }
    if (error instanceof Error && error.message.includes('not found')) {
      return NextResponse.json({ error: error.message }, { status: 404 });
    }
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    const userId = (session?.user as any)?.id;
    if (!session?.user || !userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Check if buyer exists and user owns it
    const existingBuyer = await getBuyerById(params.id);
    if (!existingBuyer) {
      return NextResponse.json({ error: 'Buyer not found' }, { status: 404 });
    }

    // Check ownership (admin can delete all)
    if (existingBuyer.ownerId !== userId && userId !== 'admin') {
      return NextResponse.json({ error: 'Forbidden: You can only delete your own leads' }, { status: 403 });
    }

    await deleteBuyer(params.id, userId);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting buyer:', error);
    if (error instanceof Error && error.message.includes('not found')) {
      return NextResponse.json({ error: error.message }, { status: 404 });
    }
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
