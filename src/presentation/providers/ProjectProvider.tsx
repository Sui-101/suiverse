/**
 * Project Provider
 * 
 * Context provider for project-related state and operations using clean architecture
 */

'use client';

import React, { createContext, useContext, ReactNode } from 'react';
import { useCleanProjects, UseProjectsParams, UseProjectsResult } from '../hooks/useCleanProjects';

interface ProjectContextValue extends UseProjectsResult {
  // Additional context-specific methods can be added here
}

const ProjectContext = createContext<ProjectContextValue | null>(null);

interface ProjectProviderProps {
  children: ReactNode;
  defaultParams?: UseProjectsParams;
}

export function ProjectProvider({ 
  children, 
  defaultParams = { status: 'approved', autoLoad: true }
}: ProjectProviderProps) {
  const projectState = useCleanProjects(defaultParams);

  return (
    <ProjectContext.Provider value={projectState}>
      {children}
    </ProjectContext.Provider>
  );
}

export function useProjectContext(): ProjectContextValue {
  const context = useContext(ProjectContext);
  
  if (!context) {
    throw new Error('useProjectContext must be used within a ProjectProvider');
  }
  
  return context;
}

// Convenience hooks for specific project operations
export function useProjectList() {
  const { projects, totalCount, isLoading, error, refresh, loadMore } = useProjectContext();
  return { projects, totalCount, isLoading, error, refresh, loadMore };
}

export function useProjectActions() {
  const { 
    createProject, 
    updateProject, 
    heartProject, 
    unheartProject, 
    approveProject, 
    rejectProject, 
    resubmitProject 
  } = useProjectContext();
  
  return { 
    createProject, 
    updateProject, 
    heartProject, 
    unheartProject, 
    approveProject, 
    rejectProject, 
    resubmitProject 
  };
}

// Admin-specific hooks
export function useProjectAdminActions() {
  const { approveProject, rejectProject } = useProjectContext();
  return { approveProject, rejectProject };
}

// User-specific hooks
export function useUserProjectActions() {
  const { createProject, updateProject, resubmitProject } = useProjectContext();
  return { createProject, updateProject, resubmitProject };
}