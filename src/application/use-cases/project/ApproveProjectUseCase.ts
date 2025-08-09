/**
 * Approve Project Use Case
 * 
 * Handles the business logic for approving projects
 */

import { IProjectRepository } from '../../../domain/repositories/IProjectRepository';
import { UserId } from '../../../domain/value-objects/UserId';

export interface ApproveProjectRequest {
  projectId: string;
  reviewerId: string;
}

export interface ApproveProjectResponse {
  success: boolean;
  errors?: string[];
}

export class ApproveProjectUseCase {
  constructor(
    private readonly projectRepository: IProjectRepository
  ) {}

  public async execute(request: ApproveProjectRequest): Promise<ApproveProjectResponse> {
    try {
      // Validate input
      if (!request.projectId?.trim()) {
        return {
          success: false,
          errors: ['Project ID is required']
        };
      }

      if (!request.reviewerId?.trim()) {
        return {
          success: false,
          errors: ['Reviewer ID is required']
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

      // Check if project can be reviewed
      if (!project.canBeReviewed()) {
        return {
          success: false,
          errors: ['Project cannot be reviewed in its current state']
        };
      }

      // Validate project for approval
      const validationResult = project.validateForSubmission();
      if (!validationResult.isValid) {
        return {
          success: false,
          errors: ['Project does not meet approval criteria', ...validationResult.errors]
        };
      }

      const reviewerId = UserId.fromString(request.reviewerId);

      // Approve project
      project.approve(reviewerId);

      // Save approved project
      await this.projectRepository.save(project);

      return {
        success: true
      };

    } catch (error) {
      return {
        success: false,
        errors: [error instanceof Error ? error.message : 'Failed to approve project']
      };
    }
  }
}