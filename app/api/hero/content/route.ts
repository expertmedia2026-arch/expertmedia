import { NextResponse } from 'next/server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/** Content is now per-slide — use PATCH /api/hero/[id]. */
export async function GET() {
  return NextResponse.json(
    { message: 'Hero content is managed per slide via /api/hero and PATCH /api/hero/[id].' },
    { status: 410 },
  );
}

export async function PATCH() {
  return NextResponse.json(
    { message: 'Hero content is managed per slide via PATCH /api/hero/[id].' },
    { status: 410 },
  );
}
