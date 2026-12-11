'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
  Calendar,
  FileText,
  Lock,
  LogOut,
  ShieldCheck,
  Sparkles,
  UserCog,
  Users,
} from 'lucide-react';
import { SieteLogo } from '@/components/SieteLogo';
import {
  PublicUser,
  canUserAddPaper,
  canUserManageUsers,
  formatFullName,
} from '@/types/user';

interface AppShellProps {
  currentUser: PublicUser;
  activeNav: 'papers' | 'add-paper' | 'users' | 'add-user';
  pageTitle: string;
  pageBadge?: string;
  backHref: string;
  backLabel: string;
  children: React.ReactNode;
}

export function AppShell({
  currentUser,
  activeNav,
  pageTitle,
  pageBadge,
  backHref,
  backLabel,
  children,
}: AppShellProps) {
  const router = useRouter();
  const isAdmin = canUserManageUsers(currentUser);
  const canAddPaper = canUserAddPaper(currentUser);

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/login');
    router.refresh();
  };

  const navItems = [
    { id: 'papers', label: 'Papers', href: '/', visible: true },
    {
      id: 'add-paper',
      label: 'Add Paper',
      href: '/papers/new',
      visible: canAddPaper,
    },
    { id: 'users', label: 'Users', href: '/users', visible: true },
    {
      id: 'add-user',
      label: 'Add User',
      href: '/users/new',
      visible: isAdmin,
    },
  ].filter((item) => item.visible);

  return (
    <div className="flex min-h-screen bg-[#f6f7fb] text-[#181b34]">
      {/* Slim left icon rail matching Dashboard */}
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
            className={`rounded-xl p-2.5 transition-colors ${
              activeNav === 'papers' || activeNav === 'add-paper'
                ? 'bg-[#e8f0fe] text-[#0047ab]'
                : 'text-[#676879] hover:bg-[#f6f7fb] hover:text-[#181b34]'
            }`}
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
            title="User Directory"
            className={`rounded-xl p-2.5 transition-colors ${
              activeNav === 'users' || activeNav === 'add-user'
                ? 'bg-[#e8f0fe] text-[#0047ab]'
                : 'text-[#676879] hover:bg-[#f6f7fb] hover:text-[#181b34]'
            }`}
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
        <header className="border-b border-[#e6e9ef] bg-white px-6 pt-5 sm:px-8">
          <div className="mb-4 h-1 w-20 rounded-full bg-[#0047ab]" />
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="max-w-2xl">
              <Link href="/" className="inline-block">
                <SieteLogo className="h-12 w-auto" />
              </Link>
              <p className="font-display mt-2 text-[16px] font-bold leading-snug text-[#181b34]">
                Siete.com : Saliksik at Inobasyon sa Edukasyon Tungo sa Epektibong Operasyon
              </p>

              <div className="mt-4 flex flex-wrap items-center gap-3">
                <Link
                  href={backHref}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#e6e9ef] bg-white px-3.5 py-1.5 text-sm font-semibold text-[#323338] transition-colors hover:bg-[#f6f7fb]"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  {backLabel}
                </Link>
                {pageBadge && (
                  <span className="rounded-full bg-[#e8f0fe] px-2.5 py-1 font-mono text-[11px] font-semibold text-[#0047ab]">
                    {pageBadge}
                  </span>
                )}
                <h1 className="font-display text-base font-bold text-[#181b34]">
                  {pageTitle}
                </h1>
              </div>
            </div>

            {/* Authenticated User Info + Sign Out */}
            <div className="flex flex-wrap items-center gap-2.5 rounded-2xl border border-[#e6e9ef] bg-[#f8f9fc] px-3.5 py-2">
              <div className="text-right">
                <div className="flex items-center gap-1.5">
                  <span className="text-sm font-semibold text-[#181b34]">
                    {formatFullName(currentUser)} (@{currentUser.username})
                  </span>
                  {currentUser.role === 'Admin' ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#e8f0fe] px-2.5 py-0.5 text-[10px] font-semibold text-[#0047ab]">
                      <ShieldCheck className="h-3 w-3" />
                      Admin
                    </span>
                  ) : currentUser.role === 'Manager' ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#e3fcef] px-2.5 py-0.5 text-[10px] font-semibold text-[#00854d]">
                      <UserCog className="h-3 w-3" />
                      Manager ({currentUser.officeDivision})
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#eceef5] px-2.5 py-0.5 text-[10px] font-semibold text-[#676879]">
                      <Lock className="h-3 w-3" />
                      Viewer
                    </span>
                  )}
                </div>
                <p className="text-[11px] text-[#676879]">
                  {currentUser.officeDivision} • {currentUser.email}
                </p>
              </div>

              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1 rounded-full border border-[#e6e9ef] bg-white px-3 py-1 text-[11px] font-semibold text-[#323338] transition-colors hover:border-[#f9c6cf] hover:bg-[#fde8ec] hover:text-[#df2f4a]"
              >
                <LogOut className="h-3 w-3" />
                Sign Out
              </button>
            </div>
          </div>

          {/* Underline Navigation Tabs */}
          <nav className="mt-5 flex items-center gap-7">
            {navItems.map((item) => {
              const isActive = activeNav === item.id;
              return (
                <Link
                  key={item.id}
                  href={item.href}
                  className={`border-b-2 pb-3 text-[13px] font-semibold transition-colors ${
                    isActive
                      ? 'border-[#0047ab] text-[#0047ab]'
                      : 'border-transparent text-[#676879] hover:text-[#181b34]'
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </header>

        <main className="flex-1 px-6 py-6 sm:px-8">{children}</main>
      </div>
    </div>
  );
}
