import { useState, useEffect } from 'react';
import { clientRequest } from '@/lib/clientApi';

export interface Paginated<T> {
  idx: number;
  size: number;
  total: number;
  items: T[];
}

export function usePaginated<T>(url: string, deps: any[] = []) {
  const [data, setData] = useState<Paginated<T> | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    clientRequest<Paginated<T>>(url)
      .then(res => {
        if (mounted) setData(res);
      })
      .catch(err => {
        if (mounted) setError(err);
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, deps);

  return { data, loading, error };
}