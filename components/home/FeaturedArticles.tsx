'use client';

import { useState, useEffect } from 'react';
import { articlesApi } from '@/src/infrastructure/api';
import { DtoArticleResponse } from '@/src/infrastructure/api/generated/models';
import ArticleCard from '@/components/articles/ArticleCard';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { motion } from 'framer-motion';
import type { Article } from '@/types/article';

// Mapper function to convert API response to component format
const mapApiArticleToComponent = (apiArticle: DtoArticleResponse): Article => {
  return {
    article_id: apiArticle.id || 0,
    id: apiArticle.id || 0,
    title: apiArticle.title || '',
    link: apiArticle.link || '',
    thumbnail: apiArticle.image?.url || apiArticle.thumbnail_url || '',
    pubDate: apiArticle.created_at || apiArticle.published_at || new Date().toISOString(),
    // Map categories properly - use categories array if available, otherwise fall back to single category
    categories: apiArticle.categories && apiArticle.categories.length > 0 
      ? apiArticle.categories.map(cat => ({
          id: cat.id || 0,
          name: cat.name || '',
          color: cat.color,
          description: cat.description
        }))
      : apiArticle.category 
        ? [{ 
            id: apiArticle.category.id || 0, 
            name: apiArticle.category.name || '',
            color: apiArticle.category.color,
            description: apiArticle.category.description
          }] 
        : [],
    language: 'en', // API doesn't have language field anymore
    heart: apiArticle.like_count || 0,
    author: apiArticle.authors && apiArticle.authors.length > 0 ? {
      username: apiArticle.authors[0].username || '',
      name: apiArticle.authors[0].name || apiArticle.authors[0].username || '',
      X: apiArticle.authors[0].username || undefined,
      image: undefined
    } : apiArticle.registrar ? {
      username: apiArticle.registrar.username || '',
      name: apiArticle.registrar.name || apiArticle.registrar.username || '',
      X: apiArticle.registrar.username || undefined,
      image: undefined
    } : undefined,
    org: undefined,
    am_i_like: apiArticle.has_liked || false,
    state: (apiArticle.status === 'published' ? 'PUBLIC' : 
           apiArticle.status === 'draft' ? 'DRAFT' : 'PRIVATE') as 'PUBLIC' | 'DRAFT' | 'PRIVATE',
    type: (apiArticle.type === 'external' ? 'external' : apiArticle.type === 'original' ? 'original' : undefined) as 'external' | 'original' | undefined,
    content: apiArticle.content || undefined,
    description: apiArticle.description || undefined,
    view_count: apiArticle.view_count,
    comment_count: apiArticle.comment_count,
    image: apiArticle.image,
    image_url: apiArticle.image?.url,
    like_count: apiArticle.like_count,
    bookmark_count: apiArticle.bookmark_count,
    tags: apiArticle.tags || [],
    // Add missing fields from DtoArticleResponse
    difficulty: apiArticle.difficulty,
    reading_time: apiArticle.reading_time,
    word_count: apiArticle.word_count,
    status: apiArticle.status,
    canonical_url: apiArticle.canonical_url,
    original_url: apiArticle.original_url,
    external_id: apiArticle.external_id,
    source_name: apiArticle.source_name,
    meta_title: apiArticle.meta_title,
    meta_description: apiArticle.meta_description,
    meta_keywords: apiArticle.meta_keywords,
    is_featured: apiArticle.is_featured,
    is_public: apiArticle.is_public,
    has_liked: apiArticle.has_liked,
    has_bookmarked: apiArticle.has_bookmarked,
    created_at: apiArticle.created_at,
    updated_at: apiArticle.updated_at,
    published_at: apiArticle.published_at
  };
};

export default function FeaturedArticles() {
  const [articles, setArticles] = useState<DtoArticleResponse[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchFeaturedArticles();
  }, []);

  const fetchFeaturedArticles = async () => {
    try {
      setIsLoading(true);
      setError(null);
      
      // Fetch featured articles (latest published articles) - using actual API
      const response = await articlesApi.v1ArticlesGet({
        page: 1,
        perPage: 6,
        status: 'published',
        sort: 'created_at',
        order: 'desc'
      });
      
      if (response.data?.data) {
        setArticles(response.data.data);
      }
    } catch (err: any) {
      console.error('Failed to fetch featured articles:', err);
      setError(err.message || 'Failed to load articles');
    } finally {
      setIsLoading(false);
    }
  };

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
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="h-96 bg-gray-800/50 rounded-2xl animate-pulse" />
          ))}
        </div>
      ) : error ? (
        <div className="text-center py-12">
          <p className="text-red-400 mb-4">Failed to load articles</p>
          <button 
            onClick={fetchFeaturedArticles}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            Try Again
          </button>
        </div>
      ) : articles.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-12">
          {articles.map((article, index) => (
            <motion.div
              key={article.id}
              initial={{ opacity: 0, y: 50 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              viewport={{ once: true }}
              className="h-full"
            >
              <ArticleCard 
                data={mapApiArticleToComponent(article)}
                motion={false}
                onView={() => {}}
                className="h-full"
              />
            </motion.div>
          ))}
        </div>
      ) : (
        <div className="text-center py-12">
          <p className="text-gray-400">No articles available at the moment.</p>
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