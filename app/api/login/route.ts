import { NextRequest, NextResponse } from 'next/server';
import { findUserByEmail, verifyPassword } from '@/lib/auth';
import { dbUnreachableResponse } from '@/lib/prisma-http';
import { prisma } from '@/lib/prisma';

export const runtime = 'nodejs';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => null);
    const email = String(body?.email ?? '').trim().toLowerCase();
    const password = String(body?.password ?? '');
    if (!email || !password) {
      return NextResponse.json({ message: 'Email and password required' }, { status: 400 });
    }

    const user = await findUserByEmail(email);
    if (user) {
      if (user.status && user.status !== 'ACTIVE') {
        return NextResponse.json({ message: 'This account is not active.' }, { status: 403 });
      }
      const ok = await verifyPassword(password, user.passwordHash);
      if (!ok) return NextResponse.json({ message: 'Invalid credentials' }, { status: 401 });
      const role = String(user.role || 'ADMIN');
      const redirectTo = role === 'HR' ? '/hr' : '/admin';
      const res = NextResponse.json({ redirectTo }, { status: 200 });
      res.cookies.set('role', role, { httpOnly: true, sameSite: 'lax', path: '/', maxAge: 60 * 60 * 24 * 7 });
      res.cookies.set('userEmail', user.email, { httpOnly: true, sameSite: 'lax', path: '/', maxAge: 60 * 60 * 24 * 7 });
      void prisma.user
        .update({ where: { id: user.id }, data: { lastLoginAt: new Date() } })
        .catch(() => {});
      return res;
    }

    // Fallback: allow clients to log in by email only (no password) if they exist in Clients table
    const client = await prisma.client.findFirst({ where: { email } });
    if (!client) return NextResponse.json({ message: 'Invalid credentials' }, { status: 401 });
    const res = NextResponse.json({ redirectTo: '/admin' }, { status: 200 });
    res.cookies.set('role', 'CLIENT', { httpOnly: true, sameSite: 'lax', path: '/', maxAge: 60 * 60 * 24 * 7 });
    res.cookies.set('userEmail', client.email || '', { httpOnly: true, sameSite: 'lax', path: '/', maxAge: 60 * 60 * 24 * 7 });
    return res;
  } catch (error: unknown) {
    const db = dbUnreachableResponse(error);
    if (db) return db;
    const message = error instanceof Error ? error.message : 'Server error';
    return NextResponse.json({ message }, { status: 500 });
  }
}


