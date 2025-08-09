/**
 * Project Application Service
 * 
 * Orchestrates project operations and provides clean interface for UI components
 */

import { IProjectRepository } from '../../domain/repositories/IProjectRepository';
import { Project } from '../../domain/entities/Project';
import { CreateProjectUseCase, CreateProjectRequest, CreateProjectResponse } from '../use-cases/project/CreateProjectUseCase';
import { UpdateProjectUseCase, UpdateProjectRequest, UpdateProjectResponse } from '../use-cases/project/UpdateProjectUseCase';
import { ApproveProjectUseCase, ApproveProjectRequest, ApproveProjectResponse } from '../use-cases/project/ApproveProjectUseCase';
import { RejectProjectUseCase, RejectProjectRequest, RejectProjectResponse } from '../use-cases/project/RejectProjectUseCase';
import { HeartProjectUseCase, HeartProjectRequest, HeartProjectResponse } from '../use-cases/project/HeartProjectUseCase';
import { GetProjectUseCase, GetProjectRequest, GetProjectResponse } from '../use-cases/project/GetProjectUseCase';
import { GetProjectListUseCase, GetProjectListRequest, GetProjectListResponse } from '../use-cases/project/GetProjectListUseCase';
import { ResubmitProjectUseCase, ResubmitProjectRequest, ResubmitProjectResponse } from '../use-cases/project/ResubmitProjectUseCase';

export class ProjectService {
  private createProjectUseCase: CreateProjectUseCase;
  private updateProjectUseCase: UpdateProjectUseCase;
  private approveProjectUseCase: ApproveProjectUseCase;
  private rejectProjectUseCase: RejectProjectUseCase;
  private heartProjectUseCase: HeartProjectUseCase;
  private getProjectUseCase: GetProjectUseCase;
  private getProjectListUseCase: GetProjectListUseCase;
  private resubmitProjectUseCase: ResubmitProjectUseCase;

  constructor(
    private readonly projectRepository: IProjectRepository
  ) {
    this.createProjectUseCase = new CreateProjectUseCase(projectRepository);
    this.updateProjectUseCase = new UpdateProjectUseCase(projectRepository);
    this.approveProjectUseCase = new ApproveProjectUseCase(projectRepository);
    this.rejectProjectUseCase = new RejectProjectUseCase(projectRepository);
    this.heartProjectUseCase = new HeartProjectUseCase(projectRepository);
    this.getProjectUseCase = new GetProjectUseCase(projectRepository);
    this.getProjectListUseCase = new GetProjectListUseCase(projectRepository);
    this.resubmitProjectUseCase = new ResubmitProjectUseCase(projectRepository);
  }

  // Project CRUD Operations
  public async createProject(request: CreateProjectRequest): Promise<CreateProjectResponse> {
    return await this.createProjectUseCase.execute(request);
  }

  public async updateProject(request: UpdateProjectRequest): Promise<UpdateProjectResponse> {
    return await this.updateProjectUseCase.execute(request);
  }

  public async getProject(projectId: string, incrementView = false): Promise<GetProjectResponse> {
    return await this.getProjectUseCase.execute({ projectId, incrementView });
  }

  public async getProjectList(request: GetProjectListRequest): Promise<GetProjectListResponse> {
    return await this.getProjectListUseCase.execute(request);
  }

  // Project Review Operations
  public async approveProject(projectId: string, reviewerId: string): Promise<ApproveProjectResponse> {
    return await this.approveProjectUseCase.execute({ projectId, reviewerId });
  }

  public async rejectProject(projectId: string, reviewerId: string, reason: string): Promise<RejectProjectResponse> {
    return await this.rejectProjectUseCase.execute({ projectId, reviewerId, reason });
  }

  public async resubmitProject(projectId: string, userId: string): Promise<ResubmitProjectResponse> {
    return await this.resubmitProjectUseCase.execute({ projectId, userId });
  }

  // Project Interactions
  public async heartProject(projectId: string, userId: string): Promise<HeartProjectResponse> {
    return await this.heartProjectUseCase.execute({
      projectId,
      userId,
      shouldHeart: true
    });
  }

  public async unheartProject(projectId: string, userId: string): Promise<HeartProjectResponse> {
    return await this.heartProjectUseCase.execute({
      projectId,
      userId,
      shouldHeart: false
    });
  }

  // Convenience Methods for Common Queries
  public async getFeaturedProjects(limit = 10): Promise<Project[]> {
    return await this.projectRepository.findFeatured(limit);
  }

  public async getTrendingProjects(timeframe: 'day' | 'week' | 'month' = 'week', limit = 10): Promise<Project[]> {
    return await this.projectRepository.findTrending(timeframe, limit);
  }

  public async getRecentApprovedProjects(limit = 10): Promise<Project[]> {
    return await this.projectRepository.findRecentApproved(limit);
  }

  public async getPendingProjects(page = 1, size = 20): Promise<GetProjectListResponse> {
    return await this.getProjectListUseCase.execute({
      status: 'pending',
      page,
      size,
      sortBy: 'created_at',
      sortOrder: 'asc'
    });
  }

  public async getApprovedProjects(page = 1, size = 20): Promise<GetProjectListResponse> {
    return await this.getProjectListUseCase.execute({
      status: 'approved',
      page,
      size,
      sortBy: 'heart_count',
      sortOrder: 'desc'
    });
  }

  public async getProjectsBySubmitter(submitterId: string, page = 1, size = 20): Promise<GetProjectListResponse> {
    return await this.getProjectListUseCase.execute({
      submitterId,
      page,
      size,
      sortBy: 'created_at',
      sortOrder: 'desc'
    });
  }

  public async getProjectsByCategory(categoryId: number, page = 1, size = 20): Promise<GetProjectListResponse> {
    return await this.getProjectListUseCase.execute({
      categoryId,
      page,
      size,
      status: 'approved'
    });
  }

  public async getProjectsByTags(tags: string[], page = 1, size = 20): Promise<GetProjectListResponse> {
    return await this.getProjectListUseCase.execute({
      tags,
      page,
      size,
      status: 'approved'
    });
  }

  public async searchProjects(query: string, page = 1, size = 20): Promise<GetProjectListResponse> {
    return await this.getProjectListUseCase.execute({
      query,
      page,
      size,
      status: 'approved'
    });
  }

  // Admin and Analytics Methods
  public async getProjectsRequiringModeration(): Promise<Project[]> {
    return await this.projectRepository.findRequiringModeration();
  }

  public async getProjectsNeedingReview(daysSincePending = 7): Promise<Project[]> {
    return await this.projectRepository.findProjectsNeedingReview(daysSincePending);
  }

  public async getProjectStats() {
    return await this.projectRepository.getStats();
  }

  public async getProjectStatsBySubmitter(submitterId: string) {
    const submitterIdValue = { value: submitterId, equals: () => false };
    return await this.projectRepository.getStatsBySubmitterId(submitterIdValue as any);
  }

  public async getPopularTags(limit = 20) {
    return await this.projectRepository.getPopularTags(limit);
  }

  public async getSubmissionStats(startDate: Date, endDate: Date) {
    return await this.projectRepository.getSubmissionStats(startDate, endDate);
  }

  // Utility Methods
  public async checkProjectExists(projectId: string): Promise<boolean> {
    return await this.projectRepository.exists(projectId);
  }

  public async checkNameExists(name: string, excludeId?: string): Promise<boolean> {
    return await this.projectRepository.existsByName(name, excludeId);
  }

  public async getProjectCountByStatus(status: 'pending' | 'approved' | 'rejected'): Promise<number> {
    return await this.projectRepository.getCountByStatus(status);
  }

  // Legacy Format Conversion
  public convertToLegacyFormat(project: Project) {
    return project.toLegacyFormat();
  }

  public convertProjectListToLegacyFormat(projects: Project[]) {
    return projects.map(project => project.toLegacyFormat());
  }
}