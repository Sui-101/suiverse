/**
 * Clean Projects Hook
 * 
 * Provides clean architecture interface for project operations
 */

import { useState, useEffect, useCallback } from 'react';
import { ProjectService } from '../../application/services/ProjectService';
import { Project, ProjectStatus, ProjectLogo, ProjectCategory, SocialLinks } from '../../domain/entities/Project';
import { ProjectPageResult } from '../../domain/repositories/IProjectRepository';
import { Container } from '../../infrastructure/di/Container';

export interface UseProjectsParams {
  query?: string;
  status?: ProjectStatus;
  categoryId?: number;
  tags?: string[];
  submitterId?: string;
  page?: number;
  size?: number;
  sortBy?: 'created_at' | 'updated_at' | 'heart_count' | 'views_desc' | 'name';
  sortOrder?: 'asc' | 'desc';
  dateFrom?: Date;
  dateTo?: Date;
  hasWebsite?: boolean;
  hasLogo?: boolean;
  autoLoad?: boolean;
}

export interface UseProjectsResult {
  projects: Project[];
  totalCount: number;
  currentPage: number;
  totalPages: number;
  hasMore: boolean;
  isLoading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
  loadMore: () => Promise<void>;
  createProject: (projectData: CreateProjectData) => Promise<{ success: boolean; projectId?: string; errors?: string[] }>;
  updateProject: (projectId: string, updates: UpdateProjectData) => Promise<{ success: boolean; errors?: string[] }>;
  heartProject: (projectId: string) => Promise<{ success: boolean; newHeartCount?: number; errors?: string[] }>;
  unheartProject: (projectId: string) => Promise<{ success: boolean; newHeartCount?: number; errors?: string[] }>;
  approveProject: (projectId: string) => Promise<{ success: boolean; errors?: string[] }>;
  rejectProject: (projectId: string, reason: string) => Promise<{ success: boolean; errors?: string[] }>;
  resubmitProject: (projectId: string) => Promise<{ success: boolean; errors?: string[] }>;
}

export interface CreateProjectData {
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

export interface UpdateProjectData {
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

export function useCleanProjects(
  params: UseProjectsParams = {},
  dependencies: React.DependencyList = []
): UseProjectsResult {
  const [projects, setProjects] = useState<Project[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [currentPage, setCurrentPage] = useState(params.page || 1);
  const [totalPages, setTotalPages] = useState(0);
  const [hasMore, setHasMore] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const container = Container.getInstance();
  const projectService = container.resolve<ProjectService>('ProjectService');

  const loadProjects = useCallback(async (page = 1, append = false) => {
    try {
      setIsLoading(true);
      setError(null);

      const response = await projectService.getProjectList({
        ...params,
        page
      });

      if (response.success && response.result) {
        const result = response.result;
        
        if (append) {
          setProjects(prev => [...prev, ...result.projects]);
        } else {
          setProjects(result.projects);
        }
        
        setTotalCount(result.totalCount);
        setCurrentPage(result.currentPage);
        setTotalPages(result.totalPages);
        setHasMore(result.hasMore);
      } else {
        setError(response.errors?.join(', ') || 'Failed to load projects');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unexpected error occurred');
    } finally {
      setIsLoading(false);
    }
  }, [projectService, ...Object.values(params), ...dependencies]);

  const refresh = useCallback(async () => {
    await loadProjects(1, false);
  }, [loadProjects]);

  const loadMore = useCallback(async () => {
    if (hasMore && !isLoading) {
      await loadProjects(currentPage + 1, true);
    }
  }, [loadProjects, hasMore, isLoading, currentPage]);

  const createProject = useCallback(async (projectData: CreateProjectData) => {
    try {
      const authService = container.resolve('AuthService') as any;
      const currentUser = authService.getCurrentUser();
      
      if (!currentUser) {
        return { success: false, errors: ['User not authenticated'] };
      }

      const response = await projectService.createProject({
        submitterId: currentUser.id,
        ...projectData
      });

      if (response.success) {
        await refresh(); // Reload projects after creation
      }

      return response;
    } catch (err) {
      return {
        success: false,
        errors: [err instanceof Error ? err.message : 'Failed to create project']
      };
    }
  }, [projectService, container, refresh]);

  const updateProject = useCallback(async (projectId: string, updates: UpdateProjectData) => {
    try {
      const authService = container.resolve('AuthService') as any;
      const currentUser = authService.getCurrentUser();
      
      if (!currentUser) {
        return { success: false, errors: ['User not authenticated'] };
      }

      const response = await projectService.updateProject({
        projectId,
        userId: currentUser.id,
        ...updates
      });

      if (response.success) {
        await refresh(); // Reload projects after update
      }

      return response;
    } catch (err) {
      return {
        success: false,
        errors: [err instanceof Error ? err.message : 'Failed to update project']
      };
    }
  }, [projectService, container, refresh]);

  const heartProject = useCallback(async (projectId: string) => {
    try {
      const authService = container.resolve('AuthService') as any;
      const currentUser = authService.getCurrentUser();
      
      if (!currentUser) {
        return { success: false, errors: ['User not authenticated'] };
      }

      const response = await projectService.heartProject(projectId, currentUser.id);

      if (response.success) {
        // Refresh projects after heart to get updated state
        await refresh();
      }

      return response;
    } catch (err) {
      return {
        success: false,
        errors: [err instanceof Error ? err.message : 'Failed to heart project']
      };
    }
  }, [projectService, container]);

  const unheartProject = useCallback(async (projectId: string) => {
    try {
      const authService = container.resolve('AuthService') as any;
      const currentUser = authService.getCurrentUser();
      
      if (!currentUser) {
        return { success: false, errors: ['User not authenticated'] };
      }

      const response = await projectService.unheartProject(projectId, currentUser.id);

      if (response.success) {
        // Refresh projects after heart to get updated state
        await refresh();
      }

      return response;
    } catch (err) {
      return {
        success: false,
        errors: [err instanceof Error ? err.message : 'Failed to unheart project']
      };
    }
  }, [projectService, container]);

  const approveProject = useCallback(async (projectId: string) => {
    try {
      const authService = container.resolve('AuthService') as any;
      const currentUser = authService.getCurrentUser();
      
      if (!currentUser) {
        return { success: false, errors: ['User not authenticated'] };
      }

      const response = await projectService.approveProject(projectId, currentUser.id);

      if (response.success) {
        await refresh(); // Reload projects after approval
      }

      return response;
    } catch (err) {
      return {
        success: false,
        errors: [err instanceof Error ? err.message : 'Failed to approve project']
      };
    }
  }, [projectService, container, refresh]);

  const rejectProject = useCallback(async (projectId: string, reason: string) => {
    try {
      const authService = container.resolve('AuthService') as any;
      const currentUser = authService.getCurrentUser();
      
      if (!currentUser) {
        return { success: false, errors: ['User not authenticated'] };
      }

      const response = await projectService.rejectProject(projectId, currentUser.id, reason);

      if (response.success) {
        await refresh(); // Reload projects after rejection
      }

      return response;
    } catch (err) {
      return {
        success: false,
        errors: [err instanceof Error ? err.message : 'Failed to reject project']
      };
    }
  }, [projectService, container, refresh]);

  const resubmitProject = useCallback(async (projectId: string) => {
    try {
      const authService = container.resolve('AuthService') as any;
      const currentUser = authService.getCurrentUser();
      
      if (!currentUser) {
        return { success: false, errors: ['User not authenticated'] };
      }

      const response = await projectService.resubmitProject(projectId, currentUser.id);

      if (response.success) {
        await refresh(); // Reload projects after resubmission
      }

      return response;
    } catch (err) {
      return {
        success: false,
        errors: [err instanceof Error ? err.message : 'Failed to resubmit project']
      };
    }
  }, [projectService, container, refresh]);

  // Auto-load on mount and dependency changes
  useEffect(() => {
    if (params.autoLoad !== false) {
      loadProjects(params.page || 1, false);
    }
  }, [loadProjects, params.autoLoad]);

  return {
    projects,
    totalCount,
    currentPage,
    totalPages,
    hasMore,
    isLoading,
    error,
    refresh,
    loadMore,
    createProject,
    updateProject,
    heartProject,
    unheartProject,
    approveProject,
    rejectProject,
    resubmitProject
  };
}