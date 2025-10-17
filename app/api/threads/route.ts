import { NextRequest, NextResponse } from 'next/server';
import { ThreadStorage } from '@/lib/thread-storage';

// GET /api/threads - Get all threads
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const includeArchived = searchParams.get('includeArchived') === 'true';

    const threads = ThreadStorage.getAllThreads();

    // Filter out archived threads unless requested
    const filteredThreads = includeArchived
      ? threads
      : threads.filter(thread => !thread.isArchived);

    return NextResponse.json({
      threads: filteredThreads,
      total: filteredThreads.length
    });
  } catch (error) {
    console.error('Failed to fetch threads:', error);
    return NextResponse.json(
      { error: 'Failed to fetch threads' },
      { status: 500 }
    );
  }
}

// POST /api/threads - Create a new thread
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { title } = body;

    const newThread = ThreadStorage.createNewThread(title);

    // Save the thread
    ThreadStorage.saveThread(newThread);

    return NextResponse.json(newThread, { status: 201 });
  } catch (error) {
    console.error('Failed to create thread:', error);
    return NextResponse.json(
      { error: 'Failed to create thread' },
      { status: 500 }
    );
  }
}
