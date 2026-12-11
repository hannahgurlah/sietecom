'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Building2,
  CheckSquare,
  Lock,
  Plus,
  Save,
  School,
  ShieldCheck,
  Square,
  Trash2,
  UserPlus,
} from 'lucide-react';
import {
  DEFAULT_MILESTONE_LABELS,
  FUNDING_TYPES,
  FundingType,
  PAPER_STATUSES,
  PRIORITIES,
  PaperStatus,
  Priority,
  RESEARCHER_ASSIGNMENTS,
  RESEARCH_STAGES,
  ResearchPaper,
  ResearchStage,
  Researcher,
  ResearcherAssignment,
  SCHOOL_DIVISION_OFFICES,
  STAGE_META,
  formatResearchersSummary,
} from '@/types/paper';
import { PublicUser, formatFullName } from '@/types/user';

interface PaperFormPageProps {
  initialPapers: ResearchPaper[];
  currentUser: PublicUser;
  paperToEdit: ResearchPaper | null;
  isNew: boolean;
}

function createEmptyResearcher(index: number): Researcher {
  return {
    id: `res-${Date.now()}-${index}`,
    lastname: '',
    firstname: '',
    middlename: '',
    assignment: 'School',
    schoolName: '',
    schoolId: '',
    officeName: '',
  };
}

export function PaperFormPage({
  initialPapers,
  currentUser,
  paperToEdit,
  isNew,
}: PaperFormPageProps) {
  const router = useRouter();
  const canUpload = Boolean(currentUser.canUpload);

  const defaultDivisionOffice = useMemo(() => {
    const match = SCHOOL_DIVISION_OFFICES.find(
      (opt) =>
        opt.toLowerCase() === (currentUser.officeDivision || '').toLowerCase()
    );
    return match || 'Cebu City';
  }, [currentUser.officeDivision]);

  const defaultNewPaper = useMemo<ResearchPaper>(() => {
    const nextNum = initialPapers.length + 1;
    const today = new Date().toISOString().slice(0, 10);
    return {
      id: `RP-2026-${String(nextNum).padStart(3, '0')}`,
      title: '',
      fundingType: 'BERF',
      fundingAgency: '',
      schoolDivisionOffice: defaultDivisionOffice,
      researchers: [createEmptyResearcher(1)],
      authors: '',
      category: 'Action Research',
      venue: defaultDivisionOffice,
      stage: RESEARCH_STAGES[0],
      progress: 0,
      status: 'On Track',
      priority: 'Medium',
      targetDate: '2027-02-15',
      lastUpdated: today,
      notes: '',
      milestones: DEFAULT_MILESTONE_LABELS.map((label, idx) => ({
        id: `m-${idx + 1}`,
        label,
        done: false,
      })),
    };
  }, [initialPapers.length, defaultDivisionOffice]);

  const [form, setForm] = useState<ResearchPaper>(() => {
    if (paperToEdit) {
      return {
        ...paperToEdit,
        researchers:
          paperToEdit.researchers && paperToEdit.researchers.length > 0
            ? paperToEdit.researchers
            : [createEmptyResearcher(1)],
      };
    }
    return defaultNewPaper;
  });

  const [saving, setSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleResearcherChange = (
    index: number,
    patch: Partial<Researcher>
  ) => {
    const updated = form.researchers.map((r, i) =>
      i === index
        ? {
            ...r,
            ...patch,
            schoolName:
              patch.assignment === 'Office'
                ? ''
                : patch.schoolName ?? r.schoolName,
            schoolId:
              patch.assignment === 'Office'
                ? ''
                : patch.schoolId ?? r.schoolId,
            officeName:
              patch.assignment === 'School'
                ? ''
                : patch.officeName ?? r.officeName,
          }
        : r
    );
    setForm({ ...form, researchers: updated });
  };

  const handleAddResearcherLine = () => {
    setForm({
      ...form,
      researchers: [
        ...form.researchers,
        createEmptyResearcher(form.researchers.length + 1),
      ],
    });
  };

  const handleRemoveResearcherLine = (index: number) => {
    if (form.researchers.length <= 1) return;
    setForm({
      ...form,
      researchers: form.researchers.filter((_, i) => i !== index),
    });
  };

  const toggleMilestone = (id: string) => {
    const updatedMilestones = form.milestones.map((m) =>
      m.id === id ? { ...m, done: !m.done } : m
    );
    const doneCount = updatedMilestones.filter((m) => m.done).length;
    const syncedProgress = Math.round(
      (doneCount / updatedMilestones.length) * 100
    );

    setForm({
      ...form,
      milestones: updatedMilestones,
      progress: syncedProgress,
      status:
        syncedProgress === 100
          ? 'Completed'
          : form.status === 'Completed'
          ? 'On Track'
          : form.status,
      stage: RESEARCH_STAGES[doneCount] || form.stage,
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (isNew && !canUpload) {
      setError(
        'Only designated users are permitted to upload or add research papers.'
      );
      return;
    }

    if (!form.title.trim()) {
      setError('Research Title is required.');
      return;
    }

    if (form.fundingType === 'Others' && !form.fundingAgency.trim()) {
      setError('Please enter the Funding Agency or Office.');
      return;
    }

    const validResearchers = form.researchers.filter(
      (r) => r.lastname.trim() || r.firstname.trim()
    );
    if (validResearchers.length === 0) {
      setError('Please add at least one researcher (Lastname and Firstname).');
      return;
    }

    const missingSchoolName = validResearchers.find(
      (r) => r.assignment === 'School' && !(r.schoolName || '').trim()
    );
    if (missingSchoolName) {
      setError(
        `Please enter the Name of School for ${missingSchoolName.firstname || 'researcher'} ${missingSchoolName.lastname}.`
      );
      return;
    }

    const missingSchoolId = validResearchers.find(
      (r) => r.assignment === 'School' && !r.schoolId.trim()
    );
    if (missingSchoolId) {
      setError(
        `Please enter the School ID for ${missingSchoolId.firstname || 'researcher'} ${missingSchoolId.lastname}.`
      );
      return;
    }

    const missingOfficeName = validResearchers.find(
      (r) => r.assignment === 'Office' && !(r.officeName || '').trim()
    );
    if (missingOfficeName) {
      setError(
        `Please enter the Name of Office for ${missingOfficeName.firstname || 'researcher'} ${missingOfficeName.lastname}.`
      );
      return;
    }

    setSaving(true);
    const today = new Date().toISOString().slice(0, 10);
    const sanitizedResearchers = validResearchers.map((r) => ({
      ...r,
      schoolName: r.assignment === 'School' ? (r.schoolName || '').trim() : '',
      schoolId: r.assignment === 'School' ? r.schoolId.trim() : '',
      officeName: r.assignment === 'Office' ? (r.officeName || '').trim() : '',
    }));

    const prepared: ResearchPaper = {
      ...form,
      title: form.title.trim(),
      fundingAgency:
        form.fundingType === 'Others' ? form.fundingAgency.trim() : '',
      schoolDivisionOffice: form.schoolDivisionOffice.trim(),
      venue: form.schoolDivisionOffice.trim() || form.venue,
      researchers: sanitizedResearchers,
      authors: formatResearchersSummary(sanitizedResearchers),
      lastUpdated: today,
    };

    const nextPapers = isNew
      ? [prepared, ...initialPapers]
      : initialPapers.map((p) => (p.id === prepared.id ? prepared : p));

    try {
      const res = await fetch('/api/papers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          papers: nextPapers,
          action: isNew ? 'upload' : 'update',
        }),
      });

      if (!res.ok) {
        const data = (await res.json().catch(() => ({}))) as { error?: string };
        setError(data.error || 'Failed to save research paper.');
        setSaving(false);
        return;
      }

      router.push('/');
      router.refresh();
    } catch {
      setError('Network error while saving paper.');
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    setSaving(true);
    const nextPapers = initialPapers.filter((p) => p.id !== form.id);
    try {
      await fetch('/api/papers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ papers: nextPapers, action: 'update' }),
      });
      router.push('/');
      router.refresh();
    } catch {
      setError('Failed to delete paper.');
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f6f7fb]">
      <header className="border-b border-[#e6e9ef] bg-white">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-full border border-[#e6e9ef] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#323338] hover:bg-[#f6f7fb]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to Dashboard
            </Link>
            <div>
              <span className="font-mono text-[11px] font-semibold text-[#0047ab]">
                {isNew ? 'NEW RESEARCH PAPER' : form.id}
              </span>
              <h1 className="font-display text-lg font-bold text-[#181b34]">
                {isNew ? 'Add Research Paper' : 'Manage Research Paper'}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2 rounded-full border border-[#e6e9ef] bg-[#f8f9fc] px-3.5 py-1.5">
            <span className="text-xs font-semibold text-[#181b34]">
              {formatFullName(currentUser)} (@{currentUser.username})
            </span>
            {canUpload ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-[#e3fcef] px-2.5 py-0.5 text-[10px] font-semibold text-[#00854d]">
                <ShieldCheck className="h-3 w-3" />
                Designated Uploader
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 rounded-full bg-[#eceef5] px-2.5 py-0.5 text-[10px] font-semibold text-[#676879]">
                <Lock className="h-3 w-3" />
                View Only
              </span>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
        {isNew && !canUpload && (
          <div className="mb-6 flex items-center gap-2.5 rounded-2xl border border-[#fde4b4] bg-[#fff8eb] px-4 py-3 text-xs font-medium text-[#92400e]">
            <Lock className="h-4 w-4 shrink-0 text-[#fdab3d]" />
            <span>
              Your account is View Only. Only designated users can add new
              research papers.
            </span>
          </div>
        )}

        {error && (
          <div className="mb-6 rounded-xl border border-[#f9c6cf] bg-[#fde8ec] px-4 py-3 text-xs font-semibold text-[#c81e3a]">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <section className="rounded-2xl border border-[#e6e9ef] bg-white p-6 shadow-[0_4px_20px_rgba(24,24,56,0.04)]">
            <h2 className="font-display text-sm font-bold uppercase tracking-wider text-[#181b34]">
              Research Details
            </h2>
            <p className="mt-0.5 text-xs text-[#676879]">
              Enter the research title, funding source, and school division or
              office.
            </p>

            <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="mb-1.5 block text-xs font-semibold text-[#323338]">
                  Research Title *
                </label>
                <input
                  type="text"
                  required
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="Enter full research paper title"
                  className="w-full rounded-xl border border-[#e6e9ef] px-3.5 py-2.5 text-sm text-[#181b34] focus:border-[#0047ab] focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[#323338]">
                  Funding *
                </label>
                <select
                  value={form.fundingType}
                  onChange={(e) => {
                    const nextType = e.target.value as FundingType;
                    setForm({
                      ...form,
                      fundingType: nextType,
                      fundingAgency:
                        nextType === 'Others' ? form.fundingAgency : '',
                    });
                  }}
                  className="w-full rounded-xl border border-[#e6e9ef] bg-white px-3.5 py-2.5 text-sm text-[#181b34] focus:border-[#0047ab] focus:outline-none"
                >
                  {FUNDING_TYPES.map((ft) => (
                    <option key={ft} value={ft}>
                      {ft}
                    </option>
                  ))}
                </select>
              </div>

              {form.fundingType === 'Others' && (
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-[#323338]">
                    Funding Agency or Office *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.fundingAgency}
                    onChange={(e) =>
                      setForm({ ...form, fundingAgency: e.target.value })
                    }
                    placeholder="e.g., DOST, CHED, LGU, Private Partner"
                    className="w-full rounded-xl border border-[#e6e9ef] px-3.5 py-2.5 text-sm text-[#181b34] focus:border-[#0047ab] focus:outline-none"
                  />
                </div>
              )}

              <div className={form.fundingType === 'Others' ? 'sm:col-span-2' : ''}>
                <label className="mb-1.5 block text-xs font-semibold text-[#323338]">
                  School Division / Office *
                </label>
                <select
                  required
                  value={form.schoolDivisionOffice}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      schoolDivisionOffice: e.target.value,
                      venue: e.target.value,
                    })
                  }
                  className="w-full rounded-xl border border-[#e6e9ef] bg-white px-3.5 py-2.5 text-sm text-[#181b34] focus:border-[#0047ab] focus:outline-none"
                >
                  {form.schoolDivisionOffice &&
                    !SCHOOL_DIVISION_OFFICES.includes(
                      form.schoolDivisionOffice as (typeof SCHOOL_DIVISION_OFFICES)[number]
                    ) && (
                      <option value={form.schoolDivisionOffice}>
                        {form.schoolDivisionOffice}
                      </option>
                    )}
                  {SCHOOL_DIVISION_OFFICES.map((office) => (
                    <option key={office} value={office}>
                      {office}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[#323338]">
                  Research Category / Track
                </label>
                <input
                  type="text"
                  value={form.category}
                  onChange={(e) =>
                    setForm({ ...form, category: e.target.value })
                  }
                  placeholder="e.g., Teaching & Learning, Governance"
                  className="w-full rounded-xl border border-[#e6e9ef] px-3.5 py-2.5 text-sm text-[#181b34] focus:border-[#0047ab] focus:outline-none"
                />
              </div>
            </div>
          </section>

          <section className="rounded-2xl border border-[#e6e9ef] bg-white p-6 shadow-[0_4px_20px_rgba(24,24,56,0.04)]">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-sm font-bold uppercase tracking-wider text-[#181b34]">
                  Researchers ({form.researchers.length})
                </h2>
                <p className="mt-0.5 text-xs text-[#676879]">
                  Add one or more researchers with their assignment (School or
                  Office). School assignment requires Name of School and School
                  ID; Office assignment requires Name of Office.
                </p>
              </div>
              <button
                type="button"
                onClick={handleAddResearcherLine}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#bdd4f8] bg-[#e8f0fe] px-3.5 py-2 text-xs font-semibold text-[#0047ab] hover:bg-[#d2e3fc]"
              >
                <UserPlus className="h-3.5 w-3.5" />
                Add Another Line
              </button>
            </div>

            <div className="mt-5 space-y-4">
              {form.researchers.map((researcher, idx) => (
                <div
                  key={researcher.id}
                  className="rounded-2xl border border-[#e6e9ef] bg-[#f8f9fc] p-4"
                >
                  <div className="mb-3 flex items-center justify-between">
                    <span className="text-xs font-bold text-[#181b34]">
                      Researcher #{idx + 1}
                    </span>
                    {form.researchers.length > 1 && (
                      <button
                        type="button"
                        onClick={() => handleRemoveResearcherLine(idx)}
                        className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium text-[#df2f4a] hover:bg-[#fde8ec]"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Remove
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                    <div>
                      <label className="mb-1 block text-[11px] font-semibold text-[#676879]">
                        Lastname *
                      </label>
                      <input
                        type="text"
                        required
                        value={researcher.lastname}
                        onChange={(e) =>
                          handleResearcherChange(idx, {
                            lastname: e.target.value,
                          })
                        }
                        placeholder="Dela Cruz"
                        className="w-full rounded-xl border border-[#e6e9ef] bg-white px-3 py-2 text-xs text-[#181b34] focus:border-[#0047ab] focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="mb-1 block text-[11px] font-semibold text-[#676879]">
                        Firstname *
                      </label>
                      <input
                        type="text"
                        required
                        value={researcher.firstname}
                        onChange={(e) =>
                          handleResearcherChange(idx, {
                            firstname: e.target.value,
                          })
                        }
                        placeholder="Juan"
                        className="w-full rounded-xl border border-[#e6e9ef] bg-white px-3 py-2 text-xs text-[#181b34] focus:border-[#0047ab] focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="mb-1 block text-[11px] font-semibold text-[#676879]">
                        Middlename
                      </label>
                      <input
                        type="text"
                        value={researcher.middlename}
                        onChange={(e) =>
                          handleResearcherChange(idx, {
                            middlename: e.target.value,
                          })
                        }
                        placeholder="R."
                        className="w-full rounded-xl border border-[#e6e9ef] bg-white px-3 py-2 text-xs text-[#181b34] focus:border-[#0047ab] focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="mb-1 block text-[11px] font-semibold text-[#676879]">
                        Researcher Assignment *
                      </label>
                      <div className="flex gap-2">
                        {RESEARCHER_ASSIGNMENTS.map((assign) => {
                          const selected = researcher.assignment === assign;
                          return (
                            <button
                              key={assign}
                              type="button"
                              onClick={() =>
                                handleResearcherChange(idx, {
                                  assignment: assign as ResearcherAssignment,
                                })
                              }
                              className={`flex flex-1 items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition-colors ${
                                selected
                                  ? 'border-[#0047ab] bg-[#e8f0fe] text-[#0047ab]'
                                  : 'border-[#e6e9ef] bg-white text-[#676879] hover:bg-[#f6f7fb]'
                              }`}
                            >
                              {assign === 'School' ? (
                                <School className="h-3.5 w-3.5" />
                              ) : (
                                <Building2 className="h-3.5 w-3.5" />
                              )}
                              {assign}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {researcher.assignment === 'School' ? (
                      <>
                        <div>
                          <label className="mb-1 block text-[11px] font-semibold text-[#676879]">
                            Name of School *
                          </label>
                          <input
                            type="text"
                            required
                            value={researcher.schoolName || ''}
                            onChange={(e) =>
                              handleResearcherChange(idx, {
                                schoolName: e.target.value,
                              })
                            }
                            placeholder="e.g., Cebu City National Science High School"
                            className="w-full rounded-xl border border-[#e6e9ef] bg-white px-3 py-2 text-xs text-[#181b34] focus:border-[#0047ab] focus:outline-none"
                          />
                        </div>
                        <div>
                          <label className="mb-1 block text-[11px] font-semibold text-[#676879]">
                            School ID *
                          </label>
                          <input
                            type="text"
                            required
                            value={researcher.schoolId}
                            onChange={(e) =>
                              handleResearcherChange(idx, {
                                schoolId: e.target.value,
                              })
                            }
                            placeholder="e.g., 303145 (6-digit DepEd School ID)"
                            className="w-full rounded-xl border border-[#e6e9ef] bg-white px-3 py-2 text-xs text-[#181b34] focus:border-[#0047ab] focus:outline-none"
                          />
                        </div>
                      </>
                    ) : (
                      <div className="sm:col-span-2">
                        <label className="mb-1 block text-[11px] font-semibold text-[#676879]">
                          Name of Office *
                        </label>
                        <input
                          type="text"
                          required
                          value={researcher.officeName || ''}
                          onChange={(e) =>
                            handleResearcherChange(idx, {
                              officeName: e.target.value,
                            })
                          }
                          placeholder="e.g., Curriculum Implementation Division (CID)"
                          className="w-full rounded-xl border border-[#e6e9ef] bg-white px-3 py-2 text-xs text-[#181b34] focus:border-[#0047ab] focus:outline-none"
                        />
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="rounded-2xl border border-[#e6e9ef] bg-white p-6 shadow-[0_4px_20px_rgba(24,24,56,0.04)]">
            <h2 className="font-display text-sm font-bold uppercase tracking-wider text-[#181b34]">
              Progress Stage & Milestones (0–5)
            </h2>
            <p className="mt-0.5 text-xs text-[#676879]">
              Track liquidation, dissemination, utilization, and SieteSuri
              archival status.
            </p>

            <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="mb-1.5 block text-xs font-semibold text-[#323338]">
                  Progress Stage
                </label>
                <select
                  value={form.stage}
                  onChange={(e) => {
                    const nextStage = e.target.value as ResearchStage;
                    setForm({
                      ...form,
                      stage: nextStage,
                      progress: STAGE_META[nextStage].defaultProgress,
                      status:
                        nextStage === RESEARCH_STAGES[5]
                          ? 'Completed'
                          : form.status === 'Completed'
                          ? 'On Track'
                          : form.status,
                    });
                  }}
                  className="w-full rounded-xl border border-[#e6e9ef] bg-white px-3.5 py-2.5 text-sm text-[#181b34] focus:border-[#0047ab] focus:outline-none"
                >
                  {RESEARCH_STAGES.map((stage) => (
                    <option key={stage} value={stage}>
                      {STAGE_META[stage].code} — {stage}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[#323338]">
                  Status
                </label>
                <select
                  value={form.status}
                  onChange={(e) =>
                    setForm({ ...form, status: e.target.value as PaperStatus })
                  }
                  className="w-full rounded-xl border border-[#e6e9ef] bg-white px-3.5 py-2.5 text-sm text-[#181b34] focus:border-[#0047ab] focus:outline-none"
                >
                  {PAPER_STATUSES.map((status) => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[#323338]">
                  Priority & Target Date
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <select
                    value={form.priority}
                    onChange={(e) =>
                      setForm({ ...form, priority: e.target.value as Priority })
                    }
                    className="rounded-xl border border-[#e6e9ef] bg-white px-3 py-2.5 text-sm text-[#181b34] focus:border-[#0047ab] focus:outline-none"
                  >
                    {PRIORITIES.map((p) => (
                      <option key={p} value={p}>
                        {p}
                      </option>
                    ))}
                  </select>
                  <input
                    type="date"
                    value={form.targetDate}
                    onChange={(e) =>
                      setForm({ ...form, targetDate: e.target.value })
                    }
                    className="rounded-xl border border-[#e6e9ef] px-3 py-2.5 text-sm text-[#181b34] focus:border-[#0047ab] focus:outline-none"
                  />
                </div>
              </div>

              <div className="sm:col-span-2">
                <div className="mb-1.5 flex items-center justify-between">
                  <label className="text-xs font-semibold text-[#323338]">
                    Completion Progress
                  </label>
                  <span className="text-xs font-bold tabular-nums text-[#0047ab]">
                    {form.progress}%
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={form.progress}
                  onChange={(e) =>
                    setForm({ ...form, progress: Number(e.target.value) })
                  }
                  className="h-2 w-full cursor-pointer accent-[#0047ab]"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="mb-2 block text-xs font-semibold text-[#323338]">
                  Stage Milestones (click to toggle & sync %)
                </label>
                <div className="grid grid-cols-1 gap-2 rounded-2xl border border-[#e6e9ef] bg-[#f8f9fc] p-3">
                  {form.milestones.map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => toggleMilestone(m.id)}
                      className={`flex items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs transition-colors ${
                        m.done
                          ? 'bg-[#e3fcef] text-[#00854d]'
                          : 'bg-white text-[#323338] hover:bg-[#f0f2f8]'
                      }`}
                    >
                      {m.done ? (
                        <CheckSquare className="h-4 w-4 shrink-0 text-[#00c875]" />
                      ) : (
                        <Square className="h-4 w-4 shrink-0 text-[#9699a6]" />
                      )}
                      <span className={m.done ? 'line-through opacity-80' : ''}>
                        {m.label}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="sm:col-span-2">
                <label className="mb-1.5 block text-xs font-semibold text-[#323338]">
                  Progress Notes & Remarks
                </label>
                <textarea
                  rows={3}
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                  placeholder="Liquidation notes, SLAC/SDO Congress dates, SIP/AIP adoption details..."
                  className="w-full rounded-xl border border-[#e6e9ef] px-3.5 py-2.5 text-sm text-[#181b34] focus:border-[#0047ab] focus:outline-none"
                />
              </div>
            </div>
          </section>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
            {!isNew ? (
              confirmDelete ? (
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold text-[#df2f4a]">
                    Delete {form.id}?
                  </span>
                  <button
                    type="button"
                    onClick={handleDelete}
                    disabled={saving}
                    className="rounded-full bg-[#df2f4a] px-4 py-2 text-xs font-semibold text-white hover:bg-[#c81e3a]"
                  >
                    Confirm Delete
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmDelete(false)}
                    className="rounded-full px-3 py-2 text-xs text-[#676879] hover:bg-[#e6e9ef]"
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmDelete(true)}
                  className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold text-[#df2f4a] hover:bg-[#fde8ec]"
                >
                  <Trash2 className="h-4 w-4" />
                  Delete Paper
                </button>
              )
            ) : (
              <div />
            )}

            <div className="flex items-center gap-3">
              <Link
                href="/"
                className="rounded-full border border-[#e6e9ef] bg-white px-4 py-2.5 text-xs font-semibold text-[#323338] hover:bg-[#f6f7fb]"
              >
                Cancel
              </Link>
              <button
                type="submit"
                disabled={saving || (isNew && !canUpload)}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#0047ab] px-5 py-2.5 text-xs font-semibold text-white shadow-[0_6px_16px_rgba(0,71,171,0.28)] hover:bg-[#003888] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isNew ? (
                  <Plus className="h-4 w-4" />
                ) : (
                  <Save className="h-4 w-4" />
                )}
                {saving
                  ? 'Saving...'
                  : isNew
                  ? 'Save Research Paper'
                  : 'Save Changes'}
              </button>
            </div>
          </div>
        </form>
      </main>
    </div>
  );
}
