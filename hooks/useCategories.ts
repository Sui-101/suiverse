import { usePaginated } from './usePaginated';
import type { Category } from '@/types/category';

export function useCategories(open: boolean) {

  const { data, loading, error } = usePaginated<Category>(
    '/api/category/article/list',
    [open]
  );

  return {
    categories: data?.items ?? [],
    loading,
    error,
  };
}