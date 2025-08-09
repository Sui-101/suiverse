'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  BarChart3, TrendingUp, TrendingDown, Users,
  FileText, Award, Rocket, Activity, Calendar,
  Clock, AlertCircle, CheckCircle, XCircle
} from 'lucide-react';

interface StatDetail {
  label: string;
  value: number;
  change?: number;
  icon: React.ElementType;
  color: string;
}

interface StatsData {
  articles: number;
  users: number;
  certifications: number;
  projects: number;
  growth: {
    percentage: number;
    period: string;
  };
  details: {
    articles: {
      published: number;
      draft: number;
      pending: number;
      todayCount: number;
    };
    users: {
      active: number;
      verified: number;
      premium: number;
      newToday: number;
    };
    certifications: {
      completed: number;
      inProgress: number;
      passRate: number;
    };
    projects: {
      active: number;
      featured: number;
      newThisWeek: number;
    };
  };
  trends: {
    articles: number[];
    users: number[];
    certifications: number[];
    projects: number[];
  };
}

export default function StatsOverview() {
  const [stats, setStats] = useState<StatsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedMetric, setSelectedMetric] = useState<'articles' | 'users' | 'certifications' | 'projects'>('articles');

  useEffect(() => {
    fetchStats();
    // Refresh stats every 30 seconds
    const interval = setInterval(fetchStats, 30000);
    return () => clearInterval(interval);
  }, []);

  const fetchStats = async () => {
    try {
      const response = await fetch('/api/stats/mock');
      if (!response.ok) throw new Error('Failed to fetch stats');
      const data = await response.json();
      if (data.success && data.data) {
        setStats(data.data);
        setError(null);
      }
    } catch (err) {
      console.error('Failed to fetch stats:', err);
      setError('Failed to load statistics');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="bg-gray-800/50 rounded-xl p-6 animate-pulse">
            <div className="h-8 bg-gray-700 rounded mb-4" />
            <div className="h-12 bg-gray-700 rounded mb-2" />
            <div className="h-4 bg-gray-700 rounded w-2/3" />
          </div>
        ))}
      </div>
    );
  }

  if (error || !stats) {
    return (
      <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-6">
        <div className="flex items-center gap-3">
          <AlertCircle className="w-6 h-6 text-red-400" />
          <p className="text-red-400">{error || 'No data available'}</p>
        </div>
      </div>
    );
  }

  const mainStats: StatDetail[] = [
    {
      label: 'Total Articles',
      value: stats.articles,
      change: stats.details.articles.todayCount,
      icon: FileText,
      color: 'from-blue-400 to-cyan-400'
    },
    {
      label: 'Total Users',
      value: stats.users,
      change: stats.details.users.newToday,
      icon: Users,
      color: 'from-green-400 to-emerald-400'
    },
    {
      label: 'Certifications',
      value: stats.certifications,
      change: stats.details.certifications.completed - stats.certifications,
      icon: Award,
      color: 'from-purple-400 to-pink-400'
    },
    {
      label: 'Projects',
      value: stats.projects,
      change: stats.details.projects.newThisWeek,
      icon: Rocket,
      color: 'from-orange-400 to-red-400'
    }
  ];

  const getDetailedStats = () => {
    switch (selectedMetric) {
      case 'articles':
        return [
          { label: 'Published', value: stats.details.articles.published, icon: CheckCircle, color: 'text-green-400' },
          { label: 'Draft', value: stats.details.articles.draft, icon: Clock, color: 'text-yellow-400' },
          { label: 'Pending', value: stats.details.articles.pending, icon: AlertCircle, color: 'text-orange-400' },
          { label: 'Today', value: stats.details.articles.todayCount, icon: Calendar, color: 'text-blue-400' }
        ];
      case 'users':
        return [
          { label: 'Active', value: stats.details.users.active, icon: Activity, color: 'text-green-400' },
          { label: 'Verified', value: stats.details.users.verified, icon: CheckCircle, color: 'text-blue-400' },
          { label: 'Premium', value: stats.details.users.premium, icon: Award, color: 'text-purple-400' },
          { label: 'New Today', value: stats.details.users.newToday, icon: Users, color: 'text-cyan-400' }
        ];
      case 'certifications':
        return [
          { label: 'Completed', value: stats.details.certifications.completed, icon: CheckCircle, color: 'text-green-400' },
          { label: 'In Progress', value: stats.details.certifications.inProgress, icon: Clock, color: 'text-yellow-400' },
          { label: 'Pass Rate', value: stats.details.certifications.passRate, icon: TrendingUp, color: 'text-blue-400', suffix: '%' }
        ];
      case 'projects':
        return [
          { label: 'Active', value: stats.details.projects.active, icon: Activity, color: 'text-green-400' },
          { label: 'Featured', value: stats.details.projects.featured, icon: Award, color: 'text-purple-400' },
          { label: 'This Week', value: stats.details.projects.newThisWeek, icon: Calendar, color: 'text-blue-400' }
        ];
      default:
        return [];
    }
  };

  const getTrendData = () => {
    return stats.trends[selectedMetric] || [];
  };

  return (
    <div className="space-y-6">
      {/* Main Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {mainStats.map((stat, index) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className="bg-gray-800/50 backdrop-blur-sm rounded-xl border border-gray-700/50 p-6 hover:border-gray-600/50 transition-all"
          >
            <div className="flex items-start justify-between mb-4">
              <div className={`p-3 rounded-lg bg-gradient-to-br ${stat.color}`}>
                <stat.icon className="w-6 h-6 text-white" />
              </div>
              {stat.change !== undefined && stat.change > 0 && (
                <div className="flex items-center gap-1 text-green-400 text-sm">
                  <TrendingUp className="w-4 h-4" />
                  <span>+{stat.change}</span>
                </div>
              )}
            </div>
            <div>
              <p className="text-gray-400 text-sm mb-1">{stat.label}</p>
              <p className="text-3xl font-bold text-white">
                {stat.value.toLocaleString()}
              </p>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Detailed Stats Section */}
      <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl border border-gray-700/50 p-6">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl font-bold text-white flex items-center gap-2">
            <BarChart3 className="w-6 h-6 text-blue-400" />
            Detailed Metrics
          </h3>
          <div className="flex gap-2">
            {(['articles', 'users', 'certifications', 'projects'] as const).map((metric) => (
              <button
                key={metric}
                onClick={() => setSelectedMetric(metric)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  selectedMetric === metric
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                }`}
              >
                {metric.charAt(0).toUpperCase() + metric.slice(1)}
              </button>
            ))}
          </div>
        </div>

        {/* Detailed Stats Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          {getDetailedStats().map((detail, index) => (
            <div key={detail.label} className="bg-gray-700/50 rounded-lg p-4">
              <div className="flex items-center gap-2 mb-2">
                <detail.icon className={`w-4 h-4 ${detail.color}`} />
                <span className="text-sm text-gray-400">{detail.label}</span>
              </div>
              <p className="text-2xl font-bold text-white">
                {detail.value.toLocaleString()}{(detail as any).suffix || ''}
              </p>
            </div>
          ))}
        </div>

        {/* Trend Chart (simplified) */}
        <div className="bg-gray-700/30 rounded-lg p-4">
          <p className="text-sm text-gray-400 mb-3">7-Day Trend</p>
          <div className="flex items-end gap-2 h-24">
            {getTrendData().map((value, index) => (
              <div
                key={index}
                className="flex-1 bg-gradient-to-t from-blue-500 to-blue-400 rounded-t transition-all hover:opacity-80"
                style={{ height: `${(value / Math.max(...getTrendData())) * 100}%` }}
                title={`Day ${index + 1}: ${value}`}
              />
            ))}
          </div>
        </div>

        {/* Growth Indicator */}
        <div className="mt-6 p-4 bg-green-500/10 border border-green-500/30 rounded-lg">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-green-400" />
              <span className="text-green-400 font-medium">Overall Growth</span>
            </div>
            <span className="text-2xl font-bold text-green-400">
              +{stats.growth.percentage}%
            </span>
          </div>
          <p className="text-sm text-gray-400 mt-1">
            Compared to {stats.growth.period}
          </p>
        </div>
      </div>
    </div>
  );
}