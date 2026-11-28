import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { prisma } from '@/lib/prisma';
import { apiErrorResponse } from '@/lib/prisma-http';
import {
  canManageProducts,
  deleteProductImages,
  getProducts,
  serializeProduct,
  storeProductImages,
} from '@/lib/products';
import { MAX_PRODUCT_IMAGES, parseProductFields } from '@/lib/products-shared';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

function imageFiles(form: FormData): File[] {
  return form.getAll('images').filter((value): value is File => value instanceof File && value.size > 0);
}

export async function GET() {
  try {
    const role = (await cookies()).get('role')?.value;
    return NextResponse.json(await getProducts({ publishedOnly: !canManageProducts(role) }));
  } catch (e) {
    return apiErrorResponse(e, 'Could not load products');
  }
}

export async function POST(req: NextRequest) {
  const uploaded: string[] = [];
  try {
    const role = (await cookies()).get('role')?.value;
    if (!canManageProducts(role)) {
      return NextResponse.json({ message: 'Forbidden' }, { status: 403 });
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

    const files = imageFiles(form);
    if (files.length > MAX_PRODUCT_IMAGES) {
      return NextResponse.json({ message: `You can upload up to ${MAX_PRODUCT_IMAGES} images.` }, { status: 400 });
    }
    uploaded.push(...(await storeProductImages(files)));

    const created = await prisma.products.create({
      data: { ...parsed.data, imageUrls: uploaded },
    });
    return NextResponse.json(serializeProduct(created), { status: 201 });
  } catch (e) {
    await deleteProductImages(uploaded);
    if (e instanceof Error && /image/i.test(e.message)) {
      return NextResponse.json({ message: e.message }, { status: 400 });
    }
    return apiErrorResponse(e, 'Could not create product');
  }
}
