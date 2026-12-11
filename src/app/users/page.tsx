import { redirect } from 'next/navigation';
import { getAuthenticatedUser } from '@/lib/auth';
import { readUsers } from '@/lib/store';
import { UsersListPage } from '@/components/UsersListPage';
import { toPublicUser } from '@/types/user';

export const dynamic = 'force-dynamic';

export default async function UsersPage() {
  const currentUser = await getAuthenticatedUser();
  if (!currentUser) {
    redirect('/login');
  }

  const users = await readUsers();
  return (
    <UsersListPage
      initialUsers={users.map(toPublicUser)}
      currentUser={currentUser}
    />
  );
}
