import { NextResponse } from 'next/server';
import { promises as fs } from 'fs';
import path from 'path';

export const dynamic = 'force-dynamic';

export async function GET() {
    try {
        const filePath = path.resolve(
            process.cwd(),
            '../backend/data/escalations.json'
        );

        const file = await fs.readFile(
            filePath,
            'utf-8'
        );

        const data = JSON.parse(file);

        const escalations = Array.isArray(data)
            ? data
            : data.escalations || [];

        return NextResponse.json(
            escalations.reverse()
        );
    } catch (error) {
        console.error(
            'Failed to read escalation data:',
            error
        );

        return NextResponse.json(
            {
                escalations: [],
                error:
                    'Escalation data is currently unavailable.',
            },
            { status: 500 }
        );
    }
}