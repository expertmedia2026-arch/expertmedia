import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { prisma } from '@/lib/prisma';
import { apiErrorResponse } from '@/lib/prisma-http';
import {
  canManageProducts,
  deleteProductImages,
  serializeProduct,
  storeProductImages,
} from '@/lib/products';
import { MAX_PRODUCT_IMAGES, parseProductFields } from '@/lib/products-shared';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

function imageFiles(form: FormData): File[] {
  return form.getAll('images').filter((value): value is File => value instanceof File && value.size > 0);
}

export async function PATCH(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const uploaded: string[] = [];
  try {
    const role = (await cookies()).get('role')?.value;
    if (!canManageProducts(role)) {
      return NextResponse.json({ message: 'Forbidden' }, { status: 403 });
    }

    const { id } = await ctx.params;
    const existing = await prisma.products.findUnique({ where: { id } });
    if (!existing) return NextResponse.json({ message: 'Product not found' }, { status: 404 });

    const contentType = req.headers.get('content-type') ?? '';
    if (contentType.includes('application/json')) {
      const body = await req.json().catch(() => null);
      if (body && typeof body === 'object' && typeof (body as { published?: unknown }).published === 'boolean') {
        const updated = await prisma.products.update({
          where: { id },
          data: { published: (body as { published: boolean }).published },
        });
        return NextResponse.json(serializeProduct(updated));
      }
      return NextResponse.json({ message: 'Send the product form to save changes.' }, { status: 400 });
    }

    const form = await req.formData();
    const parsed = parseProductFields({
      name: String(form.get('name') ?? ''),
      category: String(form.get('category') ?? ''),
      tagline: String(form.get('tagline') ?? ''),
      description: String(form.get('description') ?? ''),
      features: String(form.get('features') ?? ''),
      builtFor: String(form.get('builtFor') ?? ''),
      order: String(form.get('order') ?? ''),
      published: String(form.get('published') ?? ''),
    });
    if (!parsed.ok) return NextResponse.json({ message: parsed.message }, { status: 400 });

    let keep: string[] = [];
    try {
      const raw = JSON.parse(String(form.get('keepImages') ?? '[]'));
      keep = Array.isArray(raw) ? raw.filter((url): url is string => typeof url === 'string' && existing.imageUrls.includes(url)) : [];
    } catch {
      return NextResponse.json({ message: 'Product images could not be read. Try again.' }, { status: 400 });
    }

    const files = imageFiles(form);
    if (keep.length + files.length > MAX_PRODUCT_IMAGES) {
      return NextResponse.json({ message: `You can upload up to ${MAX_PRODUCT_IMAGES} images.` }, { status: 400 });
    }
    uploaded.push(...(await storeProductImages(files)));

    const imageUrls = [...keep, ...uploaded];
    const removed = existing.imageUrls.filter((url) => !keep.includes(url));

    const updated = await prisma.products.update({
      where: { id },
      data: { ...parsed.data, imageUrls },
    });
    await deleteProductImages(removed);
    return NextResponse.json(serializeProduct(updated));
  } catch (e) {
    await deleteProductImages(uploaded);
    if (e instanceof Error && /image/i.test(e.message)) {
      return NextResponse.json({ message: e.message }, { status: 400 });
    }
    return apiErrorResponse(e, 'Could not update product');
  }
}

export async function DELETE(_req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  try {
    const role = (await cookies()).get('role')?.value;
    if (!canManageProducts(role)) {
      return NextResponse.json({ message: 'Forbidden' }, { status: 403 });
    }

    const { id } = await ctx.params;
    const existing = await prisma.products.findUnique({ where: { id } });
    if (!existing) return NextResponse.json({ message: 'Product not found' }, { status: 404 });

    await prisma.products.delete({ where: { id } });
    await deleteProductImages(existing.imageUrls);
    return NextResponse.json({ ok: true });
  } catch (e) {
    return apiErrorResponse(e, 'Could not delete product');
  }
}
