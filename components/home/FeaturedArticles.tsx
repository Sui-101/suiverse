'use client';

import { useEffect, useState } from 'react';
import { api } from '@/lib/api/client';
import { ArticleResponse } from '@/types/article';
import Link from 'next/link';
import { ArrowRight, Clock, Eye, Heart, Sparkles } from 'lucide-react';
import { motion } from 'framer-motion';

// Enhanced Article Card Component
function ArticleCard({ article, index }: { article: ArticleResponse; index: number }) {
  return (
    <motion.article
      initial={{ opacity: 0, y: 50 }}
      whileInView={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: index * 0.1 }}
      viewport={{ once: true }}
      className="group relative"
    >
      <Link href={`/articles/${article.article_id}`}>
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-gray-900/50 to-gray-800/30 backdrop-blur-sm border border-gray-700/50 hover:border-blue-500/50 transition-all duration-300">
          {/* Gradient overlay animation */}
          <div className="absolute inset-0 bg-gradient-to-br from-blue-600/0 via-purple-600/0 to-pink-600/0 group-hover:from-blue-600/10 group-hover:via-purple-600/10 group-hover:to-pink-600/10 transition-all duration-500" />
          
          {/* Featured image */}
          {article.image?.url && (
            <div className="relative h-48 overflow-hidden">
              <img
                src={article.image?.url}
                alt={article.title}
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-gray-900 to-transparent" />
            </div>
          )}
          
          {/* Content */}
          <div className="relative p-6">
            {/* Category badge */}
            {article.categories && (
              <span className="inline-flex items-center gap-1 px-3 py-1 text-xs font-medium text-blue-300 bg-blue-500/10 border border-blue-500/20 rounded-full mb-3">
                <Sparkles className="w-3 h-3" />
                {article.categories.map((category)=>{
                    return <div>
                        {category.category_id}
                    </div>
                })}
              </span>
            )}
            
            {/* Title */}
            <h3 className="text-xl font-bold text-white mb-2 line-clamp-2 group-hover:text-blue-300 transition-colors">
              {article.title}
            </h3>
            
            {/* Description */}
            <p className="text-gray-400 line-clamp-3 mb-4">
              {article.description}
            </p>
            
            {/* Meta info */}
            <div className="flex items-center gap-4 text-sm text-gray-500">
              <span className="flex items-center gap-1">
                <Clock className="w-4 h-4" />
                {new Date(article.created_at).toLocaleDateString()}
              </span>
              <span className="flex items-center gap-1">
                <Eye className="w-4 h-4" />
                {article.view_count || 0}
              </span>
              <span className="flex items-center gap-1">
                <Heart className="w-4 h-4" />
                {article.like_count || 0}
              </span>
            </div>
            
            {/* Author info */}
            {article.author && (
              <div className="flex items-center gap-3 mt-4 pt-4 border-t border-gray-700/50">
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-purple-500" />
                <span className="text-sm text-gray-300">
                  {article.author.display_name}
                </span>
              </div>
            )}
          </div>
          
          {/* Hover effect glow */}
          <div className="absolute -inset-0.5 bg-gradient-to-r from-blue-600 to-purple-600 rounded-2xl opacity-0 group-hover:opacity-20 blur transition-opacity duration-500" />
        </div>
      </Link>
    </motion.article>
  );
}

export default function FeaturedArticles() {
  const [articles, setArticles] = useState<ArticleResponse[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchArticles = async () => {
      try {
        const response = await api.article.feed({
          idx: 1,
          size: 6,
        });
        setArticles(response.items || []);
      } catch (error) {
        console.error('Failed to fetch articles:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchArticles();
  }, []);

  return (
    <section className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
      {/* Background decoration */}
      <div className="absolute inset-0 -z-10">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-blue-500/10 rounded-full filter blur-3xl" />
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-purple-500/10 rounded-full filter blur-3xl" />
      </div>
      
      {/* Section header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        viewport={{ once: true }}
        className="text-center mb-16"
      >
        <h2 className="text-5xl md:text-6xl font-bold text-white mb-6">
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-400">
            Featured
          </span>{' '}
          Articles
        </h2>
        <p className="text-xl text-gray-300 max-w-2xl mx-auto">
          Stay updated with the latest insights, tutorials, and deep dives from the Sui ecosystem
        </p>
      </motion.div>
      
      {/* Articles grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="h-96 bg-gray-800/50 rounded-2xl animate-pulse" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-12">
          {articles.map((article: ArticleResponse, index: number) => (
            <ArticleCard key={article.article_id} article={article} index={index} />
          ))}
        </div>
      )}
      
      {/* View all link */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.3 }}
        viewport={{ once: true }}
        className="text-center"
      >
        <Link
          href="/articles"
          className="group inline-flex items-center gap-2 px-6 py-3 text-lg font-semibold text-blue-400 hover:text-blue-300 transition-all duration-300"
        >
          <span>Explore All Articles</span>
          <ArrowRight className="w-5 h-5 transition-transform duration-300 group-hover:translate-x-1" />
        </Link>
      </motion.div>
    </section>
  );
}