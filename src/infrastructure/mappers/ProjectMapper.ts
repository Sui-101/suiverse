/**
 * Project Mapper
 * 
 * Maps between legacy API format, clean architecture entities, and API client data
 */

import { Project, ProjectStatus } from '../../domain/entities/Project';
import { ProjectApiData, ProjectSubmissionData } from '../api/endpoints/ProjectApiClient';
import { UserId } from '../../domain/value-objects/UserId';

export class ProjectMapper {
  /**
   * Convert legacy API request format to ProjectSubmissionData
   */
  fromLegacyRequest(data: any): ProjectSubmissionData {
    return {
      name: data.name,
      description: data.description,
      website: data.website,
      github: data.github,
      twitter: data.twitter,
      logo_url: data.logo_url,
      category_ids: data.category_ids || [],
      tags: data.tags || [],
      contact_email: data.contact_email,
      additional_info: data.additional_info,
    };
  }

  /**
   * Convert ProjectApiData to legacy API response format
   */
  toApiResponse(data: ProjectApiData): any {
    return {
      // Legacy format fields
      project_id: data.project_id,
      name: data.name,
      description: data.description,
      website: data.website,
      github: data.github,
      twitter: data.twitter,
      logo: data.logo,
      categories: data.categories,
      tags: data.tags,
      hearts: data.hearts,
      submitter: data.submitter,
      status: data.status,
      created_at: data.created_at,
      updated_at: data.updated_at,
      // Additional fields that might be expected
      contact_email: data.contact_email,
      additional_info: data.additional_info,
      view_count: data.view_count || 0,
      rejection_reason: data.rejection_reason,
      reviewed_at: data.reviewed_at,
      reviewed_by: data.reviewed_by,
    };
  }

  /**
   * Convert domain Project entity to ProjectApiData
   */
  fromDomainEntity(project: Project): ProjectApiData {
    const legacyFormat = project.toLegacyFormat();
    const persistence = project.toPersistence();
    
    return {
      project_id: legacyFormat.project_id,
      name: legacyFormat.name,
      description: legacyFormat.description,
      website: legacyFormat.website,
      github: legacyFormat.github,
      twitter: legacyFormat.twitter,
      logo: legacyFormat.logo,
      categories: legacyFormat.categories,
      tags: legacyFormat.tags,
      hearts: legacyFormat.hearts,
      submitter: legacyFormat.submitter,
      status: legacyFormat.status,
      created_at: legacyFormat.created_at,
      updated_at: legacyFormat.updated_at,
      contact_email: persistence.contactEmail,
      additional_info: persistence.additionalInfo,
      view_count: persistence.viewCount,
      rejection_reason: persistence.rejectionReason,
      reviewed_at: persistence.reviewedAt?.getTime() || undefined,
      reviewed_by: persistence.reviewedBy ? {
        id: parseInt(persistence.reviewedBy),
        username: 'reviewer',
      } : undefined,
    };
  }

  /**
   * Convert ProjectApiData to domain Project entity
   */
  toDomainEntity(data: ProjectApiData): Project {
    const submitterId = data.submitter?.id 
      ? UserId.fromString(data.submitter.id.toString())
      : UserId.fromString('unknown');

    return Project.fromPersistence({
      id: data.project_id?.toString(),
      name: data.name,
      description: data.description,
      submitterId: submitterId.value,
      contactEmail: data.contact_email || 'unknown@example.com',
      websiteUrl: data.website || '',
      socialLinks: {
        github: data.github,
        twitter: data.twitter,
      },
      logo: data.logo || null,
      categories: data.categories || [],
      tags: data.tags || [],
      status: data.status as ProjectStatus,
      heartCount: data.hearts,
      viewCount: data.view_count || 0,
      additionalInfo: data.additional_info || '',
      createdAt: new Date(data.created_at),
      updatedAt: new Date(data.updated_at),
      reviewedAt: data.reviewed_at ? new Date(data.reviewed_at) : null,
      reviewedBy: data.reviewed_by?.id?.toString() || null,
      rejectionReason: data.rejection_reason || null,
    });
  }

  /**
   * Map legacy status to ProjectStatus
   */
  private mapLegacyStatus(status?: string): ProjectStatus {
    switch (status?.toLowerCase()) {
      case 'pending':
        return 'pending';
      case 'approved':
        return 'approved';
      case 'rejected':
        return 'rejected';
      default:
        return 'pending';
    }
  }
}