/**
 * Create Project Use Case
 * 
 * Handles the business logic for creating new projects
 */

import { IProjectRepository } from '../../../domain/repositories/IProjectRepository';
import { Project, ProjectLogo, ProjectCategory, SocialLinks } from '../../../domain/entities/Project';
import { UserId } from '../../../domain/value-objects/UserId';
import { ValidationResult } from '../../../domain/value-objects/ValidationResult';

export interface CreateProjectRequest {
  submitterId: string;
  name: string;
  description: string;
  contactEmail: string;
  websiteUrl?: string;
  socialLinks?: SocialLinks;
  logo?: ProjectLogo;
  categories?: ProjectCategory[];
  tags?: string[];
  additionalInfo?: string;
}

export interface CreateProjectResponse {
  success: boolean;
  projectId?: string;
  errors?: string[];
}

export class CreateProjectUseCase {
  constructor(
    private readonly projectRepository: IProjectRepository
  ) {}

  public async execute(request: CreateProjectRequest): Promise<CreateProjectResponse> {
    try {
      // Validate input
      const validationResult = this.validateInput(request);
      if (!validationResult.isValid) {
        return {
          success: false,
          errors: validationResult.errors
        };
      }

      // Check if project name already exists
      const nameExists = await this.projectRepository.existsByName(request.name);
      if (nameExists) {
        return {
          success: false,
          errors: ['A project with this name already exists']
        };
      }

      // Create project entity
      const submitterId = UserId.fromString(request.submitterId);
      const project = Project.create(
        submitterId,
        request.name,
        request.description,
        request.contactEmail,
        {
          websiteUrl: request.websiteUrl,
          socialLinks: request.socialLinks,
          logo: request.logo,
          categories: request.categories,
          tags: request.tags,
          additionalInfo: request.additionalInfo
        }
      );

      // Validate project for submission
      const projectValidation = project.validateForSubmission();
      if (!projectValidation.isValid) {
        return {
          success: false,
          errors: projectValidation.errors
        };
      }

      // Save project
      await this.projectRepository.save(project);

      return {
        success: true,
        projectId: project.id
      };

    } catch (error) {
      return {
        success: false,
        errors: [error instanceof Error ? error.message : 'Failed to create project']
      };
    }
  }

  private validateInput(request: CreateProjectRequest): ValidationResult {
    const errors: string[] = [];

    if (!request.submitterId?.trim()) {
      errors.push('Submitter ID is required');
    }

    if (!request.name?.trim()) {
      errors.push('Project name is required');
    }

    if (!request.description?.trim()) {
      errors.push('Project description is required');
    }

    if (!request.contactEmail?.trim()) {
      errors.push('Contact email is required');
    }

    // Validate email format
    if (request.contactEmail) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(request.contactEmail)) {
        errors.push('Invalid email format');
      }
    }

    // Validate website URL format if provided
    if (request.websiteUrl?.trim()) {
      try {
        new URL(request.websiteUrl);
      } catch {
        errors.push('Invalid website URL format');
      }
    }

    // Validate social links if provided
    if (request.socialLinks) {
      const socialUrls = [
        request.socialLinks.github,
        request.socialLinks.twitter,
        request.socialLinks.discord,
        request.socialLinks.telegram,
        request.socialLinks.linkedin
      ].filter(Boolean);

      for (const url of socialUrls) {
        try {
          new URL(url!);
        } catch {
          errors.push(`Invalid social media URL: ${url}`);
        }
      }
    }

    // Validate tags
    if (request.tags && request.tags.length > 10) {
      errors.push('Maximum 10 tags allowed');
    }

    return errors.length === 0 
      ? ValidationResult.valid() 
      : ValidationResult.invalid(errors);
  }
}