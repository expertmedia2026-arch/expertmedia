import { NextRequest, NextResponse } from 'next/server';
import { r2ListKeys } from '@/lib/r2';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const UPLOADS_PREFIX = 'uploads/';

export async function POST(_req: NextRequest, context: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await context.params;
    const keys = await r2ListKeys(UPLOADS_PREFIX);
    const file = keys.find((item) => {
      const base = item.key.slice(UPLOADS_PREFIX.length);
      return base.startsWith(`${id}__`) || base === id;
    });
    if (!file) return NextResponse.json({ message: 'File not found' }, { status: 404 });

    // Placeholder: simulate processing work
    await new Promise((r) => setTimeout(r, 800));

    return NextResponse.json({ ok: true, id, processed: true });
  } catch (e: unknown) {
    const message = e instanceof Error ? e.message : 'Server error';
    return NextResponse.json({ message }, { status: 500 });
  }
}
