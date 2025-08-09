/**
 * Mock Data Store
 * Centralized storage for all mock data
 * Single Source of Truth for mock data
 */

import {
  DtoArticleResponse,
  DtoProjectResponse,
  DtoCategoryResponse,
  DtoUserProfileResponse,
  DtoTopicGraphResponse,
  DtoTopicGraphStats,
  DtoAuthResponse,
  DtoCertificationResponse,
  DtoExamResponse,
} from '../../generated/models';

export class MockDataStore {
  private static instance: MockDataStore;
  
  // Mock data collections
  private articles: Map<string, DtoArticleResponse> = new Map();
  private projects: Map<string, DtoProjectResponse> = new Map();
  private categories: Map<number, DtoCategoryResponse> = new Map();
  private users: Map<string, DtoUserProfileResponse> = new Map();
  private certifications: Map<number, DtoCertificationResponse> = new Map();
  private exams: Map<number, DtoExamResponse> = new Map();

  private constructor() {
    this.initializeMockData();
  }

  public static getInstance(): MockDataStore {
    if (!MockDataStore.instance) {
      MockDataStore.instance = new MockDataStore();
    }
    return MockDataStore.instance;
  }

  private initializeMockData(): void {
    // Initialize categories
    this.initializeCategories();
    
    // Initialize articles
    this.initializeArticles();
    
    // Initialize projects
    this.initializeProjects();
    
    // Initialize users
    this.initializeUsers();
    
    // Initialize certifications
    this.initializeCertifications();
    
    // Initialize exams
    this.initializeExams();
  }

  private initializeCategories(): void {
    const categories: DtoCategoryResponse[] = [
      {
        id: 1,
        name: 'DeFi',
        description: 'Decentralized Finance protocols and applications',
        slug: 'defi',
        color: '#FF6B6B',
        articleCount: 45,
        projectCount: 12,
        createdAt: '2024-01-01T00:00:00Z',
        updatedAt: '2024-01-01T00:00:00Z',
      },
      {
        id: 2,
        name: 'NFT',
        description: 'Non-Fungible Tokens and digital collectibles',
        slug: 'nft',
        color: '#4ECDC4',
        articleCount: 38,
        projectCount: 15,
        createdAt: '2024-01-01T00:00:00Z',
        updatedAt: '2024-01-01T00:00:00Z',
      },
      {
        id: 3,
        name: 'Smart Contracts',
        description: 'Smart contract development and best practices',
        slug: 'smart-contracts',
        color: '#45B7D1',
        articleCount: 52,
        projectCount: 8,
        createdAt: '2024-01-01T00:00:00Z',
        updatedAt: '2024-01-01T00:00:00Z',
      },
      {
        id: 4,
        name: 'Web3',
        description: 'Web3 infrastructure and tooling',
        slug: 'web3',
        color: '#96CEB4',
        articleCount: 67,
        projectCount: 20,
        createdAt: '2024-01-01T00:00:00Z',
        updatedAt: '2024-01-01T00:00:00Z',
      },
    ];

    categories.forEach(cat => this.categories.set(cat.id!, cat));
  }

  private initializeArticles(): void {
    const articles: DtoArticleResponse[] = [
      {
        id: 1,
        slug: 'introduction-to-sui-blockchain',
        title: 'Introduction to Sui Blockchain',
        content: '# Introduction to Sui Blockchain\n\nSui is a next-generation blockchain platform...',
        excerpt: 'Learn the fundamentals of Sui blockchain and its unique features.',
        authorId: 'user-1',
        categories: [{ id: 1, name: 'DeFi', slug: 'defi' }],
        tags: ['blockchain', 'sui', 'web3'],
        viewCount: 1234,
        likeCount: 89,
        isPublished: true,
        publishedAt: '2024-01-15T10:00:00Z',
        createdAt: '2024-01-10T10:00:00Z',
        updatedAt: '2024-01-15T10:00:00Z',
      },
      {
        id: 2,
        slug: 'building-defi-apps-on-sui',
        title: 'Building DeFi Applications on Sui',
        content: '# Building DeFi Applications on Sui\n\nDeFi development on Sui offers unique advantages...',
        excerpt: 'A comprehensive guide to building DeFi applications on Sui.',
        authorId: 'user-2',
        categories: [
          { id: 1, name: 'DeFi', slug: 'defi' },
          { id: 3, name: 'Smart Contracts', slug: 'smart-contracts' }
        ],
        tags: ['defi', 'sui', 'smart-contracts'],
        viewCount: 2456,
        likeCount: 156,
        isPublished: true,
        publishedAt: '2024-02-01T10:00:00Z',
        createdAt: '2024-01-25T10:00:00Z',
        updatedAt: '2024-02-01T10:00:00Z',
      },
      {
        id: 3,
        slug: 'sui-move-programming-basics',
        title: 'Sui Move Programming Basics',
        content: '# Sui Move Programming Basics\n\nMove is a safe and expressive programming language...',
        excerpt: 'Master the basics of Move programming language for Sui.',
        authorId: 'user-1',
        categories: [{ id: 3, name: 'Smart Contracts', slug: 'smart-contracts' }],
        tags: ['move', 'programming', 'sui'],
        viewCount: 3789,
        likeCount: 234,
        isPublished: true,
        publishedAt: '2024-02-15T10:00:00Z',
        createdAt: '2024-02-10T10:00:00Z',
        updatedAt: '2024-02-15T10:00:00Z',
      },
    ];

    articles.forEach(article => this.articles.set(article.slug!, article));
  }

  private initializeProjects(): void {
    const projects: DtoProjectResponse[] = [
      {
        id: 1,
        name: 'SuiSwap',
        description: 'A decentralized exchange built on Sui blockchain',
        slug: 'suiswap',
        githubUrl: 'https://github.com/example/suiswap',
        websiteUrl: 'https://suiswap.io',
        categories: [{ id: 1, name: 'DeFi', slug: 'defi' }],
        tags: ['dex', 'defi', 'sui'],
        viewCount: 5678,
        starCount: 345,
        status: 'active',
        priority: 1,
        createdAt: '2024-01-01T00:00:00Z',
        updatedAt: '2024-03-01T00:00:00Z',
      },
      {
        id: 2,
        name: 'Sui NFT Marketplace',
        description: 'A feature-rich NFT marketplace for Sui ecosystem',
        slug: 'sui-nft-marketplace',
        githubUrl: 'https://github.com/example/sui-nft',
        websiteUrl: 'https://sui-nft.io',
        categories: [{ id: 2, name: 'NFT', slug: 'nft' }],
        tags: ['nft', 'marketplace', 'sui'],
        viewCount: 4321,
        starCount: 234,
        status: 'active',
        priority: 2,
        createdAt: '2024-01-15T00:00:00Z',
        updatedAt: '2024-03-01T00:00:00Z',
      },
    ];

    projects.forEach(project => this.projects.set(project.slug!, project));
  }

  private initializeUsers(): void {
    const users: DtoUserProfileResponse[] = [
      {
        id: 'user-1',
        username: 'alice_dev',
        email: 'alice@example.com',
        name: 'Alice Developer',
        bio: 'Blockchain developer and Sui enthusiast',
        avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=alice',
        location: 'San Francisco, CA',
        website: 'https://alice.dev',
        twitter: 'alice_dev',
        github: 'alicedev',
        isVerified: true,
        role: 'user',
        points: 1250,
        articleCount: 15,
        projectCount: 3,
        followerCount: 234,
        followingCount: 123,
        createdAt: '2024-01-01T00:00:00Z',
        updatedAt: '2024-03-01T00:00:00Z',
      },
      {
        id: 'user-2',
        username: 'bob_builder',
        email: 'bob@example.com',
        name: 'Bob Builder',
        bio: 'Building the future of Web3',
        avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=bob',
        location: 'New York, NY',
        website: 'https://bobbuilder.io',
        twitter: 'bob_builder',
        github: 'bobbuilder',
        isVerified: true,
        role: 'user',
        points: 2340,
        articleCount: 28,
        projectCount: 5,
        followerCount: 567,
        followingCount: 234,
        createdAt: '2024-01-01T00:00:00Z',
        updatedAt: '2024-03-01T00:00:00Z',
      },
    ];

    users.forEach(user => this.users.set(user.id!, user));
  }

  private initializeCertifications(): void {
    const certifications: DtoCertificationResponse[] = [
      {
        id: 1,
        name: 'Sui Fundamentals',
        description: 'Master the basics of Sui blockchain',
        slug: 'sui-fundamentals',
        level: 'beginner',
        estimatedHours: 10,
        prerequisiteIds: [],
        examCount: 3,
        passingScore: 70,
        badgeUrl: '/badges/sui-fundamentals.png',
        createdAt: '2024-01-01T00:00:00Z',
        updatedAt: '2024-01-01T00:00:00Z',
      },
      {
        id: 2,
        name: 'Sui Move Developer',
        description: 'Become a certified Move developer',
        slug: 'sui-move-developer',
        level: 'intermediate',
        estimatedHours: 40,
        prerequisiteIds: [1],
        examCount: 5,
        passingScore: 80,
        badgeUrl: '/badges/move-developer.png',
        createdAt: '2024-01-01T00:00:00Z',
        updatedAt: '2024-01-01T00:00:00Z',
      },
    ];

    certifications.forEach(cert => this.certifications.set(cert.id!, cert));
  }

  private initializeExams(): void {
    const exams: DtoExamResponse[] = [
      {
        id: 1,
        certificationId: 1,
        title: 'Sui Blockchain Basics',
        description: 'Test your knowledge of Sui blockchain fundamentals',
        duration: 30,
        questionCount: 20,
        passingScore: 70,
        maxAttempts: 3,
        isActive: true,
        createdAt: '2024-01-01T00:00:00Z',
        updatedAt: '2024-01-01T00:00:00Z',
      },
    ];

    exams.forEach(exam => this.exams.set(exam.id!, exam));
  }

  // Getters for mock data
  public getArticles(): DtoArticleResponse[] {
    return Array.from(this.articles.values());
  }

  public getArticle(slug: string): DtoArticleResponse | undefined {
    return this.articles.get(slug);
  }

  public getProjects(): DtoProjectResponse[] {
    return Array.from(this.projects.values());
  }

  public getProject(slug: string): DtoProjectResponse | undefined {
    return this.projects.get(slug);
  }

  public getCategories(): DtoCategoryResponse[] {
    return Array.from(this.categories.values());
  }

  public getCategory(id: number): DtoCategoryResponse | undefined {
    return this.categories.get(id);
  }

  public getUsers(): DtoUserProfileResponse[] {
    return Array.from(this.users.values());
  }

  public getUser(id: string): DtoUserProfileResponse | undefined {
    return this.users.get(id);
  }

  public getCertifications(): DtoCertificationResponse[] {
    return Array.from(this.certifications.values());
  }

  public getCertification(id: number): DtoCertificationResponse | undefined {
    return this.certifications.get(id);
  }

  public getExams(): DtoExamResponse[] {
    return Array.from(this.exams.values());
  }

  public getExam(id: number): DtoExamResponse | undefined {
    return this.exams.get(id);
  }

  // Mock graph data
  public getTopicGraphData(): DtoTopicGraphResponse {
    const categories = this.getCategories();
    const nodes = categories.map(cat => ({
      id: cat.id!.toString(),
      label: cat.name!,
      value: (cat.articleCount || 0) + (cat.projectCount || 0),
      group: cat.id!,
      color: cat.color,
    }));

    const edges = [
      { source: '1', target: '3', value: 0.8 },
      { source: '2', target: '4', value: 0.6 },
      { source: '3', target: '4', value: 0.9 },
      { source: '1', target: '4', value: 0.7 },
    ];

    return {
      nodes,
      edges,
      metadata: {
        totalNodes: nodes.length,
        totalEdges: edges.length,
        generatedAt: new Date().toISOString(),
      },
    };
  }

  public getTopicGraphStats(): DtoTopicGraphStats {
    return {
      totalNodes: this.categories.size,
      totalEdges: 4,
      totalArticles: this.articles.size,
      totalProjects: this.projects.size,
      avgConnectionsPerNode: 2,
      mostConnectedNodes: [
        { nodeId: '4', connections: 3 },
        { nodeId: '3', connections: 2 },
      ],
    };
  }

  // Mutation methods for testing
  public addArticle(article: DtoArticleResponse): void {
    this.articles.set(article.slug!, article);
  }

  public updateArticle(slug: string, updates: Partial<DtoArticleResponse>): void {
    const article = this.articles.get(slug);
    if (article) {
      this.articles.set(slug, { ...article, ...updates });
    }
  }

  public deleteArticle(slug: string): void {
    this.articles.delete(slug);
  }

  public addProject(project: DtoProjectResponse): void {
    this.projects.set(project.slug!, project);
  }

  public updateProject(slug: string, updates: Partial<DtoProjectResponse>): void {
    const project = this.projects.get(slug);
    if (project) {
      this.projects.set(slug, { ...project, ...updates });
    }
  }

  public deleteProject(slug: string): void {
    this.projects.delete(slug);
  }
}