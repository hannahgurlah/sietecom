'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useMemo, useState } from 'react';
import {
  Building2,
  Calendar,
  ChevronRight,
  FileText,
  LogOut,
  Mail,
  Plus,
  Search,
  ShieldCheck,
  ShieldOff,
  Sparkles,
  Users,
} from 'lucide-react';
import { PublicUser, formatFullName } from '@/types/user';

interface UsersListPageProps {
  initialUsers: PublicUser[];
  currentUser: PublicUser;
}

export function UsersListPage({
  initialUsers,
  currentUser,
}: UsersListPageProps) {
  const router = useRouter();
  const [search, setSearch] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return initialUsers;
    return initialUsers.filter((u) => {
      const hay = `${u.username} ${formatFullName(u)} ${u.email} ${u.officeDivision}`.toLowerCase();
      return hay.includes(q);
    });
  }, [initialUsers, search]);

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/login');
    router.refresh();
  };

  return (
    <div className="flex min-h-screen bg-[#f6f7fb] text-[#181b34]">
      {/* Slim left icon rail */}
      <aside className="hidden w-16 shrink-0 flex-col items-center justify-between border-r border-[#e6e9ef] bg-white py-5 md:flex">
        <div className="flex flex-col items-center gap-4">
          <Link
            href="/"
            title="SIETE.com"
            className="mb-2 flex h-10 w-10 items-center justify-center rounded-xl bg-[#181b34] text-white shadow-sm"
          >
            <Sparkles className="h-5 w-5 text-[#7aaeff]" />
          </Link>
          <Link
            href="/"
            title="Research Papers"
            className="rounded-xl p-2.5 text-[#676879] transition-colors hover:bg-[#f6f7fb] hover:text-[#181b34]"
          >
            <FileText className="h-5 w-5" />
          </Link>
          <Link
            href="/"
            title="Deadlines & Pipeline"
            className="rounded-xl p-2.5 text-[#676879] transition-colors hover:bg-[#f6f7fb] hover:text-[#181b34]"
          >
            <Calendar className="h-5 w-5" />
          </Link>
          <Link
            href="/users"
            title="Users Directory"
            className="rounded-xl bg-[#e8f0fe] p-2.5 text-[#0047ab]"
          >
            <Users className="h-5 w-5" />
          </Link>
        </div>

        <button
          type="button"
          onClick={handleLogout}
          title="Sign Out"
          className="rounded-xl p-2.5 text-[#676879] transition-colors hover:bg-[#fde8ec] hover:text-[#df2f4a]"
        >
          <LogOut className="h-5 w-5" />
        </button>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="border-b border-[#e6e9ef] bg-white px-6 py-5 sm:px-8">
          <div className="mb-3 h-1 w-16 rounded-full bg-[#0047ab]" />
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h1 className="font-display text-xl font-bold tracking-tight text-[#181b34]">
                User Directory
              </h1>
              <p className="mt-1 text-xs text-[#676879]">
                Manage system accounts and designated uploaders. Default password
                for new accounts is <code className="font-mono">tmp12345</code>.
              </p>
            </div>

            <div className="flex items-center gap-3">
              <div className="hidden rounded-full border border-[#e6e9ef] bg-[#f8f9fc] px-3.5 py-1.5 text-xs sm:block">
                <span className="font-semibold text-[#181b34]">
                  {formatFullName(currentUser)}
                </span>{' '}
                <span className="text-[#676879]">(@{currentUser.username})</span>
              </div>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#e6e9ef] bg-white px-3.5 py-2 text-xs font-semibold text-[#323338] hover:bg-[#f6f7fb] md:hidden"
              >
                <LogOut className="h-3.5 w-3.5" />
                Sign Out
              </button>
            </div>
          </div>
        </header>

        <main className="flex-1 space-y-6 px-6 py-6 sm:px-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="relative w-64 sm:w-80">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#676879]" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search username, name, email, office..."
                className="w-full rounded-full border border-[#e6e9ef] bg-white py-2.5 pl-10 pr-4 text-xs text-[#181b34] placeholder:text-[#9699a6] focus:border-[#0047ab] focus:outline-none focus:ring-2 focus:ring-[#0047ab]/15"
              />
            </div>

            <Link
              href="/users/new"
              className="inline-flex items-center gap-1.5 rounded-full bg-[#0047ab] px-5 py-2.5 text-xs font-semibold text-white shadow-[0_6px_16px_rgba(0,71,171,0.28)] transition-all hover:bg-[#003888]"
            >
              <Plus className="h-4 w-4" />
              Add User
            </Link>
          </div>

          <div className="overflow-hidden rounded-2xl border border-[#e6e9ef] bg-white shadow-[0_4px_20px_rgba(24,24,56,0.05)]">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-[#e6e9ef] text-left text-sm">
                <thead className="bg-[#f8f9fc] text-[11px] uppercase tracking-wider text-[#676879]">
                  <tr>
                    <th className="px-5 py-3.5">Username</th>
                    <th className="px-4 py-3.5">Full Name</th>
                    <th className="px-4 py-3.5">Email</th>
                    <th className="px-4 py-3.5">Office / Division</th>
                    <th className="px-4 py-3.5">Upload Access</th>
                    <th className="px-5 py-3.5 text-right">Details</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#e6e9ef] bg-white">
                  {filtered.map((user) => {
                    const isMe =
                      user.username.toLowerCase() ===
                      currentUser.username.toLowerCase();
                    return (
                      <tr
                        key={user.username}
                        onClick={() =>
                          router.push(
                            `/users/${encodeURIComponent(user.username)}`
                          )
                        }
                        className="cursor-pointer border-l-4 border-l-[#0047ab] transition-colors hover:bg-[#f6f7fb]"
                      >
                        <td className="whitespace-nowrap px-5 py-4 font-mono text-xs font-semibold text-[#181b34]">
                          @{user.username}
                          {isMe && (
                            <span className="ml-2 rounded-full bg-[#e8f0fe] px-2 py-0.5 font-sans text-[10px] font-semibold text-[#0047ab]">
                              You
                            </span>
                          )}
                        </td>
                        <td className="px-4 py-4 text-xs font-semibold text-[#181b34]">
                          {formatFullName(user)}
                        </td>
                        <td className="px-4 py-4 text-xs text-[#676879]">
                          <span className="inline-flex items-center gap-1.5">
                            <Mail className="h-3.5 w-3.5 text-[#9699a6]" />
                            {user.email || '—'}
                          </span>
                        </td>
                        <td className="px-4 py-4 text-xs text-[#676879]">
                          <span className="inline-flex items-center gap-1.5">
                            <Building2 className="h-3.5 w-3.5 text-[#9699a6]" />
                            {user.officeDivision}
                          </span>
                        </td>
                        <td className="whitespace-nowrap px-4 py-4">
                          {user.canUpload ? (
                            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#e3fcef] px-2.5 py-1 text-[11px] font-semibold text-[#00854d]">
                              <ShieldCheck className="h-3.5 w-3.5" />
                              Designated Uploader
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#f0f2f8] px-2.5 py-1 text-[11px] font-semibold text-[#676879]">
                              <ShieldOff className="h-3.5 w-3.5" />
                              View Only
                            </span>
                          )}
                        </td>
                        <td className="whitespace-nowrap px-5 py-4 text-right">
                          <span className="inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold text-[#0047ab] hover:bg-[#e8f0fe]">
                            Manage
                            <ChevronRight className="h-3.5 w-3.5" />
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
