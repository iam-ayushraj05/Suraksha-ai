import { NextResponse } from 'next/server';
import { getConversationById, deleteConversation, updateConversationTitle } from '@/lib/db';

export const revalidate = 0;

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const item = await getConversationById(id);
    if (!item) {
      return new NextResponse('Not Found', { status: 404 });
    }
    return NextResponse.json(item);
  } catch (error) {
    console.error('API GET /api/history/[id] failed:', error);
    return new NextResponse('Internal Server Error', { status: 500 });
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const deleted = await deleteConversation(id);
    if (!deleted) {
      return new NextResponse('Not Found', { status: 404 });
    }
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('API DELETE /api/history/[id] failed:', error);
    return new NextResponse('Internal Server Error', { status: 500 });
  }
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { title } = body;
    if (!title || typeof title !== 'string') {
      return new NextResponse('Title is required', { status: 400 });
    }
    
    const updated = await updateConversationTitle(id, title);
    if (!updated) {
      return new NextResponse('Not Found', { status: 404 });
    }
    
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('API PATCH /api/history/[id] failed:', error);
    return new NextResponse('Internal Server Error', { status: 500 });
  }
}
