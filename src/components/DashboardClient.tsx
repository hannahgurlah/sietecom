'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useMemo, useState } from 'react';
import {
  Calendar,
  Download,
  FileText,
  GitBranch,
  Kanban,
  Lock,
  LogOut,
  Plus,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Table2,
  Users,
} from 'lucide-react';
import {
  PAPER_STATUSES,
  PaperStatus,
  RESEARCH_STAGES,
  ResearchPaper,
  ResearchStage,
  STAGE_META,
} from '@/types/paper';
import {
  PublicUser,
  canUserAddPaper,
  canUserManagePaper,
  formatFullName,
} from '@/types/user';
import { StatsCards } from '@/components/StatsCards';
import { StageChart } from '@/components/StageChart';
import { PaperTable, SortField } from '@/components/PaperTable';
import { KanbanBoard } from '@/components/KanbanBoard';
import { SieteLogo } from '@/components/SieteLogo';

interface DashboardClientProps {
  initialPapers: ResearchPaper[];
  initialUsers: PublicUser[];
  currentUser: PublicUser;
}

type ActiveTab = 'overview' | 'papers';

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'U';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

export function DashboardClient({
  initialPapers,
  initialUsers,
  currentUser,
}: DashboardClientProps) {
  const router = useRouter();
  const [papers, setPapers] = useState<ResearchPaper[]>(initialPapers);
  const [activeTab, setActiveTab] = useState<ActiveTab>('papers');
  const [viewMode, setViewMode] = useState<'kanban' | 'table'>('kanban');
  const [showFilters, setShowFilters] = useState(false);

  const [search, setSearch] = useState('');
  const [selectedStage, setSelectedStage] = useState<ResearchStage | 'All'>('All');
  const [selectedStatus, setSelectedStatus] = useState<PaperStatus | 'All'>('All');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [sortField, setSortField] = useState<SortField>('targetDate');
  const [sortAsc, setSortAsc] = useState(true);

  const [saveNotice, setSaveNotice] = useState<string | null>(null);
  const [errorNotice, setErrorNotice] = useState<string | null>(null);

  const canAddPaper = canUserAddPaper(currentUser);

  const categories = useMemo(() => {
    const set = new Set(papers.map((p) => p.category).filter(Boolean));
    return Array.from(set).sort();
  }, [papers]);

  const filteredPapers = useMemo(() => {
    const q = search.trim().toLowerCase();
    return papers
      .filter((p) => {
        if (selectedStage !== 'All' && p.stage !== selectedStage) return false;
        if (selectedStatus !== 'All' && p.status !== selectedStatus) return false;
        if (selectedCategory !== 'All' && p.category !== selectedCategory) return false;
        if (q) {
          const hay = `${p.id} ${p.title} ${p.authors} ${p.schoolDivisionOffice} ${p.fundingType} ${p.fundingAgency} ${p.category} ${p.notes}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => {
        let cmp = 0;
        if (sortField === 'progress') {
          cmp = a.progress - b.progress;
        } else if (sortField === 'title') {
          cmp = a.title.localeCompare(b.title);
        } else if (sortField === 'lastUpdated') {
          cmp = a.lastUpdated.localeCompare(b.lastUpdated);
        } else {
          cmp = a.targetDate.localeCompare(b.targetDate);
        }
        return sortAsc ? cmp : -cmp;
      });
  }, [papers, search, selectedStage, selectedStatus, selectedCategory, sortField, sortAsc]);

  const showNotice = (msg: string) => {
    setErrorNotice(null);
    setSaveNotice(msg);
    setTimeout(() => setSaveNotice(null), 3500);
  };

  const showError = (msg: string) => {
    setSaveNotice(null);
    setErrorNotice(msg);
    setTimeout(() => setErrorNotice(null), 4000);
  };

  const persistPapers = async (
    nextPapers: ResearchPaper[],
    noticeText: string,
    action: 'upload' | 'update' = 'update'
  ) => {
    try {
      const res = await fetch('/api/papers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ papers: nextPapers, action }),
      });

      if (!res.ok) {
        const data = (await res.json().catch(() => ({}))) as { error?: string };
        showError(data.error || 'Failed to save research papers.');
        return false;
      }

      setPapers(nextPapers);
      showNotice(noticeText);
      return true;
    } catch {
      showError('Network error while saving research papers.');
      return false;
    }
  };

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortAsc(!sortAsc);
    } else {
      setSortField(field);
      setSortAsc(true);
    }
  };

  const handleOpenNewPaper = () => {
    if (!canAddPaper) {
      showError('Viewer accounts cannot add new research papers.');
      return;
    }
    router.push('/papers/new');
  };

  const handleSelectPaper = (paper: ResearchPaper) => {
    router.push(`/papers/${encodeURIComponent(paper.id)}`);
  };

  const handleMoveStage = async (paperId: string, nextStage: ResearchStage) => {
    const targetPaper = papers.find((p) => p.id === paperId);
    if (targetPaper && !canUserManagePaper(currentUser, targetPaper)) {
      showError(
        currentUser.role === 'Manager'
          ? `Managers can only update papers assigned to ${currentUser.officeDivision}.`
          : 'Viewer accounts have read-only access.'
      );
      return;
    }
    const today = new Date().toISOString().slice(0, 10);
    const nextPapers = papers.map((p) => {
      if (p.id !== paperId) return p;
      const nextProgress = Math.max(
        p.progress,
        STAGE_META[nextStage].defaultProgress
      );
      return {
        ...p,
        stage: nextStage,
        progress: nextProgress,
        status:
          nextStage === RESEARCH_STAGES[5] ? ('Completed' as const) : p.status,
        lastUpdated: today,
      };
    });

    await persistPapers(
      nextPapers,
      `Moved ${paperId} to Stage ${STAGE_META[nextStage].code}`,
      'update'
    );
  };

  const handleDownloadCsv = () => {
    const escapeCsv = (value: string | number | undefined | null) => {
      const str = String(value ?? '');
      if (/[",\n\r]/.test(str)) {
        return `"${str.replace(/"/g, '""')}"`;
      }
      return str;
    };

    const headers = [
      'Paper ID',
      'Research Title',
      'Funding Type',
      'Funding Agency',
      'School Division / Office',
      'Category',
      'Researchers',
      'Researcher Assignments',
      'Stage Code',
      'Stage',
      'Progress (%)',
      'Status',
      'Priority',
      'Target Date',
      'Last Updated',
      'Milestones Completed',
      'Notes',
    ];

    const rows = papers.map((p) => {
      const assignments = (p.researchers || [])
        .map((r) => {
          const name = [r.lastname, r.firstname].filter(Boolean).join(', ');
          if (r.assignment === 'School') {
            return `${name} (School: ${r.schoolName || 'N/A'} | ID: ${r.schoolId || 'N/A'})`;
          }
          return `${name} (Office: ${r.officeName || 'N/A'})`;
        })
        .join('; ');
      const doneCount = (p.milestones || []).filter((m) => m.done).length;
      const totalCount = (p.milestones || []).length;
      const stageCode = STAGE_META[p.stage]?.code ?? '';

      return [
        p.id,
        p.title,
        p.fundingType,
        p.fundingAgency || '',
        p.schoolDivisionOffice || p.venue || '',
        p.category || '',
        p.authors || '',
        assignments,
        stageCode,
        p.stage,
        p.progress,
        p.status,
        p.priority,
        p.targetDate,
        p.lastUpdated,
        `${doneCount}/${totalCount}`,
        p.notes || '',
      ]
        .map(escapeCsv)
        .join(',');
    });

    const csvContent = '\uFEFF' + [headers.map(escapeCsv).join(','), ...rows].join('\r\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    const today = new Date().toISOString().slice(0, 10);
    link.href = url;
    link.download = `sietecom-research-papers-${today}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showNotice(`Downloaded ${papers.length} research papers (CSV)`);
  };

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/login');
    router.refresh();
  };

  return (
    <div className="flex min-h-screen bg-[#f6f7fb] text-[#181b34]">
      {/* Far-left slim icon rail */}
      <aside className="hidden w-16 shrink-0 flex-col items-center justify-between border-r border-[#e6e9ef] bg-white py-5 md:flex">
        <div className="flex flex-col items-center gap-4">
          <div
            title="SIETE.com"
            className="mb-2 flex h-10 w-10 items-center justify-center rounded-xl bg-[#181b34] text-white shadow-sm"
          >
            <Sparkles className="h-5 w-5 text-[#7aaeff]" />
          </div>
          <button
            type="button"
            onClick={() => setActiveTab('papers')}
            title="Research Papers"
            className={`rounded-xl p-2.5 transition-colors ${
              activeTab === 'papers'
                ? 'bg-[#e8f0fe] text-[#0047ab]'
                : 'text-[#676879] hover:bg-[#f6f7fb] hover:text-[#181b34]'
            }`}
          >
            <FileText className="h-5 w-5" />
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('overview')}
            title="Pipeline Overview"
            className={`rounded-xl p-2.5 transition-colors ${
              activeTab === 'overview'
                ? 'bg-[#e8f0fe] text-[#0047ab]'
                : 'text-[#676879] hover:bg-[#f6f7fb] hover:text-[#181b34]'
            }`}
          >
            <GitBranch className="h-5 w-5" />
          </button>
          <button
            type="button"
            onClick={() => {
              setActiveTab('papers');
              setViewMode('table');
            }}
            title="Deadlines & Table"
            className="rounded-xl p-2.5 text-[#676879] transition-colors hover:bg-[#f6f7fb] hover:text-[#181b34]"
          >
            <Calendar className="h-5 w-5" />
          </button>
          <Link
            href="/users"
            title="User Directory"
            className="rounded-xl p-2.5 text-[#676879] transition-colors hover:bg-[#f6f7fb] hover:text-[#181b34]"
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

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="border-b border-[#e6e9ef] bg-white px-6 pt-5 sm:px-8">
          <div className="h-1 w-20 rounded-full bg-[#0047ab] mb-4" />
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="max-w-2xl">
              <SieteLogo className="h-12 w-auto" />
              <p className="font-display mt-2 text-[16px] font-bold leading-snug text-[#181b34]">
                Siete.com : Saliksik at Inobasyon sa Edukasyon Tungo sa Epektibong Operasyon
              </p>

              {/* Avatar Stack + Metadata Row */}
              <div className="mt-4 flex flex-wrap items-center gap-5 text-sm text-[#676879]">
                <div className="flex items-center">
                  <div className="flex -space-x-2">
                    {initialUsers.slice(0, 3).map((u, idx) => (
                      <span
                        key={u.username}
                        title={formatFullName(u)}
                        className={`flex h-7 w-7 items-center justify-center rounded-full border-2 border-white text-[10px] font-bold text-white shadow-sm ${
                          idx === 0
                            ? 'bg-[#0047ab]'
                            : idx === 1
                            ? 'bg-[#579bfc]'
                            : 'bg-[#a25ddc]'
                        }`}
                      >
                        {getInitials(formatFullName(u))}
                      </span>
                    ))}
                  </div>
                  {initialUsers.length > 3 && (
                    <span className="ml-1.5 flex h-7 w-7 items-center justify-center rounded-full bg-[#f0f2f8] text-[11px] font-semibold text-[#323338]">
                      +{initialUsers.length - 3}
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-1.5">
                  <FileText className="h-3.5 w-3.5 text-[#0047ab]" />
                  <span>
                    Active:{' '}
                    <strong className="font-semibold text-[#181b34]">
                      {papers.length} Papers
                    </strong>
                  </span>
                </div>

                <Link
                  href="/users"
                  className="inline-flex items-center gap-1.5 font-medium text-[#676879] transition-colors hover:text-[#0047ab]"
                >
                  <Users className="h-3.5 w-3.5 text-[#0047ab]" />
                  <span>
                    Users:{' '}
                    <strong className="font-semibold text-[#181b34]">
                      {initialUsers.length}
                    </strong>
                  </span>
                </Link>
              </div>
            </div>

            {/* Authenticated User Info + Sign Out */}
            <div className="flex flex-col items-end gap-2">
              <div className="flex flex-wrap items-center gap-2.5 rounded-2xl border border-[#e6e9ef] bg-[#f8f9fc] px-3.5 py-2">
                <div className="text-right">
                  <div className="flex items-center gap-1.5">
                    <span className="text-sm font-semibold text-[#181b34]">
                      {formatFullName(currentUser)} (@{currentUser.username})
                    </span>
                    {currentUser.role === 'Admin' ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#e3fcef] px-2.5 py-0.5 text-[11px] font-semibold text-[#00854d]">
                        <ShieldCheck className="h-3 w-3" />
                        Admin
                      </span>
                    ) : currentUser.role === 'Manager' ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#e8f0fe] px-2.5 py-0.5 text-[11px] font-semibold text-[#0047ab]">
                        <ShieldCheck className="h-3 w-3" />
                        Manager ({currentUser.officeDivision})
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#eceef5] px-2.5 py-0.5 text-[11px] font-semibold text-[#676879]">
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

              {saveNotice && (
                <span className="rounded-full bg-[#e3fcef] px-3 py-1 text-[11px] font-semibold text-[#00854d]">
                  {saveNotice}
                </span>
              )}
              {errorNotice && (
                <span className="rounded-full bg-[#fde8ec] px-3 py-1 text-[11px] font-semibold text-[#df2f4a]">
                  {errorNotice}
                </span>
              )}
            </div>
          </div>

          {/* Underline Navigation Tabs */}
          <nav className="mt-5 flex items-center gap-7">
            {(
              [
                { id: 'overview', label: 'Overview' },
                { id: 'papers', label: 'Papers' },
              ] as const
            ).map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`border-b-2 pb-3 text-[13px] font-semibold transition-colors ${
                    isActive
                      ? 'border-[#0047ab] text-[#0047ab]'
                      : 'border-transparent text-[#676879] hover:text-[#181b34]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </nav>
        </header>

        {/* Main Workspace Canvas */}
        <main className="flex-1 px-6 py-6 sm:px-8">
          {!canAddPaper && (
            <div className="mb-5 flex items-center justify-between rounded-2xl border border-[#fde4b4] bg-[#fff8eb] px-4 py-3 text-sm text-[#92400e]">
              <div className="flex items-center gap-2">
                <Lock className="h-4 w-4 text-[#fdab3d]" />
                <span>
                  Signed in as <strong>{formatFullName(currentUser)}</strong> (
                  Viewer). You have read-only access to all SDO listings.
                </span>
              </div>
              <Link
                href="/users"
                className="font-semibold text-[#0047ab] underline hover:text-[#003888]"
              >
                View Users
              </Link>
            </div>
          )}

          {activeTab === 'overview' && (
            <div className="space-y-6">
              <StatsCards papers={papers} />
              <StageChart
                papers={papers}
                selectedStage={selectedStage}
                onSelectStage={(s) => {
                  setSelectedStage(s);
                  setActiveTab('papers');
                }}
              />
            </div>
          )}

          {activeTab === 'papers' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-3">
                  <div className="relative w-64 sm:w-72">
                    <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#676879]" />
                    <input
                      type="text"
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      placeholder="Search by paper, researcher..."
                      className="w-full rounded-full border border-[#e6e9ef] bg-white py-2.5 pl-10 pr-4 text-sm text-[#181b34] placeholder:text-[#9699a6] focus:border-[#0047ab] focus:outline-none focus:ring-2 focus:ring-[#0047ab]/15"
                    />
                  </div>

                  <div className="flex items-center gap-1 rounded-full border border-[#e6e9ef] bg-white p-1">
                    <button
                      type="button"
                      onClick={() => setViewMode('kanban')}
                      className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-sm font-semibold transition-colors ${
                        viewMode === 'kanban'
                          ? 'bg-[#e8f0fe] text-[#0047ab]'
                          : 'text-[#676879] hover:text-[#181b34]'
                      }`}
                    >
                      <Kanban className="h-3.5 w-3.5" />
                      Kanban
                    </button>
                    <button
                      type="button"
                      onClick={() => setViewMode('table')}
                      className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-sm font-semibold transition-colors ${
                        viewMode === 'table'
                          ? 'bg-[#e8f0fe] text-[#0047ab]'
                          : 'text-[#676879] hover:text-[#181b34]'
                      }`}
                    >
                      <Table2 className="h-3.5 w-3.5" />
                      Main table
                    </button>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={handleDownloadCsv}
                    disabled={papers.length === 0}
                    title="Download all research papers as CSV"
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#e6e9ef] bg-white px-3.5 py-2 text-sm font-semibold text-[#323338] transition-colors hover:border-[#bdd4f8] hover:bg-[#e8f0fe] hover:text-[#0047ab] disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <Download className="h-3.5 w-3.5" />
                    Download CSV
                  </button>

                  <button
                    type="button"
                    onClick={() => setShowFilters(!showFilters)}
                    className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-sm font-semibold transition-colors ${
                      showFilters
                        ? 'border-[#0047ab] bg-[#e8f0fe] text-[#0047ab]'
                        : 'border-[#e6e9ef] bg-white text-[#323338] hover:bg-[#f6f7fb]'
                    }`}
                  >
                    <SlidersHorizontal className="h-3.5 w-3.5" />
                    Filter
                  </button>

                  <button
                    type="button"
                    onClick={handleOpenNewPaper}
                    disabled={!canAddPaper}
                    title={
                      canAddPaper
                        ? 'Add a new research paper'
                        : 'Restricted: Viewer accounts cannot add papers'
                    }
                    className={`inline-flex items-center gap-1.5 rounded-full px-5 py-2.5 text-sm font-semibold transition-all ${
                      canAddPaper
                        ? 'bg-[#0047ab] text-white shadow-[0_6px_16px_rgba(0,71,171,0.28)] hover:bg-[#003888]'
                        : 'cursor-not-allowed bg-[#e6e9ef] text-[#9699a6]'
                    }`}
                  >
                    {canAddPaper ? (
                      <Plus className="h-4 w-4" />
                    ) : (
                      <Lock className="h-3.5 w-3.5" />
                    )}
                    Add Paper
                  </button>
                </div>
              </div>

              {showFilters && (
                <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-[#e6e9ef] bg-white p-4 shadow-[0_4px_20px_rgba(24,24,56,0.04)]">
                  <select
                    value={selectedStage}
                    onChange={(e) =>
                      setSelectedStage(e.target.value as ResearchStage | 'All')
                    }
                    className="rounded-xl border border-[#e6e9ef] bg-white px-3 py-2 text-sm font-medium text-[#323338] focus:border-[#0047ab] focus:outline-none"
                  >
                    <option value="All">All Stages (0–5)</option>
                    {RESEARCH_STAGES.map((stage) => (
                      <option key={stage} value={stage}>
                        {STAGE_META[stage].code} · {stage}
                      </option>
                    ))}
                  </select>

                  <select
                    value={selectedStatus}
                    onChange={(e) =>
                      setSelectedStatus(e.target.value as PaperStatus | 'All')
                    }
                    className="rounded-xl border border-[#e6e9ef] bg-white px-3 py-2 text-sm font-medium text-[#323338] focus:border-[#0047ab] focus:outline-none"
                  >
                    <option value="All">All Statuses</option>
                    {PAPER_STATUSES.map((status) => (
                      <option key={status} value={status}>
                        {status}
                      </option>
                    ))}
                  </select>

                  <select
                    value={selectedCategory}
                    onChange={(e) => setSelectedCategory(e.target.value)}
                    className="rounded-xl border border-[#e6e9ef] bg-white px-3 py-2 text-sm font-medium text-[#323338] focus:border-[#0047ab] focus:outline-none"
                  >
                    <option value="All">All Categories</option>
                    {categories.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>

                  {(selectedStage !== 'All' ||
                    selectedStatus !== 'All' ||
                    selectedCategory !== 'All' ||
                    search) && (
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedStage('All');
                        setSelectedStatus('All');
                        setSelectedCategory('All');
                        setSearch('');
                      }}
                      className="text-sm font-semibold text-[#0047ab] hover:underline"
                    >
                      Reset filters
                    </button>
                  )}
                </div>
              )}

              {viewMode === 'kanban' ? (
                <KanbanBoard
                  papers={filteredPapers}
                  onSelectPaper={handleSelectPaper}
                  onMoveStage={handleMoveStage}
                  canManagePaper={(paper) =>
                    canUserManagePaper(currentUser, paper)
                  }
                />
              ) : (
                <PaperTable
                  papers={filteredPapers}
                  sortField={sortField}
                  sortAsc={sortAsc}
                  onSort={handleSort}
                  onSelectPaper={handleSelectPaper}
                  canManagePaper={(paper) =>
                    canUserManagePaper(currentUser, paper)
                  }
                />
              )}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
