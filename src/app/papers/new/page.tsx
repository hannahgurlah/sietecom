import { redirect } from 'next/navigation';
import { getAuthenticatedUser } from '@/lib/auth';
import { readPapers } from '@/lib/store';
import { PaperFormPage } from '@/components/PaperFormPage';

export const dynamic = 'force-dynamic';

export default async function NewPaperPage() {
  const currentUser = await getAuthenticatedUser();
  if (!currentUser) {
    redirect('/login');
  }

  const papers = await readPapers();
  return (
    <PaperFormPage
      initialPapers={papers}
      currentUser={currentUser}
      paperToEdit={null}
      isNew={true}
    />
  );
}
