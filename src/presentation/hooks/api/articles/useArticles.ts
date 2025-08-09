import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { articlesApi } from '@/src/infrastructure/api';
import type {
  DtoArticleRequest,
  DtoArticleUpdateRequestV2,
  DtoArticleListPagedResponse,
  DtoArticleResponse,
} from '@/src/infrastructure/api';

// Query keys
export const articleKeys = {
  all: ['articles'] as const,
  lists: () => [...articleKeys.all, 'list'] as const,
  list: (params: { idx?: number; size?: number; keyword?: string; categories?: number[]; authorId?: number }) => 
    [...articleKeys.lists(), params] as const,
  details: () => [...articleKeys.all, 'detail'] as const,
  detail: (id: number) => [...articleKeys.details(), id] as const,
  bySlug: (slug: string) => [...articleKeys.all, 'slug', slug] as const,
  stats: (id: number) => [...articleKeys.all, 'stats', id] as const,
};

// List articles
export function useArticles(params: {
  idx?: number;
  size?: number;
  keyword?: string;
  categories?: number[];
  authorId?: number;
} = {}) {
  return useQuery({
    queryKey: articleKeys.list(params),
    queryFn: async () => {
      const response = await articlesApi.v1ArticlesGet({
        page: params.idx || 1,
        perPage: params.size || 10,
        search: params.keyword,
        categoryIds: params.categories?.join(','),
        authorId: params.authorId
      });
      return response.data;
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes
  });
}

// Get article by ID
export function useArticle(id: number) {
  return useQuery({
    queryKey: articleKeys.detail(id),
    queryFn: async () => {
      const response = await articlesApi.v1ArticlesIdGet({ id });
      return response.data;
    },
    enabled: !!id,
    staleTime: 5 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
  });
}

// Get article by slug
export function useArticleBySlug(slug: string) {
  return useQuery({
    queryKey: articleKeys.bySlug(slug),
    queryFn: async () => {
      const response = await articlesApi.v1ArticlesSlugSlugGet({ slug });
      return response.data;
    },
    enabled: !!slug,
    staleTime: 5 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
  });
}

// Get article stats
export function useArticleStats(id: number) {
  return useQuery({
    queryKey: articleKeys.stats(id),
    queryFn: async () => {
      const response = await articlesApi.v1ArticlesIdStatsGet({ id });
      return response.data;
    },
    enabled: !!id,
    staleTime: 30 * 1000, // 30 seconds
    gcTime: 60 * 1000, // 1 minute
  });
}

// Create article
export function useCreateArticle() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (data: DtoArticleRequest) => {
      const response = await articlesApi.v1ArticlesPost({ request: data });
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: articleKeys.lists() });
    },
  });
}

// Update article
export function useUpdateArticle() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async ({ id, data }: { id: number; data: DtoArticleUpdateRequestV2 }) => {
      const response = await articlesApi.v1ArticlesIdPut({ id, articleUpdateRequestV2: data });
      return response.data;
    },
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: articleKeys.detail(id) });
      queryClient.invalidateQueries({ queryKey: articleKeys.lists() });
    },
  });
}

// Delete article
export function useDeleteArticle() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (id: number) => {
      const response = await articlesApi.v1ArticlesIdDelete({ id });
      return response.data;
    },
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: articleKeys.detail(id) });
      queryClient.invalidateQueries({ queryKey: articleKeys.lists() });
    },
  });
}

// Heart/Like article
export function useHeartArticle() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (id: number) => {
      const response = await articlesApi.v1ArticlesIdLikePost({ id });
      return response.data;
    },
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: articleKeys.detail(id) });
      queryClient.invalidateQueries({ queryKey: articleKeys.stats(id) });
    },
  });
}

// Unheart/Unlike article
export function useUnheartArticle() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (id: number) => {
      const response = await articlesApi.v1ArticlesIdLikeDelete({ id });
      return response.data;
    },
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: articleKeys.detail(id) });
      queryClient.invalidateQueries({ queryKey: articleKeys.stats(id) });
    },
  });
}