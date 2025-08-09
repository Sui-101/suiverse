import { NextResponse } from 'next/server';
import { certificationStats, getOverallStats, getCategoryStats } from '@/app/api/mock/data/certificationStats';

export async function GET(request: Request) {
  // Simulate API delay
  await new Promise(resolve => setTimeout(resolve, 100));

  const { searchParams } = new URL(request.url);
  const category = searchParams.get('category');

  try {
    if (category) {
      // Return specific category stats
      const stats = getCategoryStats(category);
      if (!stats) {
        return NextResponse.json(
          { error: 'Category not found' },
          { status: 404 }
        );
      }
      return NextResponse.json({
        success: true,
        data: stats
      });
    }

    // Return overall stats with category breakdown
    return NextResponse.json({
      success: true,
      data: {
        overall: getOverallStats(),
        categories: certificationStats.categories,
        leaderboard: certificationStats.leaderboard.slice(0, 3), // Top 3
        recentActivity: certificationStats.recentAttempts.slice(0, 3) // Last 3 attempts
      }
    });
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to fetch certification stats' },
      { status: 500 }
    );
  }
}