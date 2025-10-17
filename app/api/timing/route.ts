import { NextRequest, NextResponse } from 'next/server';
import { responseTimeTracker } from '@/lib/response-time-tracker';

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const timeRange = searchParams.get('timeRange') || '60'; // minutes, default 1 hour

  try {
    const timeRangeMinutes = parseInt(timeRange, 10);
    if (isNaN(timeRangeMinutes) || timeRangeMinutes <= 0) {
      return NextResponse.json(
        { error: 'Invalid timeRange parameter. Must be a positive number.' },
        { status: 400 }
      );
    }

    const stats = responseTimeTracker.getStats(timeRangeMinutes);
    const recentEntries = responseTimeTracker.getRecentEntries(100);

    return NextResponse.json({
      stats,
      recentEntries,
      timeRangeMinutes,
      totalEntries: recentEntries.length,
      generatedAt: new Date().toISOString(),
    });
  } catch (error) {
    console.error('Error retrieving timing statistics:', error);
    return NextResponse.json(
      { error: 'Failed to retrieve timing statistics' },
      { status: 500 }
    );
  }
}
