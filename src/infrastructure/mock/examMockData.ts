import { ExamWithStatus, ExamInstance, QuizInstance, StartExamResponse, SubmitAnswerResponse, ExamInstanceStatus } from '@/types/examInstance';
import { v4 as uuidv4 } from 'uuid';

// Mock data storage
const examInstances = new Map<string, ExamInstance>();
const examAttempts = new Map<string, { exam_id: number | string; completed_at: number; score: number; passed: boolean }[]>();

// Map exam codes to IDs for compatibility
const examCodeToId = new Map<string, number>([
  ['SCDF-101', 1],  // Move Fundamentals
  ['SCDF-102', 2],  // Advanced Move Patterns
  ['SCDP-201', 3],  // DeFi Development
  ['SCDP-202', 4],  // Security Best Practices
  ['SCDP-203', 5],  // Sui Architecture
  ['SCAP-301', 6],  // System Design
  ['SCAP-302', 7],  // Performance Optimization
  ['SCOF-401', 8],  // Enterprise Integration
  ['SCOF-402', 9],  // Node Operations
  ['SCSE-501', 10], // Network Security
  ['SCSE-502', 11], // Monitoring & Analytics
  ['SCDS-601', 12], // Disaster Recovery
]);

// Mock exam data by pathway
const examsByPathway: Record<string, ExamWithStatus[]> = {
  developer: [
    {
      exam_id: 1,
      title: 'Move Fundamentals',
      description: 'Test your knowledge of Move programming language basics',
      duration_minutes: 45,
      passing_score: 70,
      total_questions: 20,
      tags: ['move', 'basics', 'programming'],
      status: 'available',
    },
    {
      exam_id: 2,
      title: 'Advanced Move Patterns',
      description: 'Master advanced Move programming patterns and best practices',
      duration_minutes: 60,
      passing_score: 75,
      total_questions: 25,
      tags: ['move', 'advanced', 'patterns'],
      status: 'available',
    },
    {
      exam_id: 3,
      title: 'DeFi Development',
      description: 'Build decentralized finance applications on Sui',
      duration_minutes: 90,
      passing_score: 80,
      total_questions: 30,
      tags: ['defi', 'advanced', 'smart-contracts'],
      status: 'locked',
    },
    {
      exam_id: 4,
      title: 'Security Best Practices',
      description: 'Learn security patterns and vulnerability prevention',
      duration_minutes: 60,
      passing_score: 85,
      total_questions: 25,
      tags: ['security', 'advanced', 'audit'],
      status: 'available',
    },
  ],
  architect: [
    {
      exam_id: 5,
      title: 'Sui Architecture',
      description: 'Understand Sui blockchain architecture and consensus',
      duration_minutes: 50,
      passing_score: 70,
      total_questions: 20,
      tags: ['architecture', 'blockchain', 'consensus'],
      status: 'available',
    },
    {
      exam_id: 6,
      title: 'System Design',
      description: 'Design scalable systems on Sui blockchain',
      duration_minutes: 75,
      passing_score: 75,
      total_questions: 30,
      tags: ['design', 'architecture', 'scalability'],
      status: 'available',
    },
    {
      exam_id: 7,
      title: 'Performance Optimization',
      description: 'Optimize Sui applications for maximum performance',
      duration_minutes: 60,
      passing_score: 80,
      total_questions: 25,
      tags: ['performance', 'optimization', 'advanced'],
      status: 'available',
    },
    {
      exam_id: 8,
      title: 'Enterprise Integration',
      description: 'Integrate Sui with enterprise systems',
      duration_minutes: 90,
      passing_score: 75,
      total_questions: 35,
      tags: ['enterprise', 'integration', 'architecture'],
      status: 'locked',
    },
  ],
  operations: [
    {
      exam_id: 9,
      title: 'Node Operations',
      description: 'Run and maintain Sui validator nodes',
      duration_minutes: 60,
      passing_score: 75,
      total_questions: 25,
      tags: ['nodes', 'operations', 'infrastructure'],
      status: 'available',
    },
    {
      exam_id: 10,
      title: 'Network Security',
      description: 'Secure Sui network infrastructure',
      duration_minutes: 70,
      passing_score: 80,
      total_questions: 30,
      tags: ['security', 'network', 'infrastructure'],
      status: 'available',
    },
    {
      exam_id: 11,
      title: 'Monitoring & Analytics',
      description: 'Monitor and analyze Sui network performance',
      duration_minutes: 50,
      passing_score: 70,
      total_questions: 20,
      tags: ['monitoring', 'analytics', 'observability'],
      status: 'available',
    },
    {
      exam_id: 12,
      title: 'Disaster Recovery',
      description: 'Implement disaster recovery for Sui infrastructure',
      duration_minutes: 80,
      passing_score: 85,
      total_questions: 30,
      tags: ['disaster-recovery', 'backup', 'infrastructure'],
      status: 'available',
    },
  ],
};

// Mock quiz questions
const mockQuizzes: Record<number, { question: string; options: string[]; answer: number }[]> = {
  1: [ // Move Fundamentals
    {
      question: 'What is the primary purpose of the Move programming language?',
      options: [
        'General-purpose web development',
        'Writing safe smart contracts with resource-oriented programming',
        'Building mobile applications',
        'System programming for operating systems',
        'Database query optimization'
      ],
      answer: 1
    },
    {
      question: 'Which of the following is a key feature of Move\'s type system?',
      options: [
        'Dynamic typing',
        'Weak typing',
        'Linear types and resource safety',
        'Type inference only',
        'No type checking'
      ],
      answer: 2
    },
    {
      question: 'What does the "move" keyword do in Move language?',
      options: [
        'Copies a value',
        'Transfers ownership of a resource',
        'Creates a reference',
        'Duplicates an object',
        'Deletes a resource'
      ],
      answer: 1
    },
    {
      question: 'How are resources different from regular values in Move?',
      options: [
        'Resources can be copied freely',
        'Resources must be used exactly once and cannot be copied or dropped',
        'Resources are always mutable',
        'Resources have no type restrictions',
        'Resources are stored off-chain'
      ],
      answer: 1
    },
    {
      question: 'What is a module in Move?',
      options: [
        'A JavaScript library',
        'A collection of functions and types published at a specific address',
        'A blockchain node',
        'A wallet implementation',
        'A consensus algorithm'
      ],
      answer: 1
    },
  ],
  2: [ // Advanced Move Patterns
    {
      question: 'What is the Capability pattern in Move?',
      options: [
        'A way to implement inheritance',
        'A design pattern for access control using unforgeable tokens',
        'A method for optimizing gas costs',
        'A debugging technique',
        'A consensus mechanism'
      ],
      answer: 1
    },
    {
      question: 'How do you implement the Witness pattern in Move?',
      options: [
        'Using global variables',
        'With a one-time witness type that proves module initialization',
        'Through inheritance hierarchies',
        'By copying resources',
        'Using external libraries'
      ],
      answer: 1
    },
    {
      question: 'What is hot potato pattern used for?',
      options: [
        'Caching frequently accessed data',
        'Forcing immediate consumption of a value without ability to store it',
        'Optimizing transaction speed',
        'Managing user sessions',
        'Storing large data off-chain'
      ],
      answer: 1
    },
    {
      question: 'Which pattern is best for implementing upgradeable smart contracts in Move?',
      options: [
        'Direct state migration',
        'Proxy pattern with capability-based upgrades',
        'Hard forks only',
        'Automatic upgrades',
        'Version locking'
      ],
      answer: 1
    },
    {
      question: 'How do you handle complex state migrations in Move?',
      options: [
        'Delete and recreate all data',
        'Use versioned structs with migration functions',
        'State migrations are not possible',
        'Only through hard forks',
        'Automatic migration on access'
      ],
      answer: 1
    },
  ],
  4: [ // Security Best Practices
    {
      question: 'What is the most common vulnerability in Move smart contracts?',
      options: [
        'Buffer overflow',
        'SQL injection',
        'Missing capability checks and improper access control',
        'Cross-site scripting',
        'Memory leaks'
      ],
      answer: 2
    },
    {
      question: 'How should you handle user inputs in Move contracts?',
      options: [
        'Trust all inputs',
        'Validate and sanitize all external inputs',
        'Only validate numeric inputs',
        'Inputs are automatically safe',
        'No validation needed'
      ],
      answer: 1
    },
    {
      question: 'What is a reentrancy attack in the context of Move?',
      options: [
        'Attacking the network layer',
        'Recursively calling a function before previous invocation completes',
        'Denial of service attack',
        'Phishing attack',
        'Man-in-the-middle attack'
      ],
      answer: 1
    },
    {
      question: 'Which tool is essential for Move contract security?',
      options: [
        'Move Prover for formal verification',
        'Only manual code review',
        'JavaScript linters',
        'SQL analyzers',
        'Network scanners'
      ],
      answer: 0
    },
    {
      question: 'What is the best practice for managing admin capabilities?',
      options: [
        'Hard-code admin addresses',
        'Use multi-sig and time-locked admin capabilities',
        'Single admin key is sufficient',
        'No admin functions needed',
        'Public admin access'
      ],
      answer: 1
    },
  ],
  3: [ // DeFi Development
    {
      question: 'What is the primary benefit of using Sui for DeFi applications?',
      options: [
        'Lower transaction fees only',
        'Object-centric model enabling parallel transaction processing',
        'Support for Solidity contracts',
        'Integration with traditional banking',
        'Centralized order matching'
      ],
      answer: 1
    },
    {
      question: 'How does Sui handle liquidity pools differently from other chains?',
      options: [
        'Uses centralized matching engines',
        'Implements pools as shared objects with parallel access',
        'Requires manual pool management',
        'Only supports single-asset pools',
        'Pools are stored off-chain'
      ],
      answer: 1
    },
  ],
  5: [ // Sui Architecture
    {
      question: 'What consensus mechanism does Sui use?',
      options: [
        'Proof of Work',
        'Delegated Proof of Stake',
        'Narwhal and Bullshark/Mysticeti',
        'Practical Byzantine Fault Tolerance',
        'Proof of Authority'
      ],
      answer: 2
    },
    {
      question: 'How does Sui achieve horizontal scalability?',
      options: [
        'Sharding the blockchain',
        'Object-based parallelization and transaction dependencies',
        'Increasing block size',
        'Using sidechains',
        'Layer 2 solutions only'
      ],
      answer: 1
    },
  ],
  6: [ // System Design
    {
      question: 'What is the best practice for designing scalable smart contracts on Sui?',
      options: [
        'Use global shared state for everything',
        'Minimize shared object usage and leverage owned objects',
        'Avoid using objects altogether',
        'Store all data off-chain',
        'Use maximum gas limits'
      ],
      answer: 1
    },
    {
      question: 'How should you handle high-frequency updates in Sui?',
      options: [
        'Use a single shared object',
        'Implement event-driven architecture with owned objects',
        'Batch all updates hourly',
        'Use external databases',
        'Avoid updates entirely'
      ],
      answer: 1
    },
  ],
  7: [ // Performance Optimization
    {
      question: 'What is the most effective way to optimize gas costs on Sui?',
      options: [
        'Use larger transactions',
        'Minimize object mutations and leverage batch operations',
        'Avoid using Move modules',
        'Store data as strings',
        'Use maximum parallelism always'
      ],
      answer: 1
    },
    {
      question: 'How can you improve transaction throughput in your Sui application?',
      options: [
        'Send transactions sequentially',
        'Design for object independence and parallel execution',
        'Use a single shared object for all operations',
        'Increase gas prices',
        'Reduce security checks'
      ],
      answer: 1
    },
  ],
  8: [ // Enterprise Integration
    {
      question: 'What is the recommended approach for integrating Sui with enterprise systems?',
      options: [
        'Direct blockchain access from all systems',
        'API gateway pattern with proper authentication and rate limiting',
        'Storing private keys in the database',
        'Using public RPC nodes only',
        'Avoiding any integration'
      ],
      answer: 1
    },
    {
      question: 'How should enterprise applications handle key management for Sui?',
      options: [
        'Store keys in application code',
        'Use hardware security modules (HSMs) or key management services',
        'Share keys across departments',
        'Use a single key for all operations',
        'Generate keys on demand'
      ],
      answer: 1
    },
  ],
  9: [ // Node Operations
    {
      question: 'What are the minimum hardware requirements for running a Sui validator?',
      options: [
        '2 CPU cores, 4GB RAM',
        '8 CPU cores, 16GB RAM',
        '24+ CPU cores, 128GB+ RAM, NVMe storage',
        'Any consumer laptop',
        'Cloud functions only'
      ],
      answer: 2
    },
    {
      question: 'How often should you update your Sui node software?',
      options: [
        'Never update once running',
        'Follow official release schedule and security advisories',
        'Only during hard forks',
        'Every hour automatically',
        'Yearly updates only'
      ],
      answer: 1
    },
  ],
  10: [ // Network Security
    {
      question: 'What is the primary security consideration for Sui validators?',
      options: [
        'Physical security only',
        'Key management, DDoS protection, and secure communication',
        'Firewall configuration alone',
        'Public key exposure',
        'Social media presence'
      ],
      answer: 1
    },
    {
      question: 'How should you secure validator private keys?',
      options: [
        'Store in plain text files',
        'Use HSMs or secure enclaves with proper access controls',
        'Share with team members',
        'Backup to cloud storage',
        'Email to yourself'
      ],
      answer: 1
    },
  ],
  11: [ // Monitoring & Analytics
    {
      question: 'What metrics are most important for Sui node monitoring?',
      options: [
        'CPU temperature only',
        'Transaction throughput, latency, peer connections, and sync status',
        'Disk space only',
        'Social media mentions',
        'Price movements'
      ],
      answer: 1
    },
    {
      question: 'How should you set up alerting for a Sui validator?',
      options: [
        'No alerts needed',
        'Multi-channel alerts for consensus participation, sync issues, and performance',
        'Email alerts only',
        'Check manually daily',
        'Alert on price only'
      ],
      answer: 1
    },
  ],
  12: [ // Disaster Recovery
    {
      question: 'What is the most critical component of a Sui validator disaster recovery plan?',
      options: [
        'Social media communication',
        'Secure key backup and rapid validator migration procedures',
        'Insurance policies',
        'Legal documentation',
        'Marketing materials'
      ],
      answer: 1
    },
    {
      question: 'How quickly should you be able to restore a failed Sui validator?',
      options: [
        'Within a week',
        'Within minutes using automated failover',
        'Within a month',
        'No time requirement',
        'Next maintenance window'
      ],
      answer: 1
    },
  ],
};

// Helper function to get exam attempts for a user
function getUserExamAttempts(userId: number | string, examId: number | string): any[] {
  const key = `${userId}-${examId}`;
  return examAttempts.get(key) || [];
}

// Helper function to check if user can take exam
function canTakeExam(userId: number | string, examId: number | string): { canTake: boolean; nextAvailableAt?: number } {
  const attempts = getUserExamAttempts(userId, examId);
  if (attempts.length === 0) return { canTake: true };
  
  const lastAttempt = attempts[attempts.length - 1];
  const daysSinceLastAttempt = (Date.now() - lastAttempt.completed_at) / (1000 * 60 * 60 * 24);
  
  if (daysSinceLastAttempt >= 3) {
    return { canTake: true };
  }
  
  const nextAvailableAt = lastAttempt.completed_at + (3 * 24 * 60 * 60 * 1000);
  return { canTake: false, nextAvailableAt };
}

// Export functions
export function getExamsByPathway(pathwayId: string, userId: number | string = 1): ExamWithStatus[] {
  const exams = examsByPathway[pathwayId] || [];
  
  return exams.map(exam => {
    const attempts = getUserExamAttempts(userId, exam.exam_id);
    const { canTake, nextAvailableAt } = canTakeExam(userId, exam.exam_id);
    
    if (attempts.length > 0) {
      const lastAttempt = attempts[attempts.length - 1];
      return {
        ...exam,
        status: canTake ? 'available' : 'taken',
        last_attempt: {
          completed_at: lastAttempt.completed_at,
          score: lastAttempt.score,
          passed: lastAttempt.passed,
        },
        next_available_at: nextAvailableAt,
      };
    }
    
    return exam;
  });
}

export async function startExam(examId: number | string, userId: number | string): Promise<StartExamResponse> {
  // Convert string exam code to numeric ID if needed
  const numericExamId = typeof examId === 'string' ? (examCodeToId.get(examId) || parseInt(examId)) : examId;
  
  // Check if user can take exam
  const { canTake } = canTakeExam(userId, numericExamId);
  if (!canTake) {
    throw new Error('You must wait 3 days before retaking this exam');
  }
  
  // Get exam data
  const allExams = Object.values(examsByPathway).flat();
  const exam = allExams.find(e => e.exam_id === numericExamId);
  if (!exam) {
    throw new Error('Exam not found');
  }
  
  // Get quiz questions
  const questions = mockQuizzes[numericExamId] || mockQuizzes[1]; // Default to exam 1 questions
  
  // Create exam instance
  const examInstanceId = uuidv4();
  const now = Date.now();
  const expiresAt = now + (exam.duration_minutes * 60 * 1000);
  
  // Create quiz instances
  const quizInstances: QuizInstance[] = questions.slice(0, exam.total_questions).map((q, index) => ({
    quiz_instance_id: uuidv4(),
    quiz_id: index + 1,
    question: q.question,
    options: q.options,
    answered: false,
  }));
  
  const examInstance: ExamInstance = {
    exam_instance_id: examInstanceId,
    exam_id: examId,
    user_id: typeof userId === 'string' ? parseInt(userId) || 1 : userId,
    started_at: now,
    expires_at: expiresAt,
    current_quiz_index: 0,
    quiz_instances: quizInstances,
    status: ExamInstanceStatus.IN_PROGRESS,
  };
  
  // Store exam instance
  examInstances.set(examInstanceId, examInstance);
  
  // Set timeout to expire exam
  setTimeout(() => {
    const instance = examInstances.get(examInstanceId);
    if (instance && instance.status === ExamInstanceStatus.IN_PROGRESS) {
      instance.status = ExamInstanceStatus.EXPIRED;
    }
  }, exam.duration_minutes * 60 * 1000);
  
  return {
    exam_instance: examInstance,
    current_quiz: quizInstances[0],
  };
}

export async function submitAnswer(
  examInstanceId: string,
  quizInstanceId: string,
  answer: number,
  userId: number | string
): Promise<SubmitAnswerResponse> {
  const examInstance = examInstances.get(examInstanceId);
  if (!examInstance) {
    throw new Error('Exam instance not found');
  }
  
  const instanceUserId = examInstance.user_id;
  const checkUserId = typeof userId === 'string' ? parseInt(userId) || 1 : userId;
  if (instanceUserId !== checkUserId) {
    throw new Error('Unauthorized');
  }
  
  if (examInstance.status !== ExamInstanceStatus.IN_PROGRESS) {
    throw new Error('Exam is not in progress');
  }
  
  if (Date.now() > examInstance.expires_at) {
    examInstance.status = ExamInstanceStatus.EXPIRED;
    throw new Error('Exam has expired');
  }
  
  // Find quiz instance
  const quizIndex = examInstance.quiz_instances.findIndex(q => q.quiz_instance_id === quizInstanceId);
  if (quizIndex === -1) {
    throw new Error('Quiz instance not found');
  }
  
  const quizInstance = examInstance.quiz_instances[quizIndex];
  quizInstance.answered = true;
  quizInstance.user_answer = answer;
  
  // Check answer (mock - in real app, this would be server-side only)
  const questions = mockQuizzes[examInstance.exam_id] || mockQuizzes[1];
  const correctAnswer = questions[quizIndex]?.answer || 0;
  quizInstance.is_correct = answer === correctAnswer;
  
  // Check if there are more questions
  const nextQuizIndex = quizIndex + 1;
  const hasMoreQuestions = nextQuizIndex < examInstance.quiz_instances.length;
  
  if (!hasMoreQuestions) {
    // Calculate score
    const correctAnswers = examInstance.quiz_instances.filter(q => q.is_correct).length;
    const totalQuestions = examInstance.quiz_instances.length;
    const score = Math.round((correctAnswers / totalQuestions) * 100);
    
    // Get exam data
    const allExams = Object.values(examsByPathway).flat();
    const exam = allExams.find(e => e.exam_id === examInstance.exam_id);
    const passingScore = exam?.passing_score || 70;
    const passed = score >= passingScore;
    
    // Complete exam
    examInstance.status = ExamInstanceStatus.COMPLETED;
    examInstance.score = score;
    examInstance.passed = passed;
    examInstance.completed_at = Date.now();
    
    // Store attempt
    const key = `${userId}-${examInstance.exam_id}`;
    const attempts = examAttempts.get(key) || [];
    attempts.push({
      exam_id: examInstance.exam_id,
      completed_at: examInstance.completed_at,
      score,
      passed,
    });
    examAttempts.set(key, attempts);
    
    // Return completion response
    return {
      quiz_instance: quizInstance,
      exam_completed: true,
      exam_result: {
        score,
        passed,
        total_questions: totalQuestions,
        correct_answers: correctAnswers,
      },
    };
  }
  
  // Return next quiz
  examInstance.current_quiz_index = nextQuizIndex;
  return {
    quiz_instance: quizInstance,
    next_quiz: examInstance.quiz_instances[nextQuizIndex],
    exam_completed: false,
  };
}

export function getExamInstance(examInstanceId: string): ExamInstance | undefined {
  return examInstances.get(examInstanceId);
}

// Mock function to simulate sending NFT (in real app, this would be backend only)
export async function sendCertificateNFT(userId: number | string, examId: number, score: number): Promise<void> {
  console.log(`Sending NFT certificate to user ${userId} for exam ${examId} with score ${score}%`);
  // In real implementation, this would trigger blockchain transaction
}