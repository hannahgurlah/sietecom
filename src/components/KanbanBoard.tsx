'use client';

import {
  Calendar,
  CheckCircle2,
  ChevronRight,
  Circle,
  LayoutGrid,
  MoreVertical,
} from 'lucide-react';
import {
  RESEARCH_STAGES,
  ResearchPaper,
  ResearchStage,
  STAGE_META,
} from '@/types/paper';

interface KanbanBoardProps {
  papers: ResearchPaper[];
  onSelectPaper: (paper: ResearchPaper) => void;
  onMoveStage: (paperId: string, nextStage: ResearchStage) => void;
  canManagePaper?: (paper: ResearchPaper) => boolean;
}

const STAGE_BADGE_COLORS: Record<number, string> = {
  0: 'bg-[#df2f4a] text-white',
  1: 'bg-[#579bfc] text-white',
  2: 'bg-[#0047ab] text-white',
  3: 'bg-[#a25ddc] text-white',
  4: 'bg-[#fdab3d] text-white',
  5: 'bg-[#00c875] text-white',
};

const STAGE_TOP_BAR: Record<number, string> = {
  0: 'bg-[#df2f4a]',
  1: 'bg-[#579bfc]',
  2: 'bg-[#0047ab]',
  3: 'bg-[#a25ddc]',
  4: 'bg-[#fdab3d]',
  5: 'bg-[#00c875]',
};

const FUNDING_PILL_STYLES: Record<string, string> = {
  BERF: 'bg-[#579bfc] text-white',
  'Non BERF': 'bg-[#a25ddc] text-white',
  Others: 'bg-[#fdab3d] text-white',
};

function getInitials(name: string): string {
  const parts = name
    .replace(/,/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return 'RP';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

export function KanbanBoard({
  papers,
  onSelectPaper,
  onMoveStage,
  canManagePaper,
}: KanbanBoardProps) {
  return (
    <div className="flex gap-5 overflow-x-auto pb-6">
      {RESEARCH_STAGES.map((stage, stageIdx) => {
        const items = papers.filter((p) => p.stage === stage);
        const nextStage = RESEARCH_STAGES[stageIdx + 1];
        const meta = STAGE_META[stage];

        return (
          <div key={stage} className="flex w-80 shrink-0 flex-col">
            {/* Column Header */}
            <div className="mb-3.5 flex items-center justify-between px-1">
              <div className="flex min-w-0 items-center gap-2" title={stage}>
                <h3 className="font-display truncate text-[13px] font-semibold text-[#181b34]">
                  {meta.shortLabel}
                </h3>
                <span
                  className={`inline-flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-[11px] font-bold ${
                    STAGE_BADGE_COLORS[meta.code]
                  }`}
                >
                  {items.length}
                </span>
              </div>
              <LayoutGrid className="h-4 w-4 shrink-0 text-[#9699a6]" />
            </div>

            <div className="flex flex-1 flex-col gap-3.5">
              {items.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-[#d0d4e4] bg-white/70 p-6 text-center text-sm text-[#9699a6]">
                  No papers in Stage {meta.code}
                </div>
              ) : (
                items.map((paper) => {
                  const pillStyle =
                    FUNDING_PILL_STYLES[paper.fundingType] ||
                    'bg-[#579bfc] text-white';
                  const visibleMilestones = paper.milestones.slice(0, 4);

                  return (
                    <div
                      key={paper.id}
                      onClick={() => onSelectPaper(paper)}
                      className="group cursor-pointer overflow-hidden rounded-2xl border border-[#e6e9ef] bg-white shadow-[0_4px_20px_rgba(24,24,56,0.04)] transition-all hover:border-[#0047ab]/40 hover:shadow-[0_8px_28px_rgba(0,71,171,0.1)]"
                    >
                      <div className={`h-1 w-full ${STAGE_TOP_BAR[meta.code]}`} />
                      <div className="p-5">
                        {/* Top tag + menu */}
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className={`inline-flex items-center rounded-full px-3 py-0.5 text-[11px] font-semibold ${pillStyle}`}
                          >
                            {paper.fundingType === 'Others' &&
                            paper.fundingAgency
                              ? paper.fundingAgency
                              : paper.fundingType}
                          </span>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onSelectPaper(paper);
                            }}
                            className="rounded-md p-1 text-[#9699a6] hover:bg-[#f6f7fb] hover:text-[#181b34]"
                            aria-label="Manage paper"
                          >
                            <MoreVertical className="h-4 w-4" />
                          </button>
                        </div>

                        {/* Title & notes */}
                        <h4 className="font-display mt-3 text-[15px] font-semibold leading-snug text-[#181b34] line-clamp-2">
                          {paper.title}
                        </h4>
                        <p className="mt-1.5 text-sm leading-relaxed text-[#676879] line-clamp-2">
                          {paper.notes || paper.schoolDivisionOffice}
                        </p>

                        {/* Inline milestone checklist */}
                        <div className="mt-3.5 space-y-1.5">
                          {visibleMilestones.map((m) => (
                            <div
                              key={m.id}
                              className="flex items-center gap-2 text-sm text-[#323338]"
                            >
                              {m.done ? (
                                <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#00c875]" />
                              ) : (
                                <Circle className="h-3.5 w-3.5 shrink-0 text-[#d0d4e4]" />
                              )}
                              <span
                                className={`truncate ${
                                  m.done ? 'text-[#9699a6]' : 'text-[#323338]'
                                }`}
                              >
                                {m.label.replace(/^\d+\.\s*/, '')}
                              </span>
                            </div>
                          ))}
                        </div>

                        {nextStage && (!canManagePaper || canManagePaper(paper)) && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onMoveStage(paper.id, nextStage);
                            }}
                            className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-[#0047ab] transition-colors hover:text-[#003888]"
                          >
                            + Advance to Stage {STAGE_META[nextStage].code}
                            <ChevronRight className="h-3.5 w-3.5" />
                          </button>
                        )}

                        {/* Footer */}
                        <div className="mt-4 flex items-center justify-between border-t border-[#e6e9ef] pt-3">
                          <div className="flex items-center gap-2.5">
                            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#e8f0fe] text-[10px] font-bold text-[#0047ab]">
                              {getInitials(paper.authors)}
                            </span>
                            <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#676879]">
                              <Calendar className="h-3.5 w-3.5 text-[#9699a6]" />
                              {paper.targetDate}
                            </span>
                          </div>
                          <span className="text-[11px] font-bold tabular-nums text-[#323338]">
                            {paper.progress}%
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
