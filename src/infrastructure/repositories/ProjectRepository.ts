/**
 * Project Repository Implementation
 * 
 * Infrastructure implementation of the project repository interface
 */

import { 
  IProjectRepository, 
  ProjectSearchParams, 
  ProjectPageResult, 
  ProjectStats 
} from '../../domain/repositories/IProjectRepository';
import { Project, ProjectStatus } from '../../domain/entities/Project';
import { UserId } from '../../domain/value-objects/UserId';
import { projectsApi } from '../api';
import { ProjectMapper } from '../mappers/ProjectMapper';
import { DtoProjectRequest, DtoProjectUpdateRequest } from '../api/generated/models';

export class ProjectRepository implements IProjectRepository {
  private mapper: ProjectMapper;

  constructor() {
    this.mapper = new ProjectMapper();
  }

  async save(project: Project): Promise<void> {
    const apiData = this.mapper.fromDomainEntity(project);
    
    if (await this.exists(project.id)) {
      // Update existing project
      const updateRequest: DtoProjectUpdateRequest = {
        title: apiData.title,
        description: apiData.description,
        github_url: apiData.github_url,
        website_url: apiData.website_url,
        twitter_url: apiData.twitter_url,
        discord_url: apiData.discord_url,
        status: apiData.status
      };
      
      await projectsApi.v1ProjectsIdPut({
        id: parseInt(project.id),
        projectUpdateRequest: updateRequest
      });
    } else {
      // Create new project
      const createRequest: DtoProjectRequest = {
        title: apiData.title,
        description: apiData.description,
        github_url: apiData.github_url,
        website_url: apiData.website_url,
        twitter_url: apiData.twitter_url,
        discord_url: apiData.discord_url,
        wallet_address: apiData.wallet_address
      };
      
      await projectsApi.v1ProjectsPost({
        projectRequest: createRequest
      });
    }
  }

  async findById(id: string): Promise<Project | null> {
    try {
      const response = await projectsApi.v1ProjectsIdGet({
        id: parseInt(id)
      });
      
      if (response.data.success && response.data.data) {
        return this.mapper.toDomainEntity(response.data.data as any);
      }
      return null;
    } catch (error) {
      return null;
    }
  }

  async findWithParams(params: ProjectSearchParams): Promise<ProjectPageResult> {
    try {
      const response = await projectsApi.v1ProjectsGet({
        page: params.page,
        limit: params.size,
        search: params.query,
        status: params.status as any,
        category_id: params.categoryId
      });
    
      if (response.data?.data) {
        const data = response.data.data as any;
        const projects = data.items?.map((item: any) => this.mapper.toDomainEntity(item)) || [];
        
        return {
          projects,
          totalCount: data.total || 0,
          currentPage: data.page || params.page || 1,
          totalPages: data.total_pages || Math.ceil((data.total || 0) / (params.size || 10)),
          hasMore: (data.page || 1) < (data.total_pages || 1)
        };
      }

      return {
        projects: [],
        totalCount: 0,
        currentPage: 1,
        totalPages: 1,
        hasMore: false
      };
    } catch (error) {
      console.error('Failed to fetch projects:', error);
      return {
        projects: [],
        totalCount: 0,
        currentPage: 1,
        totalPages: 1,
        hasMore: false
      };
    }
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
    // TODO: Implement trending endpoint when available in API
    // For now, return recent projects
    const result = await this.findWithParams({
      page: 1,
      size: limit,
      sortBy: 'created_at',
      sortOrder: 'desc'
    });
    return result.projects;
  }

  async findFeatured(limit = 10): Promise<Project[]> {
    // TODO: Implement featured endpoint when available in API
    // For now, return approved projects
    const result = await this.findWithParams({
      page: 1,
      size: limit,
      status: 'approved'
    });
    return result.projects;
  }

  async findRecentApproved(limit = 10): Promise<Project[]> {
    const result = await this.findWithParams({
      page: 1,
      size: limit,
      status: 'approved',
      sortBy: 'created_at',
      sortOrder: 'desc'
    });
    return result.projects;
  }

  async findPendingReview(params?: ProjectSearchParams): Promise<ProjectPageResult> {
    return this.findWithParams({
      ...params,
      status: 'pending'
    });
  }

  async findRelated(projectId: string, limit = 10): Promise<Project[]> {
    // TODO: Implement related projects endpoint when available in API
    // For now, return empty array
    return [];
  }

  async exists(id: string): Promise<boolean> {
    try {
      const project = await this.findById(id);
      return project !== null;
    } catch {
      return false;
    }
  }

  async existsByName(name: string, excludeId?: string): Promise<boolean> {
    try {
      // Search for projects with the exact name
      const result = await this.findWithParams({
        query: name,
        page: 1,
        size: 1
      });
      
      if (result.projects.length > 0) {
        // Check if any project has the exact name and is not the excluded one
        return result.projects.some(p => 
          p.title.value.toLowerCase() === name.toLowerCase() && 
          p.id !== excludeId
        );
      }
      return false;
    } catch {
      return false;
    }
  }

  async delete(id: string): Promise<void> {
    await projectsApi.v1ProjectsIdDelete({
      id: parseInt(id)
    });
  }

  async getStats(): Promise<ProjectStats> {
    // TODO: Implement stats endpoint when available in API
    // For now, calculate stats from queries
    const [totalResult, pendingResult, approvedResult] = await Promise.all([
      this.findWithParams({ page: 1, size: 1 }),
      this.findWithParams({ page: 1, size: 1, status: 'pending' }),
      this.findWithParams({ page: 1, size: 1, status: 'approved' })
    ]);
    
    return {
      totalProjects: totalResult.totalCount,
      pendingProjects: pendingResult.totalCount,
      approvedProjects: approvedResult.totalCount,
      rejectedProjects: 0,
      totalHearts: 0,
      totalViews: 0,
      averageHearts: 0,
      averageViews: 0,
      projectsThisWeek: 0,
      projectsThisMonth: 0,
      approvalRate: 0
    };
  }

  async getStatsBySubmitterId(submitterId: UserId): Promise<ProjectStats> {
    // TODO: Implement submitter stats when available in API
    const result = await this.findBySubmitterId(submitterId);
    
    return {
      totalProjects: result.totalCount,
      pendingProjects: 0,
      approvedProjects: 0,
      rejectedProjects: 0,
      totalHearts: 0,
      totalViews: 0,
      averageHearts: 0,
      averageViews: 0,
      projectsThisWeek: 0,
      projectsThisMonth: 0,
      approvalRate: 0
    };
  }

  async getPopularTags(limit = 20): Promise<Array<{ tag: string; count: number }>> {
    // TODO: Implement popular tags endpoint when available in API
    return [];
  }

  async getCountByStatus(status: ProjectStatus): Promise<number> {
    const result = await this.findWithParams({
      status,
      page: 1,
      size: 1
    });
    return result.totalCount;
  }

  async searchByText(query: string, params?: ProjectSearchParams): Promise<ProjectPageResult> {
    return this.findWithParams({
      ...params,
      query
    });
  }

  async findByReviewerId(reviewerId: UserId, params?: ProjectSearchParams): Promise<ProjectPageResult> {
    // TODO: Implement reviewer filter when available in API
    return this.findWithParams(params || {});
  }

  async findWithSocialLinks(platform: 'github' | 'twitter' | 'discord', params?: ProjectSearchParams): Promise<ProjectPageResult> {
    return this.findWithParams({
      ...params,
      query: `${platform}:`
    });
  }

  async findProjectsNeedingReview(daysSincePending: number): Promise<Project[]> {
    // TODO: Implement review filter when available in API
    const result = await this.findWithParams({
      status: 'pending',
      page: 1,
      size: 100
    });
    return result.projects;
  }

  async incrementViewCount(id: string): Promise<void> {
    // TODO: Implement view count endpoint when available in API
    console.log('View count increment not implemented yet');
  }

  async updateHeartCount(id: string, increment: boolean): Promise<void> {
    // TODO: Implement heart count endpoint when available in API
    console.log('Heart count update not implemented yet');
  }

  async getSubmissionStats(startDate: Date, endDate: Date): Promise<{
    submissions: number;
    approvals: number;
    rejections: number;
    pending: number;
  }> {
    // TODO: Implement submission stats when available in API
    return {
      submissions: 0,
      approvals: 0,
      rejections: 0,
      pending: 0
    };
  }

  async findRequiringModeration(): Promise<Project[]> {
    // TODO: Implement moderation filter when available in API
    const result = await this.findWithParams({
      status: 'pending',
      page: 1,
      size: 100
    });
    return result.projects;
  }
}