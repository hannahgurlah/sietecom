import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getAuthenticatedUser } from '@/lib/auth';
import { readPapers } from '@/lib/store';
import { PaperFormPage } from '@/components/PaperFormPage';

export const dynamic = 'force-dynamic';

export default async function ManagePaperPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const currentUser = await getAuthenticatedUser();
  if (!currentUser) {
    redirect('/login');
  }

  const { id } = await params;
  const decodedId = decodeURIComponent(id);
  const papers = await readPapers();
  const paper = papers.find((p) => p.id === decodedId) || null;

  if (!paper) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#fafbfc] p-6 text-center">
        <div className="rounded-2xl border border-slate-100 bg-white p-8 shadow-sm">
          <h1 className="text-lg font-bold text-slate-900">
            Research Paper Not Found
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            No paper matching ID <code className="font-mono">{decodedId}</code>{' '}
            was found.
          </p>
          <Link
            href="/"
            className="mt-4 inline-flex rounded-xl bg-[#0095e8] px-4 py-2 text-sm font-semibold text-white hover:bg-[#0284c7]"
          >
            Back to Dashboard
          </Link>
        </div>
      </div>
    );
  }

  return (
    <PaperFormPage
      initialPapers={papers}
      currentUser={currentUser}
      paperToEdit={paper}
      isNew={false}
    />
  );
}
