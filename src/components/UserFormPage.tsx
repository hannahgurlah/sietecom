'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Lock, Plus, Save, ShieldCheck, Trash2, UserCog, Eye } from 'lucide-react';
import { AppShell } from '@/components/AppHeader';
import {
  PublicUser,
  USER_ROLES,
  UserRole,
  canUserManageUsers,
} from '@/types/user';

const MANAGER_SDO_OFFICES = [
  'Regional Office',
  'Bogo City',
  'Bohol',
  'Cebu Province',
  'Cebu City',
  'City of Naga',
  'Carcar City',
  'Tagbilaran City',
  'Lapu-lapu City',
  'Mandaue City',
  'Toledo City',
] as const;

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
  const isAdmin = canUserManageUsers(currentUser);

  const [username, setUsername] = useState(userToEdit?.username || '');
  const [password, setPassword] = useState(isNew ? 'tmp12345' : '');
  const [email, setEmail] = useState(userToEdit?.email || '');
  const [role, setRole] = useState<UserRole>(userToEdit?.role || 'Viewer');
  const [officeDivision, setOfficeDivision] = useState(
    userToEdit?.officeDivision ||
      (userToEdit?.role === 'Manager' ? MANAGER_SDO_OFFICES[0] : '')
  );
  const [firstname, setFirstname] = useState(userToEdit?.firstname || '');
  const [middlename, setMiddlename] = useState(userToEdit?.middlename || '');
  const [lastname, setLastname] = useState(userToEdit?.lastname || '');

  const [saving, setSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleRoleChange = (nextRole: UserRole) => {
    setRole(nextRole);
    if (nextRole === 'Manager') {
      const matched = MANAGER_SDO_OFFICES.find(
        (s) => s.toLowerCase() === officeDivision.trim().toLowerCase()
      );
      setOfficeDivision(matched || 'Cebu City');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!isAdmin) {
      setError('Only Admin users can add or manage users.');
      return;
    }

    const trimmedUsername = username.trim();
    if (!trimmedUsername || !firstname.trim() || !lastname.trim()) {
      setError('Username, Firstname, and Lastname are required.');
      return;
    }

    if (role === 'Manager' && !officeDivision.trim()) {
      setError('Please select an SDO / Office for this Manager.');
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
      role,
      canUpload: role === 'Admin' || role === 'Manager',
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
    if (!userToEdit || !isAdmin) return;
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

  const roleMeta: Record<
    UserRole,
    { label: string; desc: string; icon: typeof ShieldCheck }
  > = {
    Admin: {
      label: 'Admin',
      desc: 'Can manage all papers and users',
      icon: ShieldCheck,
    },
    Manager: {
      label: 'Manager',
      desc: 'Add & manage papers for assigned SDO only; view all listings',
      icon: UserCog,
    },
    Viewer: {
      label: 'Viewer Only',
      desc: 'Can only view listings; cannot add papers or users',
      icon: Eye,
    },
  };

  return (
    <AppShell
      currentUser={currentUser}
      activeNav="add-user"
      pageTitle={isNew ? 'Add User' : 'Manage User'}
      pageBadge={isNew ? 'NEW USER' : `@${userToEdit?.username}`}
      backHref="/users"
      backLabel="Back to Users"
    >
      <div className="mx-auto max-w-4xl">
        {!isAdmin && (
          <div className="mb-6 flex items-center gap-2.5 rounded-2xl border border-[#fde4b4] bg-[#fff8eb] px-4 py-3 text-sm font-medium text-[#92400e]">
            <Lock className="h-4 w-4 shrink-0 text-[#fdab3d]" />
            <span>
              Admin access required. Only Admin users can add or manage user
              accounts.
            </span>
          </div>
        )}

        {error && (
          <div className="mb-6 rounded-xl border border-[#f9c6cf] bg-[#fde8ec] px-4 py-3 text-sm font-semibold text-[#c81e3a]">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <section className="rounded-2xl border border-[#e6e9ef] bg-white p-6 shadow-[0_4px_20px_rgba(24,24,56,0.04)]">
            <h2 className="font-display text-sm font-bold uppercase tracking-wider text-[#181b34]">
              Account & Profile Information
            </h2>
            <p className="mt-0.5 text-sm text-[#676879]">
              {isNew
                ? 'Default password is set to tmp12345 unless changed below.'
                : 'Leave password blank to keep the existing password.'}
            </p>

            <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="mb-2 block text-sm font-semibold text-[#323338]">
                  User Type *
                </label>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  {USER_ROLES.map((r) => {
                    const meta = roleMeta[r];
                    const Icon = meta.icon;
                    const selected = role === r;
                    return (
                      <button
                        key={r}
                        type="button"
                        disabled={!isAdmin}
                        onClick={() => handleRoleChange(r)}
                        className={`flex flex-col items-start rounded-2xl border p-3.5 text-left transition-all ${
                          selected
                            ? 'border-[#0047ab] bg-[#e8f0fe] ring-1 ring-[#0047ab]'
                            : 'border-[#e6e9ef] bg-white hover:bg-[#f6f7fb]'
                        } disabled:cursor-not-allowed disabled:opacity-60`}
                      >
                        <div className="flex items-center gap-2">
                          <Icon
                            className={`h-4 w-4 ${
                              selected ? 'text-[#0047ab]' : 'text-[#676879]'
                            }`}
                          />
                          <span
                            className={`text-sm font-bold ${
                              selected ? 'text-[#0047ab]' : 'text-[#181b34]'
                            }`}
                          >
                            {meta.label}
                          </span>
                        </div>
                        <p className="mt-1 text-xs leading-snug text-[#676879]">
                          {meta.desc}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-semibold text-[#323338]">
                  Username *
                </label>
                <input
                  type="text"
                  required
                  disabled={!isNew || !isAdmin}
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="e.g., jdelacruz"
                  className="w-full rounded-xl border border-[#e6e9ef] bg-white px-3.5 py-2.5 text-sm text-[#181b34] focus:border-[#0047ab] focus:outline-none disabled:bg-[#f6f7fb] disabled:text-[#676879]"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-semibold text-[#323338]">
                  {isNew
                    ? 'Password (default: tmp12345)'
                    : 'Reset Password (optional)'}
                </label>
                <input
                  type="text"
                  disabled={!isAdmin}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={isNew ? 'tmp12345' : 'Leave blank to keep current'}
                  className="w-full rounded-xl border border-[#e6e9ef] px-3.5 py-2.5 text-sm text-[#181b34] focus:border-[#0047ab] focus:outline-none disabled:bg-[#f6f7fb]"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-semibold text-[#323338]">
                  Email *
                </label>
                <input
                  type="email"
                  required
                  disabled={!isAdmin}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="j.delacruz@research.gov.ph"
                  className="w-full rounded-xl border border-[#e6e9ef] px-3.5 py-2.5 text-sm text-[#181b34] focus:border-[#0047ab] focus:outline-none disabled:bg-[#f6f7fb]"
                />
              </div>

              {role === 'Manager' ? (
                <div>
                  <label className="mb-1.5 block text-sm font-semibold text-[#323338]">
                    SDO / Office (Manager Assignment) *
                  </label>
                  <select
                    required
                    disabled={!isAdmin}
                    value={officeDivision}
                    onChange={(e) => setOfficeDivision(e.target.value)}
                    className="w-full rounded-xl border border-[#e6e9ef] bg-white px-3.5 py-2.5 text-sm text-[#181b34] focus:border-[#0047ab] focus:outline-none disabled:bg-[#f6f7fb]"
                  >
                    {officeDivision &&
                      !MANAGER_SDO_OFFICES.includes(
                        officeDivision as (typeof MANAGER_SDO_OFFICES)[number]
                      ) && (
                        <option value={officeDivision}>{officeDivision}</option>
                      )}
                    {MANAGER_SDO_OFFICES.map((sdo) => (
                      <option key={sdo} value={sdo}>
                        {sdo}
                      </option>
                    ))}
                  </select>
                </div>
              ) : (
                <div>
                  <label className="mb-1.5 block text-sm font-semibold text-[#323338]">
                    Office / Division *
                  </label>
                  <input
                    type="text"
                    required
                    disabled={!isAdmin}
                    value={officeDivision}
                    onChange={(e) => setOfficeDivision(e.target.value)}
                    placeholder="Research & Development Division"
                    className="w-full rounded-xl border border-[#e6e9ef] px-3.5 py-2.5 text-sm text-[#181b34] focus:border-[#0047ab] focus:outline-none disabled:bg-[#f6f7fb]"
                  />
                </div>
              )}

              <div className="sm:col-span-2 grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <label className="mb-1.5 block text-sm font-semibold text-[#323338]">
                    Firstname *
                  </label>
                  <input
                    type="text"
                    required
                    disabled={!isAdmin}
                    value={firstname}
                    onChange={(e) => setFirstname(e.target.value)}
                    placeholder="Juan"
                    className="w-full rounded-xl border border-[#e6e9ef] px-3.5 py-2.5 text-sm text-[#181b34] focus:border-[#0047ab] focus:outline-none disabled:bg-[#f6f7fb]"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-sm font-semibold text-[#323338]">
                    Middlename
                  </label>
                  <input
                    type="text"
                    disabled={!isAdmin}
                    value={middlename}
                    onChange={(e) => setMiddlename(e.target.value)}
                    placeholder="R."
                    className="w-full rounded-xl border border-[#e6e9ef] px-3.5 py-2.5 text-sm text-[#181b34] focus:border-[#0047ab] focus:outline-none disabled:bg-[#f6f7fb]"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-sm font-semibold text-[#323338]">
                    Lastname *
                  </label>
                  <input
                    type="text"
                    required
                    disabled={!isAdmin}
                    value={lastname}
                    onChange={(e) => setLastname(e.target.value)}
                    placeholder="Dela Cruz"
                    className="w-full rounded-xl border border-[#e6e9ef] px-3.5 py-2.5 text-sm text-[#181b34] focus:border-[#0047ab] focus:outline-none disabled:bg-[#f6f7fb]"
                  />
                </div>
              </div>
            </div>
          </section>

          <div className="flex flex-wrap items-center justify-between gap-4">
            {!isNew && isAdmin ? (
              confirmDelete ? (
                <div className="flex items-center gap-2">
                  <span className="text-sm font-semibold text-[#df2f4a]">
                    Delete @{userToEdit?.username}?
                  </span>
                  <button
                    type="button"
                    onClick={handleDelete}
                    disabled={saving}
                    className="rounded-full bg-[#df2f4a] px-4 py-2 text-sm font-semibold text-white hover:bg-[#c81e3a]"
                  >
                    Confirm Delete
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmDelete(false)}
                    className="rounded-full px-3 py-2 text-sm text-[#676879] hover:bg-[#e6e9ef]"
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmDelete(true)}
                  className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-sm font-semibold text-[#df2f4a] hover:bg-[#fde8ec]"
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
                className="rounded-full border border-[#e6e9ef] bg-white px-4 py-2.5 text-sm font-semibold text-[#323338] hover:bg-[#f6f7fb]"
              >
                Cancel
              </Link>
              <button
                type="submit"
                disabled={saving || !isAdmin}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#0047ab] px-5 py-2.5 text-sm font-semibold text-white shadow-[0_6px_16px_rgba(0,71,171,0.28)] hover:bg-[#003888] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isNew ? (
                  <Plus className="h-4 w-4" />
                ) : (
                  <Save className="h-4 w-4" />
                )}
                {saving ? 'Saving...' : isNew ? 'Add User' : 'Save Changes'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </AppShell>
  );
}
