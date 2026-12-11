import { NextRequest, NextResponse } from 'next/server';
import { getAuthenticatedUser } from '@/lib/auth';
import { readPapers, writePapers } from '@/lib/store';
import { ResearchPaper } from '@/types/paper';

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

    if (body.action === 'upload' && !user.canUpload) {
      return NextResponse.json(
        {
          error:
            'Access denied: only designated users are permitted to upload research papers.',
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
