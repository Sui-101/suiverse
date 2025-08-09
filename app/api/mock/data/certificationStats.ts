// Mock certification statistics with realistic numbers
export const certificationStats = {
  // Overall statistics
  overall: {
    activeLearners: 8,
    totalCertifications: 10,
    avgCompletionTime: '2-3 weeks',
    successRate: 75 // percentage
  },

  // Category-specific statistics
  categories: {
    mysticeti: {
      learners: 5,
      completions: 2,
      avgTime: '3-4 weeks',
      difficulty: 'Advanced',
      activeNow: 3,
      successRate: 60
    },
    suiplay: {
      learners: 8,
      completions: 4,
      avgTime: '2-3 weeks',
      difficulty: 'Intermediate',
      activeNow: 4,
      successRate: 80
    },
    sip: {
      learners: 3,
      completions: 1,
      avgTime: '2-4 weeks',
      difficulty: 'Advanced',
      activeNow: 2,
      successRate: 70
    }
  },

  // User progress data (mock for 5 users)
  userProgress: [
    {
      userId: 1,
      username: 'alice.sui',
      completedExams: [1, 4], // Mysticeti Fundamentals, SuiPlay Basics
      currentlyTaking: 7, // SIP Fundamentals
      totalPoints: 200,
      joinedDate: '2024-11-15'
    },
    {
      userId: 2,
      username: 'bob_dev',
      completedExams: [1, 2, 3], // All Mysticeti exams
      currentlyTaking: 4, // SuiPlay Basics
      totalPoints: 800,
      joinedDate: '2024-10-20'
    },
    {
      userId: 3,
      username: 'carol.web3',
      completedExams: [4, 5], // SuiPlay Basics & Developer
      currentlyTaking: 6, // SuiPlay Expert
      totalPoints: 300,
      joinedDate: '2024-11-01'
    },
    {
      userId: 4,
      username: 'dave_chain',
      completedExams: [1], // Mysticeti Fundamentals only
      currentlyTaking: 2, // Mysticeti Advanced
      totalPoints: 100,
      joinedDate: '2024-12-01'
    },
    {
      userId: 5,
      username: 'eve.protocol',
      completedExams: [1, 2, 3, 4, 5, 6, 7, 8, 9], // All except Master
      currentlyTaking: 10, // Master exam
      totalPoints: 1500,
      joinedDate: '2024-09-10'
    }
  ],

  // Recent exam attempts
  recentAttempts: [
    {
      userId: 1,
      examId: 7,
      examName: 'SIP Fundamentals',
      status: 'in_progress',
      startedAt: new Date().toISOString()
    },
    {
      userId: 2,
      examId: 4,
      examName: 'SuiPlay0X1 Basics',
      status: 'in_progress',
      startedAt: new Date(Date.now() - 5 * 60000).toISOString() // 5 minutes ago
    },
    {
      userId: 3,
      examId: 6,
      examName: 'SuiPlay0X1 Expert',
      status: 'completed',
      score: 65,
      passed: false,
      completedAt: new Date(Date.now() - 30 * 60000).toISOString() // 30 minutes ago
    },
    {
      userId: 5,
      examId: 9,
      examName: 'SIP Expert',
      status: 'completed',
      score: 85,
      passed: true,
      completedAt: new Date(Date.now() - 2 * 3600000).toISOString() // 2 hours ago
    }
  ],

  // Leaderboard
  leaderboard: [
    {
      rank: 1,
      userId: 5,
      username: 'eve.protocol',
      points: 1500,
      certifications: 9,
      badges: ['early_adopter', 'fast_learner', 'perfectionist']
    },
    {
      rank: 2,
      userId: 2,
      username: 'bob_dev',
      points: 800,
      certifications: 3,
      badges: ['mysticeti_master']
    },
    {
      rank: 3,
      userId: 3,
      username: 'carol.web3',
      points: 300,
      certifications: 2,
      badges: ['gaming_enthusiast']
    },
    {
      rank: 4,
      userId: 1,
      username: 'alice.sui',
      points: 200,
      certifications: 2,
      badges: ['quick_starter']
    },
    {
      rank: 5,
      userId: 4,
      username: 'dave_chain',
      points: 100,
      certifications: 1,
      badges: ['newcomer']
    }
  ],

  // Time-based activity (last 7 days)
  weeklyActivity: {
    newLearners: 2,
    examsCompleted: 7,
    certificationsEarned: 4,
    avgDailyActiveUsers: 3
  },

  // Exam difficulty distribution
  examDifficulty: {
    easy: {
      attempts: 12,
      passRate: 85
    },
    medium: {
      attempts: 8,
      passRate: 70
    },
    hard: {
      attempts: 5,
      passRate: 40
    }
  }
};

// Helper functions to get statistics
export function getOverallStats() {
  return certificationStats.overall;
}

export function getCategoryStats(categoryId: string) {
  return certificationStats.categories[categoryId as keyof typeof certificationStats.categories];
}

export function getUserProgress(userId: number) {
  return certificationStats.userProgress.find(u => u.userId === userId);
}

export function getLeaderboard(limit?: number) {
  return limit ? certificationStats.leaderboard.slice(0, limit) : certificationStats.leaderboard;
}

export function getRecentActivity() {
  return {
    attempts: certificationStats.recentAttempts,
    weekly: certificationStats.weeklyActivity
  };
}

// Mock API response delay
export async function fetchWithDelay<T>(data: T, delay: number = 300): Promise<T> {
  return new Promise(resolve => {
    setTimeout(() => resolve(data), delay);
  });
}