import { redirect } from 'next/navigation';
import { getAuthenticatedUser } from '@/lib/auth';
import { readUsers } from '@/lib/store';
import { UserFormPage } from '@/components/UserFormPage';
import { toPublicUser } from '@/types/user';

export const dynamic = 'force-dynamic';

export default async function NewUserPage() {
  const currentUser = await getAuthenticatedUser();
  if (!currentUser) {
    redirect('/login');
  }

  const users = await readUsers();
  return (
    <UserFormPage
      initialUsers={users.map(toPublicUser)}
      userToEdit={null}
      currentUser={currentUser}
      isNew={true}
    />
  );
}
