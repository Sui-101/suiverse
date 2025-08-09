import { NextResponse } from 'next/server';

// Mock data generator for platform statistics
export async function GET() {
  // Simulate some processing delay
  await new Promise(resolve => setTimeout(resolve, 300));

  // Generate realistic-looking stats for a demo site (much lower numbers)
  const baseStats = {
    articles: 12,
    users: 47,
    certifications: 3,
    projects: 8,
  };

  // Add some random variation to make it feel more dynamic
  const stats = {
    articles: baseStats.articles + Math.floor(Math.random() * 3),
    users: baseStats.users + Math.floor(Math.random() * 5),
    certifications: baseStats.certifications + Math.floor(Math.random() * 2),
    projects: baseStats.projects + Math.floor(Math.random() * 2),
    growth: {
      percentage: 8 + Math.floor(Math.random() * 7), // 8-15% growth for demo
      period: 'last week',
    },
    // Add more detailed stats
    details: {
      articles: {
        published: Math.floor(baseStats.articles * 0.75),
        draft: Math.floor(baseStats.articles * 0.25),
        pending: 1,
        todayCount: Math.floor(Math.random() * 2), // 0-1 new articles
      },
      users: {
        active: Math.floor(baseStats.users * 0.6),
        verified: Math.floor(baseStats.users * 0.4),
        premium: Math.floor(baseStats.users * 0.05),
        newToday: Math.floor(Math.random() * 3) + 1, // 1-3 new users
      },
      certifications: {
        completed: baseStats.certifications,
        inProgress: 1,
        passRate: 75 + Math.floor(Math.random() * 10), // 75-85% pass rate
      },
      projects: {
        active: Math.floor(baseStats.projects * 0.75),
        featured: Math.floor(baseStats.projects * 0.25),
        newThisWeek: Math.floor(Math.random() * 2), // 0-1 new projects
      },
    },
    // Time-based trends
    trends: {
      articles: generateTrend(7),
      users: generateTrend(7),
      certifications: generateTrend(7),
      projects: generateTrend(7),
    },
  };

  return NextResponse.json({
    success: true,
    data: stats,
    timestamp: new Date().toISOString(),
  });
}

// Helper function to generate trend data for demo site
function generateTrend(days: number): number[] {
  const trend: number[] = [];
  let base = 10; // Much lower base for demo
  
  for (let i = 0; i < days; i++) {
    // Add small variations for demo site
    const change = (Math.random() - 0.4) * 3; // Smaller changes
    base = Math.max(5, Math.min(20, base + change));
    trend.push(Math.floor(base));
  }
  
  return trend;
}