/**
 * Heart Project Use Case
 * 
 * Handles the business logic for hearting/unhearting projects
 */

import { IProjectRepository } from '../../../domain/repositories/IProjectRepository';
import { UserId } from '../../../domain/value-objects/UserId';

export interface HeartProjectRequest {
  projectId: string;
  userId: string;
  shouldHeart: boolean; // true to heart, false to unheart
}

export interface HeartProjectResponse {
  success: boolean;
  newHeartCount?: number;
  errors?: string[];
}

export class HeartProjectUseCase {
  constructor(
    private readonly projectRepository: IProjectRepository
  ) {}

  public async execute(request: HeartProjectRequest): Promise<HeartProjectResponse> {
    try {
      // Validate input
      if (!request.projectId?.trim()) {
        return {
          success: false,
          errors: ['Project ID is required']
        };
      }

      if (!request.userId?.trim()) {
        return {
          success: false,
          errors: ['User ID is required']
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

      // Check if project can be hearted
      if (!project.canBeHearted()) {
        return {
          success: false,
          errors: ['Only approved projects can be hearted']
        };
      }

      const userId = UserId.fromString(request.userId);

      // Apply heart/unheart action
      if (request.shouldHeart) {
        project.heart(userId);
      } else {
        project.unheart();
      }

      // Save project with updated heart count
      await this.projectRepository.save(project);

      return {
        success: true,
        newHeartCount: project.heartCount
      };

    } catch (error) {
      return {
        success: false,
        errors: [error instanceof Error ? error.message : 'Failed to update project heart status']
      };
    }
  }
}