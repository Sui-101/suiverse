import { useState, useEffect, useRef } from 'react';

interface OGMetadata {
  title?: string;
  description?: string;
  image?: string;
  siteName?: string;
  favicon?: string;
  type?: string;
  url?: string;
}

// Simple in-memory cache for OG metadata
const metadataCache = new Map<string, { data: OGMetadata; timestamp: number }>();
const CACHE_DURATION = 15 * 60 * 1000; // 15 minutes

export function useOGMetadata(url: string | null) {
  const [metadata, setMetadata] = useState<OGMetadata | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  useEffect(() => {
    if (!url) {
      setMetadata(null);
      setLoading(false);
      setError(null);
      return;
    }

    // Check cache first
    const cached = metadataCache.get(url);
    if (cached && Date.now() - cached.timestamp < CACHE_DURATION) {
      setMetadata(cached.data);
      setLoading(false);
      return;
    }

    const fetchMetadata = async () => {
      setLoading(true);
      setError(null);

      // Cancel any previous request
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }

      // Create new abort controller
      abortControllerRef.current = new AbortController();

      try {
        const response = await fetch(
          `/api/og-metadata?url=${encodeURIComponent(url)}`,
          { signal: abortControllerRef.current.signal }
        );
        
        if (!response.ok) {
          throw new Error('Failed to fetch metadata');
        }

        const data = await response.json();
        
        // Cache the result
        metadataCache.set(url, { data, timestamp: Date.now() });
        
        setMetadata(data);
      } catch (err: any) {
        if (err.name === 'AbortError') {
          // Request was cancelled, ignore
          return;
        }
        
        setError(err as Error);
        
        // Fallback metadata on error
        try {
          const domain = new URL(url).origin;
          const fallbackData = {
            title: 'External Article',
            description: 'Click to view the full article',
            favicon: `${domain}/favicon.ico`,
            siteName: new URL(url).hostname.replace('www.', ''),
            type: 'article',
            url: url
          };
          setMetadata(fallbackData);
          
          // Cache the fallback too
          metadataCache.set(url, { data: fallbackData, timestamp: Date.now() });
        } catch {
          setMetadata(null);
        }
      } finally {
        setLoading(false);
      }
    };

    // Debounce the fetch
    const timeoutId = setTimeout(fetchMetadata, 300);
    
    return () => {
      clearTimeout(timeoutId);
      // Cancel any ongoing request
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, [url]);

  return { metadata, loading, error };
}