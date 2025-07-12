'use client';

import { useState } from 'react';
import {
  Settings,
  FileText,
  Tag,
  BarChart3,
  Shield,
} from 'lucide-react';
import CategoryManager from './CategoryManager';
import ArticleManager from './ArticleManager';

type TabType = 'categories' | 'articles';

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState<TabType>('categories');

  return (
    <div className="flex items-center justify-center py-16">
      <div className="w-[90%] sm:w-[85%] md:w-[900px] lg:w-[1100px] xl:w-[1200px] bg-gray-800/80 backdrop-blur-md rounded-xl shadow-lg overflow-hidden">
        {/* Header */}
        <div className="p-6 border-b border-gray-700">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 p-2.5">
                <Shield className="h-6 w-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-white">Admin Dashboard</h1>
                <p className="text-sm text-gray-300">Manage your content and settings</p>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <button className="rounded-lg bg-gray-700/50 px-3 py-2 text-sm font-medium text-gray-300 hover:bg-gray-600/50 transition-colors">
                <BarChart3 className="h-4 w-4 mr-1.5 inline" />
                Analytics
              </button>
              <button className="rounded-lg bg-gradient-to-r from-blue-600 to-indigo-600 px-3 py-2 text-sm font-medium text-white hover:from-blue-700 hover:to-indigo-700 transition-all">
                <Settings className="h-4 w-4 mr-1.5 inline" />
                Settings
              </button>
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="px-6 py-4 border-b border-gray-700">
          <div className="flex space-x-1 rounded-full bg-gray-700 p-1">
            <button
              onClick={() => setActiveTab('categories')}
              className={`flex items-center space-x-2 rounded-full px-4 py-2.5 text-sm font-medium transition-all ${
                activeTab === 'categories'
                  ? 'bg-gray-600 text-white shadow-inner'
                  : 'text-gray-300 hover:text-white'
              }`}
            >
              <Tag className="h-4 w-4" />
              <span>Categories</span>
            </button>
            <button
              onClick={() => setActiveTab('articles')}
              className={`flex items-center space-x-2 rounded-full px-4 py-2.5 text-sm font-medium transition-all ${
                activeTab === 'articles'
                  ? 'bg-gray-600 text-white shadow-inner'
                  : 'text-gray-300 hover:text-white'
              }`}
            >
              <FileText className="h-4 w-4" />
              <span>Articles</span>
            </button>
          </div>
        </div>

        {/* Content Area - Scrollable with max height */}
        <div className="max-h-[70vh] overflow-y-auto">
          <div className="p-6">
            {activeTab === 'categories' && <CategoryManager />}
            {activeTab === 'articles' && <ArticleManager />}
          </div>
        </div>
      </div>
    </div>
  );
}