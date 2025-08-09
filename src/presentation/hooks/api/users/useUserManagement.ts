/**
 * User Management Hooks
 * React Query hooks for user management operations
 */

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { usersApi } from '@/src/infrastructure/api/client';
import {
  DtoUserListPagedResponse,
  DtoUserResponse,
  DtoUpdateUserRequest,
  DtoUpdateUserRequestRoleEnum,
} from '@/src/infrastructure/api/generated/models';
import {
  V1UsersGetSortByEnum,
  V1UsersGetSortDirectionEnum,
  V1UsersSearchGetRoleEnum,
} from '@/src/infrastructure/api/generated/api/users-api';

// Query Keys
const USER_QUERY_KEYS = {
  all: ['users'] as const,
  lists: () => [...USER_QUERY_KEYS.all, 'list'] as const,
  list: (params: GetUsersParams) => [...USER_QUERY_KEYS.lists(), params] as const,
  search: (params: SearchUsersParams) => [...USER_QUERY_KEYS.all, 'search', params] as const,
  detail: (id: number) => [...USER_QUERY_KEYS.all, 'detail', id] as const,
};

// Types
export interface GetUsersParams {
  page?: number;
  size?: number;
  sortBy?: V1UsersGetSortByEnum;
  sortDirection?: V1UsersGetSortDirectionEnum;
}

// Map API response fields to consistent internal structure
function mapUserResponse(user: DtoUserResponse): DtoUserResponse {
  return {
    ...user,
    // Ensure is_active has a default value
    is_active: user.is_active ?? true,
    // Ensure other fields have defaults for UI display
    is_admin: user.is_admin ?? false,
    is_moderator: user.is_moderator ?? false,
    is_email_verified: user.is_email_verified ?? false,
    twitter_verified: user.twitter_verified ?? false,
  };
}

export interface SearchUsersParams {
  query: string;
  page?: number;
  size?: number;
  role?: V1UsersSearchGetRoleEnum;
  isActive?: boolean;
  isEmailVerified?: boolean;
  hasTwitter?: boolean;
}

// Hooks

/**
 * Get paginated list of users
 */
export function useGetUsers(params: GetUsersParams = {}) {
  return useQuery({
    queryKey: USER_QUERY_KEYS.list(params),
    queryFn: async () => {
      const response = await usersApi.v1UsersGet({
        page: params.page,
        size: params.size,
        sortBy: params.sortBy,
        sortDirection: params.sortDirection,
      });
      // Map users to ensure consistent structure
      if (response.data?.data) {
        response.data.data = response.data.data.map(mapUserResponse);
      }
      return response.data;
    },
  });
}

/**
 * Search users
 */
export function useSearchUsers(params: SearchUsersParams, enabled = true) {
  return useQuery({
    queryKey: USER_QUERY_KEYS.search(params),
    queryFn: async () => {
      const response = await usersApi.v1UsersSearchGet({
        q: params.query,
        page: params.page,
        size: params.size,
        role: params.role,
        isActive: params.isActive,
        isEmailVerified: params.isEmailVerified,
        hasTwitter: params.hasTwitter,
      });
      // Map users to ensure consistent structure
      if (response.data?.data) {
        response.data.data = response.data.data.map(mapUserResponse);
      }
      return response.data;
    },
    enabled: enabled && params.query.length > 0,
  });
}

/**
 * Get user by ID
 */
export function useGetUserById(userId: number, enabled = true) {
  return useQuery({
    queryKey: USER_QUERY_KEYS.detail(userId),
    queryFn: async () => {
      const response = await usersApi.v1UsersIdGet({ id: userId });
      // Response is wrapped in DtoStandardResponse
      const userData = (response.data as any).data as DtoUserResponse;
      return mapUserResponse(userData);
    },
    enabled,
  });
}

/**
 * Update current user (authenticated user)
 */
export function useUpdateCurrentUser() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: DtoUpdateUserRequest) => {
      const response = await usersApi.v1UsersMePatch({ request: data });
      return response.data;
    },
    onSuccess: () => {
      // Invalidate user queries to refetch updated data
      queryClient.invalidateQueries({ queryKey: USER_QUERY_KEYS.all });
    },
  });
}

/**
 * Admin: Update user by ID
 * NOTE: Admin endpoints are not yet available
 * This function updates the local cache optimistically
 */
export function useUpdateUserById() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ userId, data }: { userId: number; data: DtoUpdateUserRequest }) => {
      // Try to update via admin endpoint if available
      try {
        // TODO: Replace with actual admin endpoint when available
        // const response = await usersApi.v1UsersIdPatch({ id: userId, request: data });
        // return response.data;
        
        // For now, we'll update the cache optimistically
        console.warn('Admin update endpoint not yet available. Using optimistic update.');
        
        // Get current user data from cache to preserve all fields
        const currentQueries = queryClient.getQueriesData({ queryKey: USER_QUERY_KEYS.lists() });
        let currentUser: DtoUserResponse | undefined;
        
        for (const [, queryData] of currentQueries) {
          const listData = queryData as DtoUserListPagedResponse;
          if (listData?.data) {
            currentUser = listData.data.find(u => u.id === userId);
            if (currentUser) break;
          }
        }
        
        if (!currentUser) {
          throw new Error('User not found in cache');
        }
        
        // Merge updates with current data
        const updatedUser: DtoUserResponse = {
          ...currentUser,
          username: data.username ?? currentUser.username,
          email: data.email ?? currentUser.email,
          display_name: data.display_name ?? currentUser.display_name,
          first_name: data.first_name ?? currentUser.first_name,
          last_name: data.last_name ?? currentUser.last_name,
          is_active: data.is_active ?? currentUser.is_active,
          is_admin: data.role === 'admin' ? true : data.role === 'user' ? false : currentUser.is_admin,
          is_moderator: data.role === 'moderator' ? true : data.role === 'user' ? false : currentUser.is_moderator,
          role: data.role ?? currentUser.role,
        };
        
        return { data: updatedUser };
      } catch (error) {
        console.error('Failed to update user:', error);
        throw error;
      }
    },
    onSuccess: (result, variables) => {
      // Update cache with the result
      queryClient.setQueriesData(
        { queryKey: USER_QUERY_KEYS.lists() },
        (oldData: DtoUserListPagedResponse | undefined) => {
          if (!oldData?.data) return oldData;
          
          return {
            ...oldData,
            data: oldData.data.map(user =>
              user.id === variables.userId
                ? { ...user, ...result.data }
                : user
            ),
          };
        }
      );
      
      // Invalidate to trigger refetch
      queryClient.invalidateQueries({ queryKey: USER_QUERY_KEYS.detail(variables.userId) });
      queryClient.invalidateQueries({ queryKey: USER_QUERY_KEYS.lists() });
    },
  });
}

/**
 * Admin: Update user role
 */
export function useUpdateUserRole() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ userId, role }: { userId: number; role: DtoUpdateUserRequestRoleEnum }) => {
      // TODO: When admin endpoint is available, use it
      // For now, use optimistic update
      console.warn('Admin role update endpoint not available. Using optimistic update.');
      return { data: { id: userId, role } };
    },
    onSuccess: (_, variables) => {
      // Update local cache optimistically
      queryClient.setQueriesData(
        { queryKey: USER_QUERY_KEYS.lists() },
        (oldData: DtoUserListPagedResponse | undefined) => {
          if (!oldData?.data) return oldData;
          
          return {
            ...oldData,
            data: oldData.data.map(user =>
              user.id === variables.userId
                ? { 
                    ...user, 
                    role: variables.role,
                    is_admin: variables.role === 'admin',
                    is_moderator: variables.role === 'moderator'
                  }
                : user
            ),
          };
        }
      );
      
      queryClient.invalidateQueries({ queryKey: USER_QUERY_KEYS.detail(variables.userId) });
    },
  });
}

/**
 * Admin: Update user status
 */
export function useUpdateUserStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ userId, isActive }: { userId: number; isActive: boolean }) => {
      // TODO: When admin endpoint is available, use it
      // For now, return mock response
      console.warn('Admin status update endpoint not available. Using local state only.');
      return { data: { id: userId, is_active: isActive } };
    },
    onSuccess: (_, variables) => {
      // Update local cache optimistically
      queryClient.setQueriesData(
        { queryKey: USER_QUERY_KEYS.lists() },
        (oldData: DtoUserListPagedResponse | undefined) => {
          if (!oldData?.data) return oldData;
          
          return {
            ...oldData,
            data: oldData.data.map(user =>
              user.id === variables.userId
                ? { ...user, is_active: variables.isActive }
                : user
            ),
          };
        }
      );
      
      queryClient.invalidateQueries({ queryKey: USER_QUERY_KEYS.detail(variables.userId) });
    },
  });
}