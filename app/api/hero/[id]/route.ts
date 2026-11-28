import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { prisma } from '@/lib/prisma';
import { apiErrorResponse } from '@/lib/prisma-http';
import {
  canManageHero,
  parseHeroSlideContentInput,
  serializeHeroSlide,
} from '@/lib/hero';
import { deleteStoredFile } from '@/lib/server-media';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function DELETE(_req: NextRequest, context: { params: Promise<{ id: string }> }) {
  try {
    const role = (await cookies()).get('role')?.value;
    if (!canManageHero(role)) {
      return NextResponse.json({ message: 'Forbidden' }, { status: 403 });
    }

    const { id } = await context.params;
    const image = await prisma.heroImage.findUnique({ where: { id } });
    if (!image) return NextResponse.json({ message: 'Not found' }, { status: 404 });

    await deleteStoredFile(image.url);
    await prisma.heroImage.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch (e) {
    return apiErrorResponse(e, 'Delete failed');
  }
}

export async function PATCH(req: NextRequest, context: { params: Promise<{ id: string }> }) {
  try {
    const role = (await cookies()).get('role')?.value;
    if (!canManageHero(role)) {
      return NextResponse.json({ message: 'Forbidden' }, { status: 403 });
    }

    const { id } = await context.params;
    const existing = await prisma.heroImage.findUnique({ where: { id } });
    if (!existing) return NextResponse.json({ message: 'Not found' }, { status: 404 });

    const body = await req.json().catch(() => null);
    const b = (body && typeof body === 'object' ? body : {}) as Record<string, unknown>;

    const data: Record<string, unknown> = {};

    if ('order' in b) {
      const order = Number(b.order);
      if (!Number.isInteger(order) || order < 0) {
        return NextResponse.json(
          { message: 'Display order must be a non-negative whole number.' },
          { status: 400 },
        );
      }
      data.order = order;
    }

    const wantsContent = [
      'category',
      'headline',
      'body',
      'buttonLabel',
      'buttonHref',
      'buttonEnabled',
      'secondaryLabel',
      'secondaryHref',
      'secondaryEnabled',
      'align',
    ].some((k) => k in b);

    if (wantsContent) {
      const parsed = parseHeroSlideContentInput(b, {
        category: existing.category,
        headline: existing.headline,
        body: existing.body,
        buttonLabel: existing.buttonLabel,
        buttonHref: existing.buttonHref,
        buttonEnabled: existing.buttonEnabled,
        secondaryLabel: existing.secondaryLabel,
        secondaryHref: existing.secondaryHref,
        secondaryEnabled: existing.secondaryEnabled,
        align: existing.align,
      });
      if (!parsed.ok) return NextResponse.json({ message: parsed.message }, { status: 400 });
      Object.assign(data, parsed.data);
    }

    if (Object.keys(data).length === 0) {
      return NextResponse.json({ message: 'No changes provided.' }, { status: 400 });
    }

    const image = await prisma.heroImage.update({ where: { id }, data });
    return NextResponse.json(serializeHeroSlide(image));
  } catch (e) {
    return apiErrorResponse(e, 'Update failed');
  }
}
