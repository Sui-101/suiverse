import { useState, useEffect } from 'react';
import { usePaginated } from './usePaginated';
import type { UserResponse } from '@/types/article';

export function useUserSearch(query: string) {

  const [debounced, setDebounced] = useState(query);
  useEffect(() => {
    const t = setTimeout(() => setDebounced(query), 300);
    return () => clearTimeout(t);
  }, [query]);

  const { data, loading, error } = usePaginated<UserResponse>(
    debounced
      ? `/api/user/search?idx=1&size=10&q=${encodeURIComponent(debounced)}`
      : '',
    [debounced]
  );

  return {
    users: data?.items ?? [],
    loading,
    error,
  };
}
