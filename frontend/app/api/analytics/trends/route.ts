import { DatabaseSync } from 'node:sqlite';
import { NextResponse } from 'next/server';
import path from 'path';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const dbPath = path.resolve(process.cwd(), '..', 'backend', 'data', 'suraksha_memory.db');
    const db = new DatabaseSync(dbPath);

    const trendsQuery = db.prepare(`
      SELECT 
        substr(started_at, 1, 10) as date,
        COUNT(*) as total,
        SUM(case when outcome = 'successful' then 1 else 0 end) as successful,
        SUM(case when outcome = 'failed' then 1 else 0 end) as failed
      FROM call_records
      GROUP BY substr(started_at, 1, 10)
      ORDER BY date ASC
      LIMIT 14
    `).all() as { date: string, total: number, successful: number, failed: number }[];

    db.close();

    return NextResponse.json(trendsQuery);
  } catch (error) {
    console.error('Failed to fetch call trends:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
