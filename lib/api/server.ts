import { cookies } from 'next/headers';
import { BACKEND_BASE_URL } from '@/lib/config';
import { BackendResponse } from '@/types/response';
import { ArticleResponse } from '@/types/article';

const defaultHeaders = { 'Content-Type': 'application/json' };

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

// Generic server request function
async function serverRequest<T>(
  path: string,
  options: RequestInit = {},
  params?: Record<string, any>
): Promise<T> {
  const store = await cookies();
  const token = store.get('authToken')?.value ?? null;
  const url = buildUrl(path, params);

  const headers = new Headers({
    ...defaultHeaders,
    ...(options.headers || {}),
  });
  
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  let res = await fetch(url, {
    ...options,
    headers,
    credentials: 'include',
  });

  // Handle 401 - try to refresh token
  if (res.status === 401 && path !== '/api/auth/refresh') {
    const refreshToken = store.get('refreshToken')?.value;
    if (refreshToken) {
      const refreshRes = await fetch(`${BACKEND_BASE_URL}/api/auth/refresh`, {
        method: 'POST',
        headers: defaultHeaders,
        credentials: 'include',
        body: JSON.stringify({ refresh_token: refreshToken }),
      });
      
      if (refreshRes.ok) {
        const refreshData = await refreshRes.json() as BackendResponse<any>;
        if (refreshData.success && refreshData.data) {
          const { access_token, refresh_token } = refreshData.data;
          
          // Update cookies
          store.set('authToken', access_token, { 
            httpOnly: true, 
            secure: true, 
            sameSite: 'none', 
            path: '/' 
          });
          store.set('refreshToken', refresh_token, { 
            httpOnly: true, 
            secure: true, 
            sameSite: 'none', 
            path: '/' 
          });
          
          // Retry original request
          headers.set('Authorization', `Bearer ${access_token}`);
          res = await fetch(url, { ...options, headers, credentials: 'include' });
        }
      }
    }
  }

  const body = await res.json() as BackendResponse<T>;
  
  if (!res.ok || !body.success) {
    const errorMessage = body.error?.message || `HTTP ${res.status}`;
    throw new Error(errorMessage);
  }

  return body.data as T;
}

// Server API client object
export const serverApi = {
  // Auth endpoints - Match backend routes exactly
  auth: {
    validate: () => 
      serverRequest<any>('/api/auth/validate'),

    twitterSync: (data: { access_token: string; refresh_token?: string }) => 
      serverRequest<any>('/api/auth/twitter/sync', {
        method: 'POST',
        body: JSON.stringify(data)
      }),

    refresh: (data: { refresh_token: string }) => 
      serverRequest<any>('/api/auth/refresh', {
        method: 'POST',
        body: JSON.stringify(data)
      }),

    login: (data: { email: string; password: string }) => 
      serverRequest<any>('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify(data)
      }),

    signup: (data: { email: string; password: string; username: string }) => 
      serverRequest<any>('/api/auth/signup', {
        method: 'POST',
        body: JSON.stringify(data)
      }),

    verifyEmail: (data: { token: string }) => 
      serverRequest<any>('/api/auth/verify-email', {
        method: 'POST',
        body: JSON.stringify(data)
      }),
  },

  // User endpoints
  user: {
    list: (params?: { page?: number; size?: number }) => 
      serverRequest<any>('/api/user/list', params),

    search: (params: { q: string; page?: number; size?: number }) => 
      serverRequest<any>('/api/user/search', params),

    profile: (id?: string) => 
      serverRequest<any>('/api/user', id ? { id } : undefined),

    update: (data: any) => 
      serverRequest<any>('/api/user', {
        method: 'PATCH',
        body: JSON.stringify(data)
      }),
  },

  // Article endpoints - Note: backend uses idx for pagination
  article: {
    list: (params?: { idx?: number; size?: number; status?: string }) => 
        serverRequest<any>('/api/article/list', params),

    search: (params: { q: string; idx?: number; size?: number }) => 
        serverRequest<any>('/api/article/search', params),

    feed: (params?: { idx?: number; size?: number; days?: number }) => 
        serverRequest<ArticleResponse>('/api/article/feed', params),

    stats: () => 
      serverRequest<any>('/api/article/stats'),

    create: (data: any) => 
      serverRequest<any>('/api/article', {
        method: 'POST',
        body: JSON.stringify(data)
      }),

    update: (data: any) => 
      serverRequest<any>('/api/article', {
        method: 'PATCH',
        body: JSON.stringify(data)
      }),

    delete: (id?: string) => 
      serverRequest<void>('/api/article', {
        method: 'DELETE'
      }, id ? { id } : undefined),

    like: (id: string) => 
      serverRequest<void>('/api/article/like', {
        method: 'PUT'
      }, { id }),

    unlike: (id: string) => 
      serverRequest<void>('/api/article/like', {
        method: 'DELETE'
      }, { id }),
  },

  // Series endpoints
  series: {
    list: (params?: { idx?: number; size?: number }) => 
        serverRequest<any>('/api/series/list', params),

    search: (params: { q: string; idx?: number; size?: number }) => 
        serverRequest<any>('/api/series/search', params),

    create: (data: { name: string; description: string }) => 
      serverRequest<any>('/api/series', {
        method: 'POST',
        body: JSON.stringify(data)
      }),

    update: (id: string, data: { name: string; description: string }) => 
      serverRequest<any>(`/api/series/${id}`, {
        method: 'PATCH',
        body: JSON.stringify(data)
      }),

    delete: (id: string) => 
      serverRequest<void>(`/api/series/${id}`, {
        method: 'DELETE'
      }),

    addArticle: (id: string, data: { article_id: number }) => 
      serverRequest<void>(`/api/series/${id}/article`, {
        method: 'POST',
        body: JSON.stringify(data)
      }),

    removeArticle: (id: string, articleId: string) => 
      serverRequest<void>(`/api/series/${id}/article/${articleId}`, {
        method: 'DELETE'
      }),
  },

  // Quiz endpoints
  quiz: {
    list: () => 
      serverRequest<any[]>('/api/quiz/list'),

    create: (data: any) => 
      serverRequest<any>('/api/quiz', {
        method: 'POST',
        body: JSON.stringify(data)
      }),

    pending: () => 
      serverRequest<any[]>('/api/quiz/pending'),

    approve: (id: string) => 
      serverRequest<void>(`/api/quiz/${id}/approve`, {
        method: 'PUT'
      }),

    update: (id: string, data: any) => 
      serverRequest<any>(`/api/quiz/${id}`, {
        method: 'PATCH',
        body: JSON.stringify(data)
      }),

    delete: (id: string) => 
      serverRequest<void>(`/api/quiz/${id}`, {
        method: 'DELETE'
      }),
  },

  // Point endpoints
  point: {
    feed: (params?: { limit?: number }) => 
      serverRequest<any>('/api/point/feed', params),

    balanceList: (params?: { page?: number; size?: number }) => 
        serverRequest<any>('/api/point/balance/list', params),

    balance: () => 
      serverRequest<any>('/api/point/balance'),

    record: (params?: { page?: number; size?: number }) => 
        serverRequest<any>('/api/point/record', params),

    createRecord: (data: { user_id: number; amount: number; type: string; description: string }) => 
      serverRequest<any>('/api/point/record', {
        method: 'POST',
        body: JSON.stringify(data)
      }),
  },

  // Project endpoints
  project: {
    list: (params?: { idx?: number; size?: number }) => 
        serverRequest<any>('/api/project/list', params),

    search: (params: { q: string; idx?: number; size?: number }) => 
        serverRequest<any>('/api/project/search', params),

    feed: (params?: { idx?: number; size?: number }) => 
        serverRequest<any>('/api/project/feed', params),

    create: (data: any) => 
      serverRequest<any>('/api/project', {
        method: 'POST',
        body: JSON.stringify(data)
      }),

    update: (data: any) => 
      serverRequest<any>('/api/project', {
        method: 'PATCH',
        body: JSON.stringify(data)
      }),

    delete: (id?: string) => 
      serverRequest<void>('/api/project', {
        method: 'DELETE'
      }, id ? { id } : undefined),

    heart: (id: string) => 
      serverRequest<void>('/api/project/heart', {
        method: 'PUT'
      }, { id }),

    unheart: (id: string) => 
      serverRequest<void>('/api/project/heart', {
        method: 'DELETE'
      }, { id }),
  },

  // Organization endpoints
  organization: {
    list: (params?: { idx?: number; size?: number; status?: string }) => 
        serverRequest<any>('/api/organization/list', params),

    search: (params: { q: string; idx?: number; size?: number }) => 
        serverRequest<any>('/api/organization/search', params),

    create: (data: any) => 
      serverRequest<any>('/api/organization', {
        method: 'POST',
        body: JSON.stringify(data)
      }),

    update: (data: any) => 
      serverRequest<any>('/api/organization', {
        method: 'PATCH',
        body: JSON.stringify(data)
      }),

    delete: (id?: string) => 
      serverRequest<void>('/api/organization', {
        method: 'DELETE'
      }, id ? { id } : undefined),
  },

  // Category endpoints
  category: {
    list: (params?: { idx?: number; size?: number }) => 
        serverRequest<any>('/api/category/list', params),

    listByType: (params: { type: string }) => 
      serverRequest<any[]>('/api/category/type', params),

    articleCategories: () => 
      serverRequest<any[]>('/api/category/article/list'),

    projectCategories: () => 
      serverRequest<any[]>('/api/category/project/list'),

    create: (data: { name: string; description?: string; type: string }) => 
      serverRequest<any>('/api/category', {
        method: 'POST',
        body: JSON.stringify(data)
      }),

    update: (data: any) => 
      serverRequest<any>('/api/category', {
        method: 'PATCH',
        body: JSON.stringify(data)
      }),

    delete: (id?: string) => 
      serverRequest<void>('/api/category', {
        method: 'DELETE'
      }, id ? { id } : undefined),
  },

  // Image endpoints
  image: {
    createPresignedUrl: (data: { filename: string; content_type: string }) => 
      serverRequest<any>('/api/image', {
        method: 'POST',
        body: JSON.stringify(data)
      }),

    confirmUpload: (id: string) => 
      serverRequest<any>(`/api/image/${id}/confirm`, {
        method: 'POST'
      }),

    delete: (id: string) => 
      serverRequest<void>(`/api/image/${id}`, {
        method: 'DELETE'
      }),

    getUserImages: (params?: { page?: number; size?: number }) => 
        serverRequest<any>('/api/image/user', params),
  },

  // Topic Graph endpoints
  topicGraph: {
    getGraph: (params?: { type?: string; min_weight?: number; max_nodes?: number; include_stats?: boolean }) => 
      serverRequest<any>('/api/topic-graph', params),

    getSubgraph: (id: string, params?: { depth?: number }) => 
      serverRequest<any>(`/api/topic-graph/category/${id}/subgraph`, params),

    getConnections: (id: string) => 
      serverRequest<any>(`/api/topic-graph/category/${id}/connections`),

    search: (params: { q: string; limit?: number }) => 
      serverRequest<any>('/api/topic-graph/search', params),

    getStats: () => 
      serverRequest<any>('/api/topic-graph/stats'),
  },
};

// Export utility functions
export { serverRequest };