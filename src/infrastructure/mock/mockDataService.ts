/**
 * Mock Data Service
 * 
 * Provides mocked data for development environment
 */

import { UserPreferences, DEFAULT_USER_PREFERENCES } from '@/types/preferences';

// Mock Articles
export const mockArticles = [
  {
    id: 1,
    title: "Introduction to Sui Blockchain",
    description: "Learn the basics of Sui blockchain and its unique features",
    content: "Sui is a next-generation smart contract platform...",
    slug: "intro-to-sui",
    author: {
      id: 1,
      username: "sui_expert",
      email: "expert@sui.io"
    },
    categories: ["Blockchain", "Tutorial"],
    tags: ["sui", "blockchain", "smart-contracts"],
    published: true,
    featured: true,
    viewCount: 1250,
    likeCount: 89,
    createdAt: "2024-01-15T10:30:00Z",
    updatedAt: "2024-01-15T10:30:00Z"
  },
  {
    id: 2,
    title: "Building dApps on Sui",
    description: "A comprehensive guide to developing decentralized applications",
    content: "In this tutorial, we'll build a complete dApp...",
    slug: "building-dapps-sui",
    author: {
      id: 2,
      username: "dev_builder",
      email: "builder@sui.io"
    },
    categories: ["Development", "Tutorial"],
    tags: ["dapp", "development", "sui"],
    published: true,
    featured: false,
    viewCount: 890,
    likeCount: 67,
    createdAt: "2024-01-10T14:20:00Z",
    updatedAt: "2024-01-10T14:20:00Z"
  }
];

// Mock Projects
export const mockProjects = [
  {
    id: 1,
    name: "SuiWallet",
    description: "A secure and user-friendly wallet for Sui blockchain",
    websiteUrl: "https://suiwallet.com",
    githubUrl: "https://github.com/sui/wallet",
    logo: { url: "https://picsum.photos/64/64?random=11", alt: "SuiWallet Logo" },
    categories: ["Wallet", "DeFi"],
    tags: ["wallet", "security", "defi"],
    status: "approved",
    featured: true,
    submitterId: "user_1",
    heartCount: 156,
    viewCount: 2340,
    createdAt: "2024-01-12T09:15:00Z",
    updatedAt: "2024-01-12T09:15:00Z"
  },
  {
    id: 2,
    name: "SuiDEX",
    description: "Decentralized exchange built on Sui with advanced trading features",
    websiteUrl: "https://suidex.com",
    githubUrl: "https://github.com/sui/dex",
    logo: { url: "https://picsum.photos/64/64?random=12", alt: "SuiDEX Logo" },
    categories: ["DeFi", "Exchange"],
    tags: ["dex", "trading", "defi"],
    status: "approved",
    featured: true,
    submitterId: "user_2",
    heartCount: 234,
    viewCount: 3456,
    createdAt: "2024-01-08T16:45:00Z",
    updatedAt: "2024-01-08T16:45:00Z"
  },
  {
    id: 3,
    name: "SuiNFT Marketplace",
    description: "The premier NFT marketplace on Sui blockchain",
    websiteUrl: "https://suinft.io",
    githubUrl: "https://github.com/sui/nft-marketplace",
    logo: { url: "https://picsum.photos/64/64?random=13", alt: "SuiNFT Logo" },
    categories: ["NFT", "Marketplace"],
    tags: ["nft", "marketplace", "collectibles"],
    status: "approved",
    featured: false,
    submitterId: "user_3",
    heartCount: 89,
    viewCount: 1890,
    createdAt: "2024-01-05T11:30:00Z",
    updatedAt: "2024-01-05T11:30:00Z"
  }
];

// Mock User Data
export const mockUser = {
  id: 1,
  username: "demo_user",
  email: "demo@suiverse.org",
  role: "member",
  provider: "twitter",
  createdAt: "2024-01-01T00:00:00Z",
  profile: {
    url: "https://via.placeholder.com/128x128/0ea5e9/ffffff?text=DU",
    bio: "Sui blockchain enthusiast and developer",
    twitterUsername: "demo_user_sui",
    walletAddress: "0x1234567890abcdef"
  }
};

// Mock User Preferences
export const mockUserPreferences: UserPreferences = {
  user_id: 1,
  ...DEFAULT_USER_PREFERENCES,
  theme: 'dark',
  default_view: 'grid',
  items_per_page: 12,
  email_notifications: true,
  push_notifications: false
};

// Mock Certificates
export const mockCertificates = [
  {
    id: 1,
    title: "Sui Fundamentals",
    description: "Master the basics of Sui blockchain development",
    difficulty: "Beginner",
    estimatedTime: "2 hours",
    topics: ["Blockchain Basics", "Sui Architecture", "Move Language"],
    progress: 75,
    completed: false,
    certificateUrl: null,
    createdAt: "2024-01-01T00:00:00Z"
  },
  {
    id: 2,
    title: "Advanced Move Programming",
    description: "Deep dive into Move language and smart contract development",
    difficulty: "Advanced",
    estimatedTime: "6 hours",
    topics: ["Move Language", "Smart Contracts", "Testing"],
    progress: 100,
    completed: true,
    certificateUrl: "/certificates/move-advanced.pdf",
    createdAt: "2024-01-15T00:00:00Z"
  }
];

// Mock Categories
export const mockCategories = [
  { id: 1, name: "Blockchain", type: "topic", description: "Blockchain fundamentals" },
  { id: 2, name: "DeFi", type: "topic", description: "Decentralized Finance" },
  { id: 3, name: "Development", type: "topic", description: "Software Development" },
  { id: 4, name: "Tutorial", type: "content", description: "Learning content" },
  { id: 5, name: "Wallet", type: "project", description: "Wallet applications" }
];

// API Response helpers
export const createMockApiResponse = <T>(data: T, success = true) => ({
  success,
  data,
  error: success ? null : { message: "Mock error", code: "MOCK_ERROR" },
  message: success ? "Success" : "Error occurred"
});

// Simulate network delay
export const simulateNetworkDelay = (ms: number = 500) => 
  new Promise(resolve => setTimeout(resolve, ms));

// Mock API Service
export class MockApiService {
  // User Preferences
  static async getUserPreferences(): Promise<any> {
    await simulateNetworkDelay();
    return createMockApiResponse(mockUserPreferences);
  }

  static async updateUserPreferences(updates: Partial<UserPreferences>): Promise<any> {
    await simulateNetworkDelay();
    const updated = { ...mockUserPreferences, ...updates };
    return createMockApiResponse(updated);
  }

  static async resetUserPreferences(): Promise<any> {
    await simulateNetworkDelay();
    return createMockApiResponse(mockUserPreferences);
  }

  // Articles
  static async getArticles(params?: any): Promise<any> {
    await simulateNetworkDelay();
    return createMockApiResponse({
      items: mockArticles,
      total: mockArticles.length,
      page: 1,
      pageSize: 10
    });
  }

  static async getArticle(id: string): Promise<any> {
    await simulateNetworkDelay();
    const article = mockArticles.find(a => a.id.toString() === id);
    return article ? createMockApiResponse(article) : createMockApiResponse(null, false);
  }

  // Projects
  static async getProjects(params?: any): Promise<any> {
    await simulateNetworkDelay();
    return createMockApiResponse({
      items: mockProjects,
      total: mockProjects.length,
      page: 1,
      pageSize: 10
    });
  }

  static async getProject(id: string): Promise<any> {
    await simulateNetworkDelay();
    const project = mockProjects.find(p => p.id.toString() === id);
    return project ? createMockApiResponse(project) : createMockApiResponse(null, false);
  }

  // Certificates
  static async getCertificates(): Promise<any> {
    await simulateNetworkDelay();
    return createMockApiResponse(mockCertificates);
  }

  // Categories
  static async getCategories(): Promise<any> {
    await simulateNetworkDelay();
    return createMockApiResponse(mockCategories);
  }

  // Auth
  static async getCurrentUser(): Promise<any> {
    await simulateNetworkDelay();
    return createMockApiResponse(mockUser);
  }

  static async login(credentials: any): Promise<any> {
    await simulateNetworkDelay();
    return createMockApiResponse({
      user: mockUser,
      accessToken: "mock_access_token",
      refreshToken: "mock_refresh_token"
    });
  }

  static async logout(): Promise<any> {
    await simulateNetworkDelay();
    return createMockApiResponse({ message: "Logged out successfully" });
  }

  static async updateProfile(updates: any): Promise<any> {
    await simulateNetworkDelay();
    const updatedUser = { 
      ...mockUser, 
      profile: { 
        ...mockUser.profile, 
        ...updates 
      } 
    };
    return createMockApiResponse(updatedUser);
  }

  // Bookmark methods
  static async checkBookmarkStatus(contentType: string, contentId: number): Promise<any> {
    await simulateNetworkDelay();
    // Mock: randomly determine if bookmarked
    const bookmarked = Math.random() > 0.5;
    return createMockApiResponse({ bookmarked });
  }

  static async toggleBookmark(data: { content_type: string; content_id: number }): Promise<any> {
    await simulateNetworkDelay();
    // Mock: toggle bookmark status
    const bookmarked = Math.random() > 0.5;
    return createMockApiResponse({ bookmarked });
  }

  static async getBookmarks(params?: any): Promise<any> {
    await simulateNetworkDelay();
    return createMockApiResponse({
      items: [],
      total: 0,
      page: 1,
      pageSize: 10
    });
  }

  static async removeBookmark(id: number): Promise<any> {
    await simulateNetworkDelay();
    return createMockApiResponse({ message: "Bookmark removed successfully" });
  }
}

// Environment check helper
export const isDevelopmentMode = () => {
  return process.env.NEXT_PUBLIC_ENV === 'dev';
};

// API Service Factory
export const createApiService = () => {
  if (isDevelopmentMode()) {
    console.log('🚀 Using Mock API Service for development');
    return MockApiService;
  }
  // Return real API service in production
  return null; // Will be replaced with real service
};