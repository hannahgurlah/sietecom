'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { ArrowLeft, Plus, Save, Trash2 } from 'lucide-react';
import { PublicUser } from '@/types/user';

interface UserFormPageProps {
  initialUsers: PublicUser[];
  userToEdit: PublicUser | null;
  currentUser: PublicUser;
  isNew: boolean;
}

export function UserFormPage({
  initialUsers,
  userToEdit,
  currentUser,
  isNew,
}: UserFormPageProps) {
  const router = useRouter();

  const [username, setUsername] = useState(userToEdit?.username || '');
  const [password, setPassword] = useState(isNew ? 'tmp12345' : '');
  const [email, setEmail] = useState(userToEdit?.email || '');
  const [officeDivision, setOfficeDivision] = useState(
    userToEdit?.officeDivision || ''
  );
  const [firstname, setFirstname] = useState(userToEdit?.firstname || '');
  const [middlename, setMiddlename] = useState(userToEdit?.middlename || '');
  const [lastname, setLastname] = useState(userToEdit?.lastname || '');
  const [canUpload, setCanUpload] = useState(
    userToEdit ? userToEdit.canUpload : false
  );

  const [saving, setSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const trimmedUsername = username.trim();
    if (!trimmedUsername || !firstname.trim() || !lastname.trim()) {
      setError('Username, Firstname, and Lastname are required.');
      return;
    }

    if (
      isNew &&
      initialUsers.some(
        (u) => u.username.toLowerCase() === trimmedUsername.toLowerCase()
      )
    ) {
      setError(`Username "${trimmedUsername}" already exists.`);
      return;
    }

    setSaving(true);

    const payloadUser = {
      username: trimmedUsername,
      ...(password.trim() ? { password: password.trim() } : {}),
      email: email.trim(),
      officeDivision: officeDivision.trim() || 'General Office',
      firstname: firstname.trim(),
      middlename: middlename.trim(),
      lastname: lastname.trim(),
      canUpload,
    };

    const nextUsers = isNew
      ? [...initialUsers, payloadUser]
      : initialUsers.map((u) =>
          u.username.toLowerCase() ===
          (userToEdit?.username || '').toLowerCase()
            ? payloadUser
            : u
        );

    try {
      const res = await fetch('/api/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ users: nextUsers }),
      });

      if (!res.ok) {
        const data = (await res.json().catch(() => ({}))) as { error?: string };
        setError(data.error || 'Failed to save user.');
        setSaving(false);
        return;
      }

      router.push('/users');
      router.refresh();
    } catch {
      setError('Network error while saving user.');
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!userToEdit) return;
    if (
      userToEdit.username.toLowerCase() === currentUser.username.toLowerCase()
    ) {
      setError('You cannot delete the currently signed-in account.');
      setConfirmDelete(false);
      return;
    }
    if (initialUsers.length <= 1) {
      setError('At least one user must remain in the system.');
      setConfirmDelete(false);
      return;
    }

    setSaving(true);
    const nextUsers = initialUsers.filter(
      (u) => u.username.toLowerCase() !== userToEdit.username.toLowerCase()
    );

    try {
      await fetch('/api/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ users: nextUsers }),
      });
      router.push('/users');
      router.refresh();
    } catch {
      setError('Failed to delete user.');
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f6f7fb]">
      <header className="border-b border-[#e6e9ef] bg-white">
        <div className="mx-auto flex max-w-4xl items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <Link
              href="/users"
              className="inline-flex items-center gap-1.5 rounded-full border border-[#e6e9ef] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#323338] hover:bg-[#f6f7fb]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to Users
            </Link>
            <div>
              <span className="font-mono text-[11px] font-semibold text-[#0047ab]">
                {isNew ? 'NEW USER' : `@${userToEdit?.username}`}
              </span>
              <h1 className="font-display text-lg font-bold text-[#181b34]">
                {isNew ? 'Add User' : 'Manage User'}
              </h1>
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
        {error && (
          <div className="mb-6 rounded-xl border border-[#f9c6cf] bg-[#fde8ec] px-4 py-3 text-xs font-semibold text-[#c81e3a]">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <section className="rounded-2xl border border-[#e6e9ef] bg-white p-6 shadow-[0_4px_20px_rgba(24,24,56,0.04)]">
            <h2 className="font-display text-sm font-bold uppercase tracking-wider text-[#181b34]">
              Account & Profile Information
            </h2>
            <p className="mt-0.5 text-xs text-[#676879]">
              {isNew
                ? 'Default password is set to tmp12345 unless changed below.'
                : 'Leave password blank to keep the existing password.'}
            </p>

            <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[#323338]">
                  Username *
                </label>
                <input
                  type="text"
                  required
                  disabled={!isNew}
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="e.g., jdelacruz"
                  className="w-full rounded-xl border border-[#e6e9ef] bg-white px-3.5 py-2.5 text-sm text-[#181b34] focus:border-[#0047ab] focus:outline-none disabled:bg-[#f6f7fb] disabled:text-[#676879]"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[#323338]">
                  {isNew ? 'Password (default: tmp12345)' : 'Reset Password (optional)'}
                </label>
                <input
                  type="text"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={isNew ? 'tmp12345' : 'Leave blank to keep current'}
                  className="w-full rounded-xl border border-[#e6e9ef] px-3.5 py-2.5 text-sm text-[#181b34] focus:border-[#0047ab] focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[#323338]">
                  Email *
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="j.delacruz@research.gov.ph"
                  className="w-full rounded-xl border border-[#e6e9ef] px-3.5 py-2.5 text-sm text-[#181b34] focus:border-[#0047ab] focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[#323338]">
                  Office / Division *
                </label>
                <input
                  type="text"
                  required
                  value={officeDivision}
                  onChange={(e) => setOfficeDivision(e.target.value)}
                  placeholder="Research & Development Division"
                  className="w-full rounded-xl border border-[#e6e9ef] px-3.5 py-2.5 text-sm text-[#181b34] focus:border-[#0047ab] focus:outline-none"
                />
              </div>

              <div className="sm:col-span-2 grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-[#323338]">
                    Firstname *
                  </label>
                  <input
                    type="text"
                    required
                    value={firstname}
                    onChange={(e) => setFirstname(e.target.value)}
                    placeholder="Juan"
                    className="w-full rounded-xl border border-[#e6e9ef] px-3.5 py-2.5 text-sm text-[#181b34] focus:border-[#0047ab] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-[#323338]">
                    Middlename
                  </label>
                  <input
                    type="text"
                    value={middlename}
                    onChange={(e) => setMiddlename(e.target.value)}
                    placeholder="R."
                    className="w-full rounded-xl border border-[#e6e9ef] px-3.5 py-2.5 text-sm text-[#181b34] focus:border-[#0047ab] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-[#323338]">
                    Lastname *
                  </label>
                  <input
                    type="text"
                    required
                    value={lastname}
                    onChange={(e) => setLastname(e.target.value)}
                    placeholder="Dela Cruz"
                    className="w-full rounded-xl border border-[#e6e9ef] px-3.5 py-2.5 text-sm text-[#181b34] focus:border-[#0047ab] focus:outline-none"
                  />
                </div>
              </div>

              <div className="sm:col-span-2">
                <label className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-[#e6e9ef] bg-[#f8f9fc] p-3.5 text-xs font-medium text-[#323338]">
                  <input
                    type="checkbox"
                    checked={canUpload}
                    onChange={(e) => setCanUpload(e.target.checked)}
                    className="h-4 w-4 rounded accent-[#0047ab]"
                  />
                  <span>
                    <strong>Designated Uploader</strong> — Allow this user to
                    upload and add new research papers
                  </span>
                </label>
              </div>
            </div>
          </section>

          <div className="flex flex-wrap items-center justify-between gap-4">
            {!isNew ? (
              confirmDelete ? (
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold text-[#df2f4a]">
                    Delete @{userToEdit?.username}?
                  </span>
                  <button
                    type="button"
                    onClick={handleDelete}
                    disabled={saving}
                    className="rounded-full bg-[#df2f4a] px-4 py-2 text-xs font-semibold text-white hover:bg-[#c81e3a]"
                  >
                    Confirm Delete
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmDelete(false)}
                    className="rounded-full px-3 py-2 text-xs text-[#676879] hover:bg-[#e6e9ef]"
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmDelete(true)}
                  className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold text-[#df2f4a] hover:bg-[#fde8ec]"
                >
                  <Trash2 className="h-4 w-4" />
                  Delete User
                </button>
              )
            ) : (
              <div />
            )}

            <div className="flex items-center gap-3">
              <Link
                href="/users"
                className="rounded-full border border-[#e6e9ef] bg-white px-4 py-2.5 text-xs font-semibold text-[#323338] hover:bg-[#f6f7fb]"
              >
                Cancel
              </Link>
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#0047ab] px-5 py-2.5 text-xs font-semibold text-white shadow-[0_6px_16px_rgba(0,71,171,0.28)] hover:bg-[#003888] disabled:opacity-50"
              >
                {isNew ? (
                  <Plus className="h-4 w-4" />
                ) : (
                  <Save className="h-4 w-4" />
                )}
                {saving
                  ? 'Saving...'
                  : isNew
                  ? 'Add User'
                  : 'Save Changes'}
              </button>
            </div>
          </div>
        </form>
      </main>
    </div>
  );
}
