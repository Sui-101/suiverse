import type { 
  DtoExamResponse,
  DtoCertificationResponse
} from '@/src/infrastructure/api/generated/models';
import { mockExamQuestions, questionsByCategory, mockQuizzes } from './quizData';

// Mock exam data - Updated for Mysticeti, SuiPlay, and SIP
export const mockExams: DtoExamResponse[] = [
  // Mysticeti Consensus Exams
  {
    id: 1,
    title: "Mysticeti Fundamentals",
    description: "Master the basics of Sui's Mysticeti consensus protocol including DAG architecture and Byzantine fault tolerance",
    questions: questionsByCategory.Mysticeti.slice(0, 10),
    pass_score: 70,
    duration: 600, // 10 minutes
    status: "active",
    created_at: "2024-01-01T00:00:00Z",
    start_at: "2024-01-01T00:00:00Z",
    end_at: "2025-12-31T23:59:59Z"
  },
  {
    id: 2,
    title: "Mysticeti Advanced",
    description: "Deep understanding of uncertified DAGs, parallel processing, and performance optimization in Mysticeti",
    questions: questionsByCategory.Mysticeti.slice(0, 15),
    pass_score: 75,
    duration: 900, // 15 minutes
    status: "active",
    created_at: "2024-01-05T00:00:00Z",
    start_at: "2024-01-05T00:00:00Z",
    end_at: "2025-12-31T23:59:59Z"
  },
  {
    id: 3,
    title: "Mysticeti Expert",
    description: "Complete mastery of Mysticeti consensus including FPC, crash failure handling, and resource efficiency",
    questions: questionsByCategory.Mysticeti,
    pass_score: 80,
    duration: 1200, // 20 minutes
    status: "active",
    created_at: "2024-01-10T00:00:00Z",
    start_at: "2024-01-10T00:00:00Z",
    end_at: "2025-12-31T23:59:59Z"
  },
  
  // SuiPlay Gaming Device Exams
  {
    id: 4,
    title: "SuiPlay0X1 Basics",
    description: "Introduction to SuiPlay0X1 handheld gaming device, hardware specifications, and Web3 gaming capabilities",
    questions: questionsByCategory.SuiPlay.slice(0, 10),
    pass_score: 70,
    duration: 600, // 10 minutes
    status: "active",
    created_at: "2024-01-15T00:00:00Z",
    start_at: "2024-01-15T00:00:00Z",
    end_at: "2025-12-31T23:59:59Z"
  },
  {
    id: 5,
    title: "SuiPlay0X1 Developer",
    description: "Understanding PlaytronOS, Web3 integration, and cross-game asset ownership on SuiPlay0X1",
    questions: questionsByCategory.SuiPlay.slice(0, 15),
    pass_score: 75,
    duration: 900, // 15 minutes
    status: "active",
    created_at: "2024-01-20T00:00:00Z",
    start_at: "2024-01-20T00:00:00Z",
    end_at: "2025-12-31T23:59:59Z"
  },
  {
    id: 6,
    title: "SuiPlay0X1 Expert",
    description: "Complete knowledge of SuiPlay0X1 ecosystem including hardware, software, and blockchain integration",
    questions: questionsByCategory.SuiPlay,
    pass_score: 80,
    duration: 1200, // 20 minutes
    status: "active",
    created_at: "2024-01-25T00:00:00Z",
    start_at: "2024-01-25T00:00:00Z",
    end_at: "2025-12-31T23:59:59Z"
  },
  
  // SIP (Sui Improvement Proposals) Exams
  {
    id: 7,
    title: "SIP Fundamentals",
    description: "Understanding Sui Improvement Proposals, governance process, and community participation",
    questions: questionsByCategory.SIP.slice(0, 10),
    pass_score: 70,
    duration: 600, // 10 minutes
    status: "active",
    created_at: "2024-02-01T00:00:00Z",
    start_at: "2024-02-01T00:00:00Z",
    end_at: "2025-12-31T23:59:59Z"
  },
  {
    id: 8,
    title: "SIP Contributor",
    description: "Knowledge of specific SIPs including liquid staking (SIP-6), validator requirements (SIP-39), and gas pricing (SIP-45)",
    questions: questionsByCategory.SIP.slice(0, 15),
    pass_score: 75,
    duration: 900, // 15 minutes
    status: "active",
    created_at: "2024-02-05T00:00:00Z",
    start_at: "2024-02-05T00:00:00Z",
    end_at: "2025-12-31T23:59:59Z"
  },
  {
    id: 9,
    title: "SIP Expert",
    description: "Comprehensive understanding of all major SIPs, governance mechanisms, and protocol evolution",
    questions: questionsByCategory.SIP,
    pass_score: 80,
    duration: 1200, // 20 minutes
    status: "active",
    created_at: "2024-02-10T00:00:00Z",
    start_at: "2024-02-10T00:00:00Z",
    end_at: "2025-12-31T23:59:59Z"
  },
  
  // Comprehensive Master Certification
  {
    id: 10,
    title: "Sui Ecosystem Master",
    description: "Complete assessment covering Mysticeti consensus, SuiPlay gaming, and SIP governance",
    questions: [...questionsByCategory.Mysticeti.slice(0, 10), ...questionsByCategory.SuiPlay.slice(0, 10), ...questionsByCategory.SIP.slice(0, 10)],
    pass_score: 85,
    duration: 1800, // 30 minutes
    status: "active",
    created_at: "2024-02-15T00:00:00Z",
    start_at: "2024-02-15T00:00:00Z",
    end_at: "2025-12-31T23:59:59Z"
  }
];

// Mock certification data - Updated for new topics
export const mockCertifications: DtoCertificationResponse[] = [
  // Mysticeti Certifications
  {
    id: 1,
    name: "Mysticeti Fundamentals",
    description: "Foundation certification for understanding Sui's Mysticeti consensus protocol and DAG-based architecture",
    level: "beginner",
    badge_url: "/badge1.png",
    requirements: "Pass the Mysticeti Fundamentals exam with 70% or higher. Understand basic consensus concepts and DAG architecture.",
    validity_period: 365, // 1 year
    exam_ids: [1],
    status: "active",
    created_at: "2024-01-01T00:00:00Z"
  },
  {
    id: 2,
    name: "Mysticeti Advanced",
    description: "Advanced certification demonstrating knowledge of Mysticeti's performance optimizations and fault tolerance",
    level: "intermediate",
    badge_url: "/badge2.png",
    requirements: "Pass the Mysticeti Advanced exam with 75% or higher. Requires understanding of BFT protocols and consensus latency.",
    validity_period: 365,
    exam_ids: [2],
    status: "active",
    created_at: "2024-01-05T00:00:00Z"
  },
  {
    id: 3,
    name: "Mysticeti Expert",
    description: "Expert certification for complete mastery of Mysticeti consensus including all advanced features",
    level: "expert",
    badge_url: "/badge3.png",
    requirements: "Pass the Mysticeti Expert exam with 80% or higher. Demonstrate deep understanding of uncertified DAGs and resource efficiency.",
    validity_period: 730, // 2 years
    exam_ids: [3],
    status: "active",
    created_at: "2024-01-10T00:00:00Z"
  },
  
  // SuiPlay Certifications
  {
    id: 4,
    name: "SuiPlay0X1 Basics",
    description: "Introduction certification for SuiPlay0X1 handheld gaming device and Web3 gaming fundamentals",
    level: "beginner",
    badge_url: "/badge1.png",
    requirements: "Pass the SuiPlay0X1 Basics exam with 70% or higher. Understand hardware specs and basic Web3 gaming concepts.",
    validity_period: 365,
    exam_ids: [4],
    status: "active",
    created_at: "2024-01-15T00:00:00Z"
  },
  {
    id: 5,
    name: "SuiPlay0X1 Developer",
    description: "Developer certification for building and deploying games on SuiPlay0X1 platform",
    level: "intermediate",
    badge_url: "/badge2.png",
    requirements: "Pass the SuiPlay0X1 Developer exam with 75% or higher. Knowledge of PlaytronOS and Web3 integration required.",
    validity_period: 365,
    exam_ids: [5],
    status: "active",
    created_at: "2024-01-20T00:00:00Z"
  },
  {
    id: 6,
    name: "SuiPlay0X1 Expert",
    description: "Expert certification demonstrating complete knowledge of SuiPlay0X1 ecosystem and capabilities",
    level: "expert",
    badge_url: "/badge3.png",
    requirements: "Pass the SuiPlay0X1 Expert exam with 80% or higher. Master all aspects of hardware, software, and blockchain integration.",
    validity_period: 730,
    exam_ids: [6],
    status: "active",
    created_at: "2024-01-25T00:00:00Z"
  },
  
  // SIP Certifications
  {
    id: 7,
    name: "SIP Fundamentals",
    description: "Foundation certification for understanding Sui Improvement Proposals and governance process",
    level: "beginner",
    badge_url: "/badge1.png",
    requirements: "Pass the SIP Fundamentals exam with 70% or higher. Basic understanding of protocol governance required.",
    validity_period: 365,
    exam_ids: [7],
    status: "active",
    created_at: "2024-02-01T00:00:00Z"
  },
  {
    id: 8,
    name: "SIP Contributor",
    description: "Certification for active contributors to Sui protocol improvement through SIPs",
    level: "intermediate",
    badge_url: "/badge2.png",
    requirements: "Pass the SIP Contributor exam with 75% or higher. Knowledge of specific SIPs and their implementation required.",
    validity_period: 365,
    exam_ids: [8],
    status: "active",
    created_at: "2024-02-05T00:00:00Z"
  },
  {
    id: 9,
    name: "SIP Expert",
    description: "Expert certification for protocol architects who shape Sui's technical direction through SIPs",
    level: "expert",
    badge_url: "/badge3.png",
    requirements: "Pass the SIP Expert exam with 80% or higher. Comprehensive understanding of all major SIPs and governance mechanisms.",
    validity_period: 1095, // 3 years
    exam_ids: [9],
    status: "active",
    created_at: "2024-02-10T00:00:00Z"
  },
  
  // Master Certification
  {
    id: 10,
    name: "Sui Ecosystem Master",
    description: "Ultimate certification demonstrating mastery across Mysticeti consensus, SuiPlay gaming, and SIP governance",
    level: "expert",
    badge_url: "/badge3.png",
    requirements: "Pass the Sui Ecosystem Master exam with 85% or higher. This is the highest level certification covering all major topics.",
    validity_period: 1095,
    exam_ids: [10],
    status: "active",
    created_at: "2024-02-15T00:00:00Z"
  }
];

// Mock exam instances (user attempts) - simple structure for testing
export const mockExamInstances = [
  {
    id: 1,
    exam_id: 1,
    user_id: 1,
    status: "completed",
    score: 85,
    passed: true,
    started_at: "2024-01-20T10:00:00Z",
    completed_at: "2024-01-20T10:08:00Z",
    time_spent: 480,
    answers: {},
    certificate_issued: true
  },
  {
    id: 2,
    exam_id: 4,
    user_id: 1,
    status: "completed",
    score: 90,
    passed: true,
    started_at: "2024-01-25T14:00:00Z",
    completed_at: "2024-01-25T14:07:00Z",
    time_spent: 420,
    answers: {},
    certificate_issued: true
  },
  {
    id: 3,
    exam_id: 7,
    user_id: 1,
    status: "in_progress",
    score: 0,
    passed: false,
    started_at: "2024-02-01T09:00:00Z",
    time_spent: 0,
    answers: {},
    certificate_issued: false
  }
];

// Mock user certificates
export const mockUserCertificates = [
  {
    id: 1,
    user_id: 1,
    certification_id: 1,
    exam_instance_id: 1,
    issued_at: "2024-01-20T10:10:00Z",
    expires_at: "2025-01-20T10:10:00Z",
    certificate_number: "SUI-MYSTICETI-2024-0001",
    verification_code: "MYS123ABC",
    status: "valid"
  },
  {
    id: 2,
    user_id: 1,
    certification_id: 4,
    exam_instance_id: 2,
    issued_at: "2024-01-25T14:10:00Z",
    expires_at: "2025-01-25T14:10:00Z",
    certificate_number: "SUI-SUIPLAY-2024-0001",
    verification_code: "SPL456DEF",
    status: "valid"
  }
];

// Helper function to get random questions for an exam
export function getExamQuestions(examId: number): typeof mockExamQuestions {
  const exam = mockExams.find(e => e.id === examId);
  if (!exam) return [];
  
  // Return the questions already assigned to the exam
  return exam.questions || [];
}