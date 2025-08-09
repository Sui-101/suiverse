/**
 * Leaderboard Hooks
 * React Query hooks for leaderboard operations
 */

import { useQuery } from '@tanstack/react-query';
import { pointsApi } from '@/src/infrastructure/api';
import { DtoLeaderboardEntry, DtoUserResponse } from '@/src/infrastructure/api/generated/models';

// Query Keys
const LEADERBOARD_QUERY_KEYS = {
  all: ['leaderboard'] as const,
  list: (period: string, limit: number) => [...LEADERBOARD_QUERY_KEYS.all, 'list', period, limit] as const,
  rank: (period: string) => [...LEADERBOARD_QUERY_KEYS.all, 'rank', period] as const,
  stats: () => [...LEADERBOARD_QUERY_KEYS.all, 'stats'] as const,
};

// Types
export type LeaderboardPeriod = 'all' | 'daily' | 'weekly' | 'monthly';

export interface LeaderboardData {
  leaderboard: DtoLeaderboardEntry[];
  period: string;
}

export interface LeaderboardStats {
  totalUsers: number;
  totalPoints: number;
  weeklyChampions: number;
}

export interface UserRankData {
  rank?: number;
  total_points?: number;
  user?: DtoUserResponse;
}

// Hooks

/**
 * Get leaderboard data
 */
export function useLeaderboard(period: LeaderboardPeriod = 'all', limit: number = 50) {
  return useQuery({
    queryKey: LEADERBOARD_QUERY_KEYS.list(period, limit),
    queryFn: async () => {
      const response = await pointsApi.v1PointsLeaderboardGet({
        period,
        limit
      });
      
      // Extract the nested data structure
      const leaderboardData: LeaderboardData = {
        leaderboard: response.data?.data?.leaderboard || [],
        period: response.data?.data?.period || period,
      };
      
      return leaderboardData;
    },
    staleTime: 1000 * 60 * 5, // Consider data stale after 5 minutes
    refetchInterval: 1000 * 60 * 5, // Refetch every 5 minutes
  });
}

/**
 * Get user's rank in leaderboard
 */
export function useUserRank(period: LeaderboardPeriod = 'all') {
  return useQuery({
    queryKey: LEADERBOARD_QUERY_KEYS.rank(period),
    queryFn: async () => {
      const response = await pointsApi.v1PointsRankGet({
        period
      });
      
      // The response should contain rank data
      const rankData = response.data?.data;
      return rankData as UserRankData;
    },
    staleTime: 1000 * 60 * 5,
  });
}

/**
 * Get leaderboard statistics
 */
export function useLeaderboardStats() {
  return useQuery({
    queryKey: LEADERBOARD_QUERY_KEYS.stats(),
    queryFn: async () => {
      // Get different period leaderboards to calculate stats
      const [allTimeResponse, weeklyResponse, monthlyResponse] = await Promise.all([
        pointsApi.v1PointsLeaderboardGet({ period: 'all', limit: 1000 }),
        pointsApi.v1PointsLeaderboardGet({ period: 'weekly', limit: 100 }),
        pointsApi.v1PointsLeaderboardGet({ period: 'monthly', limit: 100 }),
      ]);
      
      const allTimeLeaderboard = allTimeResponse.data?.data?.leaderboard || [];
      const weeklyLeaderboard = weeklyResponse.data?.data?.leaderboard || [];
      
      // Calculate statistics
      const stats: LeaderboardStats = {
        totalUsers: allTimeLeaderboard.filter(entry => (entry.total_points || 0) > 0).length,
        totalPoints: allTimeLeaderboard.reduce((sum, entry) => sum + (entry.total_points || 0), 0),
        weeklyChampions: weeklyLeaderboard.filter(entry => (entry.total_points || 0) > 100).length,
      };
      
      return stats;
    },
    staleTime: 1000 * 60 * 30, // Cache for 30 minutes
  });
}