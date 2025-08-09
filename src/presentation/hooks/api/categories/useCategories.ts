import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { categoriesApi } from '@/src/infrastructure/api';
import type {
  DtoCategoryRequest,
  DtoCategoryUpdateRequest,
  DtoCategoryListPagedResponse,
  DtoCategoryResponse,
} from '@/src/infrastructure/api';

// Query keys
export const categoryKeys = {
  all: ['categories'] as const,
  lists: () => [...categoryKeys.all, 'list'] as const,
  list: (params: { idx?: number; size?: number; keyword?: string }) => 
    [...categoryKeys.lists(), params] as const,
  details: () => [...categoryKeys.all, 'detail'] as const,
  detail: (id: number) => [...categoryKeys.details(), id] as const,
  bySlug: (slug: string) => [...categoryKeys.all, 'slug', slug] as const,
  connections: () => [...categoryKeys.all, 'connections'] as const,
};

// List categories
export function useCategories(params: {
  idx?: number;
  size?: number;
  keyword?: string;
} = {}) {
  return useQuery({
    queryKey: categoryKeys.list(params),
    queryFn: async () => {
      const response = await categoriesApi.v1CategoriesGet(
        params.idx || 1,
        params.size || 50
      );
      return response.data;
    },
    staleTime: 10 * 60 * 1000, // 10 minutes
    gcTime: 30 * 60 * 1000, // 30 minutes
  });
}

// Get category by ID
export function useCategory(id: number) {
  return useQuery({
    queryKey: categoryKeys.detail(id),
    queryFn: async () => {
      // Note: There's no individual category GET endpoint in the generated API
      // This might need to be implemented differently
      throw new Error('Get category by ID endpoint not available');
      return response.data;
    },
    enabled: !!id,
    staleTime: 10 * 60 * 1000,
    gcTime: 30 * 60 * 1000,
  });
}

// Get category by slug
export function useCategoryBySlug(slug: string) {
  return useQuery({
    queryKey: categoryKeys.bySlug(slug),
    queryFn: async () => {
      // Note: There's no category by slug endpoint in the generated API
      // This might need to be implemented differently
      throw new Error('Get category by slug endpoint not available');
      return response.data;
    },
    enabled: !!slug,
    staleTime: 10 * 60 * 1000,
    gcTime: 30 * 60 * 1000,
  });
}

// Get category connections
export function useCategoryConnections() {
  return useQuery({
    queryKey: categoryKeys.connections(),
    queryFn: async () => {
      // Note: There's no category connections endpoint in the generated API
      // This might need to be implemented differently
      throw new Error('Get category connections endpoint not available');
      return response.data;
    },
    staleTime: 30 * 60 * 1000, // 30 minutes
    gcTime: 60 * 60 * 1000, // 1 hour
  });
}

// Create category
export function useCreateCategory() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (data: DtoCategoryRequest) => {
      const response = await categoriesApi.v1CategoriesPost(data);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: categoryKeys.lists() });
      queryClient.invalidateQueries({ queryKey: categoryKeys.connections() });
    },
  });
}

// Update category
export function useUpdateCategory() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async ({ id, data }: { id: number; data: DtoCategoryUpdateRequest }) => {
      const response = await categoriesApi.v1CategoriesIdPut(id, data);
      return response.data;
    },
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: categoryKeys.detail(id) });
      queryClient.invalidateQueries({ queryKey: categoryKeys.lists() });
      queryClient.invalidateQueries({ queryKey: categoryKeys.connections() });
    },
  });
}

// Delete category
export function useDeleteCategory() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (id: number) => {
      const response = await categoriesApi.v1CategoriesIdDelete(id);
      return response.data;
    },
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: categoryKeys.detail(id) });
      queryClient.invalidateQueries({ queryKey: categoryKeys.lists() });
      queryClient.invalidateQueries({ queryKey: categoryKeys.connections() });
    },
  });
}