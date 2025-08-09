/**
 * Resubmit Project Use Case
 * 
 * Handles the business logic for resubmitting rejected projects
 */

import { IProjectRepository } from '../../../domain/repositories/IProjectRepository';
import { UserId } from '../../../domain/value-objects/UserId';

export interface ResubmitProjectRequest {
  projectId: string;
  userId: string;
}

export interface ResubmitProjectResponse {
  success: boolean;
  errors?: string[];
}

export class ResubmitProjectUseCase {
  constructor(
    private readonly projectRepository: IProjectRepository
  ) {}

  public async execute(request: ResubmitProjectRequest): Promise<ResubmitProjectResponse> {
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

      // Check permissions
      const userId = UserId.fromString(request.userId);
      if (!project.canBeEditedBy(userId)) {
        return {
          success: false,
          errors: ['You do not have permission to resubmit this project']
        };
      }

      // Check if project can be resubmitted
      if (!project.canBeResubmitted()) {
        return {
          success: false,
          errors: ['Only rejected projects can be resubmitted']
        };
      }

      // Validate project for resubmission
      const validationResult = project.validateForSubmission();
      if (!validationResult.isValid) {
        return {
          success: false,
          errors: ['Project does not meet submission criteria', ...validationResult.errors]
        };
      }

      // Resubmit project
      project.resubmit();

      // Save resubmitted project
      await this.projectRepository.save(project);

      return {
        success: true
      };

    } catch (error) {
      return {
        success: false,
        errors: [error instanceof Error ? error.message : 'Failed to resubmit project']
      };
    }
  }
}