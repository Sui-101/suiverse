/**
 * Mock data for certifications
 */

export interface Certification {
  id: string;
  code: string;
  name: string;
  description: string;
  logo: string;
  category: 'developer' | 'architect' | 'operations' | 'security';
  level: 'foundation' | 'professional' | 'expert';
  prerequisites?: string[]; // IDs of prerequisite certifications
  exams: ExamInfo[];
  validityPeriod: number; // months
  tags: string[];
  benefits: string[];
}

export interface ExamInfo {
  code: string;
  name: string;
  description: string;
  duration: number; // minutes
  questions: number;
  passingScore: number; // percentage
  fee: number; // USD
  retakeAllowed: boolean;
  retakeWaitPeriod?: number; // days
}

export const certifications: Certification[] = [
  // Developer Path Certifications
  {
    id: 'cert-sui-dev-foundation',
    code: 'SCDF',
    name: 'Sui Certified Developer - Foundation',
    description: 'Validate your fundamental knowledge of Sui blockchain development and Move programming language.',
    logo: '/images/certifications/scdf-logo.png',
    category: 'developer',
    level: 'foundation',
    exams: [
      {
        code: 'SCDF-101',
        name: 'Sui Blockchain Fundamentals',
        description: 'Test your understanding of Sui architecture, consensus, and core concepts.',
        duration: 90,
        questions: 60,
        passingScore: 70,
        fee: 150,
        retakeAllowed: true,
        retakeWaitPeriod: 14
      },
      {
        code: 'SCDF-102',
        name: 'Move Language Basics',
        description: 'Demonstrate proficiency in Move programming language syntax and basic patterns.',
        duration: 120,
        questions: 80,
        passingScore: 75,
        fee: 200,
        retakeAllowed: true,
        retakeWaitPeriod: 14
      }
    ],
    validityPeriod: 36,
    tags: ['blockchain', 'move', 'smart-contracts', 'developer'],
    benefits: [
      'Industry-recognized credential',
      'Access to exclusive developer resources',
      'Community badge and recognition',
      'Priority support in developer forums'
    ]
  },
  {
    id: 'cert-sui-dev-professional',
    code: 'SCDP',
    name: 'Sui Certified Developer - Professional',
    description: 'Advanced certification for experienced Sui developers building production-ready applications.',
    logo: '/images/certifications/scdp-logo.png',
    category: 'developer',
    level: 'professional',
    prerequisites: ['cert-sui-dev-foundation'],
    exams: [
      {
        code: 'SCDP-201',
        name: 'Advanced Move Patterns',
        description: 'Master complex Move patterns, capabilities, and design patterns.',
        duration: 150,
        questions: 100,
        passingScore: 80,
        fee: 300,
        retakeAllowed: true,
        retakeWaitPeriod: 21
      },
      {
        code: 'SCDP-202',
        name: 'DApp Development on Sui',
        description: 'Build and deploy decentralized applications with best practices.',
        duration: 180,
        questions: 90,
        passingScore: 75,
        fee: 350,
        retakeAllowed: true,
        retakeWaitPeriod: 21
      },
      {
        code: 'SCDP-203',
        name: 'Sui Security Best Practices',
        description: 'Implement security measures and audit smart contracts.',
        duration: 120,
        questions: 70,
        passingScore: 85,
        fee: 400,
        retakeAllowed: true,
        retakeWaitPeriod: 30
      }
    ],
    validityPeriod: 24,
    tags: ['advanced', 'dapp', 'security', 'professional'],
    benefits: [
      'Professional developer certification',
      'Eligible for enterprise projects',
      'Speaking opportunities at events',
      'Access to beta features and tools'
    ]
  },
  // Architect Path Certifications
  {
    id: 'cert-sui-architect-professional',
    code: 'SCAP',
    name: 'Sui Certified Architect - Professional',
    description: 'Design and architect scalable solutions on Sui blockchain for enterprise applications.',
    logo: '/images/certifications/scap-logo.png',
    category: 'architect',
    level: 'professional',
    prerequisites: ['cert-sui-dev-foundation'],
    exams: [
      {
        code: 'SCAP-301',
        name: 'Sui Architecture & Design',
        description: 'Design patterns, system architecture, and scalability solutions.',
        duration: 180,
        questions: 100,
        passingScore: 75,
        fee: 400,
        retakeAllowed: true,
        retakeWaitPeriod: 30
      },
      {
        code: 'SCAP-302',
        name: 'Enterprise Integration',
        description: 'Integrate Sui with existing enterprise systems and workflows.',
        duration: 150,
        questions: 80,
        passingScore: 80,
        fee: 450,
        retakeAllowed: true,
        retakeWaitPeriod: 30
      }
    ],
    validityPeriod: 24,
    tags: ['architecture', 'enterprise', 'integration', 'design'],
    benefits: [
      'Architect-level certification',
      'Consulting opportunities',
      'Architecture review privileges',
      'Direct access to Sui core team'
    ]
  },
  // Operations Path Certifications
  {
    id: 'cert-sui-ops-foundation',
    code: 'SCOF',
    name: 'Sui Certified Operations - Foundation',
    description: 'Operate and maintain Sui infrastructure with confidence and best practices.',
    logo: '/images/certifications/scof-logo.png',
    category: 'operations',
    level: 'foundation',
    exams: [
      {
        code: 'SCOF-401',
        name: 'Sui Node Operations',
        description: 'Deploy, configure, and maintain Sui nodes effectively.',
        duration: 120,
        questions: 70,
        passingScore: 75,
        fee: 250,
        retakeAllowed: true,
        retakeWaitPeriod: 14
      },
      {
        code: 'SCOF-402',
        name: 'Network Monitoring & Troubleshooting',
        description: 'Monitor network health and troubleshoot common issues.',
        duration: 90,
        questions: 60,
        passingScore: 70,
        fee: 200,
        retakeAllowed: true,
        retakeWaitPeriod: 14
      }
    ],
    validityPeriod: 36,
    tags: ['operations', 'devops', 'infrastructure', 'monitoring'],
    benefits: [
      'Operations certification',
      'Node operator recognition',
      'Priority technical support',
      'Access to operations tools'
    ]
  },
  // Security Path Certifications
  {
    id: 'cert-sui-security-expert',
    code: 'SCSE',
    name: 'Sui Certified Security Expert',
    description: 'Expertise in securing Sui applications and conducting security audits.',
    logo: '/images/certifications/scse-logo.png',
    category: 'security',
    level: 'expert',
    prerequisites: ['cert-sui-dev-professional'],
    exams: [
      {
        code: 'SCSE-501',
        name: 'Smart Contract Security',
        description: 'Identify and prevent security vulnerabilities in Move contracts.',
        duration: 240,
        questions: 120,
        passingScore: 85,
        fee: 600,
        retakeAllowed: true,
        retakeWaitPeriod: 60
      },
      {
        code: 'SCSE-502',
        name: 'Security Auditing & Tools',
        description: 'Use professional tools and methodologies for security audits.',
        duration: 180,
        questions: 90,
        passingScore: 85,
        fee: 700,
        retakeAllowed: true,
        retakeWaitPeriod: 60
      }
    ],
    validityPeriod: 18,
    tags: ['security', 'auditing', 'expert', 'move-security'],
    benefits: [
      'Security expert recognition',
      'Audit certification authority',
      'Security advisory board access',
      'Premium compensation opportunities'
    ]
  },
  // Additional certifications
  {
    id: 'cert-sui-defi-specialist',
    code: 'SCDS',
    name: 'Sui Certified DeFi Specialist',
    description: 'Specialize in building and architecting DeFi protocols on Sui.',
    logo: '/images/certifications/scds-logo.png',
    category: 'developer',
    level: 'professional',
    prerequisites: ['cert-sui-dev-foundation'],
    exams: [
      {
        code: 'SCDS-601',
        name: 'DeFi Fundamentals on Sui',
        description: 'Core DeFi concepts and implementation on Sui.',
        duration: 150,
        questions: 85,
        passingScore: 75,
        fee: 350,
        retakeAllowed: true,
        retakeWaitPeriod: 21
      },
      {
        code: 'SCDS-602',
        name: 'Advanced DeFi Protocols',
        description: 'Design and implement complex DeFi protocols.',
        duration: 180,
        questions: 95,
        passingScore: 80,
        fee: 400,
        retakeAllowed: true,
        retakeWaitPeriod: 30
      }
    ],
    validityPeriod: 24,
    tags: ['defi', 'protocols', 'amm', 'lending', 'yield'],
    benefits: [
      'DeFi specialist certification',
      'Protocol design recognition',
      'DeFi project opportunities',
      'Access to DeFi working groups'
    ]
  }
];

// Helper functions
export function getCertificationByCategory(category: string): Certification[] {
  return certifications.filter(cert => cert.category === category);
}

export function getCertificationById(id: string): Certification | undefined {
  return certifications.find(cert => cert.id === id);
}

export function getCertificationByCode(code: string): Certification | undefined {
  return certifications.find(cert => cert.code === code);
}

export function getPrerequisiteCertifications(certId: string): Certification[] {
  const cert = getCertificationById(certId);
  if (!cert || !cert.prerequisites) return [];
  
  return cert.prerequisites
    .map(preqId => getCertificationById(preqId))
    .filter((c): c is Certification => c !== undefined);
}

// Mock user certification status
export interface UserCertificationStatus {
  certificationId: string;
  status: 'not-started' | 'in-progress' | 'completed' | 'expired';
  completedExams: string[]; // exam codes
  completionDate?: Date;
  expiryDate?: Date;
  attemptedExams: {
    examCode: string;
    attempts: number;
    lastAttempt?: Date;
    passed: boolean;
    score?: number;
  }[];
}

// Mock function to get user's certification status
export function getUserCertificationStatus(userId: number): UserCertificationStatus[] {
  // Mock data - in real app, this would come from backend
  return [
    {
      certificationId: 'cert-sui-dev-foundation',
      status: 'completed',
      completedExams: ['SCDF-101', 'SCDF-102'],
      completionDate: new Date('2024-01-15'),
      expiryDate: new Date('2027-01-15'),
      attemptedExams: [
        {
          examCode: 'SCDF-101',
          attempts: 1,
          lastAttempt: new Date('2024-01-10'),
          passed: true,
          score: 85
        },
        {
          examCode: 'SCDF-102',
          attempts: 2,
          lastAttempt: new Date('2024-01-15'),
          passed: true,
          score: 78
        }
      ]
    },
    {
      certificationId: 'cert-sui-dev-professional',
      status: 'in-progress',
      completedExams: ['SCDP-201'],
      attemptedExams: [
        {
          examCode: 'SCDP-201',
          attempts: 1,
          lastAttempt: new Date('2024-02-20'),
          passed: true,
          score: 82
        },
        {
          examCode: 'SCDP-202',
          attempts: 1,
          lastAttempt: new Date('2024-03-01'),
          passed: false,
          score: 68
        }
      ]
    }
  ];
}

// Generate mock logos
export function generateCertificationLogo(code: string): string {
  // In real app, these would be actual image URLs
  const colors = {
    'SCDF': 'from-blue-400 to-blue-600',
    'SCDP': 'from-purple-400 to-purple-600',
    'SCAP': 'from-green-400 to-green-600',
    'SCOF': 'from-orange-400 to-orange-600',
    'SCSE': 'from-red-400 to-red-600',
    'SCDS': 'from-pink-400 to-pink-600'
  };
  
  return colors[code as keyof typeof colors] || 'from-gray-400 to-gray-600';
}