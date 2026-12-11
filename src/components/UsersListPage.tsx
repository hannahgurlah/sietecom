'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useMemo, useState } from 'react';
import {
  Building2,
  ChevronRight,
  Eye,
  Mail,
  Plus,
  Search,
  ShieldCheck,
  UserCog,
} from 'lucide-react';
import { AppShell } from '@/components/AppHeader';
import {
  PublicUser,
  canUserManageUsers,
  formatFullName,
} from '@/types/user';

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
  const isAdmin = canUserManageUsers(currentUser);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return initialUsers;
    return initialUsers.filter((u) => {
      const hay = `${u.username} ${formatFullName(u)} ${u.email} ${u.officeDivision} ${u.role}`.toLowerCase();
      return hay.includes(q);
    });
  }, [initialUsers, search]);

  return (
    <AppShell
      currentUser={currentUser}
      activeNav="users"
      pageTitle="User Directory"
      pageBadge={`${initialUsers.length} Users`}
      backHref="/"
      backLabel="Back to Dashboard"
    >
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="relative w-64 sm:w-80">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#676879]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search username, name, role, SDO..."
              className="w-full rounded-full border border-[#e6e9ef] bg-white py-2.5 pl-10 pr-4 text-sm text-[#181b34] placeholder:text-[#9699a6] focus:border-[#0047ab] focus:outline-none focus:ring-2 focus:ring-[#0047ab]/15"
            />
          </div>

          {isAdmin && (
            <Link
              href="/users/new"
              className="inline-flex items-center gap-1.5 rounded-full bg-[#0047ab] px-5 py-2.5 text-sm font-semibold text-white shadow-[0_6px_16px_rgba(0,71,171,0.28)] transition-all hover:bg-[#003888]"
            >
              <Plus className="h-4 w-4" />
              Add User
            </Link>
          )}
        </div>

        <div className="overflow-hidden rounded-2xl border border-[#e6e9ef] bg-white shadow-[0_4px_20px_rgba(24,24,56,0.05)]">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-[#e6e9ef] text-left text-sm">
              <thead className="bg-[#f8f9fc] text-[11px] uppercase tracking-wider text-[#676879]">
                <tr>
                  <th className="px-5 py-3.5">Username</th>
                  <th className="px-4 py-3.5">Full Name</th>
                  <th className="px-4 py-3.5">Email</th>
                  <th className="px-4 py-3.5">Office / SDO</th>
                  <th className="px-4 py-3.5">User Type</th>
                  {isAdmin && <th className="px-5 py-3.5 text-right">Details</th>}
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
                      onClick={() => {
                        if (isAdmin) {
                          router.push(
                            `/users/${encodeURIComponent(user.username)}`
                          );
                        }
                      }}
                      className={`border-l-4 border-l-[#0047ab] transition-colors ${
                        isAdmin
                          ? 'cursor-pointer hover:bg-[#f6f7fb]'
                          : 'hover:bg-[#fafbfe]'
                      }`}
                    >
                      <td className="whitespace-nowrap px-5 py-4 font-mono text-sm font-semibold text-[#181b34]">
                        @{user.username}
                        {isMe && (
                          <span className="ml-2 rounded-full bg-[#e8f0fe] px-2 py-0.5 font-sans text-[10px] font-semibold text-[#0047ab]">
                            You
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-4 text-sm font-semibold text-[#181b34]">
                        {formatFullName(user)}
                      </td>
                      <td className="px-4 py-4 text-sm text-[#676879]">
                        <span className="inline-flex items-center gap-1.5">
                          <Mail className="h-3.5 w-3.5 text-[#9699a6]" />
                          {user.email || '—'}
                        </span>
                      </td>
                      <td className="px-4 py-4 text-sm text-[#676879]">
                        <span className="inline-flex items-center gap-1.5">
                          <Building2 className="h-3.5 w-3.5 text-[#9699a6]" />
                          {user.officeDivision}
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-4 py-4">
                        {user.role === 'Admin' ? (
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#e8f0fe] px-2.5 py-1 text-[11px] font-semibold text-[#0047ab]">
                            <ShieldCheck className="h-3.5 w-3.5" />
                            Admin
                          </span>
                        ) : user.role === 'Manager' ? (
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#e3fcef] px-2.5 py-1 text-[11px] font-semibold text-[#00854d]">
                            <UserCog className="h-3.5 w-3.5" />
                            Manager
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#f0f2f8] px-2.5 py-1 text-[11px] font-semibold text-[#676879]">
                            <Eye className="h-3.5 w-3.5" />
                            Viewer Only
                          </span>
                        )}
                      </td>
                      {isAdmin && (
                        <td className="whitespace-nowrap px-5 py-4 text-right">
                          <span className="inline-flex items-center gap-1 rounded-full px-3 py-1 text-sm font-semibold text-[#0047ab] hover:bg-[#e8f0fe]">
                            Manage
                            <ChevronRight className="h-3.5 w-3.5" />
                          </span>
                        </td>
                      )}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
