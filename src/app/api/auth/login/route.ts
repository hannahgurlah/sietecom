import { NextRequest, NextResponse } from 'next/server';
import { SESSION_COOKIE } from '@/lib/auth';
import { readUsers } from '@/lib/store';
import { toPublicUser } from '@/types/user';

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as {
      username?: string;
      password?: string;
    };

    const username = body.username?.trim() || '';
    const password = body.password || '';

    if (!username || !password) {
      return NextResponse.json(
        { error: 'Username and password are required.' },
        { status: 400 }
      );
    }

    const users = await readUsers();
    const matched = users.find(
      (u) => u.username.toLowerCase() === username.toLowerCase()
    );

    if (!matched || matched.password !== password) {
      return NextResponse.json(
        { error: 'Invalid username or password.' },
        { status: 401 }
      );
    }

    const response = NextResponse.json({
      ok: true,
      user: toPublicUser(matched),
    });

    response.cookies.set(SESSION_COOKIE, matched.username, {
      httpOnly: true,
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 60 * 24 * 7,
    });

    return response;
  } catch {
    return NextResponse.json(
      { error: 'Failed to sign in.' },
      { status: 500 }
    );
  }
}
