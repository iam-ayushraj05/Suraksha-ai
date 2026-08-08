import { NextResponse } from 'next/server';
import { getConversations, saveConversation, type ConversationHistoryItem } from '@/lib/db';

export const revalidate = 0;

export async function GET() {
  try {
    const list = await getConversations();
    return NextResponse.json(list);
  } catch (error) {
    console.error('API GET /api/history failed:', error);
    return new NextResponse('Internal Server Error', { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as ConversationHistoryItem;
    if (!body || !body.id || !Array.isArray(body.messages)) {
      return new NextResponse('Bad Request: Invalid body payload', { status: 400 });
    }
    const saved = await saveConversation(body);
    return NextResponse.json(saved);
  } catch (error) {
    console.error('API POST /api/history failed:', error);
    return new NextResponse('Internal Server Error', { status: 500 });
  }
}
