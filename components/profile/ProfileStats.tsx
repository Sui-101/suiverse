'use client';

import { UserResponse } from '@/types/user';
import { Trophy, FileText, Folder, TrendingUp } from 'lucide-react';

interface ProfileStatsProps {
  user: UserResponse;
  articlesCount: number;
  projectsCount: number;
}

export default function ProfileStats({ user, articlesCount, projectsCount }: ProfileStatsProps) {
  const stats = [
    {
      label: 'Total Points',
      value: user.points.toLocaleString(),
      icon: Trophy,
      color: 'text-yellow-400',
      bgColor: 'bg-yellow-900/20',
    },
    {
      label: 'Articles',
      value: articlesCount,
      icon: FileText,
      color: 'text-blue-400',
      bgColor: 'bg-blue-900/20',
    },
    {
      label: 'Projects',
      value: projectsCount,
      icon: Folder,
      color: 'text-purple-400',
      bgColor: 'bg-purple-900/20',
    },
    {
      label: 'Rank',
      value: '#42', // Would need API support
      icon: TrendingUp,
      color: 'text-green-400',
      bgColor: 'bg-green-900/20',
    },
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-8">
      {stats.map((stat) => (
        <div
          key={stat.label}
          className="bg-gray-800/50 backdrop-blur-sm rounded-lg p-6 border border-gray-700"
        >
          <div className={`w-12 h-12 rounded-lg ${stat.bgColor} flex items-center justify-center mb-4`}>
            <stat.icon className={`w-6 h-6 ${stat.color}`} />
          </div>
          <div className="text-2xl font-bold text-white mb-1">{stat.value}</div>
          <div className="text-sm text-gray-400">{stat.label}</div>
        </div>
      ))}
    </div>
  );
}
