import { NextRequest, NextResponse } from 'next/server';
import { getAuthenticatedUser } from '@/lib/auth';
import { readPapers, writePapers } from '@/lib/store';
import { ResearchPaper } from '@/types/paper';
import { canUserAddPaper, canUserManagePaper } from '@/types/user';

export async function GET() {
  const user = await getAuthenticatedUser();
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const papers = await readPapers();
  return NextResponse.json({ papers });
}

export async function POST(request: NextRequest) {
  const user = await getAuthenticatedUser();
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = (await request.json()) as {
      papers?: ResearchPaper[];
      action?: 'upload' | 'update';
    };

    if (!canUserAddPaper(user)) {
      return NextResponse.json(
        {
          error:
            'Access denied: Viewer accounts have read-only access and cannot add or modify research papers.',
        },
        { status: 403 }
      );
    }

    if (!Array.isArray(body.papers)) {
      return NextResponse.json(
        { error: 'Provide a valid papers array.' },
        { status: 400 }
      );
    }

    if (user.role === 'Manager') {
      const existing = await readPapers();
      const existingMap = new Map(existing.map((p) => [p.id, p]));
      const incomingMap = new Map(body.papers.map((p) => [p.id, p]));

      for (const paper of body.papers) {
        const prev = existingMap.get(paper.id);
        const isAddedOrModified =
          !prev || JSON.stringify(prev) !== JSON.stringify(paper);
        if (isAddedOrModified && !canUserManagePaper(user, paper)) {
          return NextResponse.json(
            {
              error: `Access denied: Managers can only add or manage papers under ${user.officeDivision}.`,
            },
            { status: 403 }
          );
        }
      }

      for (const prev of existing) {
        if (!incomingMap.has(prev.id) && !canUserManagePaper(user, prev)) {
          return NextResponse.json(
            {
              error: `Access denied: Managers can only delete papers under ${user.officeDivision}.`,
            },
            { status: 403 }
          );
        }
      }
    }

    await writePapers(body.papers);
    return NextResponse.json({
      ok: true,
      count: body.papers.length,
      papers: body.papers,
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : 'Failed to save papers';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
