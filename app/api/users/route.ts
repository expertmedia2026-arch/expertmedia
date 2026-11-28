import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { hashPassword } from '@/lib/auth';
import path from 'path';
import { saveUploadedFile } from '@/lib/server-media';
import { apiErrorResponse, dbUnreachableResponse } from '@/lib/prisma-http';

export const runtime = 'nodejs';

export async function GET() {
  try {
    const users = await prisma.user.findMany({
      where: { role: { not: 'CLIENT' } },
      select: { id: true, name: true, email: true, role: true, status: true, createdAt: true, imageUrl: true },
      orderBy: { createdAt: 'desc' },
    });
    return NextResponse.json(
      users.map((u) => ({
        ...u,
        createdAt: u.createdAt.toISOString(),
        // imageUrl is the Cloudflare R2 public URL when an avatar was uploaded
        imageUrl: u.imageUrl,
      })),
    );
  } catch (e: unknown) {
    return apiErrorResponse(e, 'Failed to load users');
  }
}

export async function POST(req: NextRequest) {
  try {
    const contentType = req.headers.get('content-type') || '';
    let email = '', name = '', rawRole = 'STAFF', password = '', avatar: File | null = null;

    if (contentType.startsWith('multipart/form-data')) {
      const form = await req.formData();
      email   = String(form.get('email')    || '').trim().toLowerCase();
      name    = String(form.get('name')     || '');
      rawRole = String(form.get('role')     || 'STAFF');
      password = String(form.get('password') || '');
      const file = form.get('avatar');
      if (file instanceof File && file.size > 0) avatar = file;
    } else {
      const body = await req.json();
      email    = String(body?.email    || '').trim().toLowerCase();
      name     = String(body?.name     || '');
      rawRole  = String(body?.role     || 'STAFF');
      password = String(body?.password || '');
    }

    name = name || email;
    const role = (['ADMIN', 'MANAGER', 'STAFF', 'HR', 'CLIENT'].includes(rawRole) ? rawRole : 'STAFF') as
      'ADMIN' | 'MANAGER' | 'STAFF' | 'HR' | 'CLIENT';

    if (!email || !password) {
      return NextResponse.json({ message: 'Email and password required' }, { status: 400 });
    }

    const passwordHash = await hashPassword(password);
    const user = await prisma.user.create({
      data: { email, name, role, status: 'ACTIVE', passwordHash },
      select: { id: true, name: true, email: true, role: true, status: true, createdAt: true, imageUrl: true },
    });

    if (avatar) {
      const ext = path.extname(avatar.name).toLowerCase() || '.png';
      const diskName = `${user.id}${ext}`;
      const { url } = await saveUploadedFile(avatar, 'avatars', diskName);
      await prisma.user.update({ where: { id: user.id }, data: { imageUrl: url } });
      (user as { imageUrl?: string | null }).imageUrl = url;
    }

    return NextResponse.json(user, { status: 201 });
  } catch (e: unknown) {
    const unreachable = dbUnreachableResponse(e);
    if (unreachable) return unreachable;
    return apiErrorResponse(e, 'Failed to create user');
  }
}
