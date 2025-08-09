/**
 * Reject Project Use Case
 * 
 * Handles the business logic for rejecting projects
 */

import { IProjectRepository } from '../../../domain/repositories/IProjectRepository';
import { UserId } from '../../../domain/value-objects/UserId';

export interface RejectProjectRequest {
  projectId: string;
  reviewerId: string;
  reason: string;
}

export interface RejectProjectResponse {
  success: boolean;
  errors?: string[];
}

export class RejectProjectUseCase {
  constructor(
    private readonly projectRepository: IProjectRepository
  ) {}

  public async execute(request: RejectProjectRequest): Promise<RejectProjectResponse> {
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

      if (!request.reason?.trim()) {
        return {
          success: false,
          errors: ['Rejection reason is required']
        };
      }

      if (request.reason.length > 500) {
        return {
          success: false,
          errors: ['Rejection reason must be 500 characters or less']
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

      const reviewerId = UserId.fromString(request.reviewerId);

      // Reject project
      project.reject(reviewerId, request.reason);

      // Save rejected project
      await this.projectRepository.save(project);

      return {
        success: true
      };

    } catch (error) {
      return {
        success: false,
        errors: [error instanceof Error ? error.message : 'Failed to reject project']
      };
    }
  }
}