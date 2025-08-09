'use client';

import { useState, useEffect } from 'react';
import { topicGraphApi } from '@/src/infrastructure/api';
import { 
  FileText, 
  Folder, 
  Users, 
  TrendingUp,
  Award,
  Heart,
  Clock,
  CheckCircle,
  XCircle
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
      // Load topic graph stats as a proxy for overall stats
      const response = await topicGraphApi.v1TopicGraphStatsGet();
      const articleStats = response.data?.data || {};
      
      // Load other stats (would need API endpoints)
      setStats({
        totalArticles: articleStats.graph_stats?.total_articles || 0,
        pendingArticles: 0, // Need specific API
        totalProjects: articleStats.graph_stats?.total_projects || 0,
        pendingProjects: 3, // Mock data - Need API
        totalUsers: articleStats.graph_stats?.total_nodes || 0,
        totalQuizzes: 8, // Mock data - Need API
        pendingQuizzes: 2, // Mock data - Need API
        totalLikes: 0, // Need specific API
      });
    } catch (error) {
      console.error('Failed to load stats:', error);
      // Fallback to mock data if API fails
      setStats({
        totalArticles: 42,
        pendingArticles: 5,
        totalProjects: 15,
        pendingProjects: 3,
        totalUsers: 247,
        totalQuizzes: 8,
        pendingQuizzes: 2,
        totalLikes: 189,
      });
    }
  };

  const statCards = [
    {
      title: 'Total Articles',
      value: stats.totalArticles,
      pending: stats.pendingArticles,
      icon: FileText,
      color: 'text-blue-400',
      bgColor: 'bg-blue-400/30',
    },
    {
      title: 'Total Projects',
      value: stats.totalProjects,
      pending: stats.pendingProjects,
      icon: Folder,
      color: 'text-purple-400',
      bgColor: 'bg-purple-400/30',
    },
    {
      title: 'Total Users',
      value: stats.totalUsers,
      pending: 0,
      icon: Users,
      color: 'text-green-400',
      bgColor: 'bg-green-400/30',
    },
    {
      title: 'Total Quizzes',
      value: stats.totalQuizzes,
      pending: stats.pendingQuizzes,
      icon: Award,
      color: 'text-yellow-400',
      bgColor: 'bg-yellow-400/30',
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
                <span className="px-2 py-1 bg-yellow-400/40 text-yellow-200 rounded-full text-xs">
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
