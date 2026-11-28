import { NextRequest, NextResponse } from 'next/server';
import { r2DeleteObject, r2GetObject, r2ListKeys } from '@/lib/r2';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const UPLOADS_PREFIX = 'uploads/';

function parseUploadKey(key: string): { id: string; name: string } | null {
  if (!key.startsWith(UPLOADS_PREFIX) || key.endsWith('.json')) return null;
  const base = key.slice(UPLOADS_PREFIX.length);
  const sep = base.indexOf('__');
  if (sep <= 0) return null;
  return { id: base.slice(0, sep), name: base.slice(sep + 2) };
}

async function findUploadKey(id: string) {
  const keys = await r2ListKeys(UPLOADS_PREFIX);
  return keys.find((item) => {
    const parsed = parseUploadKey(item.key);
    return parsed?.id === id;
  });
}

export async function GET(_req: NextRequest, context: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await context.params;
    const match = await findUploadKey(id);
    if (!match) return new NextResponse('Not found', { status: 404 });

    const parsed = parseUploadKey(match.key);
    const obj = await r2GetObject(match.key);
    if (!obj) return new NextResponse('Not found', { status: 404 });

    const name = parsed?.name || id;
    return new NextResponse(Buffer.from(obj.body), {
      headers: {
        'Content-Type': obj.contentType || 'application/octet-stream',
        'Content-Disposition': `attachment; filename="${encodeURIComponent(name)}"`,
      },
    });
  } catch (e: unknown) {
    const message = e instanceof Error ? e.message : 'Could not download file';
    return NextResponse.json({ message }, { status: 500 });
  }
}

export async function DELETE(_req: NextRequest, context: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await context.params;
    const match = await findUploadKey(id);
    if (!match) return NextResponse.json({ message: 'Not found' }, { status: 404 });

    await r2DeleteObject(match.key);
    try {
      await r2DeleteObject(`${UPLOADS_PREFIX}${id}.json`);
    } catch {
      /* ignore */
    }
    return NextResponse.json({ ok: true });
  } catch (e: unknown) {
    const message = e instanceof Error ? e.message : 'Server error';
    return NextResponse.json({ message }, { status: 500 });
  }
}
