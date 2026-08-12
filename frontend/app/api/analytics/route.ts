import { DatabaseSync } from 'node:sqlite';
import { NextResponse } from 'next/server';
import path from 'path';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const dbPath = path.resolve(process.cwd(), '..', 'backend', 'data', 'suraksha_memory.db');
    const db = new DatabaseSync(dbPath);

    // Get basic stats
    const totalRow = db.prepare("SELECT COUNT(*) as total FROM call_records").get() as { total: number };
    const total = totalRow?.total || 0;

    const successfulRow = db.prepare("SELECT COUNT(*) as count FROM call_records WHERE outcome = 'successful'").get() as { count: number };
    const successful = successfulRow?.count || 0;

    const failedRow = db.prepare("SELECT COUNT(*) as count FROM call_records WHERE outcome = 'failed'").get() as { count: number };
    const failed = failedRow?.count || 0;

    const incompleteRow = db.prepare("SELECT COUNT(*) as count FROM call_records WHERE outcome = 'incomplete'").get() as { count: number };
    const incomplete = incompleteRow?.count || 0;

    const successRate = total > 0 ? parseFloat(((successful / total) * 100).toFixed(2)) : 0.00;

    // Get outcome breakdown
    const outcomesQuery = db.prepare("SELECT outcome, COUNT(*) as count FROM call_records GROUP BY outcome").all() as { outcome: string, count: number }[];
    const outcomeBreakdown = { successful: 0, failed: 0, incomplete: 0 };
    outcomesQuery.forEach(row => {
      if (row.outcome === 'successful') outcomeBreakdown.successful = row.count;
      if (row.outcome === 'failed') outcomeBreakdown.failed = row.count;
      if (row.outcome === 'incomplete') outcomeBreakdown.incomplete = row.count;
    });

    // Get channel breakdown
    const channelsQuery = db.prepare("SELECT channel, COUNT(*) as count FROM call_records GROUP BY channel").all() as { channel: string, count: number }[];
    const channelBreakdown = { browser: 0, sip: 0, unknown: 0 };
    channelsQuery.forEach(row => {
      if (row.channel === 'browser') channelBreakdown.browser = row.count;
      if (row.channel === 'sip') channelBreakdown.sip = row.count;
      if (row.channel === 'unknown') channelBreakdown.unknown = row.count;
    });

    // Get language breakdown
    const languagesQuery = db.prepare("SELECT language, COUNT(*) as count FROM call_records GROUP BY language").all() as { language: string, count: number }[];
    const languageBreakdown: Record<string, number> = {};
    languagesQuery.forEach(row => {
      if (row.language) {
        languageBreakdown[row.language] = row.count;
      }
    });

    // Get failure type breakdown
    const failuresQuery = db.prepare("SELECT failure_type, COUNT(*) as count FROM call_records WHERE outcome = 'failed' GROUP BY failure_type").all() as { failure_type: string, count: number }[];
    const failureBreakdown: Record<string, number> = {};
    failuresQuery.forEach(row => {
      if (row.failure_type) {
        failureBreakdown[row.failure_type] = row.count;
      }
    });

    db.close();

    return NextResponse.json({
      totalCalls: total,
      successfulCalls: successful,
      failedCalls: failed,
      incompleteCalls: incomplete,
      successRate,
      breakdowns: {
        outcome: outcomeBreakdown,
        channel: channelBreakdown,
        language: languageBreakdown,
        failureType: failureBreakdown
      }
    });
  } catch (error) {
    console.error('Failed to query call analytics:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
