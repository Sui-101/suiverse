import { BACKEND_BASE_URL } from '@/lib/config';
import { BackendResponse } from '@/types/response';
import Cookies from 'js-cookie';

// Token management
let refreshPromise: Promise<boolean> | null = null;

function readToken(key: string): string {
  if (typeof window === 'undefined') return '';
  return localStorage.getItem(key) ?? Cookies.get(key) ?? '';
}

function writeTokens(access: string, refresh: string): void {
  if (typeof window !== 'undefined') {
    localStorage.setItem('authToken', access);
    localStorage.setItem('refreshToken', refresh);
  }
  Cookies.set('authToken', access, { sameSite: 'lax' });
  Cookies.set('refreshToken', refresh, { sameSite: 'lax' });
}

async function refreshAccessToken(): Promise<boolean> {
  if (!refreshPromise) {
    refreshPromise = (async () => {
      try {
        const refreshToken = readToken('refreshToken');
        if (!refreshToken) return false;

        const res = await fetch(`${BACKEND_BASE_URL}/api/auth/refresh`, {
          method: 'POST',
          credentials: 'include',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ refresh_token: refreshToken })
        });
        
        if (!res.ok) {
          console.error('Token refresh failed:', res.status);
          return false;
        }
        
        const body = await res.json() as BackendResponse<any>;
        
        if (!body.success || !body.data) {
          console.error('Token refresh failed:', body.error?.message);
          return false;
        }
        
        writeTokens(body.data.access_token, body.data.refresh_token);
        return true;
      } catch (e) {
        console.error('Failed to refresh token', e);
        return false;
      } finally {
        refreshPromise = null;
      }
    })();
  }
  return refreshPromise;
}

// Build URL with query parameters
function buildUrl(path: string, params?: Record<string, any>): string {
  const url = new URL(`${BACKEND_BASE_URL}${path}`);
  
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        url.searchParams.append(key, String(value));
      }
    });
  }
  
  return url.toString();
}

// Generic request function
async function request<T>(
  path: string,
  options: RequestInit = {},
  params?: Record<string, any>
): Promise<T> {
  const url = buildUrl(path, params);
  
  const headers = new Headers({
    'Content-Type': 'application/json',
    ...((options.headers as Record<string, string>) || {}),
  });

  let token = readToken('authToken');
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  const fetchOpts: RequestInit = {
    ...options,
    headers,
    credentials: 'include',
  };

  let res = await fetch(url, fetchOpts);

  // Handle 401 - try to refresh token
  if (res.status === 401 && path !== '/api/auth/refresh') {
    const ok = await refreshAccessToken();
    if (ok) {
      token = readToken('authToken');
      if (token) headers.set('Authorization', `Bearer ${token}`);
      res = await fetch(url, { ...fetchOpts, headers });
    }
  }

  const body = await res.json().catch((e) => {
    throw new Error(`Invalid JSON from ${url}: ${e}`);
  }) as BackendResponse<T>;

  if (!res.ok || !body.success) {
    const msg = body.error?.message || res.statusText || 'Request failed';
    throw new Error(msg);
  }

  return body.data as T;
}

// Paginated request function - returns the full response
async function paginatedRequest<T>(
  path: string,
  params?: Record<string, any>
): Promise<BackendResponse<T>> {
  const url = buildUrl(path, params);
  
  const headers = new Headers({
    'Content-Type': 'application/json',
  });

  let token = readToken('authToken');
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  const fetchOpts: RequestInit = {
    headers,
    credentials: 'include',
  };

  let res = await fetch(url, fetchOpts);

  if (res.status === 401 && path !== '/api/auth/refresh') {
    const ok = await refreshAccessToken();
    if (ok) {
      token = readToken('authToken');
      if (token) headers.set('Authorization', `Bearer ${token}`);
      res = await fetch(url, { ...fetchOpts, headers });
    }
  }

  const body = await res.json() as BackendResponse<T>;

  if (!res.ok || !body.success) {
    throw new Error(body.error?.message || 'Request failed');
  }

  return body;
}

// API client object
export const api = {
  // Auth endpoints - Match backend routes exactly
  auth: {
    validate: () => 
      request<any>('/api/auth/validate'),

    twitterSync: (data: { access_token: string; refresh_token?: string }) => 
      request<any>('/api/auth/twitter/sync', {
        method: 'POST',
        body: JSON.stringify(data)
      }),

    refresh: (data: { refresh_token: string }) => 
      request<any>('/api/auth/refresh', {
        method: 'POST',
        body: JSON.stringify(data)
      }),

    login: (data: { email: string; password: string }) => 
      request<any>('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify(data)
      }),

    signup: (data: { email: string; password: string; username: string }) => 
      request<any>('/api/auth/signup', {
        method: 'POST',
        body: JSON.stringify(data)
      }),

    verifyEmail: (data: { token: string }) => 
      request<any>('/api/auth/verify-email', {
        method: 'POST',
        body: JSON.stringify(data)
      }),
  },

  // User endpoints
  user: {
    list: (params?: { page?: number; size?: number }) => 
      paginatedRequest<any>('/api/user/list', params),

    search: (params: { q: string; page?: number; size?: number }) => 
      paginatedRequest<any>('/api/user/search', params),

    profile: (id?: string) => 
      request<any>('/api/user', id ? { id } : undefined),

    update: (data: any) => 
      request<any>('/api/user', {
        method: 'PATCH',
        body: JSON.stringify(data)
      }),
  },

  // Article endpoints - Note: backend uses idx for pagination
  article: {
    list: (params?: { idx?: number; size?: number; status?: string }) => 
      paginatedRequest<any>('/api/article/list', params),

    search: (params: { q: string; idx?: number; size?: number }) => 
      paginatedRequest<any>('/api/article/search', params),

    feed: (params?: { idx?: number; size?: number; days?: number }) => 
      paginatedRequest<any>('/api/article/feed', params),

    stats: () => 
      request<any>('/api/article/stats'),

    create: (data: any) => 
      request<any>('/api/article', {
        method: 'POST',
        body: JSON.stringify(data)
      }),

    update: (data: any) => 
      request<any>('/api/article', {
        method: 'PATCH',
        body: JSON.stringify(data)
      }),

    delete: (id?: string) => 
      request<void>('/api/article', {
        method: 'DELETE'
      }, id ? { id } : undefined),

    like: (id: string) => 
      request<void>('/api/article/like', {
        method: 'PUT'
      }, { id }),

    unlike: (id: string) => 
      request<void>('/api/article/like', {
        method: 'DELETE'
      }, { id }),
  },

  // Series endpoints
  series: {
    list: (params?: { idx?: number; size?: number }) => 
      paginatedRequest<any>('/api/series/list', params),

    search: (params: { q: string; idx?: number; size?: number }) => 
      paginatedRequest<any>('/api/series/search', params),

    create: (data: { name: string; description: string }) => 
      request<any>('/api/series', {
        method: 'POST',
        body: JSON.stringify(data)
      }),

    update: (id: string, data: { name: string; description: string }) => 
      request<any>(`/api/series/${id}`, {
        method: 'PATCH',
        body: JSON.stringify(data)
      }),

    delete: (id: string) => 
      request<void>(`/api/series/${id}`, {
        method: 'DELETE'
      }),

    addArticle: (id: string, data: { article_id: number }) => 
      request<void>(`/api/series/${id}/article`, {
        method: 'POST',
        body: JSON.stringify(data)
      }),

    removeArticle: (id: string, articleId: string) => 
      request<void>(`/api/series/${id}/article/${articleId}`, {
        method: 'DELETE'
      }),
  },

  // Quiz endpoints
  quiz: {
    list: () => 
      request<any[]>('/api/quiz/list'),

    create: (data: any) => 
      request<any>('/api/quiz', {
        method: 'POST',
        body: JSON.stringify(data)
      }),

    pending: () => 
      request<any[]>('/api/quiz/pending'),

    approve: (id: string) => 
      request<void>(`/api/quiz/${id}/approve`, {
        method: 'PUT'
      }),

    update: (id: string, data: any) => 
      request<any>(`/api/quiz/${id}`, {
        method: 'PATCH',
        body: JSON.stringify(data)
      }),

    delete: (id: string) => 
      request<void>(`/api/quiz/${id}`, {
        method: 'DELETE'
      }),
  },

  // Point endpoints
  point: {
    feed: (params?: { limit?: number }) => 
      request<any>('/api/point/feed', params),

    balanceList: (params?: { page?: number; size?: number }) => 
      paginatedRequest<any>('/api/point/balance/list', params),

    balance: () => 
      request<any>('/api/point/balance'),

    record: (params?: { page?: number; size?: number }) => 
      paginatedRequest<any>('/api/point/record', params),

    createRecord: (data: { user_id: number; amount: number; type: string; description: string }) => 
      request<any>('/api/point/record', {
        method: 'POST',
        body: JSON.stringify(data)
      }),
  },

  // Project endpoints
  project: {
    list: (params?: { idx?: number; size?: number }) => 
      paginatedRequest<any>('/api/project/list', params),

    search: (params: { q: string; idx?: number; size?: number }) => 
      paginatedRequest<any>('/api/project/search', params),

    feed: (params?: { idx?: number; size?: number }) => 
      paginatedRequest<any>('/api/project/feed', params),

    create: (data: any) => 
      request<any>('/api/project', {
        method: 'POST',
        body: JSON.stringify(data)
      }),

    update: (data: any) => 
      request<any>('/api/project', {
        method: 'PATCH',
        body: JSON.stringify(data)
      }),

    delete: (id?: string) => 
      request<void>('/api/project', {
        method: 'DELETE'
      }, id ? { id } : undefined),

    heart: (id: string) => 
      request<void>('/api/project/heart', {
        method: 'PUT'
      }, { id }),

    unheart: (id: string) => 
      request<void>('/api/project/heart', {
        method: 'DELETE'
      }, { id }),
  },

  // Organization endpoints
  organization: {
    list: (params?: { idx?: number; size?: number; status?: string }) => 
      paginatedRequest<any>('/api/organization/list', params),

    search: (params: { q: string; idx?: number; size?: number }) => 
      paginatedRequest<any>('/api/organization/search', params),

    create: (data: any) => 
      request<any>('/api/organization', {
        method: 'POST',
        body: JSON.stringify(data)
      }),

    update: (data: any) => 
      request<any>('/api/organization', {
        method: 'PATCH',
        body: JSON.stringify(data)
      }),

    delete: (id?: string) => 
      request<void>('/api/organization', {
        method: 'DELETE'
      }, id ? { id } : undefined),
  },

  // Category endpoints
  category: {
    list: (params?: { idx?: number; size?: number }) => 
      paginatedRequest<any>('/api/category/list', params),

    listByType: (params: { type: string }) => 
      request<any[]>('/api/category/type', params),

    articleCategories: () => 
      request<any[]>('/api/category/article/list'),

    projectCategories: () => 
      request<any[]>('/api/category/project/list'),

    create: (data: { name: string; description?: string; type: string }) => 
      request<any>('/api/category', {
        method: 'POST',
        body: JSON.stringify(data)
      }),

    update: (data: any) => 
      request<any>('/api/category', {
        method: 'PATCH',
        body: JSON.stringify(data)
      }),

    delete: (id?: string) => 
      request<void>('/api/category', {
        method: 'DELETE'
      }, id ? { id } : undefined),
  },

  // Image endpoints
  image: {
    createPresignedUrl: (data: { filename: string; content_type: string }) => 
      request<any>('/api/image', {
        method: 'POST',
        body: JSON.stringify(data)
      }),

    confirmUpload: (id: string) => 
      request<any>(`/api/image/${id}/confirm`, {
        method: 'POST'
      }),

    delete: (id: string) => 
      request<void>(`/api/image/${id}`, {
        method: 'DELETE'
      }),

    getUserImages: (params?: { page?: number; size?: number }) => 
      paginatedRequest<any>('/api/image/user', params),
  },

  // Topic Graph endpoints
  topicGraph: {
    getGraph: (params?: { type?: string; min_weight?: number; max_nodes?: number; include_stats?: boolean }) => 
      request<any>('/api/topic-graph', params),

    getSubgraph: (id: string, params?: { depth?: number }) => 
      request<any>(`/api/topic-graph/category/${id}/subgraph`, params),

    getConnections: (id: string) => 
      request<any>(`/api/topic-graph/category/${id}/connections`),

    search: (params: { q: string; limit?: number }) => 
      request<any>('/api/topic-graph/search', params),

    getStats: () => 
      request<any>('/api/topic-graph/stats'),
  },
};

// Export individual functions for custom usage
export { request, paginatedRequest, refreshAccessToken };