'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  ArrowUpDown,
  Calendar,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { ResearchPaper, STAGE_META } from '@/types/paper';
import {
  PriorityBadge,
  ProgressBar,
  StagePill,
  StatusBadge,
} from '@/components/ui/badges';

export type SortField = 'progress' | 'targetDate' | 'lastUpdated' | 'title';

interface PaperTableProps {
  papers: ResearchPaper[];
  sortField: SortField;
  sortAsc: boolean;
  onSort: (field: SortField) => void;
  onSelectPaper: (paper: ResearchPaper) => void;
  canManagePaper?: (paper: ResearchPaper) => boolean;
}

const LEFT_ACCENT_COLORS: Record<number, string> = {
  0: 'border-l-[#df2f4a]',
  1: 'border-l-[#579bfc]',
  2: 'border-l-[#0047ab]',
  3: 'border-l-[#a25ddc]',
  4: 'border-l-[#fdab3d]',
  5: 'border-l-[#00c875]',
};

const PAGE_SIZE_OPTIONS = [10, 25, 50] as const;

export function PaperTable({
  papers,
  sortField,
  sortAsc,
  onSort,
  onSelectPaper,
  canManagePaper,
}: PaperTableProps) {
  const [pageSize, setPageSize] = useState<number>(10);
  const [currentPage, setCurrentPage] = useState<number>(1);

  const totalPages = Math.max(1, Math.ceil(papers.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);

  useEffect(() => {
    setCurrentPage(1);
  }, [papers.length, pageSize]);

  const paginatedPapers = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return papers.slice(start, start + pageSize);
  }, [papers, safePage, pageSize]);

  const startIndex = papers.length === 0 ? 0 : (safePage - 1) * pageSize + 1;
  const endIndex = Math.min(safePage * pageSize, papers.length);
  if (papers.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-[#d0d4e4] bg-white p-12 text-center shadow-[0_4px_20px_rgba(24,24,56,0.04)]">
        <p className="font-display text-sm font-semibold text-[#181b34]">
          No research papers match your current filters.
        </p>
        <p className="mt-1 text-sm text-[#676879]">
          Try clearing filters or adding a new research paper.
        </p>
      </div>
    );
  }

  const SortButton = ({
    field,
    label,
  }: {
    field: SortField;
    label: string;
  }) => (
    <button
      type="button"
      onClick={() => onSort(field)}
      className="inline-flex items-center gap-1 font-semibold text-[#676879] hover:text-[#181b34]"
    >
      {label}
      <ArrowUpDown
        className={`h-3.5 w-3.5 ${
          sortField === field ? 'text-[#0047ab]' : 'text-[#9699a6]'
        }`}
      />
      {sortField === field && (
        <span className="text-[10px] text-[#0047ab]">
          {sortAsc ? '↑' : '↓'}
        </span>
      )}
    </button>
  );

  return (
    <div className="overflow-hidden rounded-2xl border border-[#e6e9ef] bg-white shadow-[0_4px_20px_rgba(24,24,56,0.05)]">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-[#e6e9ef] text-left text-sm">
          <thead className="bg-[#f8f9fc] text-[11px] uppercase tracking-wider text-[#676879]">
            <tr>
              <th className="px-5 py-3.5">
                <SortButton field="title" label="Research Title & Researchers" />
              </th>
              <th className="px-4 py-3.5">Division / Office</th>
              <th className="px-4 py-3.5">Stage</th>
              <th className="w-44 px-4 py-3.5">
                <SortButton field="progress" label="Timeline" />
              </th>
              <th className="px-4 py-3.5 text-center">Status</th>
              <th className="px-4 py-3.5">Priority</th>
              <th className="px-4 py-3.5">
                <SortButton field="targetDate" label="Due Date" />
              </th>
              <th className="px-5 py-3.5 text-right">Details</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#e6e9ef] bg-white">
            {paginatedPapers.map((paper) => {
              const doneMilestones = paper.milestones.filter((m) => m.done).length;
              const stageCode = STAGE_META[paper.stage].code;
              const leftBorder =
                LEFT_ACCENT_COLORS[stageCode] || 'border-l-[#579bfc]';

              return (
                <tr
                  key={paper.id}
                  onClick={() => onSelectPaper(paper)}
                  className={`cursor-pointer border-l-4 ${leftBorder} transition-colors hover:bg-[#f6f7fb]`}
                >
                  <td className="max-w-md px-5 py-4">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="rounded-md bg-[#f0f2f8] px-2 py-0.5 font-mono text-[11px] font-semibold text-[#323338]">
                        {paper.id}
                      </span>
                      <span className="rounded-full bg-[#e8f0fe] px-2.5 py-0.5 text-[10px] font-semibold text-[#0047ab]">
                        {paper.fundingType === 'Others' && paper.fundingAgency
                          ? `Others: ${paper.fundingAgency}`
                          : paper.fundingType}
                      </span>
                      <span className="text-[11px] text-[#9699a6]">
                        {doneMilestones}/{paper.milestones.length} milestones
                      </span>
                    </div>
                    <p className="mt-1 font-semibold text-[#181b34] line-clamp-1">
                      {paper.title}
                    </p>
                    <p className="mt-0.5 text-sm text-[#676879] line-clamp-1">
                      {paper.authors}
                    </p>
                  </td>
                  <td className="px-4 py-4">
                    <p className="text-sm font-semibold text-[#323338]">
                      {paper.schoolDivisionOffice || paper.venue}
                    </p>
                    <p className="mt-0.5 text-sm text-[#676879]">
                      {paper.category}
                    </p>
                  </td>
                  <td className="whitespace-nowrap px-4 py-4">
                    <StagePill stage={paper.stage} />
                  </td>
                  <td className="px-4 py-4">
                    <ProgressBar progress={paper.progress} status={paper.status} />
                  </td>
                  <td className="whitespace-nowrap px-4 py-4">
                    <StatusBadge status={paper.status} block />
                  </td>
                  <td className="whitespace-nowrap px-4 py-4">
                    <PriorityBadge priority={paper.priority} />
                  </td>
                  <td className="whitespace-nowrap px-4 py-4 text-sm font-medium text-[#323338]">
                    <div className="inline-flex items-center gap-1.5">
                      <Calendar className="h-3.5 w-3.5 text-[#9699a6]" />
                      {paper.targetDate}
                    </div>
                  </td>
                  <td className="whitespace-nowrap px-5 py-4 text-right">
                    <span className="inline-flex items-center gap-1 rounded-full px-3 py-1 text-sm font-semibold text-[#0047ab] hover:bg-[#e8f0fe]">
                      {!canManagePaper || canManagePaper(paper) ? 'Manage' : 'View'}
                      <ChevronRight className="h-3.5 w-3.5" />
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Pagination Footer */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#e6e9ef] bg-[#f8f9fc] px-5 py-3.5 text-sm text-[#676879]">
        <div className="flex flex-wrap items-center gap-4">
          <span>
            Showing{' '}
            <strong className="font-semibold text-[#181b34]">
              {startIndex}–{endIndex}
            </strong>{' '}
            of{' '}
            <strong className="font-semibold text-[#181b34]">
              {papers.length}
            </strong>{' '}
            papers
          </span>

          <label className="inline-flex items-center gap-2">
            <span>Rows per page:</span>
            <select
              value={pageSize}
              onChange={(e) => setPageSize(Number(e.target.value))}
              className="rounded-lg border border-[#e6e9ef] bg-white px-2.5 py-1 text-sm font-semibold text-[#181b34] focus:border-[#0047ab] focus:outline-none"
            >
              {PAGE_SIZE_OPTIONS.map((size) => (
                <option key={size} value={size}>
                  {size}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
            disabled={safePage <= 1}
            className="inline-flex items-center gap-1 rounded-full border border-[#e6e9ef] bg-white px-3 py-1.5 text-sm font-semibold text-[#323338] transition-colors hover:bg-[#f0f2f8] disabled:cursor-not-allowed disabled:opacity-45"
          >
            <ChevronLeft className="h-4 w-4" />
            Prev
          </button>

          {Array.from({ length: totalPages }, (_, idx) => idx + 1)
            .filter(
              (page) =>
                page === 1 ||
                page === totalPages ||
                Math.abs(page - safePage) <= 1
            )
            .reduce<(number | 'ellipsis')[]>((acc, page, idx, arr) => {
              if (idx > 0 && page - arr[idx - 1] > 1) {
                acc.push('ellipsis');
              }
              acc.push(page);
              return acc;
            }, [])
            .map((item, idx) =>
              item === 'ellipsis' ? (
                <span key={`el-${idx}`} className="px-2 text-sm text-[#9699a6]">
                  …
                </span>
              ) : (
                <button
                  key={item}
                  type="button"
                  onClick={() => setCurrentPage(item)}
                  className={`h-8 min-w-8 rounded-full px-2.5 text-sm font-semibold transition-colors ${
                    item === safePage
                      ? 'bg-[#0047ab] text-white shadow-sm'
                      : 'border border-[#e6e9ef] bg-white text-[#323338] hover:bg-[#f0f2f8]'
                  }`}
                >
                  {item}
                </button>
              )
            )}

          <button
            type="button"
            onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
            disabled={safePage >= totalPages}
            className="inline-flex items-center gap-1 rounded-full border border-[#e6e9ef] bg-white px-3 py-1.5 text-sm font-semibold text-[#323338] transition-colors hover:bg-[#f0f2f8] disabled:cursor-not-allowed disabled:opacity-45"
          >
            Next
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
