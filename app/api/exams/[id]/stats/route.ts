import { NextResponse } from 'next/server';
import { getExamStats, getUserRank, getTimePerformance, examStatistics } from '@/app/api/mock/data/examStats';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const examId = parseInt(id);
  
  // Simulate API delay
  await new Promise(resolve => setTimeout(resolve, 200));
  
  try {
    const stats = getExamStats(examId);
    
    // Get recent completions for this exam
    const recentCompletions = examStatistics.recentCompletions
      .filter(completion => {
        // Match exam name pattern - this is a simplified check
        if (examId <= 3 && completion.examName.includes('Mysticeti')) return true;
        if (examId >= 4 && examId <= 6 && completion.examName.includes('SuiPlay')) return true;
        if (examId >= 7 && examId <= 9 && completion.examName.includes('SIP')) return true;
        if (examId === 10 && completion.examName.includes('Master')) return true;
        return false;
      })
      .slice(0, 3);
    
    return NextResponse.json({
      success: true,
      data: {
        examStats: stats,
        globalStats: {
          totalAttempts: stats.totalAttempts,
          passRate: stats.passRate,
          avgScore: stats.avgScore,
          topScore: stats.topScore,
          recentAttempts: stats.recentAttempts
        },
        scoreDistribution: examStatistics.scoreDistribution,
        recentCompletions,
        comparison: {
          betterThanAverage: stats.avgScore,
          totalParticipants: stats.totalAttempts,
          difficulty: stats.difficulty
        }
      }
    });
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to fetch exam statistics' },
      { status: 500 }
    );
  }
}

// POST endpoint for calculating user performance
export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const examId = parseInt(id);
  
  try {
    const body = await request.json();
    const { score, timeSpent } = body;
    
    if (score === undefined || timeSpent === undefined) {
      return NextResponse.json(
        { error: 'Score and timeSpent are required' },
        { status: 400 }
      );
    }
    
    // Get user's rank and performance metrics
    const rankData = getUserRank(score, examId);
    const timePerformance = getTimePerformance(timeSpent, examId);
    const stats = getExamStats(examId);
    
    return NextResponse.json({
      success: true,
      data: {
        userPerformance: {
          score,
          timeSpent,
          rank: rankData.rank,
          percentile: rankData.percentile,
          betterThan: rankData.betterThan,
          timeSpeed: timePerformance.speed,
          timeComparison: timePerformance.comparison
        },
        examComparison: {
          avgScore: stats.avgScore,
          avgTime: stats.avgTimeMinutes * 60,
          topScore: stats.topScore,
          passRate: stats.passRate,
          totalAttempts: stats.totalAttempts
        },
        insights: {
          scoreInsight: score > stats.avgScore 
            ? `Your score is ${(score - stats.avgScore).toFixed(0)}% above average!` 
            : `You were ${(stats.avgScore - score).toFixed(0)}% below the average score`,
          timeInsight: `You completed the exam ${timePerformance.comparison} most users`,
          rankInsight: `You performed better than ${rankData.betterThan} out of ${stats.totalAttempts} participants`
        }
      }
    });
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to calculate performance' },
      { status: 500 }
    );
  }
}