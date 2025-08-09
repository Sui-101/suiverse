'use client';

import Leaderboard from '@/components/leaderboard/Leaderboard';
import { motion } from 'framer-motion';
import { Trophy, Star, Zap, Users, TrendingUp, Award, Medal, Crown, Sparkles } from 'lucide-react';
import { useLeaderboardStats } from '@/src/presentation/hooks/api/points/useLeaderboard';

export default function LeaderboardPage() {
  const { data: stats, isLoading: statsLoading } = useLeaderboardStats();

  return (
    <main className="min-h-screen pt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Hero Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="text-center mb-12"
        >
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-yellow-500/20 to-orange-500/20 backdrop-blur-md border border-yellow-400/40 rounded-full mb-6">
            <Crown className="w-5 h-5 text-yellow-400" />
            <span className="text-sm text-yellow-300 font-medium">Community Champions</span>
            <Crown className="w-5 h-5 text-yellow-400" />
          </div>
          
          <h1 className="text-5xl md:text-6xl font-bold mb-4">
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 via-orange-400 to-red-400">
              SuiVerse
            </span>
            <span className="text-white ml-3">Leaderboard</span>
          </h1>
          
          <p className="text-xl text-gray-300 max-w-3xl mx-auto">
            Earn points by contributing articles, completing certifications, and helping the community grow
          </p>
        </motion.div>

        {/* Stats Cards */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12"
        >
          <div className="bg-gradient-to-br from-blue-600/20 to-blue-700/20 backdrop-blur-md rounded-xl p-6 border border-blue-500/20 hover:scale-105 transition-transform">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-blue-500/20 rounded-lg flex items-center justify-center">
                <Users className="w-6 h-6 text-blue-400" />
              </div>
              <span className="text-3xl font-bold text-white">
                {statsLoading ? (
                  <span className="animate-pulse">...</span>
                ) : (
                  stats?.totalUsers.toLocaleString() || '0'
                )}
              </span>
            </div>
            <h3 className="text-lg font-semibold text-white mb-1">Active Contributors</h3>
            <p className="text-sm text-gray-400">Users earning points</p>
          </div>

          <div className="bg-gradient-to-br from-purple-600/20 to-purple-700/20 backdrop-blur-md rounded-xl p-6 border border-purple-500/20 hover:scale-105 transition-transform">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-purple-500/20 rounded-lg flex items-center justify-center">
                <Zap className="w-6 h-6 text-purple-400" />
              </div>
              <span className="text-3xl font-bold text-white">
                {statsLoading ? (
                  <span className="animate-pulse">...</span>
                ) : (
                  formatLargeNumber(stats?.totalPoints || 0)
                )}
              </span>
            </div>
            <h3 className="text-lg font-semibold text-white mb-1">Total Points Earned</h3>
            <p className="text-sm text-gray-400">Across all community members</p>
          </div>

          <div className="bg-gradient-to-br from-green-600/20 to-green-700/20 backdrop-blur-md rounded-xl p-6 border border-green-500/20 hover:scale-105 transition-transform">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-green-500/20 rounded-lg flex items-center justify-center">
                <Trophy className="w-6 h-6 text-green-400" />
              </div>
              <span className="text-3xl font-bold text-white">
                {statsLoading ? (
                  <span className="animate-pulse">...</span>
                ) : (
                  stats?.weeklyChampions || '0'
                )}
              </span>
            </div>
            <h3 className="text-lg font-semibold text-white mb-1">Weekly Champions</h3>
            <p className="text-sm text-gray-400">Top performers this week</p>
          </div>
        </motion.div>

        {/* Point System Info */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="bg-gradient-to-r from-gray-800/50 to-gray-900/50 backdrop-blur-md rounded-2xl p-8 border border-gray-700 mb-12"
        >
          <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-3">
            <Sparkles className="w-7 h-7 text-yellow-400" />
            How to Earn Points
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            <PointCard
              points={10}
              action="Write an Article"
              icon={<Star className="w-6 h-6" />}
              color="blue"
            />
            <PointCard
              points={5}
              action="Complete a Quiz"
              icon={<Award className="w-6 h-6" />}
              color="green"
            />
            <PointCard
              points={20}
              action="Get Certified"
              icon={<Medal className="w-6 h-6" />}
              color="purple"
            />
            <PointCard
              points={2}
              action="Daily Login"
              icon={<TrendingUp className="w-6 h-6" />}
              color="yellow"
            />
          </div>
        </motion.div>

        {/* Leaderboard Component */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
        >
          <Leaderboard />
        </motion.div>
      </div>
    </main>
  );
}

function PointCard({ points, action, icon, color }: {
  points: number;
  action: string;
  icon: React.ReactNode;
  color: 'blue' | 'green' | 'purple' | 'yellow';
}) {
  const colorClasses = {
    blue: 'from-blue-500 to-cyan-500 text-blue-400',
    green: 'from-green-500 to-emerald-500 text-green-400',
    purple: 'from-purple-500 to-pink-500 text-purple-400',
    yellow: 'from-yellow-500 to-orange-500 text-yellow-400',
  };

  return (
    <motion.div
      whileHover={{ scale: 1.05 }}
      className="text-center p-4 rounded-xl bg-gray-800/30 border border-gray-700/50 hover:border-gray-600 transition-all"
    >
      <div className={`inline-flex p-3 rounded-xl bg-gradient-to-br ${colorClasses[color].split(' ').slice(0, 3).join(' ')} mb-3`}>
        {icon}
      </div>
      <div className={`text-3xl font-bold mb-2 ${colorClasses[color].split(' ').slice(-1)[0]}`}>
        +{points}
      </div>
      <p className="text-sm text-gray-300">{action}</p>
    </motion.div>
  );
}

function formatLargeNumber(num: number): string {
  if (num >= 1000000) return `${(num / 1000000).toFixed(1)}M`;
  if (num >= 1000) return `${(num / 1000).toFixed(1)}K`;
  return num.toLocaleString();
}