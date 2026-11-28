import { NextRequest, NextResponse } from 'next/server';
import { randomUUID } from 'crypto';
import { cookies } from 'next/headers';
import { prisma } from '@/lib/prisma';
import { r2GetObject, r2ListKeys, r2PutObject } from '@/lib/r2';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const UPLOADS_PREFIX = 'uploads/';

type UploadMeta = { clientName?: string; email?: string; paid?: boolean };

type UploadListing = {
  id: string;
  name: string;
  size: number;
  createdAt: string;
  paid: boolean;
  clientName?: string;
  email?: string;
};

function parseUploadKey(key: string): { id: string; name: string } | null {
  if (!key.startsWith(UPLOADS_PREFIX) || key.endsWith('.json')) return null;
  const base = key.slice(UPLOADS_PREFIX.length);
  const sep = base.indexOf('__');
  if (sep <= 0) return null;
  return { id: base.slice(0, sep), name: base.slice(sep + 2) };
}

async function readMeta(id: string): Promise<UploadMeta> {
  const obj = await r2GetObject(`${UPLOADS_PREFIX}${id}.json`);
  if (!obj) return {};
  try {
    return JSON.parse(Buffer.from(obj.body).toString('utf8')) as UploadMeta;
  } catch {
    return {};
  }
}

export async function GET(req: NextRequest) {
  try {
    const cookieStore = await cookies();
    const role = cookieStore.get('role')?.value || '';
    const userEmail = cookieStore.get('userEmail')?.value?.toLowerCase() || '';
    const tab = new URL(req.url).searchParams.get('tab') || '';

    const keys = await r2ListKeys(UPLOADS_PREFIX);
    const files = await Promise.all(
      keys.map(async (item): Promise<UploadListing | null> => {
        const parsed = parseUploadKey(item.key);
        if (!parsed) return null;
        const meta = await readMeta(parsed.id);
        let paid = !!meta.paid;
        try {
          const payment = await prisma.payment.findFirst({
            where: { fileId: parsed.id, status: 'SUCCESS' },
            select: { id: true },
          });
          paid = paid || !!payment;
        } catch {
          /* ignore */
        }
        return {
          id: parsed.id,
          name: parsed.name,
          size: item.size,
          createdAt: (item.lastModified ?? new Date()).toISOString(),
          paid,
          clientName: meta.clientName,
          email: meta.email,
        };
      }),
    );

    const listed = files.filter((f): f is UploadListing => f !== null);
    const visible =
      role === 'ADMIN'
        ? tab === 'unpaid'
          ? listed.filter((f) => !f.paid)
          : listed.filter((f) => f.paid)
        : listed.filter((f) => (f.email || '').toLowerCase() === userEmail && !!userEmail);

    return NextResponse.json(
      visible.map((f) => ({
        id: f.id,
        name: f.name,
        size: f.size,
        createdAt: f.createdAt,
        paid: f.paid,
        clientName: f.clientName,
      })),
    );
  } catch (e: unknown) {
    const message = e instanceof Error ? e.message : 'Could not list uploads';
    return NextResponse.json({ message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const form = await req.formData();
    const file = form.get('file');
    if (!(file instanceof File)) {
      return new NextResponse('No file provided', { status: 400 });
    }

    const id = randomUUID();
    const safeOriginal = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
    const key = `${UPLOADS_PREFIX}${id}__${safeOriginal}`;
    const buffer = Buffer.from(await file.arrayBuffer());

    await r2PutObject({
      key,
      body: buffer,
      contentType: file.type || 'application/octet-stream',
    });

    try {
      const cookieStore = await cookies();
      const userEmail = cookieStore.get('userEmail')?.value?.toLowerCase() || '';
      let clientName: string | undefined;
      if (userEmail) {
        try {
          const user = await prisma.user.findUnique({ where: { email: userEmail }, select: { name: true } });
          if (user?.name) clientName = user.name;
          if (!clientName) {
            const client = await prisma.client.findFirst({ where: { email: userEmail }, select: { name: true } });
            if (client?.name) clientName = client.name;
          }
        } catch {
          /* ignore */
        }
      }
      const meta: UploadMeta = { clientName: clientName || undefined, email: userEmail || undefined };
      await r2PutObject({
        key: `${UPLOADS_PREFIX}${id}.json`,
        body: Buffer.from(JSON.stringify(meta), 'utf8'),
        contentType: 'application/json',
      });
    } catch {
      /* metadata is best-effort */
    }

    return NextResponse.json({ ok: true, id, name: file.name, size: buffer.length });
  } catch (e: unknown) {
    const message = e instanceof Error ? e.message : 'Could not upload file';
    return NextResponse.json({ message }, { status: 500 });
  }
}
