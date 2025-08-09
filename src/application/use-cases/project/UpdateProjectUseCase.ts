/**
 * Update Project Use Case
 * 
 * Handles the business logic for updating existing projects
 */

import { IProjectRepository } from '../../../domain/repositories/IProjectRepository';
import { Project, ProjectLogo, ProjectCategory, SocialLinks } from '../../../domain/entities/Project';
import { UserId } from '../../../domain/value-objects/UserId';
import { ValidationResult } from '../../../domain/value-objects/ValidationResult';

export interface UpdateProjectRequest {
  projectId: string;
  userId: string;
  name?: string;
  description?: string;
  contactEmail?: string;
  websiteUrl?: string;
  socialLinks?: Partial<SocialLinks>;
  logo?: ProjectLogo | null;
  categories?: ProjectCategory[];
  tags?: string[];
  additionalInfo?: string;
}

export interface UpdateProjectResponse {
  success: boolean;
  errors?: string[];
}

export class UpdateProjectUseCase {
  constructor(
    private readonly projectRepository: IProjectRepository
  ) {}

  public async execute(request: UpdateProjectRequest): Promise<UpdateProjectResponse> {
    try {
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
          errors: ['You do not have permission to edit this project']
        };
      }

      // Validate input
      const validationResult = this.validateInput(request);
      if (!validationResult.isValid) {
        return {
          success: false,
          errors: validationResult.errors
        };
      }

      // Check if name is being changed and already exists
      if (request.name && request.name !== project.name.value) {
        const nameExists = await this.projectRepository.existsByName(request.name, request.projectId);
        if (nameExists) {
          return {
            success: false,
            errors: ['A project with this name already exists']
          };
        }
      }

      // Apply updates
      if (request.name !== undefined) {
        project.updateName(request.name);
      }

      if (request.description !== undefined) {
        project.updateDescription(request.description);
      }

      if (request.contactEmail !== undefined) {
        project.updateContactEmail(request.contactEmail);
      }

      if (request.websiteUrl !== undefined) {
        project.updateWebsiteUrl(request.websiteUrl);
      }

      if (request.socialLinks !== undefined) {
        project.updateSocialLinks(request.socialLinks);
      }

      if (request.logo !== undefined) {
        project.updateLogo(request.logo);
      }

      if (request.additionalInfo !== undefined) {
        project.updateAdditionalInfo(request.additionalInfo);
      }

      // Update categories
      if (request.categories !== undefined) {
        // Remove all existing categories
        const currentCategories = [...project.categories];
        currentCategories.forEach(category => {
          project.removeCategory(category.id);
        });

        // Add new categories
        request.categories.forEach(category => {
          project.addCategory(category);
        });
      }

      // Update tags
      if (request.tags !== undefined) {
        // Remove all existing tags
        const currentTags = [...project.tags];
        currentTags.forEach(tag => {
          project.removeTag(tag);
        });

        // Add new tags
        request.tags.forEach(tag => {
          project.addTag(tag);
        });
      }

      // Save updated project
      await this.projectRepository.save(project);

      return {
        success: true
      };

    } catch (error) {
      return {
        success: false,
        errors: [error instanceof Error ? error.message : 'Failed to update project']
      };
    }
  }

  private validateInput(request: UpdateProjectRequest): ValidationResult {
    const errors: string[] = [];

    if (!request.projectId?.trim()) {
      errors.push('Project ID is required');
    }

    if (!request.userId?.trim()) {
      errors.push('User ID is required');
    }

    // Validate email format if provided
    if (request.contactEmail !== undefined && request.contactEmail.trim()) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(request.contactEmail)) {
        errors.push('Invalid email format');
      }
    }

    // Validate website URL format if provided
    if (request.websiteUrl !== undefined && request.websiteUrl.trim()) {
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