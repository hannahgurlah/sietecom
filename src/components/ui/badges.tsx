'use client';

import {
  PaperStatus,
  Priority,
  ResearchStage,
  STAGE_META,
} from '@/types/paper';

export function StatusBadge({
  status,
  block = false,
}: {
  status: PaperStatus;
  block?: boolean;
}) {
  const solidStyles: Record<PaperStatus, string> = {
    'On Track': 'bg-[#579bfc] text-white',
    'At Risk': 'bg-[#fdab3d] text-white',
    Delayed: 'bg-[#df2f4a] text-white',
    Completed: 'bg-[#00c875] text-white',
  };

  const pillStyles: Record<PaperStatus, string> = {
    'On Track': 'bg-[#e8f2ff] text-[#1f6feb] ring-[#579bfc]/30',
    'At Risk': 'bg-[#fff3e0] text-[#b45309] ring-[#fdab3d]/35',
    Delayed: 'bg-[#fde8ec] text-[#c81e3a] ring-[#df2f4a]/30',
    Completed: 'bg-[#e3fcef] text-[#00854d] ring-[#00c875]/30',
  };

  if (block) {
    return (
      <span
        className={`inline-flex w-full min-w-[108px] items-center justify-center rounded-md px-3 py-1.5 text-xs font-semibold shadow-sm ${solidStyles[status]}`}
      >
        {status}
      </span>
    );
  }

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset ${pillStyles[status]}`}
    >
      {status}
    </span>
  );
}

export function PriorityBadge({ priority }: { priority: Priority }) {
  const styles: Record<Priority, string> = {
    High: 'bg-[#fde8ec] text-[#c81e3a] border-[#f9c6cf]',
    Medium: 'bg-[#e8f0fe] text-[#003888] border-[#bdd4f8]',
    Low: 'bg-[#f1f3f8] text-[#5c627d] border-[#e2e5ef]',
  };

  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${styles[priority]}`}
    >
      {priority}
    </span>
  );
}

export function StagePill({ stage }: { stage: ResearchStage }) {
  const meta = STAGE_META[stage];
  const styles: Record<number, string> = {
    0: 'bg-[#f1f3f8] text-[#4b516b]',
    1: 'bg-[#e8f2ff] text-[#2563eb]',
    2: 'bg-[#ede9fe] text-[#6d28d9]',
    3: 'bg-[#f3e8ff] text-[#7e22ce]',
    4: 'bg-[#fff3e0] text-[#b45309]',
    5: 'bg-[#e3fcef] text-[#00854d]',
  };

  return (
    <span
      title={stage}
      className={`inline-flex items-center rounded-full px-2.5 py-1 text-[11px] font-semibold ${styles[meta.code]}`}
    >
      {meta.shortLabel}
    </span>
  );
}

export function ProgressBar({
  progress,
  status,
  showLabel = true,
}: {
  progress: number;
  status?: PaperStatus;
  showLabel?: boolean;
}) {
  const barColor =
    status === 'Delayed'
      ? 'bg-[#df2f4a]'
      : status === 'At Risk'
      ? 'bg-[#fdab3d]'
      : progress >= 100 || status === 'Completed'
      ? 'bg-[#00c875]'
      : 'bg-[#579bfc]';

  return (
    <div className="flex items-center gap-2.5">
      <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-[#e6e9ef]">
        <div
          className={`h-full rounded-full transition-all duration-300 ${barColor}`}
          style={{ width: `${Math.max(0, Math.min(100, progress))}%` }}
        />
      </div>
      {showLabel && (
        <span className="w-9 text-right text-xs font-semibold tabular-nums text-[#323338]">
          {progress}%
        </span>
      )}
    </div>
  );
}
