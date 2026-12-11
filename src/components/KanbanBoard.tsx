'use client';

import { LayoutGrid } from 'lucide-react';
import {
  RESEARCH_STAGES,
  ResearchPaper,
  ResearchStage,
  STAGE_META,
} from '@/types/paper';

interface KanbanBoardProps {
  papers: ResearchPaper[];
  onSelectPaper: (paper: ResearchPaper) => void;
  onMoveStage?: (paperId: string, nextStage: ResearchStage) => void;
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

export function KanbanBoard({ papers, onSelectPaper }: KanbanBoardProps) {
  return (
    <div className="flex gap-5 overflow-x-auto pb-6">
      {RESEARCH_STAGES.map((stage) => {
        const items = papers.filter((p) => p.stage === stage);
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

            <div className="flex flex-1 flex-col gap-3">
              {items.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-[#d0d4e4] bg-white/70 p-6 text-center text-sm text-[#9699a6]">
                  No papers in Stage {meta.code}
                </div>
              ) : (
                items.map((paper) => (
                  <div
                    key={paper.id}
                    onClick={() => onSelectPaper(paper)}
                    className="group cursor-pointer overflow-hidden rounded-2xl border border-[#e6e9ef] bg-white shadow-[0_4px_20px_rgba(24,24,56,0.04)] transition-all hover:border-[#0047ab]/40 hover:shadow-[0_8px_28px_rgba(0,71,171,0.1)]"
                  >
                    <div className={`h-1 w-full ${STAGE_TOP_BAR[meta.code]}`} />
                    <div className="p-4">
                      <h4 className="font-display text-[15px] font-semibold leading-snug text-[#181b34]">
                        {paper.title}
                      </h4>
                      <div className="mt-2.5 flex items-center justify-between gap-2">
                        <span className="truncate text-sm font-medium text-[#676879]">
                          {paper.schoolDivisionOffice || paper.venue}
                        </span>
                        <span className="shrink-0 rounded-full bg-[#e8f0fe] px-2.5 py-0.5 text-sm font-bold tabular-nums text-[#0047ab]">
                          {paper.progress}%
                        </span>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
