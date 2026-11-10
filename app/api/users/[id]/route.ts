import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { hashPassword } from '@/lib/auth';
import type { Prisma } from '@prisma/client';
import path from 'path';
import { saveUploadedFile, deleteStoredFile } from '@/lib/server-media';
import { apiErrorResponse } from '@/lib/prisma-http';

export const runtime = 'nodejs';

const ALLOWED_ROLES = ['ADMIN', 'MANAGER', 'STAFF', 'HR', 'CLIENT'] as const;
type AllowedRole = (typeof ALLOWED_ROLES)[number];

function parseRole(value: unknown): AllowedRole | null {
  if (typeof value !== 'string') return null;
  return (ALLOWED_ROLES as readonly string[]).includes(value) ? (value as AllowedRole) : null;
}

export async function DELETE(_req: NextRequest, context: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await context.params;
    const existing = await prisma.user.findUnique({ where: { id }, select: { imageUrl: true } });
    if (existing?.imageUrl) await deleteStoredFile(existing.imageUrl);
    await prisma.user.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch (e: unknown) {
    return apiErrorResponse(e, 'Failed to delete user');
  }
}

export async function PATCH(req: NextRequest, context: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await context.params;
    const contentType = req.headers.get('content-type') || '';
    if (contentType.startsWith('multipart/form-data')) {
      const form = await req.formData();
      const name = form.get('name') as string | null;
      const email = form.get('email') as string | null;
      const rawRole = form.get('role');
      const status = form.get('status') as 'ACTIVE' | 'INVITED' | 'SUSPENDED' | 'DISABLED' | null;
      const password = form.get('password') as string | null;
      const avatar = form.get('avatar');

      const data: Prisma.UserUpdateInput = {};
      if (name !== null) data.name = name;
      if (email !== null) data.email = email;
      if (rawRole !== null) {
        const role = parseRole(rawRole);
        if (!role) {
          return NextResponse.json({ message: 'Invalid role selected.', code: 'VALIDATION' }, { status: 400 });
        }
        data.role = role;
      }
      if (status !== null) data.status = status;
      if (password) data.passwordHash = await hashPassword(password);

      if (avatar instanceof File && avatar.size > 0) {
        const prev = await prisma.user.findUnique({ where: { id }, select: { imageUrl: true } });
        const originalName = avatar.name || '';
        let ext = path.extname(originalName).toLowerCase();
        if (!ext) {
          const t = avatar.type || '';
          ext = t === 'image/jpeg' ? '.jpg' : t === 'image/webp' ? '.webp' : t === 'image/png' ? '.png' : '.png';
        }
        const diskName = `${id}${ext}`;
        const { url } = await saveUploadedFile(avatar, 'avatars', diskName);
        data.imageUrl = url;
        if (prev?.imageUrl && prev.imageUrl !== url) await deleteStoredFile(prev.imageUrl);
      }

      const user = await prisma.user.update({
        where: { id },
        data,
        select: { id: true, name: true, email: true, role: true, status: true, createdAt: true, imageUrl: true },
      });
      return NextResponse.json(user);
    }

    const body = await req.json();
    const { name, email, role: rawRole, status, password } = body as {
      name?: string; email?: string; role?: string; status?: 'ACTIVE' | 'INVITED' | 'SUSPENDED' | 'DISABLED'; password?: string;
    };
    const data: Prisma.UserUpdateInput = {};
    if (name !== undefined) data.name = name;
    if (email !== undefined) data.email = email;
    if (rawRole !== undefined) {
      const role = parseRole(rawRole);
      if (!role) {
        return NextResponse.json({ message: 'Invalid role selected.', code: 'VALIDATION' }, { status: 400 });
      }
      data.role = role;
    }
    if (status !== undefined) data.status = status;
    if (password) data.passwordHash = await hashPassword(password);

    const user = await prisma.user.update({
      where: { id },
      data,
      select: { id: true, name: true, email: true, role: true, status: true, createdAt: true, imageUrl: true },
    });
    return NextResponse.json(user);
  } catch (e: unknown) {
    return apiErrorResponse(e, 'Failed to update user');
  }
}
