import { NextRequest, NextResponse } from 'next/server';
import { ThreadStorage } from '@/lib/thread-storage';

// GET /api/threads/[id] - Get a specific thread
export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const params = await context.params;
    const { id } = params;
    const threads = ThreadStorage.getAllThreads();
    const thread = threads.find(t => t.id === id);

    if (!thread) {
      return NextResponse.json(
        { error: 'Thread not found' },
        { status: 404 }
      );
    }

    return NextResponse.json(thread);
  } catch (error) {
    console.error('Failed to fetch thread:', error);
    return NextResponse.json(
      { error: 'Failed to fetch thread' },
      { status: 500 }
    );
  }
}

// PUT /api/threads/[id] - Update a thread
export async function PUT(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const params = await context.params;
    const { id } = params;
    const threads = ThreadStorage.getAllThreads();
    const threadIndex = threads.findIndex(t => t.id === id);

    if (threadIndex === -1) {
      return NextResponse.json(
        { error: 'Thread not found' },
        { status: 404 }
      );
    }

    const updates = await request.json();
    const updatedThread = {
      ...threads[threadIndex],
      ...updates,
      updatedAt: new Date().toISOString()
    };

    ThreadStorage.saveThread(updatedThread);

    return NextResponse.json(updatedThread);
  } catch (error) {
    console.error('Failed to update thread:', error);
    return NextResponse.json(
      { error: 'Failed to update thread' },
      { status: 500 }
    );
  }
}

// DELETE /api/threads/[id] - Delete a thread
export async function DELETE(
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

    ThreadStorage.deleteThread(id);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Failed to delete thread:', error);
    return NextResponse.json(
      { error: 'Failed to delete thread' },
      { status: 500 }
    );
  }
}
