'use client';

import { AlertTriangle, CheckCircle2, FileText, TrendingUp } from 'lucide-react';
import { RESEARCH_STAGES, ResearchPaper } from '@/types/paper';

export function StatsCards({ papers }: { papers: ResearchPaper[] }) {
  const total = papers.length;
  const avgProgress =
    total > 0
      ? Math.round(papers.reduce((sum, p) => sum + p.progress, 0) / total)
      : 0;
  const archivedCount = papers.filter((p) => p.stage === RESEARCH_STAGES[5]).length;
  const disseminatedOrBeyond = papers.filter(
    (p) =>
      p.stage === RESEARCH_STAGES[3] ||
      p.stage === RESEARCH_STAGES[4] ||
      p.stage === RESEARCH_STAGES[5]
  ).length;
  const attentionNeeded = papers.filter(
    (p) => p.status === 'At Risk' || p.status === 'Delayed'
  ).length;

  const cards = [
    {
      label: 'Total Research Papers',
      value: total,
      sub: `${archivedCount} archived in SieteSuri`,
      icon: FileText,
      iconBg: 'bg-[#e8f0fe] text-[#0047ab]',
    },
    {
      label: 'Average Completion',
      value: `${avgProgress}%`,
      sub: 'Across stages 0–5',
      icon: TrendingUp,
      iconBg: 'bg-[#e3fcef] text-[#00c875]',
    },
    {
      label: 'Disseminated & Beyond',
      value: disseminatedOrBeyond,
      sub: 'Stages 3, 4, or 5 (Archived)',
      icon: CheckCircle2,
      iconBg: 'bg-[#e8f2ff] text-[#579bfc]',
    },
    {
      label: 'Needs Attention',
      value: attentionNeeded,
      sub: 'Marked At Risk or Delayed',
      icon: AlertTriangle,
      iconBg:
        attentionNeeded > 0
          ? 'bg-[#fde8ec] text-[#df2f4a]'
          : 'bg-[#f1f3f8] text-[#676879]',
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <div
            key={card.label}
            className="rounded-2xl border border-[#e6e9ef] bg-white p-5 shadow-[0_4px_20px_rgba(24,24,56,0.04)] transition-all hover:border-[#0047ab]/35 hover:shadow-[0_6px_24px_rgba(0,71,171,0.08)]"
          >
            <div className="flex items-start justify-between">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#676879]">
                  {card.label}
                </p>
                <p className="font-display mt-2 text-3xl font-bold tracking-tight text-[#181b34]">
                  {card.value}
                </p>
                <p className="mt-1 text-sm text-[#676879]">{card.sub}</p>
              </div>
              <div className={`rounded-xl p-2.5 ${card.iconBg}`}>
                <Icon className="h-5 w-5" />
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
