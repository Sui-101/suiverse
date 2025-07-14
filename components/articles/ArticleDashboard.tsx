'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/providers/AuthProvider';
import { api } from '@/lib/api/client';
import { ArticleResponse, ArticleStatus } from '@/types/article';
import ArticleFilters from './ArticleFilters';
import ArticleGrid from './ArticleGrid';
import SuggestArticleModal from './SuggestArticleModal';
import { Plus, TrendingUp, Clock, BookOpen } from 'lucide-react';

export default function ArticleDashboard() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<'feed' | 'recent' | 'others'>('feed');
  const [articles, setArticles] = useState<ArticleResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [showSuggestModal, setShowSuggestModal] = useState(false);
  const [filters, setFilters] = useState({
    category: '',
    tags: [] as string[],
    search: '',
  });

  useEffect(() => {
    loadArticles();
  }, [activeTab, filters]);

  const loadArticles = async () => {
    try {
      setLoading(true);
      let response;

      if (activeTab === 'feed') {
        response = await api.article.feed({
          idx: 1,
          size: 20,
          starts_at: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
        });
      } else {
        response = await api.article.list({
          idx: 1,
          size: 20,
          status: ArticleStatus.PUBLIC,
          category_id: filters.category ? parseInt(filters.category) : undefined,
        });
      }

      setArticles(response.items);
    } catch (error) {
      console.error('Failed to load articles:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-4xl font-bold text-white">Articles</h1>
        {user && (
          <button
            onClick={() => setShowSuggestModal(true)}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
          >
            <Plus className="w-5 h-5" />
            Suggest Article
          </button>
        )}
      </div>

      {/* Tab Navigation */}
      <div className="flex gap-1 p-1 bg-gray-800/50 backdrop-blur-sm rounded-lg mb-8">
        <TabButton
          active={activeTab === 'feed'}
          onClick={() => setActiveTab('feed')}
          icon={<TrendingUp className="w-4 h-4" />}
        >
          Feeds
        </TabButton>
        <TabButton
          active={activeTab === 'recent'}
          onClick={() => setActiveTab('recent')}
          icon={<Clock className="w-4 h-4" />}
        >
          추천 시리즈
        </TabButton>
        <TabButton
          active={activeTab === 'others'}
          onClick={() => setActiveTab('others')}
          icon={<BookOpen className="w-4 h-4" />}
        >
          Others
        </TabButton>
      </div>

      {/* Content */}
      <div className="space-y-8">
        {/* Feeds Section */}
        {activeTab === 'feed' && (
          <section>
            <div className="bg-gradient-to-r from-blue-900/20 to-purple-900/20 backdrop-blur-sm rounded-xl p-8 border border-gray-700">
              <h2 className="text-2xl font-bold text-white mb-4">Trending This Week</h2>
              <ArticleGrid articles={articles} loading={loading} featured />
            </div>
          </section>
        )}

        {/* Series Section */}
        {activeTab === 'recent' && (
          <section>
            <SeriesList />
          </section>
        )}

        {/* Others Section */}
        {activeTab === 'others' && (
          <section>
            <ArticleFilters filters={filters} onChange={setFilters} />
            <ArticleGrid articles={articles} loading={loading} />
          </section>
        )}
      </div>

      {/* Analytics & Contribute Sidebar */}
      <aside className="fixed right-8 top-32 w-64 space-y-4">
        <AnalyticsCard />
        <ContributeCard onSuggest={() => setShowSuggestModal(true)} />
      </aside>

      {/* Suggest Article Modal */}
      {showSuggestModal && (
        <SuggestArticleModal
          onClose={() => setShowSuggestModal(false)}
          onSuccess={() => {
            setShowSuggestModal(false);
            loadArticles();
          }}
        />
      )}
    </div>
  );
}

function TabButton({ 
  active, 
  onClick, 
  icon, 
  children 
}: { 
  active: boolean; 
  onClick: () => void; 
  icon: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      className={`
        flex items-center gap-2 px-4 py-2 rounded-md font-medium transition-all
        ${active 
          ? 'bg-blue-600 text-white' 
          : 'text-gray-400 hover:text-white hover:bg-gray-700/50'
        }
      `}
    >
      {icon}
      {children}
    </button>
  );
}