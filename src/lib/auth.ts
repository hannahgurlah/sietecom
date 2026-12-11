import { cookies } from 'next/headers';
import { readUsers } from '@/lib/store';
import { PublicUser, toPublicUser } from '@/types/user';

export const SESSION_COOKIE = 'rf_session';

export async function getAuthenticatedUser(): Promise<PublicUser | null> {
  const cookieStore = await cookies();
  const username = cookieStore.get(SESSION_COOKIE)?.value;
  if (!username) return null;

  const users = await readUsers();
  const found = users.find(
    (u) => u.username.toLowerCase() === username.toLowerCase()
  );
  return found ? toPublicUser(found) : null;
}
