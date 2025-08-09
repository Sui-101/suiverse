import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { usersApi, userPreferencesApi } from '@/src/infrastructure/api';
import type {
  DtoUserProfileResponse,
  DtoUpdateUserPreferencesRequest,
} from '@/src/infrastructure/api';

// Query keys
export const userKeys = {
  all: ['users'] as const,
  lists: () => [...userKeys.all, 'list'] as const,
  details: () => [...userKeys.all, 'detail'] as const,
  detail: (id: number) => [...userKeys.details(), id] as const,
  profile: () => [...userKeys.all, 'profile'] as const,
  preferences: (userId: number) => [...userKeys.all, 'preferences', userId] as const,
  bookmarks: (userId: number) => [...userKeys.all, 'bookmarks', userId] as const,
  stats: (userId: number) => [...userKeys.all, 'stats', userId] as const,
};

// Get current user profile
export function useUserProfile() {
  return useQuery({
    queryKey: userKeys.profile(),
    queryFn: async () => {
      const response = await usersApi.v1UsersMeGet();
      return response.data;
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes
  });
}

// Get user by ID
export function useUser(id: number) {
  return useQuery({
    queryKey: userKeys.detail(id),
    queryFn: async () => {
      const response = await usersApi.v1UsersIdGet({ id });
      return response.data;
    },
    enabled: !!id,
    staleTime: 5 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
  });
}

// Get user preferences (current user only)
export function useUserPreferences() {
  return useQuery({
    queryKey: userKeys.preferences(0), // 0 for current user
    queryFn: async () => {
      const response = await userPreferencesApi.v1UsersMePreferencesGet();
      return response.data;
    },
    staleTime: 5 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
  });
}

// Update user preferences
export function useUpdateUserPreferences() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (data: DtoUpdateUserPreferencesRequest) => {
      const response = await userPreferencesApi.v1UsersMePreferencesPatch({ request: data });
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: userKeys.preferences(0) });
    },
  });
}

// TODO: Bookmark and stats endpoints not available in current API
// These functions are commented out until the backend provides these endpoints

// // Get user bookmarks
// export function useUserBookmarks(userId: number, params?: {
//   idx?: number;
//   size?: number;
// }) {
//   return useQuery({
//     queryKey: [...userKeys.bookmarks(userId), params],
//     queryFn: async () => {
//       const response = await usersApi.getUserBookmarksApiV1UsersIdBookmarksGet(
//         userId,
//         params?.idx || 1,
//         params?.size || 20
//       );
//       return response.data;
//     },
//     enabled: !!userId,
//     staleTime: 5 * 60 * 1000,
//     gcTime: 10 * 60 * 1000,
//   });
// }

// // Add bookmark
// export function useAddBookmark() {
//   const queryClient = useQueryClient();
  
//   return useMutation({
//     mutationFn: async ({ userId, articleId }: { userId: number; articleId: number }) => {
//       const response = await usersApi.addBookmarkApiV1UsersIdBookmarksArticleIdPost(userId, articleId);
//       return response.data;
//     },
//     onSuccess: (_, { userId }) => {
//       queryClient.invalidateQueries({ queryKey: userKeys.bookmarks(userId) });
//     },
//   });
// }

// // Remove bookmark
// export function useRemoveBookmark() {
//   const queryClient = useQueryClient();
  
//   return useMutation({
//     mutationFn: async ({ userId, articleId }: { userId: number; articleId: number }) => {
//       const response = await usersApi.removeBookmarkApiV1UsersIdBookmarksArticleIdDelete(userId, articleId);
//       return response.data;
//     },
//     onSuccess: (_, { userId }) => {
//       queryClient.invalidateQueries({ queryKey: userKeys.bookmarks(userId) });
//     },
//   });
// }

// // Get user stats
// export function useUserStats(userId: number) {
//   return useQuery({
//     queryKey: userKeys.stats(userId),
//     queryFn: async () => {
//       const response = await usersApi.getUserStatsApiV1UsersIdStatsGet(userId);
//       return response.data;
//     },
//     enabled: !!userId,
//     staleTime: 5 * 60 * 1000,
//     gcTime: 10 * 60 * 1000,
//   });
// }