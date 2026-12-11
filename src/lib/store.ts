import { promises as fs } from 'fs';
import path from 'path';
import {
  DEFAULT_MILESTONE_LABELS,
  FundingType,
  Milestone,
  PaperStatus,
  Priority,
  RESEARCH_STAGES,
  ResearchPaper,
  ResearchStage,
  Researcher,
} from '@/types/paper';
import { SystemUser, UserRole, normalizeUserRole } from '@/types/user';
import { isSupabaseConfigured, supabaseRequest } from '@/lib/supabase';

const PAPERS_FILE = path.join(process.cwd(), 'data', 'papers.json');
const USERS_FILE = path.join(process.cwd(), 'data', 'users.json');

function buildMilestones(completedCount: number) {
  return DEFAULT_MILESTONE_LABELS.map((label, idx) => ({
    id: `m-${idx + 1}`,
    label,
    done: idx < completedCount,
  }));
}

const SEED_USERS: SystemUser[] = [
  {
    username: 'habasa',
    password: 'tmp12345',
    email: 'h.abasa@research.gov.ph',
    officeDivision: 'Regional Office',
    firstname: 'Hannah',
    lastname: 'Abasa',
    middlename: 'M.',
    role: 'Admin',
    canUpload: true,
  },
  {
    username: 'msantos',
    password: 'tmp12345',
    email: 'm.santos@research.gov.ph',
    officeDivision: 'Cebu City',
    firstname: 'Miguel',
    lastname: 'Santos',
    middlename: 'R.',
    role: 'Manager',
    canUpload: true,
  },
  {
    username: 'lreyes',
    password: 'tmp12345',
    email: 'l.reyes@research.gov.ph',
    officeDivision: 'Environmental Monitoring Unit',
    firstname: 'Lucia',
    lastname: 'Reyes',
    middlename: 'D.',
    role: 'Viewer',
    canUpload: false,
  },
  {
    username: 'ktan',
    password: 'tmp12345',
    email: 'k.tan@research.gov.ph',
    officeDivision: 'Cybersecurity & Systems Division',
    firstname: 'Kevin',
    lastname: 'Tan',
    middlename: 'L.',
    role: 'Viewer',
    canUpload: false,
  },
];

const SEED_PAPERS: ResearchPaper[] = [
  {
    id: 'RP-2026-001',
    title: 'Adaptive Federated Learning for Low-Resource Edge IoT Networks',
    fundingType: 'BERF',
    fundingAgency: '',
    schoolDivisionOffice: 'Cebu City',
    researchers: [
      {
        id: 'res-1',
        lastname: 'Abasa',
        firstname: 'Hannah',
        middlename: 'M.',
        assignment: 'Office',
        officeName: 'Policy, Planning & Research Division',
        schoolId: '',
      },
      {
        id: 'res-2',
        lastname: 'Santos',
        firstname: 'Miguel',
        middlename: 'R.',
        assignment: 'School',
        schoolName: 'Cebu City National Science High School',
        schoolId: '303145',
      },
    ],
    authors: 'Abasa, Hannah M.; Santos, Miguel R.',
    category: 'Machine Learning',
    venue: 'Cebu City',
    stage: RESEARCH_STAGES[3],
    progress: 60,
    status: 'On Track',
    priority: 'High',
    targetDate: '2026-12-20',
    lastUpdated: '2026-12-10',
    notes: 'Presented during SDO Congress parallel session.',
    milestones: buildMilestones(3),
  },
  {
    id: 'RP-2026-002',
    title: 'Urban Heat Island Mitigation Using Satellite Thermal Imagery in Cebu',
    fundingType: 'Non BERF',
    fundingAgency: '',
    schoolDivisionOffice: 'Cebu City',
    researchers: [
      {
        id: 'res-1',
        lastname: 'Reyes',
        firstname: 'Lucia',
        middlename: 'D.',
        assignment: 'Office',
        officeName: 'School Governance & Operations Division',
        schoolId: '',
      },
    ],
    authors: 'Reyes, Lucia D.',
    category: 'Environmental Science',
    venue: 'Cebu City',
    stage: RESEARCH_STAGES[2],
    progress: 40,
    status: 'On Track',
    priority: 'High',
    targetDate: '2027-01-15',
    lastUpdated: '2026-12-09',
    notes: 'Completed report and last tranche liquidation submitted.',
    milestones: buildMilestones(2),
  },
  {
    id: 'RP-2026-003',
    title: 'Zero-Knowledge Proofs for Privacy-Preserving Academic Credentialing',
    fundingType: 'Others',
    fundingAgency: 'DOST-PCIEERD',
    schoolDivisionOffice: 'Mandaue City',
    researchers: [
      {
        id: 'res-1',
        lastname: 'Tan',
        firstname: 'Kevin',
        middlename: 'L.',
        assignment: 'School',
        schoolName: 'Mandaue City Comprehensive National High School',
        schoolId: '303210',
      },
    ],
    authors: 'Tan, Kevin L.',
    category: 'Cybersecurity',
    venue: 'Mandaue City',
    stage: RESEARCH_STAGES[1],
    progress: 20,
    status: 'At Risk',
    priority: 'Medium',
    targetDate: '2027-01-05',
    lastUpdated: '2026-12-04',
    notes: 'First tranche liquidation under accounting review.',
    milestones: buildMilestones(1),
  },
  {
    id: 'RP-2026-004',
    title: 'Multilingual Cebuano-English Code-Switched Sentiment Analysis',
    fundingType: 'BERF',
    fundingAgency: '',
    schoolDivisionOffice: 'Cebu City',
    researchers: [
      {
        id: 'res-1',
        lastname: 'Bautista',
        firstname: 'Ana',
        middlename: 'C.',
        assignment: 'School',
        schoolName: 'Abellana National School',
        schoolId: '303112',
      },
    ],
    authors: 'Bautista, Ana C.',
    category: 'Natural Language Processing',
    venue: 'Cebu City',
    stage: RESEARCH_STAGES[4],
    progress: 80,
    status: 'On Track',
    priority: 'High',
    targetDate: '2026-12-28',
    lastUpdated: '2026-12-10',
    notes: 'Adopted in division SIP and reading intervention program.',
    milestones: buildMilestones(4),
  },
  {
    id: 'RP-2026-005',
    title: 'Solar Microgrid Load Forecasting with Physics-Informed Neural Networks',
    fundingType: 'Others',
    fundingAgency: 'CHED Research Grant',
    schoolDivisionOffice: 'Lapu-lapu City',
    researchers: [
      {
        id: 'res-1',
        lastname: 'Dela Cruz',
        firstname: 'Ramon',
        middlename: 'S.',
        assignment: 'Office',
        officeName: 'Curriculum Implementation Division',
        schoolId: '',
      },
    ],
    authors: 'Dela Cruz, Ramon S.',
    category: 'Renewable Energy',
    venue: 'Lapu-lapu City',
    stage: RESEARCH_STAGES[5],
    progress: 100,
    status: 'Completed',
    priority: 'High',
    targetDate: '2026-12-18',
    lastUpdated: '2026-12-11',
    notes: 'Archived in SieteSuri Compendium and e-Saliksik.',
    milestones: buildMilestones(5),
  },
  {
    id: 'RP-2026-006',
    title: 'Blockchain-Based Supply Chain Traceability for Philippine Agriculture',
    fundingType: 'Non BERF',
    fundingAgency: '',
    schoolDivisionOffice: 'Cebu Province',
    researchers: [
      {
        id: 'res-1',
        lastname: 'Gomez',
        firstname: 'Marco',
        middlename: 'E.',
        assignment: 'School',
        schoolName: 'Talisay City Science High School',
        schoolId: '303305',
      },
    ],
    authors: 'Gomez, Marco E.',
    category: 'Information Systems',
    venue: 'Cebu Province',
    stage: RESEARCH_STAGES[0],
    progress: 0,
    status: 'Delayed',
    priority: 'Medium',
    targetDate: '2026-12-15',
    lastUpdated: '2026-11-28',
    notes: 'Awaiting initial proposal and first tranche submission.',
    milestones: buildMilestones(0),
  },
];

interface SupabasePaperRow {
  id: string;
  title: string;
  funding_type: string;
  funding_agency: string;
  school_division_office: string;
  researchers: Researcher[];
  authors: string;
  category: string;
  venue: string;
  stage: string;
  progress: number;
  status: string;
  priority: string;
  target_date: string;
  last_updated: string;
  notes: string;
  milestones: Milestone[];
}

interface SupabaseUserRow {
  username: string;
  password: string;
  email: string;
  office_division: string;
  firstname: string;
  lastname: string;
  middlename: string;
  role?: string | null;
  can_upload: boolean;
}

function fromPaperRow(row: SupabasePaperRow): ResearchPaper {
  return {
    id: row.id,
    title: row.title,
    fundingType: (row.funding_type || 'BERF') as FundingType,
    fundingAgency: row.funding_agency || '',
    schoolDivisionOffice: row.school_division_office || 'Cebu City',
    researchers: Array.isArray(row.researchers) ? row.researchers : [],
    authors: row.authors || '',
    category: row.category || '',
    venue: row.venue || '',
    stage: (row.stage || RESEARCH_STAGES[0]) as ResearchStage,
    progress: Number(row.progress) || 0,
    status: (row.status || 'On Track') as PaperStatus,
    priority: (row.priority || 'Medium') as Priority,
    targetDate: row.target_date || '',
    lastUpdated: row.last_updated || '',
    notes: row.notes || '',
    milestones: Array.isArray(row.milestones)
      ? row.milestones
      : buildMilestones(0),
  };
}

function toPaperRow(paper: ResearchPaper): SupabasePaperRow {
  return {
    id: paper.id,
    title: paper.title,
    funding_type: paper.fundingType,
    funding_agency: paper.fundingAgency || '',
    school_division_office: paper.schoolDivisionOffice || '',
    researchers: paper.researchers || [],
    authors: paper.authors || '',
    category: paper.category || '',
    venue: paper.venue || '',
    stage: paper.stage,
    progress: paper.progress,
    status: paper.status,
    priority: paper.priority,
    target_date: paper.targetDate || '',
    last_updated: paper.lastUpdated || '',
    notes: paper.notes || '',
    milestones: paper.milestones || [],
  };
}

function fromUserRow(row: SupabaseUserRow): SystemUser {
  const role: UserRole = normalizeUserRole(
    row.role,
    row.can_upload,
    row.username
  );
  return {
    username: row.username,
    password: row.password,
    email: row.email || '',
    officeDivision: row.office_division || 'General Office',
    firstname: row.firstname || '',
    lastname: row.lastname || '',
    middlename: row.middlename || '',
    role,
    canUpload: role === 'Admin' || role === 'Manager',
  };
}

function toUserRow(user: SystemUser, includeRole = true): SupabaseUserRow {
  const role = normalizeUserRole(user.role, user.canUpload, user.username);
  const row: SupabaseUserRow = {
    username: user.username,
    password: user.password,
    email: user.email || '',
    office_division: user.officeDivision || 'General Office',
    firstname: user.firstname || '',
    lastname: user.lastname || '',
    middlename: user.middlename || '',
    can_upload: role === 'Admin' || role === 'Manager',
  };
  if (includeRole) {
    row.role = role;
  }
  return row;
}

export async function readPapers(): Promise<ResearchPaper[]> {
  if (isSupabaseConfigured()) {
    try {
      const rows = await supabaseRequest<SupabasePaperRow[]>(
        'papers?select=*&order=id.asc'
      );
      if (!rows || rows.length === 0) {
        try {
          await writePapers(SEED_PAPERS);
        } catch (seedErr) {
          console.error('[store] Supabase seed papers failed:', seedErr);
        }
        return SEED_PAPERS;
      }
      return rows.map(fromPaperRow);
    } catch (err) {
      console.error('[store] Supabase readPapers failed, falling back:', err);
    }
  }

  try {
    const raw = await fs.readFile(PAPERS_FILE, 'utf-8');
    const parsed = JSON.parse(raw) as ResearchPaper[];
    return Array.isArray(parsed) ? parsed : SEED_PAPERS;
  } catch {
    return SEED_PAPERS;
  }
}

export async function writePapers(papers: ResearchPaper[]): Promise<void> {
  const uniquePapers = Array.from(
    new Map(papers.map((p) => [p.id.trim(), p])).values()
  );
  if (isSupabaseConfigured()) {
    if (uniquePapers.length > 0) {
      await supabaseRequest<SupabasePaperRow[]>('papers?on_conflict=id', {
        method: 'POST',
        headers: {
          Prefer: 'resolution=merge-duplicates,return=minimal',
        },
        body: JSON.stringify(uniquePapers.map(toPaperRow)),
      });

      const keepIds = uniquePapers
        .map((p) => `"${p.id.replace(/"/g, '')}"`)
        .join(',');
      await supabaseRequest<void>(`papers?id=not.in.(${keepIds})`, {
        method: 'DELETE',
      });
    } else {
      await supabaseRequest<void>('papers?id=neq.__none__', {
        method: 'DELETE',
      });
    }
    return;
  }

  try {
    await fs.mkdir(path.dirname(PAPERS_FILE), { recursive: true });
    await fs.writeFile(PAPERS_FILE, JSON.stringify(papers, null, 2), 'utf-8');
  } catch (err) {
    const code = (err as NodeJS.ErrnoException)?.code;
    if (code === 'EROFS' || code === 'EACCES') {
      await fs.writeFile(
        path.join('/tmp', 'sietecom-papers.json'),
        JSON.stringify(papers, null, 2),
        'utf-8'
      );
    } else {
      throw err;
    }
  }
}

export async function readUsers(): Promise<SystemUser[]> {
  if (isSupabaseConfigured()) {
    try {
      const rows = await supabaseRequest<SupabaseUserRow[]>(
        'users?select=*&order=username.asc'
      );
      if (!rows || rows.length === 0) {
        try {
          await writeUsers(SEED_USERS);
        } catch (seedErr) {
          console.error('[store] Supabase seed users failed:', seedErr);
        }
        return SEED_USERS;
      }
      return rows.map(fromUserRow);
    } catch (err) {
      console.error('[store] Supabase readUsers failed, falling back:', err);
    }
  }

  try {
    const raw = await fs.readFile(USERS_FILE, 'utf-8');
    const parsed = JSON.parse(raw) as SystemUser[];
    if (!Array.isArray(parsed)) return SEED_USERS;
    return parsed.map((u) => {
      const role = normalizeUserRole(u.role, u.canUpload, u.username);
      return {
        ...u,
        role,
        canUpload: role === 'Admin' || role === 'Manager',
      };
    });
  } catch {
    return SEED_USERS;
  }
}

export async function writeUsers(users: SystemUser[]): Promise<void> {
  const uniqueUsers = Array.from(
    new Map(users.map((u) => [u.username.trim().toLowerCase(), u])).values()
  );
  if (isSupabaseConfigured()) {
    if (uniqueUsers.length > 0) {
      try {
        await supabaseRequest<SupabaseUserRow[]>('users?on_conflict=username', {
          method: 'POST',
          headers: {
            Prefer: 'resolution=merge-duplicates,return=minimal',
          },
          body: JSON.stringify(uniqueUsers.map((u) => toUserRow(u, true))),
        });
      } catch (err) {
        const msg = err instanceof Error ? err.message : '';
        if (msg.includes("'role' column") || msg.includes('column "role"')) {
          await supabaseRequest<SupabaseUserRow[]>(
            'users?on_conflict=username',
            {
              method: 'POST',
              headers: {
                Prefer: 'resolution=merge-duplicates,return=minimal',
              },
              body: JSON.stringify(uniqueUsers.map((u) => toUserRow(u, false))),
            }
          );
        } else {
          throw err;
        }
      }

      const keepUsernames = uniqueUsers
        .map((u) => `"${u.username.replace(/"/g, '')}"`)
        .join(',');
      await supabaseRequest<void>(`users?username=not.in.(${keepUsernames})`, {
        method: 'DELETE',
      });
    }
    return;
  }

  try {
    await fs.mkdir(path.dirname(USERS_FILE), { recursive: true });
    await fs.writeFile(USERS_FILE, JSON.stringify(users, null, 2), 'utf-8');
  } catch (err) {
    const code = (err as NodeJS.ErrnoException)?.code;
    if (code === 'EROFS' || code === 'EACCES') {
      await fs.writeFile(
        path.join('/tmp', 'sietecom-users.json'),
        JSON.stringify(users, null, 2),
        'utf-8'
      );
    } else {
      throw err;
    }
  }
}
