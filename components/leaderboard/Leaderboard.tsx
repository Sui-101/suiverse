'use client';

import { useState } from 'react';
import { Trophy, Medal, Award, TrendingUp, Crown, Sparkles, Flame, User, ChevronUp, ChevronDown, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useLeaderboard, useUserRank, LeaderboardPeriod } from '@/src/presentation/hooks/api/points/useLeaderboard';
import { useCleanAuth } from '@/src/presentation/hooks/useCleanAuth';
import { DtoLeaderboardEntry } from '@/src/infrastructure/api/generated/models';
import Link from 'next/link';
import Image from 'next/image';

export default function Leaderboard() {
  const [timeframe, setTimeframe] = useState<LeaderboardPeriod>('all');
  const { auth } = useCleanAuth();
  const currentUserId = auth?.user?.id;

  // Fetch leaderboard data
  const { data: leaderboardData, isLoading, error, refetch } = useLeaderboard(timeframe, 100);
  const { data: userRank } = useUserRank(timeframe);

  const getRankIcon = (rank: number) => {
    switch (rank) {
      case 1:
        return <Crown className="w-8 h-8 text-yellow-400 drop-shadow-lg" />;
      case 2:
        return <Medal className="w-7 h-7 text-gray-300 drop-shadow-lg" />;
      case 3:
        return <Medal className="w-7 h-7 text-orange-400 drop-shadow-lg" />;
      default:
        return null;
    }
  };

  const getRankStyle = (rank: number, isCurrentUser: boolean) => {
    if (isCurrentUser) {
      return 'bg-gradient-to-r from-cyan-600/30 to-blue-600/30 border-2 border-cyan-500/50 shadow-lg shadow-cyan-500/20';
    }
    
    switch (rank) {
      case 1:
        return 'bg-gradient-to-r from-yellow-500/30 to-amber-500/30 border-2 border-yellow-400/50 shadow-lg shadow-yellow-400/20';
      case 2:
        return 'bg-gradient-to-r from-gray-400/30 to-slate-400/30 border-2 border-gray-300/50 shadow-lg shadow-gray-300/20';
      case 3:
        return 'bg-gradient-to-r from-orange-500/30 to-amber-600/30 border-2 border-orange-400/50 shadow-lg shadow-orange-400/20';
      default:
        return 'bg-gray-800/30 border border-gray-700/50 hover:bg-gray-800/50';
    }
  };

  const getPointsChange = (userId: number) => {
    // This would come from API comparing with previous period
    // For now, return mock data
    const changes = [500, -200, 350, 100, -50, 200, 150, -100, 300, 250];
    return changes[userId % 10] || 0;
  };

  const formatNumber = (num: number) => {
    if (num >= 1000000) return `${(num / 1000000).toFixed(1)}M`;
    if (num >= 1000) return `${(num / 1000).toFixed(1)}K`;
    return num.toLocaleString();
  };

  if (error) {
    return (
      <div className="text-center py-12">
        <Trophy className="w-16 h-16 mx-auto text-red-500 mb-4" />
        <p className="text-red-400 mb-4">Failed to load leaderboard</p>
        <button
          onClick={() => refetch()}
          className="px-4 py-2 bg-red-600/20 text-red-400 rounded-lg hover:bg-red-600/30 transition-colors"
        >
          Try Again
        </button>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-center py-12">
          <Loader2 className="w-8 h-8 animate-spin text-cyan-500" />
        </div>
        {[1, 2, 3, 4, 5].map((i) => (
          <div key={i} className="animate-pulse">
            <div className="h-24 bg-gray-800/50 rounded-xl" />
          </div>
        ))}
      </div>
    );
  }

  const entries = leaderboardData?.leaderboard || [];
  const topThree = entries.slice(0, 3);
  const restEntries = entries.slice(3);

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h2 className="text-3xl font-bold text-white flex items-center gap-3">
          <Trophy className="w-10 h-10 text-yellow-400" />
          Leaderboard
        </h2>
        
        {/* Timeframe selector */}
        <div className="flex gap-2 p-1 bg-gray-800/50 rounded-xl">
          {(['all', 'monthly', 'weekly', 'daily'] as const).map((period) => (
            <button
              key={period}
              onClick={() => setTimeframe(period)}
              className={`px-5 py-2.5 rounded-lg text-sm font-medium transition-all ${
                timeframe === period
                  ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-lg'
                  : 'text-gray-400 hover:text-white hover:bg-gray-700/50'
              }`}
            >
              {period === 'all' ? 'All Time' : 
               period === 'daily' ? 'Today' : 
               period === 'weekly' ? 'This Week' : 
               'This Month'}
            </button>
          ))}
        </div>
      </div>

      {/* Current User Rank (if logged in and not in top list) */}
      {currentUserId && userRank && userRank.rank && userRank.rank > 10 && (
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-gradient-to-r from-cyan-600/20 to-blue-600/20 rounded-xl p-6 border-2 border-cyan-500/30"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="text-3xl font-bold text-cyan-400">#{userRank.rank}</div>
              <div>
                <p className="text-white font-semibold">Your Ranking</p>
                <p className="text-gray-400 text-sm">Keep contributing to climb higher!</p>
              </div>
            </div>
            <div className="text-right">
              <div className="text-2xl font-bold text-white">{formatNumber(userRank.total_points || 0)}</div>
              <p className="text-sm text-gray-400">points</p>
            </div>
          </div>
        </motion.div>
      )}

      {/* Top 3 Showcase */}
      {topThree.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* 2nd Place */}
          {topThree[1] && (
            <motion.div
              initial={{ opacity: 0, x: -50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 }}
              className="md:mt-8"
            >
              <TopUserCard entry={topThree[1]} rank={2} isCurrentUser={topThree[1].user?.id === currentUserId} />
            </motion.div>
          )}
          
          {/* 1st Place */}
          {topThree[0] && (
            <motion.div
              initial={{ opacity: 0, y: -50 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
            >
              <TopUserCard entry={topThree[0]} rank={1} isCurrentUser={topThree[0].user?.id === currentUserId} />
            </motion.div>
          )}
          
          {/* 3rd Place */}
          {topThree[2] && (
            <motion.div
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3 }}
              className="md:mt-8"
            >
              <TopUserCard entry={topThree[2]} rank={3} isCurrentUser={topThree[2].user?.id === currentUserId} />
            </motion.div>
          )}
        </div>
      )}

      {/* Rest of the leaderboard */}
      <div className="space-y-3">
        <AnimatePresence>
          {restEntries.map((entry, index) => {
            const actualRank = entry.rank || (index + 4);
            const isCurrentUser = entry.user?.id === currentUserId;
            const pointChange = getPointsChange(entry.user?.id || 0);
            
            return (
              <motion.div
                key={entry.user?.id || index}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                transition={{ delay: index * 0.02 }}
                className={`rounded-xl p-5 backdrop-blur-sm transition-all ${getRankStyle(actualRank, isCurrentUser)}`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-5">
                    {/* Rank */}
                    <div className="w-16 text-center">
                      <span className={`text-2xl font-bold ${
                        isCurrentUser ? 'text-cyan-400' : 'text-gray-400'
                      }`}>
                        #{actualRank}
                      </span>
                    </div>
                    
                    {/* User info */}
                    <Link 
                      href={`/profile/${entry.user?.id}`}
                      className="flex items-center gap-4 hover:opacity-80 transition-opacity"
                    >
                      {/* Avatar */}
                      <div className="relative">
                        {entry.user?.image?.url ? (
                          <Image 
                            src={entry.user.image.url} 
                            alt={entry.user?.username || 'User'} 
                            width={48}
                            height={48}
                            className="w-12 h-12 rounded-full border-2 border-gray-700 object-cover"
                            unoptimized
                          />
                        ) : (
                          <div className="w-12 h-12 rounded-full bg-gradient-to-br from-cyan-600 to-blue-600 flex items-center justify-center">
                            {entry.user?.username ? (
                              <span className="text-white font-bold text-lg">
                                {entry.user.username[0].toUpperCase()}
                              </span>
                            ) : (
                              <User className="w-6 h-6 text-white" />
                            )}
                          </div>
                        )}
                        {isCurrentUser && (
                          <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-cyan-500 rounded-full border-2 border-gray-900" />
                        )}
                      </div>
                      
                      <div>
                        <h3 className={`font-semibold ${
                          isCurrentUser ? 'text-cyan-400' : 'text-white'
                        }`}>
                          {entry.user?.display_name || entry.user?.username || 'Anonymous'}
                          {isCurrentUser && <span className="ml-2 text-xs">(You)</span>}
                        </h3>
                        <div className="flex items-center gap-3 text-sm">
                          <span className="text-gray-500">@{entry.user?.username || 'unknown'}</span>
                          {pointChange !== 0 && (
                            <span className={`flex items-center gap-1 ${
                              pointChange > 0 ? 'text-green-400' : 'text-red-400'
                            }`}>
                              {pointChange > 0 ? (
                                <ChevronUp className="w-3 h-3" />
                              ) : (
                                <ChevronDown className="w-3 h-3" />
                              )}
                              {Math.abs(pointChange)}
                            </span>
                          )}
                        </div>
                      </div>
                    </Link>
                  </div>
                  
                  {/* Points */}
                  <div className="text-right">
                    <div className="flex items-center gap-2">
                      {actualRank <= 10 && <Flame className="w-5 h-5 text-orange-400" />}
                      <span className={`text-2xl font-bold ${
                        isCurrentUser ? 'text-cyan-400' : 'text-white'
                      }`}>
                        {formatNumber(entry.total_points || 0)}
                      </span>
                    </div>
                    <p className="text-sm text-gray-500">points</p>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>

      {entries.length === 0 && (
        <div className="text-center py-16 bg-gray-800/30 rounded-xl">
          <Trophy className="w-20 h-20 mx-auto text-gray-600 mb-4" />
          <p className="text-gray-400 text-lg">No leaderboard data available</p>
          <p className="text-gray-500 text-sm mt-2">Be the first to earn points!</p>
        </div>
      )}
    </div>
  );
}

// Component for top 3 users
function TopUserCard({ entry, rank, isCurrentUser }: { 
  entry: DtoLeaderboardEntry; 
  rank: number; 
  isCurrentUser?: boolean;
}) {
  const getRankGradient = () => {
    switch (rank) {
      case 1:
        return 'from-yellow-400 via-amber-400 to-orange-400';
      case 2:
        return 'from-gray-300 via-gray-200 to-gray-300';
      case 3:
        return 'from-orange-400 via-amber-500 to-orange-500';
      default:
        return 'from-gray-500 to-gray-600';
    }
  };

  const user = entry.user;

  return (
    <div className={`relative ${rank === 1 ? 'scale-110' : ''}`}>
      <div className={`bg-gradient-to-br ${
        rank === 1 ? 'from-yellow-500/20 to-amber-500/20' :
        rank === 2 ? 'from-gray-400/20 to-slate-400/20' :
        'from-orange-500/20 to-amber-600/20'
      } rounded-2xl p-6 border-2 ${
        rank === 1 ? 'border-yellow-400/50' :
        rank === 2 ? 'border-gray-300/50' :
        'border-orange-400/50'
      } backdrop-blur-sm text-center transform transition-transform hover:scale-105`}>
        
        {/* Rank Badge */}
        <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
          <div className={`bg-gradient-to-r ${getRankGradient()} w-12 h-12 rounded-full flex items-center justify-center shadow-xl`}>
            <span className="text-white font-bold text-lg">{rank}</span>
          </div>
        </div>
        
        {/* Crown for 1st place */}
        {rank === 1 && (
          <div className="absolute -top-10 left-1/2 transform -translate-x-1/2">
            <Crown className="w-8 h-8 text-yellow-400 animate-pulse" />
          </div>
        )}
        
        {/* Avatar */}
        <Link href={`/profile/${user?.id}`} className="block mt-4 mb-4">
          {user?.image?.url ? (
            <Image
              src={user.image.url}
              alt={user?.username || 'User'}
              width={80}
              height={80}
              className={`w-20 h-20 rounded-full mx-auto border-4 ${
                rank === 1 ? 'border-yellow-400' :
                rank === 2 ? 'border-gray-300' :
                'border-orange-400'
              } object-cover hover:scale-110 transition-transform`}
              unoptimized
            />
          ) : (
            <div className={`w-20 h-20 rounded-full mx-auto bg-gradient-to-br ${getRankGradient()} flex items-center justify-center`}>
              {user?.username ? (
                <span className="text-white font-bold text-2xl">
                  {user.username[0].toUpperCase()}
                </span>
              ) : (
                <User className="w-10 h-10 text-white" />
              )}
            </div>
          )}
        </Link>
        
        {/* Username */}
        <h3 className={`font-bold text-lg mb-1 ${
          isCurrentUser ? 'text-cyan-400' : 'text-white'
        }`}>
          {user?.display_name || user?.username || 'Anonymous'}
          {isCurrentUser && <span className="block text-xs mt-1">(You)</span>}
        </h3>
        {user?.username && (
          <p className="text-sm text-gray-400 mb-3">@{user.username}</p>
        )}
        
        {/* Points */}
        <div className="flex items-center justify-center gap-2 mb-2">
          <Sparkles className={`w-5 h-5 ${
            rank === 1 ? 'text-yellow-400' :
            rank === 2 ? 'text-gray-300' :
            'text-orange-400'
          }`} />
          <span className="text-2xl font-bold text-white">
            {(entry.total_points || 0).toLocaleString()}
          </span>
        </div>
        <p className="text-sm text-gray-400">points</p>
      </div>
    </div>
  );
}