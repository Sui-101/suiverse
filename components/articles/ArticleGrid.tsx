'use client';

import { motion } from 'framer-motion';
import { ArticleResponse } from '@/types/article';
import { ExternalLink, Heart, Clock, User, Building } from 'lucide-react';
import { useAuth } from '@/providers/AuthProvider';
import { api } from '@/lib/api/client';
import { useState } from 'react';
import Image from 'next/image';

interface ArticleGridProps {
  articles: ArticleResponse[];
  loading: boolean;
  featured?: boolean;
}

export default function ArticleGrid({ articles, loading, featured = false }: ArticleGridProps) {
  const { user } = useAuth();
  const [likedArticles, setLikedArticles] = useState<Set<number>>(
    new Set(articles.filter(a => user && a.likes.includes(user.user_id)).map(a => a.article_id))
  );
  const [likeCounts, setLikeCounts] = useState<Record<number, number>>(
    articles.reduce((acc, article) => ({
      ...acc,
      [article.article_id]: article.likes.length
    }), {})
  );

  const handleLike = async (articleId: number) => {
    if (!user) {
      alert('Please login to like articles');
      return;
    }

    try {
      const isLiked = likedArticles.has(articleId);
      
      if (isLiked) {
        await api.article.unlike(articleId);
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
        await api.article.like(articleId);
        setLikedArticles(prev => new Set(prev).add(articleId));
        setLikeCounts(prev => ({
          ...prev,
          [articleId]: prev[articleId] + 1
        }));
      }
    } catch (error) {
      console.error('Failed to update like:', error);
    }
  };

  const formatDate = (timestamp: number) => {
    const date = new Date(timestamp * 1000);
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
            key={article.article_id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className="group bg-gray-800/30 backdrop-blur-sm rounded-lg p-6 border border-gray-700 hover:border-blue-500/50 transition-all"
          >
            <div className="flex items-start gap-6">
              {article.image && (
                <div className="w-32 h-32 rounded-lg overflow-hidden bg-gray-900 flex-shrink-0">
                  <img
                    src={article.image.url}
                    alt={article.title}
                    className="w-full h-full object-cover"
                  />
                </div>
              )}
              
              <div className="flex-1">
                <h3 className="text-xl font-semibold text-white group-hover:text-blue-400 transition-colors mb-2">
                  {article.title}
                </h3>
                
                {article.description && (
                  <p className="text-gray-400 mb-4 line-clamp-2">
                    {article.description}
                  </p>
                )}
                
                <div className="flex items-center gap-4 text-sm text-gray-500">
                  <div className="flex items-center gap-1">
                    <User className="w-4 h-4" />
                    <span>{article.registrar.name}</span>
                  </div>
                  
                  {article.organization && (
                    <div className="flex items-center gap-1">
                      <Building className="w-4 h-4" />
                      <span>{article.organization.name}</span>
                    </div>
                  )}
                  
                  <div className="flex items-center gap-1">
                    <Clock className="w-4 h-4" />
                    <span>{formatDate(article.created_at)}</span>
                  </div>
                </div>
              </div>
              
              <div className="flex items-center gap-3">
                <button
                  onClick={() => handleLike(article.article_id)}
                  className={`flex items-center gap-1 px-3 py-1.5 rounded-lg transition-colors ${
                    likedArticles.has(article.article_id)
                      ? 'bg-pink-600/20 text-pink-400'
                      : 'bg-gray-700 text-gray-400 hover:text-pink-400'
                  }`}
                >
                  <Heart className={`w-4 h-4 ${likedArticles.has(article.article_id) ? 'fill-current' : ''}`} />
                  <span>{likeCounts[article.article_id] || 0}</span>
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
          key={article.article_id}
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: index * 0.05 }}
          className="group bg-gray-800/30 backdrop-blur-sm rounded-lg overflow-hidden border border-gray-700 hover:border-blue-500/50 transition-all"
        >
          {/* Article Image */}
          {article.image ? (
            <div className="h-48 bg-gray-900 overflow-hidden">
              <img
                src={article.image.url}
                alt={article.title}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              />
            </div>
          ) : (
            <div className="h-48 bg-gradient-to-br from-blue-900/20 to-purple-900/20 flex items-center justify-center">
              <span className="text-6xl font-bold text-gray-700">
                {article.title.charAt(0).toUpperCase()}
              </span>
            </div>
          )}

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
            
            {/* Categories */}
            {article.categories.length > 0 && (
              <div className="flex flex-wrap gap-2 mb-4">
                {article.categories.slice(0, 2).map((category) => (
                  <span
                    key={category.category_id}
                    className="px-2 py-1 bg-blue-600/20 text-blue-400 rounded text-xs font-medium"
                  >
                    {category.name}
                  </span>
                ))}
                {article.categories.length > 2 && (
                  <span className="px-2 py-1 bg-gray-700 text-gray-400 rounded text-xs">
                    +{article.categories.length - 2}
                  </span>
                )}
              </div>
            )}
            
            {/* Footer */}
            <div className="flex items-center justify-between pt-4 border-t border-gray-700">
              <div className="flex items-center gap-2 text-sm text-gray-500">
                <img
                  src={article.registrar.profile_image_url || '/default-avatar.png'}
                  alt={article.registrar.name}
                  className="w-6 h-6 rounded-full"
                />
                <span>{article.registrar.name}</span>
                <span>·</span>
                <span>{formatDate(article.created_at)}</span>
              </div>
              
              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleLike(article.article_id)}
                  className={`flex items-center gap-1 px-2 py-1 rounded transition-colors ${
                    likedArticles.has(article.article_id)
                      ? 'text-pink-400'
                      : 'text-gray-400 hover:text-pink-400'
                  }`}
                >
                  <Heart className={`w-4 h-4 ${likedArticles.has(article.article_id) ? 'fill-current' : ''}`} />
                  <span className="text-xs">{likeCounts[article.article_id] || 0}</span>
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