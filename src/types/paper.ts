export const RESEARCH_STAGES = [
  'No Submission',
  'Submitted Progress Report, First Tranche Liquidation',
  'Submitted Completed Report and Last Tranche Liquidation',
  'Disseminated : SLAC Session, Inset, SDO Congress',
  'Utilized, AIP, SIP, DEDP, REDP, Process Improvement and Program Development',
  'Archives - SieteSuri (Abstract, Bulletin, Compendium, Digest, e-Saliksik)',
] as const;

export type ResearchStage = (typeof RESEARCH_STAGES)[number];

export const STAGE_META: Record<
  ResearchStage,
  { code: number; shortLabel: string; defaultProgress: number }
> = {
  'No Submission': {
    code: 0,
    shortLabel: '0 · No Submission',
    defaultProgress: 0,
  },
  'Submitted Progress Report, First Tranche Liquidation': {
    code: 1,
    shortLabel: '1 · Progress Report & 1st Tranche',
    defaultProgress: 20,
  },
  'Submitted Completed Report and Last Tranche Liquidation': {
    code: 2,
    shortLabel: '2 · Completed Report & Last Tranche',
    defaultProgress: 40,
  },
  'Disseminated : SLAC Session, Inset, SDO Congress': {
    code: 3,
    shortLabel: '3 · Disseminated (SLAC/Inset/SDO)',
    defaultProgress: 60,
  },
  'Utilized, AIP, SIP, DEDP, REDP, Process Improvement and Program Development': {
    code: 4,
    shortLabel: '4 · Utilized (AIP/SIP/DEDP/REDP)',
    defaultProgress: 80,
  },
  'Archives - SieteSuri (Abstract, Bulletin, Compendium, Digest, e-Saliksik)': {
    code: 5,
    shortLabel: '5 · Archives - SieteSuri',
    defaultProgress: 100,
  },
};

export const FUNDING_TYPES = ['BERF', 'Non BERF', 'Others'] as const;
export type FundingType = (typeof FUNDING_TYPES)[number];

export const SCHOOL_DIVISION_OFFICES = [
  'Regional Office',
  'Bogo City',
  'Bohol',
  'Carcar City',
  'Cebu City',
  'Cebu Province',
  'City of Naga',
  'Danao City',
  'Lapu-lapu City',
  'Mandaue City',
  'Tagbilaran City',
  'Toledo City',
] as const;

export type SchoolDivisionOffice = (typeof SCHOOL_DIVISION_OFFICES)[number];

export const RESEARCHER_ASSIGNMENTS = ['School', 'Office'] as const;
export type ResearcherAssignment = (typeof RESEARCHER_ASSIGNMENTS)[number];

export interface Researcher {
  id: string;
  lastname: string;
  firstname: string;
  middlename: string;
  assignment: ResearcherAssignment;
  schoolName?: string;
  schoolId: string;
  officeName?: string;
}

export const PAPER_STATUSES = [
  'On Track',
  'At Risk',
  'Delayed',
  'Completed',
] as const;

export type PaperStatus = (typeof PAPER_STATUSES)[number];

export const PRIORITIES = ['High', 'Medium', 'Low'] as const;

export type Priority = (typeof PRIORITIES)[number];

export interface Milestone {
  id: string;
  label: string;
  done: boolean;
}

export interface ResearchPaper {
  id: string;
  title: string;
  fundingType: FundingType;
  fundingAgency: string;
  schoolDivisionOffice: string;
  researchers: Researcher[];
  authors: string;
  category: string;
  venue: string;
  stage: ResearchStage;
  progress: number;
  status: PaperStatus;
  priority: Priority;
  targetDate: string;
  lastUpdated: string;
  notes: string;
  milestones: Milestone[];
}

export const DEFAULT_MILESTONE_LABELS = [
  '1. Submitted Progress Report, First Tranche Liquidation',
  '2. Submitted Completed Report and Last Tranche Liquidation',
  '3. Disseminated : SLAC Session, Inset, SDO Congress',
  '4. Utilized, AIP, SIP, DEDP, REDP, Process Improvement and Program Development',
  '5. Archives - SieteSuri (Abstract, Bulletin, Compendium, Digest, e-Saliksik)',
];

export function formatResearcherName(r: Researcher): string {
  const firstMid = [r.firstname, r.middlename].filter(Boolean).join(' ');
  if (r.lastname && firstMid) return `${r.lastname}, ${firstMid}`;
  return r.lastname || firstMid || 'Unnamed Researcher';
}

export function formatResearchersSummary(researchers: Researcher[]): string {
  if (!researchers || researchers.length === 0) return 'Unassigned';
  return researchers.map(formatResearcherName).join('; ');
}
