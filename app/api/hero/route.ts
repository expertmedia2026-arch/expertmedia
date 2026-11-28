import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import path from 'path';
import { randomUUID } from 'crypto';
import { prisma } from '@/lib/prisma';
import { apiErrorResponse } from '@/lib/prisma-http';
import { canManageHero, DEFAULT_HERO_CONTENT, listHeroSlides, serializeHeroSlide } from '@/lib/hero';
import { saveUploadedFile } from '@/lib/server-media';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    return NextResponse.json(await listHeroSlides());
  } catch (e) {
    return apiErrorResponse(e, 'Failed to list hero slides');
  }
}

export async function POST(req: NextRequest) {
  try {
    const role = (await cookies()).get('role')?.value;
    if (!canManageHero(role)) {
      return NextResponse.json({ message: 'Forbidden' }, { status: 403 });
    }

    const form = await req.formData();
    const file = form.get('file');
    if (!(file instanceof File) || !file.size) {
      return NextResponse.json({ message: 'No file provided' }, { status: 400 });
    }
    if (!file.type.startsWith('image/')) {
      return NextResponse.json({ message: 'File must be an image' }, { status: 400 });
    }

    const ext = path.extname(file.name).toLowerCase() || '.jpg';
    const diskFileName = `${randomUUID()}${ext}`;
    const { url, filename } = await saveUploadedFile(file, 'hero', diskFileName);

    const count = await prisma.heroImage.count();
    const image = await prisma.heroImage.create({
      data: {
        filename,
        url,
        size: file.size,
        order: count,
        ...DEFAULT_HERO_CONTENT,
      },
    });

    return NextResponse.json(serializeHeroSlide(image), { status: 201 });
  } catch (e) {
    return apiErrorResponse(e, 'Upload failed');
  }
}
