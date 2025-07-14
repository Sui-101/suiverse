'use client';

import { useState, useEffect } from 'react';
import { api } from '@/lib/api/client';
import { 
  FileText, 
  Folder, 
  Users, 
  TrendingUp,
  Award,
  Heart
} from 'lucide-react';

export default function AdminStats() {
  const [stats, setStats] = useState({
    totalArticles: 0,
    pendingArticles: 0,
    totalProjects: 0,
    pendingProjects: 0,
    totalUsers: 0,
    totalQuizzes: 0,
    pendingQuizzes: 0,
    totalLikes: 0,
  });

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    try {
      // Load article stats
      const articleStats = await api.article.stats();
      
      // Load other stats (would need API endpoints)
      setStats({
        totalArticles: articleStats.total_articles,
        pendingArticles: articleStats.draft_articles,
        totalProjects: 0, // Need API
        pendingProjects: 0, // Need API
        totalUsers: 0, // Need API
        totalQuizzes: 0, // Need API
        pendingQuizzes: 0, // Need API
        totalLikes: articleStats.total_likes,
      });
    } catch (error) {
      console.error('Failed to load stats:', error);
    }
  };

  const statCards = [
    {
      title: 'Total Articles',
      value: stats.totalArticles,
      pending: stats.pendingArticles,
      icon: FileText,
      color: 'text-blue-400',
      bgColor: 'bg-blue-900/20',
    },
    {
      title: 'Total Projects',
      value: stats.totalProjects,
      pending: stats.pendingProjects,
      icon: Folder,
      color: 'text-purple-400',
      bgColor: 'bg-purple-900/20',
    },
    {
      title: 'Total Users',
      value: stats.totalUsers,
      pending: 0,
      icon: Users,
      color: 'text-green-400',
      bgColor: 'bg-green-900/20',
    },
    {
      title: 'Total Quizzes',
      value: stats.totalQuizzes,
      pending: stats.pendingQuizzes,
      icon: Award,
      color: 'text-yellow-400',
      bgColor: 'bg-yellow-900/20',
    },
  ];

  return (
    <div className="space-y-8">
      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((stat) => (
          <div
            key={stat.title}
            className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-6 border border-gray-700"
          >
            <div className="flex items-center justify-between mb-4">
              <stat.icon className={`w-8 h-8 ${stat.color}`} />
              {stat.pending > 0 && (
                <span className="px-2 py-1 bg-yellow-900/30 text-yellow-400 rounded-full text-xs">
                  {stat.pending} pending
                </span>
              )}
            </div>
            <div className="text-3xl font-bold text-white mb-1">
              {stat.value.toLocaleString()}
            </div>
            <div className="text-gray-400">{stat.title}</div>
          </div>
        ))}
      </div>

      {/* Recent Activity */}
      <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-6 border border-gray-700">
        <h3 className="text-xl font-semibold text-white mb-4">Recent Activity</h3>
        <div className="space-y-3">
          {/* This would be populated with real data */}
          <ActivityItem
            icon={FileText}
            action="New article submitted"
            item="Understanding Sui Move"
            time="5 minutes ago"
            status="pending"
          />
          <ActivityItem
            icon={Folder}
            action="Project approved"
            item="SuiSwap DEX"
            time="1 hour ago"
            status="approved"
          />
          <ActivityItem
            icon={Award}
            action="Quiz rejected"
            item="Advanced Move Patterns"
            time="2 hours ago"
            status="rejected"
          />
        </div>
      </div>
    </div>
  );
}

function ActivityItem({ 
  icon: Icon, 
  action, 
  item, 
  time, 
  status 
}: {
  icon: any;
  action: string;
  item: string;
  time: string;
  status: 'pending' | 'approved' | 'rejected';
}) {
  const statusConfig = {
    pending: { icon: Clock, color: 'text-yellow-400' },
    approved: { icon: CheckCircle, color: 'text-green-400' },
    rejected: { icon: XCircle, color: 'text-red-400' },
  };

  const StatusIcon = statusConfig[status].icon;

  return (
    <div className="flex items-center gap-4">
      <Icon className="w-5 h-5 text-gray-400" />
      <div className="flex-1">
        <p className="text-gray-300">
          {action}: <span className="text-white font-medium">{item}</span>
        </p>
        <p className="text-sm text-gray-500">{time}</p>
      </div>
      <StatusIcon className={`w-5 h-5 ${statusConfig[status].color}`} />
    </div>
  );
}
