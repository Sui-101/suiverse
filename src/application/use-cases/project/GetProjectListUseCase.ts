/**
 * Get Project List Use Case
 * 
 * Handles the business logic for retrieving paginated project lists
 */

import { IProjectRepository, ProjectSearchParams, ProjectPageResult } from '../../../domain/repositories/IProjectRepository';
import { ProjectStatus } from '../../../domain/entities/Project';

export interface GetProjectListRequest {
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

export interface GetProjectListResponse {
  success: boolean;
  result?: ProjectPageResult;
  errors?: string[];
}

export class GetProjectListUseCase {
  constructor(
    private readonly projectRepository: IProjectRepository
  ) {}

  public async execute(request: GetProjectListRequest): Promise<GetProjectListResponse> {
    try {
      // Validate input
      const validationErrors = this.validateInput(request);
      if (validationErrors.length > 0) {
        return {
          success: false,
          errors: validationErrors
        };
      }

      // Build search parameters
      const searchParams: ProjectSearchParams = {
        query: request.query,
        status: request.status,
        categoryId: request.categoryId,
        tags: request.tags,
        submitterId: request.submitterId,
        page: request.page || 1,
        size: Math.min(request.size || 20, 100), // Limit to 100 items per page
        sortBy: request.sortBy || 'created_at',
        sortOrder: request.sortOrder || 'desc',
        dateFrom: request.dateFrom,
        dateTo: request.dateTo,
        hasWebsite: request.hasWebsite,
        hasLogo: request.hasLogo
      };

      // Get projects
      const result = await this.projectRepository.findWithParams(searchParams);

      return {
        success: true,
        result
      };

    } catch (error) {
      return {
        success: false,
        errors: [error instanceof Error ? error.message : 'Failed to retrieve projects']
      };
    }
  }

  private validateInput(request: GetProjectListRequest): string[] {
    const errors: string[] = [];

    // Validate page
    if (request.page !== undefined && (request.page < 1 || !Number.isInteger(request.page))) {
      errors.push('Page must be a positive integer');
    }

    // Validate size
    if (request.size !== undefined && (request.size < 1 || request.size > 100 || !Number.isInteger(request.size))) {
      errors.push('Size must be an integer between 1 and 100');
    }

    // Validate status
    if (request.status && !['pending', 'approved', 'rejected'].includes(request.status)) {
      errors.push('Invalid status');
    }

    // Validate sortBy
    if (request.sortBy && !['created_at', 'updated_at', 'heart_count', 'view_count', 'name'].includes(request.sortBy)) {
      errors.push('Invalid sortBy field');
    }

    // Validate sortOrder
    if (request.sortOrder && !['asc', 'desc'].includes(request.sortOrder)) {
      errors.push('Invalid sortOrder');
    }

    // Validate date range
    if (request.dateFrom && request.dateTo && request.dateFrom > request.dateTo) {
      errors.push('dateFrom must be before dateTo');
    }

    return errors;
  }
}