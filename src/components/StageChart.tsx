'use client';

import {
  PAPER_STATUSES,
  PaperStatus,
  RESEARCH_STAGES,
  ResearchPaper,
  ResearchStage,
  STAGE_META,
} from '@/types/paper';

interface StageChartProps {
  papers: ResearchPaper[];
  selectedStage: ResearchStage | 'All';
  onSelectStage: (stage: ResearchStage | 'All') => void;
}

export function StageChart({
  papers,
  selectedStage,
  onSelectStage,
}: StageChartProps) {
  const stageCounts = RESEARCH_STAGES.map((stage) => {
    const items = papers.filter((p) => p.stage === stage);
    return {
      stage,
      meta: STAGE_META[stage],
      count: items.length,
    };
  });

  const maxCount = Math.max(1, ...stageCounts.map((s) => s.count));

  const statusColors: Record<PaperStatus, string> = {
    'On Track': 'bg-[#579bfc]',
    'At Risk': 'bg-[#fdab3d]',
    Delayed: 'bg-[#df2f4a]',
    Completed: 'bg-[#00c875]',
  };

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
      <div className="rounded-2xl border border-[#e6e9ef] bg-white p-5 shadow-[0_4px_20px_rgba(24,24,56,0.04)] lg:col-span-2">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="font-display text-sm font-semibold text-[#181b34]">
              Pipeline Distribution by Stage (0–5)
            </h2>
            <p className="text-sm text-[#676879]">
              Click any stage bar to filter the board
            </p>
          </div>
          {selectedStage !== 'All' && (
            <button
              type="button"
              onClick={() => onSelectStage('All')}
              className="rounded-full bg-[#e8f0fe] px-3 py-1 text-sm font-semibold text-[#0047ab] hover:bg-[#d2e3fc]"
            >
              Clear stage filter
            </button>
          )}
        </div>

        <div className="grid grid-cols-3 gap-3 sm:grid-cols-6">
          {stageCounts.map(({ stage, meta, count }) => {
            const heightPct =
              count === 0 ? 6 : Math.max(16, Math.round((count / maxCount) * 100));
            const isSelected = selectedStage === stage;
            return (
              <button
                key={stage}
                type="button"
                title={stage}
                onClick={() => onSelectStage(isSelected ? 'All' : stage)}
                className={`group flex flex-col items-center rounded-xl p-2 text-center transition-colors ${
                  isSelected
                    ? 'bg-[#e8f0fe] ring-1 ring-[#0047ab]'
                    : 'hover:bg-[#f6f7fb]'
                }`}
              >
                <span className="mb-1.5 text-sm font-bold tabular-nums text-[#181b34]">
                  {count}
                </span>
                <div className="flex h-24 w-full items-end justify-center">
                  <div
                    className={`w-8 rounded-t-lg transition-all duration-300 ${
                      count === 0
                        ? 'bg-[#e6e9ef]'
                        : isSelected
                        ? 'bg-[#003888]'
                        : 'bg-[#0047ab] group-hover:bg-[#003888]'
                    }`}
                    style={{ height: `${heightPct}%` }}
                  />
                </div>
                <span className="mt-2 line-clamp-2 text-[11px] font-medium leading-tight text-[#676879]">
                  {meta.shortLabel}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="rounded-2xl border border-[#e6e9ef] bg-white p-5 shadow-[0_4px_20px_rgba(24,24,56,0.04)]">
        <h2 className="font-display text-sm font-semibold text-[#181b34]">
          Health & Status Breakdown
        </h2>
        <p className="mb-4 text-sm text-[#676879]">
          Current delivery status across {papers.length} papers
        </p>

        <div className="mb-5 flex h-3 w-full overflow-hidden rounded-full bg-[#f0f2f8]">
          {PAPER_STATUSES.map((status) => {
            const count = papers.filter((p) => p.status === status).length;
            const width = papers.length > 0 ? (count / papers.length) * 100 : 0;
            if (width === 0) return null;
            return (
              <div
                key={status}
                className={`${statusColors[status]} transition-all duration-300`}
                style={{ width: `${width}%` }}
                title={`${status}: ${count}`}
              />
            );
          })}
        </div>

        <div className="space-y-2.5">
          {PAPER_STATUSES.map((status) => {
            const count = papers.filter((p) => p.status === status).length;
            const pct =
              papers.length > 0 ? Math.round((count / papers.length) * 100) : 0;
            return (
              <div key={status} className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2">
                  <span
                    className={`h-2.5 w-2.5 rounded-full ${statusColors[status]}`}
                  />
                  <span className="font-medium text-[#323338]">{status}</span>
                </div>
                <span className="tabular-nums text-[#676879]">
                  <strong className="font-semibold text-[#181b34]">{count}</strong>{' '}
                  ({pct}%)
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
