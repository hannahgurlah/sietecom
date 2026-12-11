import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getAuthenticatedUser } from '@/lib/auth';
import { readUsers } from '@/lib/store';
import { UserFormPage } from '@/components/UserFormPage';
import { toPublicUser } from '@/types/user';

export const dynamic = 'force-dynamic';

export default async function ManageUserPage({
  params,
}: {
  params: Promise<{ username: string }>;
}) {
  const currentUser = await getAuthenticatedUser();
  if (!currentUser) {
    redirect('/login');
  }

  const { username } = await params;
  const decoded = decodeURIComponent(username);
  const users = await readUsers();
  const publicUsers = users.map(toPublicUser);
  const target =
    publicUsers.find(
      (u) => u.username.toLowerCase() === decoded.toLowerCase()
    ) || null;

  if (!target) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#fafbfc] p-6 text-center">
        <div className="rounded-2xl border border-slate-100 bg-white p-8 shadow-sm">
          <h1 className="text-lg font-bold text-slate-900">User Not Found</h1>
          <p className="mt-1 text-sm text-slate-500">
            No user matching <code className="font-mono">@{decoded}</code> was
            found.
          </p>
          <Link
            href="/users"
            className="mt-4 inline-flex rounded-xl bg-[#0095e8] px-4 py-2 text-sm font-semibold text-white hover:bg-[#0284c7]"
          >
            Back to Users
          </Link>
        </div>
      </div>
    );
  }

  return (
    <UserFormPage
      initialUsers={publicUsers}
      userToEdit={target}
      currentUser={currentUser}
      isNew={false}
    />
  );
}
