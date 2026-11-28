import { NextRequest, NextResponse } from 'next/server';
import path from 'path';
import { prisma } from '@/lib/prisma';
import type { Prisma } from '@prisma/client';
import { hashPassword } from '@/lib/auth';
import { deleteStoredFile, saveUploadedFile } from '@/lib/server-media';

export const runtime = 'nodejs';

export async function DELETE(_req: NextRequest, context: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await context.params;
    await prisma.client.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch (e: unknown) {
    const message = e instanceof Error ? e.message : 'Server error';
    return NextResponse.json({ message }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest, context: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await context.params;
    const contentType = req.headers.get('content-type') || '';
    if (contentType.startsWith('multipart/form-data')) {
      const form = await req.formData();
      const name = form.get('name') as string | null;
      const avatar = form.get('avatar');

      const existing = await prisma.client.findUnique({ where: { id } });
      if (!existing) return NextResponse.json({ message: 'Client not found' }, { status: 404 });

      const data: Prisma.ClientUpdateInput = {};
      if (name !== null) data.name = name;

      // Save avatar to R2 and upsert linked user with CLIENT role
      if (avatar instanceof File && avatar.size > 0 && existing.email) {
        const original = avatar.name || '';
        let ext = path.extname(original).toLowerCase();
        if (!ext) {
          const t = avatar.type || '';
          ext = t === 'image/jpeg' ? '.jpg' : t === 'image/webp' ? '.webp' : '.png';
        }
        const { url: imageUrl } = await saveUploadedFile(avatar, 'avatars', `${id}${ext}`);
        const linked = await prisma.user.findUnique({
          where: { email: existing.email.toLowerCase() },
          select: { imageUrl: true },
        });
        if (linked?.imageUrl && linked.imageUrl !== imageUrl) {
          await deleteStoredFile(linked.imageUrl);
        }
        await prisma.user.upsert({
          where: { email: existing.email.toLowerCase() },
          update: { imageUrl, role: 'CLIENT', status: 'ACTIVE', name: name ?? existing.name },
          create: {
            email: existing.email.toLowerCase(),
            imageUrl,
            role: 'CLIENT',
            status: 'ACTIVE',
            name: name ?? existing.name,
            passwordHash: await hashPassword('changeme123'),
          },
        });
      }

      const client = await prisma.client.update({ where: { id }, data, select: { id: true, name: true, email: true, industry: true, isActive: true, createdAt: true } });
      return NextResponse.json(client);
    }

    const body = await req.json();
    const data: Prisma.ClientUpdateInput = {};
    if (body.name !== undefined) data.name = body.name;
    if (body.email !== undefined) data.email = body.email || null;
    if (body.phone !== undefined) data.phone = body.phone || null;
    if (body.industry !== undefined) data.industry = body.industry || null;
    if (body.notes !== undefined) data.notes = body.notes || null;
    if (body.isActive !== undefined) data.isActive = !!body.isActive;

    const client = await prisma.client.update({
      where: { id },
      data,
      select: { id: true, name: true, email: true, industry: true, isActive: true, createdAt: true },
    });
    // If password provided and client has an email, upsert a User with CLIENT role
    if (body.password && client.email) {
      const passwordHash = await hashPassword(String(body.password));
      await prisma.user.upsert({
        where: { email: client.email.toLowerCase() },
        update: { passwordHash, role: 'CLIENT', status: 'ACTIVE', name: client.name },
        create: { email: client.email.toLowerCase(), passwordHash, role: 'CLIENT', status: 'ACTIVE', name: client.name },
      });
    }
    return NextResponse.json(client);
  } catch (e: unknown) {
    const message = e instanceof Error ? e.message : 'Server error';
    return NextResponse.json({ message }, { status: 500 });
  }
}


