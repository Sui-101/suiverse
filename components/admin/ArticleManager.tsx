'use client';

import { useState, useEffect } from 'react';
import { api } from '@/lib/api/client';
import { ArticleResponse, ArticleStatus } from '@/types/article';
import { CheckCircle, XCircle, Clock, ExternalLink } from 'lucide-react';

export default function ArticleManager() {
  const [articles, setArticles] = useState<ArticleResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'pending' | 'approved'>('pending');

  useEffect(() => {
    loadArticles();
  }, [filter]);

  const loadArticles = async () => {
    try {
      setLoading(true);
      const status = filter === 'pending' ? ArticleStatus.DRAFT : 
                    filter === 'approved' ? ArticleStatus.PUBLIC : 
                    undefined;
      
      const response = await api.article.list({ 
        idx: 1, 
        size: 50,
        status 
      });
      
      setArticles(response.items);
    } catch (error) {
      console.error('Failed to load articles:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = async (articleId: number, status: ArticleStatus) => {
    try {
      await api.article.update({ 
        article_id: articleId,
        status 
      });
      
      // Update local state
      setArticles(prev => prev.map(article => 
        article.article_id === articleId 
          ? { ...article, status }
          : article
      ));
    } catch (error) {
      console.error('Failed to update article status:', error);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-white">Article Management</h2>
        
        <div className="flex gap-2">
          <FilterButton
            active={filter === 'all'}
            onClick={() => setFilter('all')}
          >
            All
          </FilterButton>
          <FilterButton
            active={filter === 'pending'}
            onClick={() => setFilter('pending')}
          >
            Pending
          </FilterButton>
          <FilterButton
            active={filter === 'approved'}
            onClick={() => setFilter('approved')}
          >
            Approved
          </FilterButton>
        </div>
      </div>

      {loading ? (
        <div className="animate-pulse space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-24 bg-gray-800 rounded-lg" />
          ))}
        </div>
      ) : (
        <div className="space-y-4">
          {articles.map((article) => (
            <div
              key={article.article_id}
              className="bg-gray-800/50 backdrop-blur-sm rounded-lg p-6 border border-gray-700"
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <h3 className="text-lg font-semibold text-white mb-2">
                    {article.title}
                  </h3>
                  <p className="text-gray-400 mb-3 line-clamp-2">
                    {article.description}
                  </p>
                  <div className="flex items-center gap-4 text-sm">
                    <span className="text-gray-500">
                      By {article.registrar.name}
                    </span>
                    <span className="text-gray-500">
                      {new Date(article.created_at * 1000).toLocaleDateString()}
                    </span>
                    <a
                      href={article.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-1 text-blue-400 hover:text-blue-300"
                    >
                      <ExternalLink className="w-4 h-4" />
                      View Article
                    </a>
                  </div>
                </div>
                
                <div className="flex items-center gap-2 ml-4">
                  {article.status === ArticleStatus.DRAFT && (
                    <>
                      <button
                        onClick={() => handleStatusUpdate(article.article_id, ArticleStatus.PUBLIC)}
                        className="p-2 bg-green-600 hover:bg-green-700 text-white rounded-lg transition-colors"
                      >
                        <CheckCircle className="w-5 h-5" />
                      </button>
                      <button
                        onClick={() => handleStatusUpdate(article.article_id, ArticleStatus.PRIVATE)}
                        className="p-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors"
                      >
                        <XCircle className="w-5 h-5" />
                      </button>
                    </>
                  )}
                  {article.status === ArticleStatus.PUBLIC && (
                    <span className="px-3 py-1 bg-green-900/30 text-green-400 rounded-full text-sm">
                      Approved
                    </span>
                  )}
                  {article.status === ArticleStatus.PRIVATE && (
                    <span className="px-3 py-1 bg-red-900/30 text-red-400 rounded-full text-sm">
                      Rejected
                    </span>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function FilterButton({ 
  active, 
  onClick, 
  children 
}: { 
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      className={`px-4 py-2 rounded-lg font-medium transition-all ${
        active 
          ? 'bg-blue-600 text-white' 
          : 'bg-gray-800 text-gray-400 hover:text-white'
      }`}
    >
      {children}
    </button>
  );
}