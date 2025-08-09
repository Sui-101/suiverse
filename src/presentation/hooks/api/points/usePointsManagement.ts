/**
 * Points Management Hooks
 * React Query hooks for points management operations
 */

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { pointsApi } from '@/src/infrastructure/api/client';
import {
  DtoAddPointsRequest,
  DtoSubtractPointsRequest,
  DtoTransferPointsRequest,
  DtoSystemPointStatsResponseWrapped,
  DtoPointBalanceResponseWrapped,
  DtoLeaderboardResponseWrapped,
} from '@/src/infrastructure/api/generated/models';

// Query Keys
const POINTS_QUERY_KEYS = {
  all: ['points'] as const,
  balance: () => [...POINTS_QUERY_KEYS.all, 'balance'] as const,
  stats: () => [...POINTS_QUERY_KEYS.all, 'stats'] as const,
  leaderboard: (params: GetLeaderboardParams) => [...POINTS_QUERY_KEYS.all, 'leaderboard', params] as const,
  history: (userId: number) => [...POINTS_QUERY_KEYS.all, 'history', userId] as const,
};

// Types
export interface GetLeaderboardParams {
  period?: 'all' | 'daily' | 'weekly' | 'monthly';
  limit?: number;
}

// Hooks

/**
 * Get current user's point balance
 */
export function useGetPointBalance() {
  return useQuery({
    queryKey: POINTS_QUERY_KEYS.balance(),
    queryFn: async () => {
      const response = await pointsApi.v1PointsBalanceGet();
      return response.data;
    },
  });
}

/**
 * Get system-wide points statistics (admin only)
 */
export function useGetPointsStats() {
  return useQuery({
    queryKey: POINTS_QUERY_KEYS.stats(),
    queryFn: async () => {
      const response = await pointsApi.v1PointsAdminStatsGet();
      return response.data;
    },
  });
}

/**
 * Get points leaderboard
 */
export function useGetLeaderboard(params: GetLeaderboardParams = {}) {
  return useQuery({
    queryKey: POINTS_QUERY_KEYS.leaderboard(params),
    queryFn: async () => {
      const response = await pointsApi.v1PointsLeaderboardGet({
        period: params.period,
        limit: params.limit
      });
      return response.data;
    },
  });
}

/**
 * Add points to a user (admin only)
 */
export function useAddPoints() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: DtoAddPointsRequest) => {
      const response = await pointsApi.v1PointsAddPost({ request: data });
      return response.data;
    },
    onSuccess: () => {
      // Invalidate relevant queries
      queryClient.invalidateQueries({ queryKey: POINTS_QUERY_KEYS.all });
    },
  });
}

/**
 * Subtract points from a user (admin only)
 */
export function useSubtractPoints() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: DtoSubtractPointsRequest) => {
      const response = await pointsApi.v1PointsSubtractPost({ request: data });
      return response.data;
    },
    onSuccess: () => {
      // Invalidate relevant queries
      queryClient.invalidateQueries({ queryKey: POINTS_QUERY_KEYS.all });
    },
  });
}

/**
 * Transfer points between users (admin only)
 */
export function useTransferPoints() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: DtoTransferPointsRequest) => {
      const response = await pointsApi.v1PointsTransferPost({ request: data });
      return response.data;
    },
    onSuccess: () => {
      // Invalidate relevant queries
      queryClient.invalidateQueries({ queryKey: POINTS_QUERY_KEYS.all });
    },
  });
}

/**
 * Get user's point history
 */
export function useGetUserPointHistory(userId: number, page = 1, size = 20) {
  return useQuery({
    queryKey: [...POINTS_QUERY_KEYS.history(userId), { page, size }],
    queryFn: async () => {
      const response = await pointsApi.v1PointsHistoryGet({
        page,
        perPage: size,
      });
      return response.data;
    },
    enabled: userId > 0,
  });
}