import { redirect } from 'next/navigation';
import { getAuthenticatedUser } from '@/lib/auth';
import { readPapers, readUsers } from '@/lib/store';
import { DashboardClient } from '@/components/DashboardClient';
import { toPublicUser } from '@/types/user';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const currentUser = await getAuthenticatedUser();
  if (!currentUser) {
    redirect('/login');
  }

  const [initialPapers, users] = await Promise.all([
    readPapers(),
    readUsers(),
  ]);

  return (
    <DashboardClient
      initialPapers={initialPapers}
      initialUsers={users.map(toPublicUser)}
      currentUser={currentUser}
    />
  );
}
