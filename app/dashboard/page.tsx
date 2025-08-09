'use client';

import { useRouter } from 'next/navigation';
import { useCleanAuth } from '@/src/presentation/hooks/useCleanAuth';
import { useCleanArticles } from '@/src/presentation/hooks/useCleanArticles';
import { useCleanProjects } from '@/src/presentation/hooks/useCleanProjects';
import { BarChart3, BookOpen, Folder, TrendingUp, Users, Activity, Award } from 'lucide-react';
// import { motion } from 'framer-motion';
import Link from 'next/link';
import { useEffect } from 'react';

export default function DashboardPage() {
  const { auth, isAuthenticated, isLoading } = useCleanAuth();
  const router = useRouter();
  const user = auth?.user;
  
  const { 
    articles: recentArticles, 
    isLoading: articlesLoading,
    pagination: articlesPagination
  } = useCleanArticles({ size: 5 });
  
  const { 
    projects: recentProjects, 
    isLoading: projectsLoading
  } = useCleanProjects({ size: 5 });

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.push('/login');
    }
  }, [isAuthenticated, isLoading, router]);

  if (isLoading || !isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500" />
      </div>
    );
  }

  const stats = {
    totalArticles: articlesPagination?.totalPages || 0,
    totalProjects: 0, // Need to get from API
    totalViews: recentArticles ? recentArticles.reduce((sum, article) => sum + (article.viewCount || 0), 0) : 0,
    totalLikes: recentArticles ? recentArticles.reduce((sum, article) => sum + (article.likeCount || 0), 0) : 0,
  };

  return (
    <div className="min-h-screen py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        {/* Welcome Section */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-400 mb-2">
            Welcome back, {user?.username || 'User'}!
          </h1>
          <p className="text-gray-400">
            Here&apos;s an overview of your SuiVerse activity
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-6 border border-gray-700">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-400 text-sm">Total Articles</p>
                <p className="text-3xl font-bold text-white mt-1">{stats.totalArticles}</p>
              </div>
              <BookOpen className="h-8 w-8 text-blue-500" />
            </div>
          </div>

          <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-6 border border-gray-700">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-400 text-sm">Total Projects</p>
                <p className="text-3xl font-bold text-white mt-1">{stats.totalProjects}</p>
              </div>
              <Folder className="h-8 w-8 text-purple-500" />
            </div>
          </div>

          <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-6 border border-gray-700">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-400 text-sm">Total Views</p>
                <p className="text-3xl font-bold text-white mt-1">{stats.totalViews.toLocaleString()}</p>
              </div>
              <TrendingUp className="h-8 w-8 text-green-500" />
            </div>
          </div>

          <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-6 border border-gray-700">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-400 text-sm">Total Likes</p>
                <p className="text-3xl font-bold text-white mt-1">{stats.totalLikes.toLocaleString()}</p>
              </div>
              <Activity className="h-8 w-8 text-red-500" />
            </div>
          </div>
        </div>

        {/* Recent Activity */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Recent Articles */}
          <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-6 border border-gray-700">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-semibold text-white">Recent Articles</h2>
              <Link 
                href="/articles" 
                className="text-blue-400 hover:text-blue-300 text-sm transition-colors"
              >
                View all →
              </Link>
            </div>
            <div className="space-y-4">
              {recentArticles && recentArticles.length > 0 ? (
                recentArticles.map((article) => (
                  <Link
                    key={article.id}
                    href={`/articles/${article.id}`}
                    className="block p-4 bg-gray-700/50 rounded-lg hover:bg-gray-700 transition-colors"
                  >
                    <h3 className="font-medium text-white mb-1 line-clamp-1">
                      {article.title}
                    </h3>
                    <div className="flex items-center gap-4 text-sm text-gray-400">
                      <span>{article.viewCount} views</span>
                      <span>{article.likeCount} likes</span>
                      <span>{new Date(article.createdAt).toLocaleDateString()}</span>
                    </div>
                  </Link>
                ))
              ) : (
                <p className="text-gray-400 text-center py-4">No articles yet</p>
              )}
            </div>
          </div>

          {/* Recent Projects */}
          <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-6 border border-gray-700">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-semibold text-white">Recent Projects</h2>
              <Link 
                href="/projects" 
                className="text-purple-400 hover:text-purple-300 text-sm transition-colors"
              >
                View all →
              </Link>
            </div>
            <div className="space-y-4">
              {recentProjects && recentProjects.length > 0 ? (
                recentProjects.map((project) => (
                  <Link
                    key={project.id}
                    href={`/projects/${project.id}`}
                    className="block p-4 bg-gray-700/50 rounded-lg hover:bg-gray-700 transition-colors"
                  >
                    <h3 className="font-medium text-white mb-1 line-clamp-1">
                      {project.name}
                    </h3>
                    <p className="text-sm text-gray-400 line-clamp-2 mb-2">
                      {project.description}
                    </p>
                    <div className="flex items-center gap-4 text-sm text-gray-400">
                      <span>{project.heartCount} hearts</span>
                      <span>{project.viewCount} views</span>
                    </div>
                  </Link>
                ))
              ) : (
                <p className="text-gray-400 text-center py-4">No projects yet</p>
              )}
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="mt-8 bg-gray-800/50 backdrop-blur-sm rounded-xl p-6 border border-gray-700">
          <h2 className="text-xl font-semibold text-white mb-4">Quick Actions</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <Link
              href="/articles/new"
              className="flex items-center justify-center gap-2 px-4 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors"
            >
              <BookOpen className="h-5 w-5" />
              Write Article
            </Link>
            <Link
              href="/projects/submit"
              className="flex items-center justify-center gap-2 px-4 py-3 bg-purple-600 hover:bg-purple-700 text-white rounded-lg font-medium transition-colors"
            >
              <Folder className="h-5 w-5" />
              Submit Project
            </Link>
            <Link
              href="/profile"
              className="flex items-center justify-center gap-2 px-4 py-3 bg-gray-700 hover:bg-gray-600 text-white rounded-lg font-medium transition-colors"
            >
              <Users className="h-5 w-5" />
              View Profile
            </Link>
            <Link
              href="/certificates"
              className="flex items-center justify-center gap-2 px-4 py-3 bg-green-600 hover:bg-green-700 text-white rounded-lg font-medium transition-colors"
            >
              <BarChart3 className="h-5 w-5" />
              Get Certified
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}