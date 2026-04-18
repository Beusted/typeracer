import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import type { KeystrokeFeatureRow } from '@/types';

interface RequestBody {
  rows: KeystrokeFeatureRow[];
  participantId: string;
  wpm: number;
  accuracy: number;
  elapsedMs: number;
  quoteText: string;
}

export async function POST(req: NextRequest) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 });
  }

  const { rows, participantId, wpm, accuracy, elapsedMs, quoteText } =
    body as RequestBody;

  if (!Array.isArray(rows)) {
    return NextResponse.json({ error: 'rows must be an array' }, { status: 400 });
  }
  if (!participantId?.trim()) {
    return NextResponse.json({ error: 'participantId is required' }, { status: 400 });
  }
  if (rows.length === 0) {
    return NextResponse.json({
      ok: true,
      skipped: true,
      message: 'No feature windows to save (need at least 50 keystrokes).',
    });
  }

  try {
    const session = await prisma.typingSession.create({
      data: {
        participantId: participantId.trim(),
        wpm,
        accuracy,
        elapsedMs,
        quoteText,
        features: {
          create: rows.map((row, i) => ({
            windowIndex: i,
            meanHold: row.mean_hold,
            stdHold: row.std_hold,
            meanFlight: row.mean_flight,
            stdFlight: row.std_flight,
            keystrokes: row.keystrokes,
            holdE: row.hold_e,
            holdT: row.hold_t,
            holdA: row.hold_a,
            holdO: row.hold_o,
            holdI: row.hold_i,
            digraphTi: row.digraph_ti,
            digraphIe: row.digraph_ie,
            digraphOa: row.digraph_oa,
            digraphAn: row.digraph_an,
            digraphNl: row.digraph_nl,
          })),
        },
      },
    });

    return NextResponse.json({
      ok: true,
      sessionId: session.id,
      rowsInserted: rows.length,
    });
  } catch (e) {
    console.error('Prisma insert failed:', e);
    return NextResponse.json(
      { error: `Database insert failed: ${String(e)}` },
      { status: 500 }
    );
  }
}
