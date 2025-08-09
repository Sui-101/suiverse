import { useQuery } from '@tanstack/react-query';
import { topicGraphApi } from '@/src/infrastructure/api';

// Query keys
export const topicGraphKeys = {
  all: ['topicGraph'] as const,
  graph: (categoryId?: number) => [...topicGraphKeys.all, 'graph', categoryId] as const,
  stats: () => [...topicGraphKeys.all, 'stats'] as const,
  search: (query: string) => [...topicGraphKeys.all, 'search', query] as const,
};

// Get topic graph
export function useTopicGraph(categoryId?: number) {
  return useQuery({
    queryKey: topicGraphKeys.graph(categoryId),
    queryFn: async () => {
      const response = await topicGraphApi.v1TopicGraphGet({ 
        type: categoryId ? 'category' : undefined 
      });
      return response.data;
    },
    staleTime: 10 * 60 * 1000, // 10 minutes
    gcTime: 30 * 60 * 1000, // 30 minutes
  });
}

// Get topic graph stats
export function useTopicGraphStats() {
  return useQuery({
    queryKey: topicGraphKeys.stats(),
    queryFn: async () => {
      const response = await topicGraphApi.v1TopicGraphStatsGet();
      return response.data;
    },
    staleTime: 30 * 60 * 1000, // 30 minutes
    gcTime: 60 * 60 * 1000, // 1 hour
  });
}

// Search topics
export function useTopicSearch(query: string) {
  return useQuery({
    queryKey: topicGraphKeys.search(query),
    queryFn: async () => {
      const response = await topicGraphApi.v1TopicGraphSearchGet({ q: query });
      return response.data;
    },
    enabled: !!query && query.length > 0,
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes
  });
}