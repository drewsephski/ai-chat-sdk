import { NextRequest, NextResponse } from 'next/server';
import { ThreadStorage } from '@/lib/thread-storage';

// POST /api/threads/[id]/archive - Archive a thread
export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const params = await context.params;
    const { id } = params;

    // Check if thread exists
    const threads = ThreadStorage.getAllThreads();
    const threadExists = threads.some(t => t.id === id);

    if (!threadExists) {
      return NextResponse.json(
        { error: 'Thread not found' },
        { status: 404 }
      );
    }

    ThreadStorage.archiveThread(id, true);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Failed to archive thread:', error);
    return NextResponse.json(
      { error: 'Failed to archive thread' },
      { status: 500 }
    );
  }
}
