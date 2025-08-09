/**
 * Get Project Use Case
 * 
 * Handles the business logic for retrieving projects with view tracking
 */

import { IProjectRepository } from '../../../domain/repositories/IProjectRepository';
import { Project } from '../../../domain/entities/Project';

export interface GetProjectRequest {
  projectId: string;
  incrementView?: boolean;
}

export interface GetProjectResponse {
  success: boolean;
  project?: Project;
  errors?: string[];
}

export class GetProjectUseCase {
  constructor(
    private readonly projectRepository: IProjectRepository
  ) {}

  public async execute(request: GetProjectRequest): Promise<GetProjectResponse> {
    try {
      // Validate input
      if (!request.projectId?.trim()) {
        return {
          success: false,
          errors: ['Project ID is required']
        };
      }

      // Find project
      const project = await this.projectRepository.findById(request.projectId);
      if (!project) {
        return {
          success: false,
          errors: ['Project not found']
        };
      }

      // Increment view count if requested
      if (request.incrementView) {
        project.incrementViewCount();
        await this.projectRepository.save(project);
      }

      return {
        success: true,
        project
      };

    } catch (error) {
      return {
        success: false,
        errors: [error instanceof Error ? error.message : 'Failed to retrieve project']
      };
    }
  }
}