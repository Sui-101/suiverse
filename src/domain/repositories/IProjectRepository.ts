/**
 * Project Repository Interface
 * 
 * Defines the contract for persisting and retrieving projects
 */

import { Project, ProjectStatus } from '../entities/Project';
import { UserId } from '../value-objects/UserId';

export interface ProjectSearchParams {
  query?: string;
  status?: ProjectStatus;
  categoryId?: number;
  tags?: string[];
  submitterId?: string;
  page?: number;
  size?: number;
  sortBy?: 'created_at' | 'updated_at' | 'heart_count' | 'view_count' | 'name';
  sortOrder?: 'asc' | 'desc';
  dateFrom?: Date;
  dateTo?: Date;
  hasWebsite?: boolean;
  hasLogo?: boolean;
}

export interface ProjectPageResult {
  projects: Project[];
  totalCount: number;
  currentPage: number;
  totalPages: number;
  hasMore: boolean;
}

export interface ProjectStats {
  totalProjects: number;
  pendingProjects: number;
  approvedProjects: number;
  rejectedProjects: number;
  totalHearts: number;
  totalViews: number;
  averageHearts: number;
  averageViews: number;
  projectsThisWeek: number;
  projectsThisMonth: number;
  approvalRate: number;
}

export interface IProjectRepository {
  /**
   * Save a project
   */
  save(project: Project): Promise<void>;

  /**
   * Find project by ID
   */
  findById(id: string): Promise<Project | null>;

  /**
   * Find projects with search and pagination
   */
  findWithParams(params: ProjectSearchParams): Promise<ProjectPageResult>;

  /**
   * Find projects by submitter
   */
  findBySubmitterId(submitterId: UserId, params?: ProjectSearchParams): Promise<ProjectPageResult>;

  /**
   * Find projects by status
   */
  findByStatus(status: ProjectStatus, params?: ProjectSearchParams): Promise<ProjectPageResult>;

  /**
   * Find projects by category
   */
  findByCategoryId(categoryId: number, params?: ProjectSearchParams): Promise<ProjectPageResult>;

  /**
   * Find projects by tags
   */
  findByTags(tags: string[], params?: ProjectSearchParams): Promise<ProjectPageResult>;

  /**
   * Find trending projects
   */
  findTrending(timeframe: 'day' | 'week' | 'month', limit?: number): Promise<Project[]>;

  /**
   * Find featured projects
   */
  findFeatured(limit?: number): Promise<Project[]>;

  /**
   * Find recent approved projects
   */
  findRecentApproved(limit?: number): Promise<Project[]>;

  /**
   * Find projects pending review
   */
  findPendingReview(params?: ProjectSearchParams): Promise<ProjectPageResult>;

  /**
   * Find related projects
   */
  findRelated(projectId: string, limit?: number): Promise<Project[]>;

  /**
   * Check if project exists
   */
  exists(id: string): Promise<boolean>;

  /**
   * Check if project name is already used
   */
  existsByName(name: string, excludeId?: string): Promise<boolean>;

  /**
   * Delete project
   */
  delete(id: string): Promise<void>;

  /**
   * Get project statistics
   */
  getStats(): Promise<ProjectStats>;

  /**
   * Get statistics by submitter
   */
  getStatsBySubmitterId(submitterId: UserId): Promise<ProjectStats>;

  /**
   * Get popular tags
   */
  getPopularTags(limit?: number): Promise<Array<{ tag: string; count: number }>>;

  /**
   * Get projects count by status
   */
  getCountByStatus(status: ProjectStatus): Promise<number>;

  /**
   * Search projects by name or description
   */
  searchByText(query: string, params?: ProjectSearchParams): Promise<ProjectPageResult>;

  /**
   * Find projects by reviewer
   */
  findByReviewerId(reviewerId: UserId, params?: ProjectSearchParams): Promise<ProjectPageResult>;

  /**
   * Find projects with social links
   */
  findWithSocialLinks(platform: 'github' | 'twitter' | 'discord', params?: ProjectSearchParams): Promise<ProjectPageResult>;

  /**
   * Find projects needing review (pending projects older than X days)
   */
  findProjectsNeedingReview(daysSincePending: number): Promise<Project[]>;

  /**
   * Update view count
   */
  incrementViewCount(id: string): Promise<void>;

  /**
   * Update heart count
   */
  updateHeartCount(id: string, increment: boolean): Promise<void>;

  /**
   * Get submission statistics by time period
   */
  getSubmissionStats(startDate: Date, endDate: Date): Promise<{
    submissions: number;
    approvals: number;
    rejections: number;
    pending: number;
  }>;

  /**
   * Find projects requiring moderation attention
   */
  findRequiringModeration(): Promise<Project[]>;
}