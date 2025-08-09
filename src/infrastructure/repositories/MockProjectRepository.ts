/**
 * Mock Project Repository Implementation
 * 
 * In-memory implementation for testing and development purposes
 */

import { 
  IProjectRepository, 
  ProjectSearchParams, 
  ProjectPageResult, 
  ProjectStats 
} from '../../domain/repositories/IProjectRepository';
import { Project, ProjectStatus } from '../../domain/entities/Project';
import { UserId } from '../../domain/value-objects/UserId';

export class MockProjectRepository implements IProjectRepository {
  private projects: Map<string, Project> = new Map();

  constructor() {
    // Initialize with some mock data
    this.initializeMockData();
  }

  private initializeMockData(): void {
    // Add some mock projects for testing
    const mockUserId = UserId.generate();
    
    const project1 = Project.create(
      mockUserId,
      'SuiSwap DEX',
      'A decentralized exchange built on Sui blockchain',
      'contact@suiswap.com',
      {
        websiteUrl: 'https://suiswap.com',
        socialLinks: {
          github: 'https://github.com/suiswap/core',
          twitter: 'https://twitter.com/suiswap'
        },
        logo: {
          url: 'https://picsum.photos/200/200?random=1',
          width: 200,
          height: 200,
          alt: 'SuiSwap Logo'
        },
        categories: [{
          id: 1,
          name: 'DeFi',
          type: 'finance'
        }],
        tags: ['dex', 'defi', 'trading', 'sui'],
        additionalInfo: 'First native DEX on Sui with innovative AMM design'
      }
    );
    
    // Approve the project
    const reviewerId = UserId.generate();
    project1.approve(reviewerId);
    this.projects.set(project1.id, project1);

    const project2 = Project.create(
      mockUserId,
      'Sui NFT Marketplace',
      'Premium marketplace for Sui-based NFTs',
      'team@suinft.market',
      {
        websiteUrl: 'https://suinft.market',
        socialLinks: {
          github: 'https://github.com/suinft/marketplace',
          twitter: 'https://twitter.com/suinft',
          discord: 'https://discord.gg/suinft'
        },
        logo: {
          url: 'https://picsum.photos/180/180?random=2',
          width: 180,
          height: 180,
          alt: 'Sui NFT Marketplace Logo'
        },
        categories: [{
          id: 2,
          name: 'NFT',
          type: 'marketplace'
        }],
        tags: ['nft', 'marketplace', 'art', 'collectibles'],
        additionalInfo: 'Zero-fee marketplace with advanced discovery features'
      }
    );
    // Leave as pending for demo
    this.projects.set(project2.id, project2);

    const project3 = Project.create(
      mockUserId,
      'SuiLend Protocol',
      'Lending and borrowing protocol on Sui',
      'dev@suilend.fi',
      {
        websiteUrl: 'https://suilend.fi',
        socialLinks: {
          github: 'https://github.com/suilend/protocol'
        },
        categories: [{
          id: 1,
          name: 'DeFi',
          type: 'finance'
        }],
        tags: ['lending', 'borrowing', 'defi', 'yield'],
        additionalInfo: 'Cross-collateral lending with competitive rates'
      }
    );
    project3.approve(reviewerId);
    this.projects.set(project3.id, project3);
  }

  async save(project: Project): Promise<void> {
    this.projects.set(project.id, project);
  }

  async findById(id: string): Promise<Project | null> {
    return this.projects.get(id) || null;
  }

  async findWithParams(params: ProjectSearchParams): Promise<ProjectPageResult> {
    let filteredProjects = Array.from(this.projects.values());

    // Apply filters
    if (params.status) {
      filteredProjects = filteredProjects.filter(project => project.status === params.status);
    }

    if (params.categoryId) {
      filteredProjects = filteredProjects.filter(project => 
        project.categories.some(category => category.id === params.categoryId)
      );
    }

    if (params.tags?.length) {
      filteredProjects = filteredProjects.filter(project => 
        params.tags!.some(tag => project.tags.includes(tag))
      );
    }

    if (params.submitterId) {
      filteredProjects = filteredProjects.filter(project => 
        project.submitterId.value === params.submitterId
      );
    }

    if (params.hasWebsite !== undefined) {
      filteredProjects = filteredProjects.filter(project => 
        project.hasWebsite() === params.hasWebsite
      );
    }

    if (params.hasLogo !== undefined) {
      filteredProjects = filteredProjects.filter(project => 
        project.hasLogo() === params.hasLogo
      );
    }

    if (params.query) {
      const query = params.query.toLowerCase();
      filteredProjects = filteredProjects.filter(project => 
        project.name.value.toLowerCase().includes(query) ||
        project.description.value.toLowerCase().includes(query)
      );
    }

    // Apply sorting
    const sortBy = params.sortBy || 'created_at';
    const sortOrder = params.sortOrder || 'desc';

    filteredProjects.sort((a, b) => {
      let aValue: any, bValue: any;

      switch (sortBy) {
        case 'name':
          aValue = a.name.value;
          bValue = b.name.value;
          break;
        case 'heart_count':
          aValue = a.heartCount;
          bValue = b.heartCount;
          break;
        case 'view_count':
          aValue = a.viewCount;
          bValue = b.viewCount;
          break;
        case 'updated_at':
          aValue = a.updatedAt.getTime();
          bValue = b.updatedAt.getTime();
          break;
        default:
          aValue = a.createdAt.getTime();
          bValue = b.createdAt.getTime();
      }

      if (sortOrder === 'desc') {
        return bValue > aValue ? 1 : bValue < aValue ? -1 : 0;
      } else {
        return aValue > bValue ? 1 : aValue < bValue ? -1 : 0;
      }
    });

    // Apply pagination
    const page = params.page || 1;
    const size = params.size || 20;
    const startIndex = (page - 1) * size;
    const endIndex = startIndex + size;

    const paginatedProjects = filteredProjects.slice(startIndex, endIndex);
    const totalCount = filteredProjects.length;
    const totalPages = Math.ceil(totalCount / size);

    return {
      projects: paginatedProjects,
      totalCount,
      currentPage: page,
      totalPages,
      hasMore: endIndex < totalCount
    };
  }

  async findBySubmitterId(submitterId: UserId, params?: ProjectSearchParams): Promise<ProjectPageResult> {
    return this.findWithParams({
      ...params,
      submitterId: submitterId.value
    });
  }

  async findByStatus(status: ProjectStatus, params?: ProjectSearchParams): Promise<ProjectPageResult> {
    return this.findWithParams({
      ...params,
      status
    });
  }

  async findByCategoryId(categoryId: number, params?: ProjectSearchParams): Promise<ProjectPageResult> {
    return this.findWithParams({
      ...params,
      categoryId
    });
  }

  async findByTags(tags: string[], params?: ProjectSearchParams): Promise<ProjectPageResult> {
    return this.findWithParams({
      ...params,
      tags
    });
  }

  async findTrending(timeframe: 'day' | 'week' | 'month', limit = 10): Promise<Project[]> {
    const approvedProjects = Array.from(this.projects.values())
      .filter(project => project.isApproved())
      .sort((a, b) => b.heartCount - a.heartCount)
      .slice(0, limit);

    return approvedProjects;
  }

  async findFeatured(limit = 10): Promise<Project[]> {
    const approvedProjects = Array.from(this.projects.values())
      .filter(project => project.isApproved())
      .sort((a, b) => b.viewCount - a.viewCount)
      .slice(0, limit);

    return approvedProjects;
  }

  async findRecentApproved(limit = 10): Promise<Project[]> {
    const approvedProjects = Array.from(this.projects.values())
      .filter(project => project.isApproved())
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
      .slice(0, limit);

    return approvedProjects;
  }

  async findPendingReview(params?: ProjectSearchParams): Promise<ProjectPageResult> {
    return this.findWithParams({
      ...params,
      status: 'pending'
    });
  }

  async findRelated(projectId: string, limit = 10): Promise<Project[]> {
    const project = this.projects.get(projectId);
    if (!project) return [];

    const relatedProjects = Array.from(this.projects.values())
      .filter(p => p.id !== projectId && p.isApproved())
      .filter(p => {
        // Check for shared categories or tags
        const hasSharedCategory = p.categories.some(cat => 
          project.categories.some(projectCat => projectCat.id === cat.id)
        );
        const hasSharedTag = p.tags.some(tag => project.tags.includes(tag));
        return hasSharedCategory || hasSharedTag;
      })
      .slice(0, limit);

    return relatedProjects;
  }

  async exists(id: string): Promise<boolean> {
    return this.projects.has(id);
  }

  async existsByName(name: string, excludeId?: string): Promise<boolean> {
    for (const project of this.projects.values()) {
      if (project.name.value === name && project.id !== excludeId) {
        return true;
      }
    }
    return false;
  }

  async delete(id: string): Promise<void> {
    this.projects.delete(id);
  }

  async getStats(): Promise<ProjectStats> {
    const projects = Array.from(this.projects.values());
    const totalHearts = projects.reduce((sum, project) => sum + project.heartCount, 0);
    const totalViews = projects.reduce((sum, project) => sum + project.viewCount, 0);
    const approvedCount = projects.filter(p => p.isApproved()).length;
    const totalCount = projects.length;

    return {
      totalProjects: totalCount,
      pendingProjects: projects.filter(p => p.isPending()).length,
      approvedProjects: approvedCount,
      rejectedProjects: projects.filter(p => p.isRejected()).length,
      totalHearts,
      totalViews,
      averageHearts: projects.length > 0 ? totalHearts / projects.length : 0,
      averageViews: projects.length > 0 ? totalViews / projects.length : 0,
      projectsThisWeek: projects.filter(p => {
        const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
        return p.createdAt > weekAgo;
      }).length,
      projectsThisMonth: projects.filter(p => {
        const monthAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
        return p.createdAt > monthAgo;
      }).length,
      approvalRate: totalCount > 0 ? (approvedCount / totalCount) * 100 : 0
    };
  }

  async getStatsBySubmitterId(submitterId: UserId): Promise<ProjectStats> {
    const userProjects = Array.from(this.projects.values())
      .filter(project => project.submitterId.equals(submitterId));
    
    const totalHearts = userProjects.reduce((sum, project) => sum + project.heartCount, 0);
    const totalViews = userProjects.reduce((sum, project) => sum + project.viewCount, 0);
    const approvedCount = userProjects.filter(p => p.isApproved()).length;
    const totalCount = userProjects.length;

    return {
      totalProjects: totalCount,
      pendingProjects: userProjects.filter(p => p.isPending()).length,
      approvedProjects: approvedCount,
      rejectedProjects: userProjects.filter(p => p.isRejected()).length,
      totalHearts,
      totalViews,
      averageHearts: userProjects.length > 0 ? totalHearts / userProjects.length : 0,
      averageViews: userProjects.length > 0 ? totalViews / userProjects.length : 0,
      projectsThisWeek: userProjects.filter(p => {
        const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
        return p.createdAt > weekAgo;
      }).length,
      projectsThisMonth: userProjects.filter(p => {
        const monthAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
        return p.createdAt > monthAgo;
      }).length,
      approvalRate: totalCount > 0 ? (approvedCount / totalCount) * 100 : 0
    };
  }

  async getPopularTags(limit = 20): Promise<Array<{ tag: string; count: number }>> {
    const tagCounts = new Map<string, number>();

    Array.from(this.projects.values()).forEach(project => {
      project.tags.forEach(tag => {
        tagCounts.set(tag, (tagCounts.get(tag) || 0) + 1);
      });
    });

    return Array.from(tagCounts.entries())
      .map(([tag, count]) => ({ tag, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, limit);
  }

  async getCountByStatus(status: ProjectStatus): Promise<number> {
    return Array.from(this.projects.values())
      .filter(project => project.status === status).length;
  }

  async searchByText(query: string, params?: ProjectSearchParams): Promise<ProjectPageResult> {
    return this.findWithParams({
      ...params,
      query
    });
  }

  async findByReviewerId(reviewerId: UserId, params?: ProjectSearchParams): Promise<ProjectPageResult> {
    const reviewedProjects = Array.from(this.projects.values())
      .filter(project => project.reviewedBy?.equals(reviewerId));
    
    const totalCount = reviewedProjects.length;
    const page = params?.page || 1;
    const size = params?.size || 20;
    const startIndex = (page - 1) * size;
    const endIndex = startIndex + size;
    const paginatedProjects = reviewedProjects.slice(startIndex, endIndex);

    return {
      projects: paginatedProjects,
      totalCount,
      currentPage: page,
      totalPages: Math.ceil(totalCount / size),
      hasMore: endIndex < totalCount
    };
  }

  async findWithSocialLinks(platform: 'github' | 'twitter' | 'discord', params?: ProjectSearchParams): Promise<ProjectPageResult> {
    const projectsWithSocial = Array.from(this.projects.values())
      .filter(project => {
        const socialLinks = project.socialLinks;
        return socialLinks[platform] !== undefined;
      });

    const totalCount = projectsWithSocial.length;
    const page = params?.page || 1;
    const size = params?.size || 20;
    const startIndex = (page - 1) * size;
    const endIndex = startIndex + size;
    const paginatedProjects = projectsWithSocial.slice(startIndex, endIndex);

    return {
      projects: paginatedProjects,
      totalCount,
      currentPage: page,
      totalPages: Math.ceil(totalCount / size),
      hasMore: endIndex < totalCount
    };
  }

  async findProjectsNeedingReview(daysSincePending: number): Promise<Project[]> {
    const cutoffDate = new Date(Date.now() - daysSincePending * 24 * 60 * 60 * 1000);
    
    return Array.from(this.projects.values())
      .filter(project => project.isPending() && project.createdAt < cutoffDate);
  }

  async incrementViewCount(id: string): Promise<void> {
    const project = this.projects.get(id);
    if (project) {
      project.incrementViewCount();
    }
  }

  async updateHeartCount(id: string, increment: boolean): Promise<void> {
    const project = this.projects.get(id);
    if (project) {
      if (increment) {
        // Note: In real implementation, we'd track which users hearted
        // For mock, we'll use a dummy user ID
        const dummyUserId = UserId.generate();
        project.heart(dummyUserId);
      } else {
        project.unheart();
      }
    }
  }

  async getSubmissionStats(startDate: Date, endDate: Date): Promise<{
    submissions: number;
    approvals: number;
    rejections: number;
    pending: number;
  }> {
    const projects = Array.from(this.projects.values())
      .filter(project => project.createdAt >= startDate && project.createdAt <= endDate);

    return {
      submissions: projects.length,
      approvals: projects.filter(p => p.isApproved()).length,
      rejections: projects.filter(p => p.isRejected()).length,
      pending: projects.filter(p => p.isPending()).length
    };
  }

  async findRequiringModeration(): Promise<Project[]> {
    // Return projects that have been pending for more than 3 days
    const threeDaysAgo = new Date(Date.now() - 3 * 24 * 60 * 60 * 1000);
    
    return Array.from(this.projects.values())
      .filter(project => project.isPending() && project.createdAt < threeDaysAgo);
  }
}