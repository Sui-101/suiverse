import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { projectsApi } from '@/src/infrastructure/api';
import type {
  DtoCreateProjectRequest,
  DtoUpdateProjectRequest,
  DtoProjectListPagedResponse,
  DtoProjectResponse,
} from '@/src/infrastructure/api';

// Query keys
export const projectKeys = {
  all: ['projects'] as const,
  lists: () => [...projectKeys.all, 'list'] as const,
  list: (params: { idx?: number; size?: number; keyword?: string; status?: string; priority?: string }) => 
    [...projectKeys.lists(), params] as const,
  details: () => [...projectKeys.all, 'detail'] as const,
  detail: (id: number) => [...projectKeys.details(), id] as const,
};

// List projects
export function useProjects(params: {
  idx?: number;
  size?: number;
  keyword?: string;
  status?: string;
  priority?: string;
} = {}) {
  return useQuery({
    queryKey: projectKeys.list(params),
    queryFn: async () => {
      const response = await projectsApi.getProjectsApiV1ProjectsGet(
        params.idx || 1,
        params.size || 10,
        params.keyword,
        params.status,
        params.priority
      );
      return response.data;
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes
  });
}

// Get project by ID
export function useProject(id: number) {
  return useQuery({
    queryKey: projectKeys.detail(id),
    queryFn: async () => {
      const response = await projectsApi.getProjectApiV1ProjectsIdGet(id);
      return response.data;
    },
    enabled: !!id,
    staleTime: 5 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
  });
}

// Create project
export function useCreateProject() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (data: DtoCreateProjectRequest) => {
      const response = await projectsApi.createProjectApiV1ProjectsPost(data);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: projectKeys.lists() });
    },
  });
}

// Update project
export function useUpdateProject() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async ({ id, data }: { id: number; data: DtoUpdateProjectRequest }) => {
      const response = await projectsApi.updateProjectApiV1ProjectsIdPut(id, data);
      return response.data;
    },
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: projectKeys.detail(id) });
      queryClient.invalidateQueries({ queryKey: projectKeys.lists() });
    },
  });
}

// Delete project
export function useDeleteProject() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (id: number) => {
      const response = await projectsApi.deleteProjectApiV1ProjectsIdDelete(id);
      return response.data;
    },
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: projectKeys.detail(id) });
      queryClient.invalidateQueries({ queryKey: projectKeys.lists() });
    },
  });
}