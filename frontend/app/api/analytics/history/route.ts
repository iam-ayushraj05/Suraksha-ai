import { DatabaseSync } from 'node:sqlite';
import { NextResponse } from 'next/server';
import path from 'path';

export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const limit = parseInt(searchParams.get('limit') || '20', 10);

    const dbPath = path.resolve(process.cwd(), '..', 'backend', 'data', 'suraksha_memory.db');
    const db = new DatabaseSync(dbPath);

    const history = db.prepare(`
      SELECT id, call_id as callId, started_at as startedAt, ended_at as endedAt, 
             duration_seconds as durationSeconds, channel, language, 
             outcome, success_reason as successReason, failure_type as failureType,
             confidence
      FROM call_records
      ORDER BY started_at DESC
      LIMIT ?
    `).all(limit) as any[];

    db.close();

    return NextResponse.json(history);
  } catch (error) {
    console.error('Failed to fetch call history:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
