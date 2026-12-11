import { NextRequest, NextResponse } from 'next/server';
import { getAuthenticatedUser } from '@/lib/auth';
import { readUsers, writeUsers } from '@/lib/store';
import {
  SystemUser,
  canUserManageUsers,
  normalizeUserRole,
  toPublicUser,
} from '@/types/user';

export async function GET() {
  const currentUser = await getAuthenticatedUser();
  if (!currentUser) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const users = await readUsers();
  return NextResponse.json({ users: users.map(toPublicUser) });
}

export async function POST(request: NextRequest) {
  const currentUser = await getAuthenticatedUser();
  if (!currentUser) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  if (!canUserManageUsers(currentUser)) {
    return NextResponse.json(
      { error: 'Access denied: only Admin users can add or manage users.' },
      { status: 403 }
    );
  }

  try {
    const body = (await request.json()) as {
      users?: Partial<SystemUser>[];
    };

    if (!Array.isArray(body.users)) {
      return NextResponse.json(
        { error: 'Provide a valid users array.' },
        { status: 400 }
      );
    }

    const existing = await readUsers();
    const passwordMap = new Map(
      existing.map((u) => [u.username.toLowerCase(), u.password])
    );

    const normalized: SystemUser[] = body.users
      .filter((u) => u.username && u.username.trim().length > 0)
      .map((u) => {
        const uname = u.username!.trim();
        const prevPass = passwordMap.get(uname.toLowerCase());
        const role = normalizeUserRole(u.role, u.canUpload, uname);
        return {
          username: uname,
          password:
            u.password && u.password.trim().length > 0
              ? u.password.trim()
              : prevPass || 'tmp12345',
          email: (u.email || '').trim(),
          officeDivision: (u.officeDivision || 'General Office').trim(),
          firstname: (u.firstname || '').trim(),
          lastname: (u.lastname || '').trim(),
          middlename: (u.middlename || '').trim(),
          role,
          canUpload: role === 'Admin' || role === 'Manager',
        };
      });

    await writeUsers(normalized);
    return NextResponse.json({
      ok: true,
      count: normalized.length,
      users: normalized.map(toPublicUser),
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : 'Failed to save users';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
