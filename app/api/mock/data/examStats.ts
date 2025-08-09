// Mock exam statistics data
export const examStatistics = {
  // Stats by exam ID
  exams: {
    1: { // Mysticeti Fundamentals
      totalAttempts: 12,
      passRate: 75,
      avgScore: 72,
      avgTimeMinutes: 8,
      topScore: 95,
      recentAttempts: 3,
      difficulty: 'Intermediate',
      commonMissedTopics: ['DAG Architecture', 'Byzantine Fault Tolerance']
    },
    2: { // Mysticeti Advanced
      totalAttempts: 8,
      passRate: 62,
      avgScore: 68,
      avgTimeMinutes: 12,
      topScore: 92,
      recentAttempts: 2,
      difficulty: 'Advanced',
      commonMissedTopics: ['Uncertified DAGs', 'Performance Optimization']
    },
    3: { // Mysticeti Expert
      totalAttempts: 5,
      passRate: 40,
      avgScore: 65,
      avgTimeMinutes: 18,
      topScore: 88,
      recentAttempts: 1,
      difficulty: 'Expert',
      commonMissedTopics: ['FPC Implementation', 'Resource Efficiency']
    },
    4: { // SuiPlay Basics
      totalAttempts: 15,
      passRate: 80,
      avgScore: 78,
      avgTimeMinutes: 7,
      topScore: 100,
      recentAttempts: 4,
      difficulty: 'Beginner',
      commonMissedTopics: ['Hardware Specs', 'Web3 Integration']
    },
    5: { // SuiPlay Developer
      totalAttempts: 10,
      passRate: 70,
      avgScore: 73,
      avgTimeMinutes: 13,
      topScore: 95,
      recentAttempts: 3,
      difficulty: 'Intermediate',
      commonMissedTopics: ['PlaytronOS', 'Cross-game Assets']
    },
    6: { // SuiPlay Expert
      totalAttempts: 6,
      passRate: 50,
      avgScore: 68,
      avgTimeMinutes: 17,
      topScore: 90,
      recentAttempts: 2,
      difficulty: 'Advanced',
      commonMissedTopics: ['Blockchain Integration', 'Asset Ownership']
    },
    7: { // SIP Fundamentals
      totalAttempts: 9,
      passRate: 77,
      avgScore: 75,
      avgTimeMinutes: 8,
      topScore: 98,
      recentAttempts: 2,
      difficulty: 'Beginner',
      commonMissedTopics: ['Governance Process', 'Proposal Structure']
    },
    8: { // SIP Contributor
      totalAttempts: 7,
      passRate: 57,
      avgScore: 70,
      avgTimeMinutes: 14,
      topScore: 93,
      recentAttempts: 2,
      difficulty: 'Intermediate',
      commonMissedTopics: ['SIP-6 Liquid Staking', 'SIP-39 Validators']
    },
    9: { // SIP Expert
      totalAttempts: 4,
      passRate: 25,
      avgScore: 62,
      avgTimeMinutes: 19,
      topScore: 85,
      recentAttempts: 1,
      difficulty: 'Expert',
      commonMissedTopics: ['Protocol Evolution', 'Governance Mechanisms']
    },
    10: { // Master Certification
      totalAttempts: 2,
      passRate: 50,
      avgScore: 86,
      avgTimeMinutes: 25,
      topScore: 92,
      recentAttempts: 1,
      difficulty: 'Master',
      commonMissedTopics: ['Cross-domain Integration', 'Advanced Protocols']
    }
  },
  
  // Global statistics
  global: {
    totalExamsTaken: 78,
    overallPassRate: 64,
    avgScoreAllExams: 71,
    totalCertificatesIssued: 50,
    activeExamTakers: 5,
    peakHours: '14:00-18:00 UTC',
    mostPopularExam: 'SuiPlay0X1 Basics',
    hardestExam: 'SIP Expert'
  },
  
  // User performance by score ranges
  scoreDistribution: {
    '90-100': 8,  // 8 people scored 90-100%
    '80-89': 12,  // 12 people scored 80-89%
    '70-79': 18,  // 18 people scored 70-79%
    '60-69': 15,  // 15 people scored 60-69%
    '50-59': 10,  // 10 people scored 50-59%
    '0-49': 15    // 15 people scored below 50%
  },
  
  // Recent exam completions (last 5)
  recentCompletions: [
    {
      username: 'alice.sui',
      examName: 'SuiPlay0X1 Basics',
      score: 85,
      passed: true,
      completedAt: new Date(Date.now() - 2 * 3600000).toISOString() // 2 hours ago
    },
    {
      username: 'bob_dev',
      examName: 'Mysticeti Advanced',
      score: 72,
      passed: false,
      completedAt: new Date(Date.now() - 5 * 3600000).toISOString() // 5 hours ago
    },
    {
      username: 'carol.web3',
      examName: 'SIP Fundamentals',
      score: 90,
      passed: true,
      completedAt: new Date(Date.now() - 8 * 3600000).toISOString() // 8 hours ago
    },
    {
      username: 'dave_chain',
      examName: 'Mysticeti Fundamentals',
      score: 78,
      passed: true,
      completedAt: new Date(Date.now() - 12 * 3600000).toISOString() // 12 hours ago
    },
    {
      username: 'eve.protocol',
      examName: 'Master Certification',
      score: 92,
      passed: true,
      completedAt: new Date(Date.now() - 24 * 3600000).toISOString() // 1 day ago
    }
  ]
};

// Helper function to get exam statistics
export function getExamStats(examId: number) {
  const stats = examStatistics.exams[examId as keyof typeof examStatistics.exams];
  return stats || {
    totalAttempts: 0,
    passRate: 0,
    avgScore: 0,
    avgTimeMinutes: 0,
    topScore: 0,
    recentAttempts: 0,
    difficulty: 'Unknown',
    commonMissedTopics: []
  };
}

// Helper function to get user's rank based on score
export function getUserRank(score: number, examId: number): {
  rank: string;
  percentile: number;
  betterThan: number;
} {
  const stats = getExamStats(examId);
  
  // Calculate percentile based on score
  let percentile = 0;
  let rank = 'Participant';
  
  if (score >= 95) {
    percentile = 95;
    rank = 'Top Performer';
  } else if (score >= 85) {
    percentile = 80;
    rank = 'Excellent';
  } else if (score >= 75) {
    percentile = 60;
    rank = 'Good';
  } else if (score >= 65) {
    percentile = 40;
    rank = 'Average';
  } else {
    percentile = 20;
    rank = 'Needs Improvement';
  }
  
  // Calculate how many users this score is better than
  const betterThan = Math.round((score / 100) * stats.totalAttempts);
  
  return { rank, percentile, betterThan };
}

// Helper function to calculate time performance
export function getTimePerformance(timeSpent: number, examId: number): {
  speed: string;
  comparison: string;
} {
  const stats = getExamStats(examId);
  const avgTimeSeconds = stats.avgTimeMinutes * 60;
  
  let speed = 'Average';
  let comparison = 'on par with';
  
  if (timeSpent < avgTimeSeconds * 0.7) {
    speed = 'Fast';
    comparison = 'faster than';
  } else if (timeSpent < avgTimeSeconds * 0.9) {
    speed = 'Good';
    comparison = 'slightly faster than';
  } else if (timeSpent > avgTimeSeconds * 1.3) {
    speed = 'Slow';
    comparison = 'slower than';
  } else if (timeSpent > avgTimeSeconds * 1.1) {
    speed = 'Careful';
    comparison = 'slightly slower than';
  }
  
  return { speed, comparison };
}