'use client';

import { motion } from 'framer-motion';
import { ArticleResponse } from '@/types/article';
import { ExternalLink, Heart, Clock, User, Building } from 'lucide-react';
import { useAuth } from '@/presentation/hooks/auth/useAuth';
import { useHeartArticle, useUnheartArticle } from '@/src/presentation/hooks/api';
import { useState } from 'react';
import { toast } from '@/src/presentation/utils/toast';
import { decodeHtmlEntities } from '@/src/presentation/utils/htmlDecoder';

interface ArticleGridProps {
  articles: ArticleResponse[];
  loading: boolean;
  featured?: boolean;
}

export default function ArticleGrid({ articles, loading, featured = false }: ArticleGridProps) {
  const { auth } = useAuth();
  const user = auth?.user;
  const [likedArticles, setLikedArticles] = useState<Set<number>>(new Set());
  const [likeCounts, setLikeCounts] = useState<Record<number, number>>(
    articles.reduce((acc, article) => ({
      ...acc,
      [article.id]: article.like_count
    }), {})
  );
  
  const heartMutation = useHeartArticle();
  const unheartMutation = useUnheartArticle();

  const handleLike = async (articleId: number) => {
    if (!user) {
      alert('Please login to like articles');
      return;
    }

    try {
      const isLiked = likedArticles.has(articleId);
      
      if (isLiked) {
        await unheartMutation.mutateAsync(articleId);
        setLikedArticles(prev => {
          const newSet = new Set(prev);
          newSet.delete(articleId);
          return newSet;
        });
        setLikeCounts(prev => ({
          ...prev,
          [articleId]: prev[articleId] - 1
        }));
      } else {
        await heartMutation.mutateAsync(articleId);
        setLikedArticles(prev => new Set(prev).add(articleId));
        setLikeCounts(prev => ({
          ...prev,
          [articleId]: prev[articleId] + 1
        }));
      }
    } catch (error: any) {
      console.error('Failed to update like:', error);
      
      // Show error toast in bottom-right
      toast.error('Failed to like article. Please try again.', {
        position: 'bottom-right',
        duration: 4000,
        style: {
          background: '#1f2937',
          color: '#fff',
          border: '1px solid #374151',
        },
      });
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInHours = (now.getTime() - date.getTime()) / (1000 * 60 * 60);
    
    if (diffInHours < 24) {
      return `${Math.floor(diffInHours)} hours ago`;
    } else if (diffInHours < 168) { // 7 days
      return `${Math.floor(diffInHours / 24)} days ago`;
    } else {
      return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    }
  };

  if (loading) {
    return (
      <div className={featured ? 'space-y-4' : 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6'}>
        {[1, 2, 3, 4, 5, 6].map((i) => (
          <div key={i} className="animate-pulse">
            <div className="bg-gray-800 rounded-lg h-64" />
          </div>
        ))}
      </div>
    );
  }

  if (articles.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-400 text-lg">No articles found</p>
        <p className="text-gray-500 mt-2">Try adjusting your filters or check back later</p>
      </div>
    );
  }

  if (featured) {
    return (
      <div className="space-y-4">
        {articles.map((article, index) => (
          <motion.article
            key={article.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className="group bg-gray-800/30 backdrop-blur-sm rounded-lg p-6 border border-gray-700 hover:border-blue-500/50 transition-all"
          >
            <div className="flex items-start gap-6">
              <div className="w-32 h-32 rounded-lg overflow-hidden bg-gray-900 flex-shrink-0">
                <div className="w-full h-full bg-gradient-to-br from-blue-500/20 to-purple-500/20 flex items-center justify-center">
                  <span className="text-2xl font-bold text-white/50">{article.title.charAt(0)}</span>
                </div>
              </div>
              
              <div className="flex-1">
                <h3 className="text-xl font-semibold text-white group-hover:text-blue-400 transition-colors mb-2">
                  {decodeHtmlEntities(article.title)}
                </h3>
                
                {article.description && (
                  <p className="text-gray-400 mb-4 line-clamp-2">
                    {decodeHtmlEntities(article.description)}
                  </p>
                )}
                
                <div className="flex flex-col gap-2">
                  <div className="flex items-center gap-4 text-sm text-gray-500">
                    <div className="flex items-center gap-1">
                      <User className="w-4 h-4" />
                      <span>@{article.registrar.username}</span>
                    </div>
                    
                    {article.category && (
                      <div className="flex items-center gap-1">
                        <Building className="w-4 h-4" />
                        <span>{article.category.name}</span>
                      </div>
                    )}
                    
                    <div className="flex items-center gap-1">
                      <Clock className="w-4 h-4" />
                      <span>{formatDate(article.created_at)}</span>
                    </div>
                  </div>
                  
                  {article.tags && article.tags.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {article.tags.map((tag, index) => (
                        <span key={index} className="px-2 py-0.5 bg-gray-700/50 text-gray-400 rounded-full text-xs">
                          #{tag}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>
              
              <div className="flex items-center gap-3">
                <button
                  onClick={() => handleLike(article.id)}
                  className={`flex items-center gap-1 px-3 py-1.5 rounded-lg transition-colors ${
                    likedArticles.has(article.id)
                      ? 'bg-pink-600/20 text-pink-400'
                      : 'bg-gray-700 text-gray-400 hover:text-pink-400'
                  }`}
                >
                  <Heart className={`w-4 h-4 ${likedArticles.has(article.id) ? 'fill-current' : ''}`} />
                  <span>{likeCounts[article.id] || article.like_count}</span>
                </button>
                
                <a
                  href={article.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-2 bg-gray-700 hover:bg-gray-600 text-gray-400 hover:text-white rounded-lg transition-colors"
                >
                  <ExternalLink className="w-4 h-4" />
                </a>
              </div>
            </div>
          </motion.article>
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {articles.map((article, index) => (
        <motion.article
          key={article.id}
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: index * 0.05 }}
          className="group bg-gray-800/30 backdrop-blur-sm rounded-lg overflow-hidden border border-gray-700 hover:border-blue-500/50 transition-all"
        >
          {/* Article Image */}
          <div className="h-48 bg-gradient-to-br from-blue-900/20 to-purple-900/20 flex items-center justify-center">
            <span className="text-6xl font-bold text-gray-700">
              {article.title.charAt(0).toUpperCase()}
            </span>
          </div>

          {/* Article Content */}
          <div className="p-6">
            <h3 className="text-lg font-semibold text-white group-hover:text-blue-400 transition-colors mb-2 line-clamp-2">
              {article.title}
            </h3>
            
            {article.description && (
              <p className="text-gray-400 text-sm mb-4 line-clamp-2">
                {article.description}
              </p>
            )}
            
            {/* Categories and Tags */}
            <div className="flex flex-wrap gap-2 mb-4">
              {article.category && (
                <span className="px-2 py-1 bg-blue-600/20 text-blue-400 rounded text-xs font-medium">
                  {article.category.name}
                </span>
              )}
              {article.tags && article.tags.length > 0 && article.tags.map((tag, index) => (
                <span key={index} className="px-2 py-1 bg-gray-700/50 text-gray-300 rounded text-xs font-medium">
                  #{tag}
                </span>
              ))}
            </div>
            
            {/* Footer */}
            <div className="flex items-center justify-between pt-4 border-t border-gray-700">
              <div className="flex items-center gap-2 text-sm text-gray-500">
                <User className="w-4 h-4" />
                <span>@{article.registrar.username}</span>
                <span>·</span>
                <span>{formatDate(article.created_at)}</span>
              </div>
              
              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleLike(article.id)}
                  className={`flex items-center gap-1 px-2 py-1 rounded transition-colors ${
                    likedArticles.has(article.id)
                      ? 'text-pink-400'
                      : 'text-gray-400 hover:text-pink-400'
                  }`}
                >
                  <Heart className={`w-4 h-4 ${likedArticles.has(article.id) ? 'fill-current' : ''}`} />
                  <span className="text-xs">{likeCounts[article.id] || article.like_count}</span>
                </button>
                
                <a
                  href={article.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-gray-400 hover:text-blue-400 transition-colors"
                >
                  <ExternalLink className="w-4 h-4" />
                </a>
              </div>
            </div>
          </div>
        </motion.article>
      ))}
    </div>
  );
}