'use client';

import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { articlesApi, collectionsApi, categoriesApi } from '@/src/infrastructure/api';
import { DtoArticleResponse, DtoCollectionResponse, DtoCategoryResponse, DtoCategoryWithStatsResponse } from '@/src/infrastructure/api/generated/models';
import ArticleCard from '@/components/articles/ArticleCard';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Search, 
  BookOpen, 
  TrendingUp, 
  Clock, 
  ChevronLeft, 
  ChevronRight, 
  Plus, 
  Heart, 
  Layers,
  Sparkles,
  Filter,
  Grid3X3,
  List,
  ArrowUpRight,
  ArrowRight,
  ArrowDown,
  Bookmark,
  Eye,
  Users,
  Star,
  Package,
  Globe,
  Loader2,
  Calendar,
  Hash,
  FolderOpen,
  X,
  Tag,
  Zap,
  Award,
  BarChart3,
  FileText,
  Coffee,
  Github,
  Twitter,
  Share2,
  ChevronDown,
  Check
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import type { Article } from '@/types/article';
import { useAuth } from '@/presentation/hooks/auth/useAuth';
import { toast } from '@/src/presentation/utils/toast';
import { showErrorToast } from '@/src/presentation/utils/errorHandler';
import { decodeHtmlEntities, truncateAndDecode } from '@/src/presentation/utils/htmlDecoder';
import { useOGMetadata } from '@/hooks/useOGMetadata';

// Mapper function to convert API response to component format
const mapApiArticleToComponent = (apiArticle: DtoArticleResponse): Article => {
  return {
    article_id: apiArticle.id || 0,
    id: apiArticle.id || 0,
    title: decodeHtmlEntities(apiArticle.title || ''),
    link: apiArticle.link || '',
    thumbnail: apiArticle.image?.url || '',
    pubDate: apiArticle.created_at || apiArticle.published_at || new Date().toISOString(),
    // Map categories properly - use categories array if available, otherwise fall back to single category
    categories: apiArticle.categories && apiArticle.categories.length > 0 
      ? apiArticle.categories.map(cat => ({
          id: cat.id || 0,
          name: decodeHtmlEntities(cat.name || ''),
          color: cat.color,
          description: cat.description
        }))
      : apiArticle.category 
        ? [{ 
            id: apiArticle.category.id || 0, 
            name: decodeHtmlEntities(apiArticle.category.name || ''),
            color: apiArticle.category.color,
            description: apiArticle.category.description
          }] 
        : [],
    language: 'en',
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
    content: decodeHtmlEntities(apiArticle.content || undefined),
    description: decodeHtmlEntities(apiArticle.description || undefined),
    image: apiArticle.image,
    image_url: apiArticle.image?.url,
    view_count: apiArticle.view_count,
    comment_count: apiArticle.comment_count,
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

// Enhanced Collection Card Component with animations
function CollectionCard({ collection }: { collection: DtoCollectionResponse }) {
  return (
    <Link href={`/collections/${collection.id}`}>
      <motion.div
        whileHover={{ y: -5, scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        transition={{ duration: 0.2 }}
        className="group relative bg-gradient-to-br from-gray-800/40 to-gray-900/40 backdrop-blur-md rounded-2xl border border-gray-700/50 hover:border-cyan-500/50 overflow-hidden h-full cursor-pointer shadow-lg hover:shadow-cyan-500/10"
      >
        {/* Animated background gradient on hover */}
        <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/5 via-transparent to-purple-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
        
        {/* Cover image with parallax effect */}
        {collection.cover_image?.url && (
          <div className="h-36 overflow-hidden">
            <img 
              src={collection.cover_image.url} 
              alt={collection.name}
              className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700 ease-out"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-gray-900 via-gray-900/50 to-transparent" />
          </div>
        )}
        
        <div className="p-6 relative">
          {/* Header with icon animation */}
          <div className="flex items-start justify-between mb-4">
            <div className="flex items-center gap-3">
              <motion.div 
                whileHover={{ rotate: 360 }}
                transition={{ duration: 0.5 }}
                className="text-3xl transform group-hover:scale-110 transition-transform"
              >
                {collection.icon || '📚'}
              </motion.div>
              <div>
                <h3 className="font-bold text-white group-hover:text-cyan-300 transition-colors line-clamp-1 text-lg">
                  {collection.name}
                </h3>
                {collection.user && (
                  <p className="text-xs text-gray-400 mt-1">by @{collection.user.username}</p>
                )}
              </div>
            </div>
            {collection.is_featured && (
              <motion.div
                animate={{ rotate: [0, 10, -10, 0] }}
                transition={{ repeat: Infinity, duration: 2, delay: Math.random() * 2 }}
              >
                <Star className="w-5 h-5 text-yellow-400 fill-current" />
              </motion.div>
            )}
          </div>
          
          {/* Description with gradient fade */}
          {collection.description && (
            <p className="text-sm text-gray-300 line-clamp-2 mb-4 leading-relaxed">
              {decodeHtmlEntities(collection.description)}
            </p>
          )}
          
          {/* Stats with icons */}
          <div className="flex items-center gap-4 text-xs text-gray-400">
            <motion.span 
              whileHover={{ scale: 1.1 }}
              className="flex items-center gap-1.5 hover:text-cyan-400 transition-colors"
            >
              <Package className="w-3.5 h-3.5" />
              {collection.item_count || 0}
            </motion.span>
            <motion.span 
              whileHover={{ scale: 1.1 }}
              className="flex items-center gap-1.5 hover:text-purple-400 transition-colors"
            >
              <Eye className="w-3.5 h-3.5" />
              {(collection.view_count || 0).toLocaleString()}
            </motion.span>
            <motion.span 
              whileHover={{ scale: 1.1 }}
              className="flex items-center gap-1.5 hover:text-blue-400 transition-colors"
            >
              <Users className="w-3.5 h-3.5" />
              {collection.subscriber_count || 0}
            </motion.span>
          </div>
          
          {/* Enhanced badges */}
          <div className="flex items-center gap-2 mt-4">
            {collection.content_type && (
              <span className="px-2.5 py-1 text-xs bg-gradient-to-r from-cyan-900/30 to-blue-900/30 border border-cyan-700/50 text-cyan-300 rounded-full font-medium">
                {collection.content_type === 'article' ? '📄 Articles' : 
                 collection.content_type === 'project' ? '🚀 Projects' : '🎯 Mixed'}
              </span>
            )}
            {collection.is_public ? (
              <span className="px-2.5 py-1 text-xs bg-gradient-to-r from-green-900/30 to-emerald-900/30 border border-green-700/50 text-green-300 rounded-full font-medium flex items-center gap-1">
                <Globe className="w-3 h-3" />
                Public
              </span>
            ) : (
              <span className="px-2.5 py-1 text-xs bg-gray-700/50 border border-gray-600 text-gray-300 rounded-full font-medium">
                Private
              </span>
            )}
          </div>
        </div>
        
        {/* Hover effect overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-cyan-900/20 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />
      </motion.div>
    </Link>
  );
}

// Enhanced Featured Article Hero Component with Carousel
function FeaturedArticleHero({ articles }: { articles: DtoArticleResponse[] }) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isLiking, setIsLiking] = useState(false);
  const router = useRouter();
  const { isAuthenticated } = useAuth();
  
  // Get current article for OG metadata
  const currentArticle = articles[currentIndex];
  const isExternal = currentArticle?.link && !currentArticle?.link.startsWith('/');
  const hasNoImage = !currentArticle?.image?.url;
  const shouldFetchOG = isExternal && hasNoImage;
  
  // Fetch OG metadata for external articles without images
  const { metadata: ogMetadata, loading: ogLoading } = useOGMetadata(shouldFetchOG ? currentArticle.link : null);
  
  // Auto-rotate carousel
  useEffect(() => {
    if (articles.length <= 1) return;
    
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % articles.length);
    }, 5000); // Change every 5 seconds
    
    return () => clearInterval(interval);
  }, [articles.length]);
  
  const handlePrevious = () => {
    setCurrentIndex((prev) => (prev - 1 + articles.length) % articles.length);
  };
  
  const handleNext = () => {
    setCurrentIndex((prev) => (prev + 1) % articles.length);
  };
  
  const handleDotClick = (index: number) => {
    setCurrentIndex(index);
  };
  
  // Handle article click for navigation
  const handleArticleClick = async (article: DtoArticleResponse) => {
    try {
      // Track view
      if (article.id) {
        await articlesApi.v1ArticlesIdViewPost({ id: article.id });
      }
      
      // Navigate to article detail page
      router.push(`/articles/${article.slug || article.id}`);
    } catch (error) {
      console.error('Failed to track view:', error);
      // Still navigate even if tracking fails
      router.push(`/articles/${article.slug || article.id}`);
    }
  };
  
  // Handle like/unlike
  const handleLikeToggle = async (e: React.MouseEvent, article: DtoArticleResponse) => {
    e.stopPropagation(); // Prevent navigation when clicking heart
    
    if (!isAuthenticated) {
      toast.error('Please login to like articles');
      router.push('/login');
      return;
    }
    
    if (isLiking || !article.id) return;
    
    setIsLiking(true);
    try {
      if (article.has_liked) {
        await articlesApi.v1ArticlesIdUnlikePost({ id: article.id });
        // Update local state
        article.has_liked = false;
        article.like_count = (article.like_count || 0) - 1;
        toast.success('Article unliked');
      } else {
        await articlesApi.v1ArticlesIdLikePost({ id: article.id });
        // Update local state
        article.has_liked = true;
        article.like_count = (article.like_count || 0) + 1;
        toast.success('Article liked!');
      }
      
      // Force re-render
      setCurrentIndex(currentIndex);
    } catch (error) {
      console.error('Failed to toggle like:', error);
      showErrorToast(error, 'Failed to update like status');
    } finally {
      setIsLiking(false);
    }
  };
  
  if (articles.length === 0) return null;
  
  const article = articles[currentIndex];
  const mappedArticle = mapApiArticleToComponent(article);
  
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5 }}
      className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-blue-900/20 via-purple-900/20 to-cyan-900/20 backdrop-blur-xl border border-gray-700/50 group shadow-2xl"
      style={{ minHeight: '600px', maxHeight: '600px' }}
    >
      {/* Animated background effects */}
      <div className="absolute inset-0">
        <div className="absolute inset-0 bg-gradient-to-r from-blue-600/10 via-purple-600/10 to-cyan-600/10 animate-gradient" />
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-purple-500 rounded-full mix-blend-multiply filter blur-3xl opacity-10 animate-blob" />
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-cyan-500 rounded-full mix-blend-multiply filter blur-3xl opacity-10 animate-blob animation-delay-2000" />
      </div>
      
      {/* Carousel Navigation Arrows */}
      {articles.length > 1 && (
        <>
          <button
            onClick={handlePrevious}
            className="absolute left-4 top-1/2 -translate-y-1/2 z-20 p-3 bg-black/30 backdrop-blur-sm hover:bg-black/50 rounded-full transition-all group"
            aria-label="Previous article"
          >
            <ChevronLeft className="w-6 h-6 text-white group-hover:scale-110 transition-transform" />
          </button>
          <button
            onClick={handleNext}
            className="absolute right-4 top-1/2 -translate-y-1/2 z-20 p-3 bg-black/30 backdrop-blur-sm hover:bg-black/50 rounded-full transition-all group"
            aria-label="Next article"
          >
            <ChevronRight className="w-6 h-6 text-white group-hover:scale-110 transition-transform" />
          </button>
        </>
      )}
      
      <div className="relative z-10 p-8 lg:p-12 h-full flex items-center">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentIndex}
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -50 }}
            transition={{ duration: 0.5 }}
            className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center w-full"
          >
            {/* Content */}
            <motion.div
              initial={{ x: -50, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ duration: 0.5, delay: 0.2 }}
            >
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.5, delay: 0.3 }}
              className="inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-yellow-400/30 to-orange-400/30 backdrop-blur-md border border-yellow-400/50 rounded-full mb-6 shadow-lg shadow-yellow-400/20"
            >
              <Sparkles className="w-4 h-4 text-yellow-300 animate-pulse" />
              <span className="text-sm text-yellow-300 font-bold uppercase tracking-wide">Featured Article</span>
            </motion.div>
            
            <h2 
              onClick={() => handleArticleClick(article)}
              className="text-3xl md:text-4xl lg:text-5xl font-black text-white mb-4 leading-tight hover:text-transparent hover:bg-clip-text hover:bg-gradient-to-r hover:from-blue-400 hover:to-cyan-400 transition-all duration-300 cursor-pointer"
            >
              {mappedArticle.title}
            </h2>
            
            {mappedArticle.description && (
              <p className="text-lg text-gray-300 mb-8 line-clamp-3 leading-relaxed">
                {mappedArticle.description}
              </p>
            )}
            
            <div className="flex items-center gap-4">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => handleArticleClick(article)}
                className="px-8 py-4 bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 text-white font-bold rounded-xl transition-all duration-200 shadow-lg hover:shadow-xl flex items-center gap-2 group"
              >
                Read Article
                <ArrowUpRight className="w-5 h-5 group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
              </motion.button>
              
              {/* Like Button */}
              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                onClick={(e) => handleLikeToggle(e, article)}
                disabled={isLiking}
                className={`p-4 rounded-xl transition-all duration-200 shadow-lg hover:shadow-xl flex items-center gap-2 ${
                  article.has_liked 
                    ? 'bg-gradient-to-r from-red-500 to-pink-500 text-white' 
                    : 'bg-gray-800/50 backdrop-blur-sm text-gray-400 hover:text-red-400 border border-gray-700 hover:border-red-500'
                }`}
              >
                <Heart 
                  className={`w-5 h-5 transition-all ${
                    article.has_liked ? 'fill-current' : ''
                  } ${isLiking ? 'animate-pulse' : ''}`} 
                />
                <span className="font-semibold">{article.like_count || 0}</span>
              </motion.button>
              
              {mappedArticle.categories && mappedArticle.categories.length > 0 && (
                <div className="flex items-center gap-2">
                  {mappedArticle.categories.map((cat, index) => (
                    <motion.span 
                      key={cat.id || `cat-${index}`}
                      whileHover={{ scale: 1.05 }}
                      className="px-4 py-2 bg-gray-800/50 backdrop-blur-sm text-gray-300 text-sm rounded-full border border-gray-700 hover:border-cyan-500 hover:text-cyan-300 transition-all"
                    >
                      #{cat.name}
                    </motion.span>
                  ))}
                </div>
              )}
            </div>
          </motion.div>
          
          {/* Enhanced Image with OG Metadata Support */}
          <motion.div 
            initial={{ x: 50, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.4 }}
            className="relative group-hover:scale-105 transition-transform duration-700 cursor-pointer"
            onClick={() => {
              // Navigate to external link if it's an external article, otherwise navigate to article detail
              if (isExternal && article.link) {
                window.open(article.link, '_blank', 'noopener,noreferrer');
              } else {
                handleArticleClick(article);
              }
            }}
          >
            <div className="absolute inset-0 bg-gradient-to-r from-blue-600 to-purple-600 blur-3xl opacity-20 group-hover:opacity-30 transition-opacity" />
            
            {/* Determine image source */}
            {(() => {
              const imageUrl = article.image?.url || (ogMetadata?.image && isExternal ? ogMetadata.image : null);
              
              if (imageUrl) {
                return (
                  <div className="relative w-full h-[320px] rounded-2xl shadow-2xl overflow-hidden">
                    <img 
                      src={imageUrl} 
                      alt={mappedArticle.title}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        const target = e.target as HTMLImageElement;
                        target.style.display = 'none';
                      }}
                    />
                  </div>
                );
              } else if (isExternal && ogLoading) {
                // Loading state for OG metadata
                return (
                  <div className="relative w-full h-[320px] bg-gradient-to-br from-blue-900/50 via-purple-900/50 to-cyan-900/50 rounded-2xl shadow-2xl flex items-center justify-center">
                    <Loader2 className="w-12 h-12 text-gray-400 animate-spin" />
                  </div>
                );
              } else if (isExternal && ogMetadata) {
                // External content with OG metadata but no image
                return (
                  <div className="relative w-full h-[320px] bg-gradient-to-br from-blue-900/50 via-purple-900/50 to-cyan-900/50 rounded-2xl shadow-2xl p-8 flex flex-col justify-center">
                    <div className="space-y-4">
                      {ogMetadata.favicon && (
                        <img src={ogMetadata.favicon} alt="" className="w-12 h-12 rounded" />
                      )}
                      <div>
                        <p className="text-sm text-gray-400 mb-2">{ogMetadata.siteName || new URL(article.link || '').hostname}</p>
                        <h3 className="text-xl font-bold text-white mb-2 line-clamp-2">
                          {ogMetadata.title || mappedArticle.title}
                        </h3>
                        {ogMetadata.description && (
                          <p className="text-gray-300 line-clamp-3">
                            {ogMetadata.description}
                          </p>
                        )}
                      </div>
                      <div className="flex items-center gap-2 mt-4">
                        <Globe className="w-4 h-4 text-blue-400" />
                        <span className="text-sm text-blue-400">External Content</span>
                      </div>
                    </div>
                  </div>
                );
              } else {
                // Fallback for articles without images
                return (
                  <div className="relative w-full h-[320px] bg-gradient-to-br from-blue-900/50 via-purple-900/50 to-cyan-900/50 rounded-2xl shadow-2xl flex items-center justify-center">
                    <div className="text-center">
                      <FileText className="w-20 h-20 text-gray-400 mx-auto mb-4" />
                      <p className="text-gray-400 font-semibold">No preview available</p>
                      {isExternal && (
                        <div className="flex items-center gap-2 justify-center mt-4">
                          <Globe className="w-4 h-4 text-blue-400" />
                          <span className="text-sm text-blue-400">External Content</span>
                        </div>
                      )}
                    </div>
                  </div>
                );
              }
            })()}
            
            <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent rounded-2xl" />
            <div className="absolute inset-0 bg-gradient-to-r from-blue-600/20 to-purple-600/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-2xl" />
            
            {/* External content indicator */}
            {isExternal && (
              <div className="absolute top-4 right-4 bg-black/50 backdrop-blur-sm px-3 py-1.5 rounded-full flex items-center gap-2">
                <Globe className="w-4 h-4 text-white" />
                <span className="text-xs text-white font-semibold">External</span>
              </div>
            )}
          </motion.div>
          </motion.div>
        </AnimatePresence>
      </div>
      
      {/* Carousel Indicators - Fixed at bottom */}
      {articles.length > 1 && (
        <div className="absolute bottom-4 left-0 right-0 flex justify-center gap-2 z-20">
          {articles.map((_, index) => (
            <button
              key={index}
              onClick={() => handleDotClick(index)}
              className={`transition-all ${
                index === currentIndex
                  ? 'w-8 h-2 bg-gradient-to-r from-blue-400 to-cyan-400'
                  : 'w-2 h-2 bg-gray-500 hover:bg-gray-400'
              } rounded-full`}
              aria-label={`Go to article ${index + 1}`}
            />
          ))}
        </div>
      )}
    </motion.div>
  );
}

// Main Articles Page Component with enhanced design
export default function ArticlesPage() {
  const [articles, setArticles] = useState<DtoArticleResponse[]>([]);
  const [featuredArticles, setFeaturedArticles] = useState<DtoArticleResponse[]>([]);
  const [collections, setCollections] = useState<DtoCollectionResponse[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState('');
  const searchTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [categories, setCategories] = useState<DtoCategoryWithStatsResponse[]>([]);
  const [selectedCategoryIds, setSelectedCategoryIds] = useState<number[]>([]);
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [sortBy, setSortBy] = useState<'latest' | 'popular' | 'trending'>('latest');
  const [selectedCollection, setSelectedCollection] = useState<DtoCollectionResponse | null>(null);
  const [collectionItems, setCollectionItems] = useState<DtoArticleResponse[]>([]);
  const [loadingCollection, setLoadingCollection] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const { isAuthenticated } = useAuth();
  const router = useRouter();
  const isFirstLoad = useRef(true);
  
  // Refs for infinite scroll
  const observerRef = useRef<IntersectionObserver | null>(null);
  const loadMoreRef = useRef<HTMLDivElement | null>(null);

  // Fetch categories
  const fetchCategories = useCallback(async () => {
    try {
      const response = await categoriesApi.v1CategoriesArticlesGet({});
      if (response.data?.data) {
        setCategories(response.data.data);
      }
    } catch (err: any) {
      console.error('Failed to fetch categories:', err);
    }
  }, []);

  // Fetch regular articles
  const fetchArticles = useCallback(async (page = 1, search = '', categoryIds: number[] = [], append = false) => {
    try {
      // Use search API only when there's a search term
      const response = search ? 
        await articlesApi.v1ArticlesSearchGet({
          q: search,
          page,
          perPage: 20,
          status: 'published',
          categories: categoryIds.length > 0 ? categoryIds.join(',') : undefined,
          sort: sortBy === 'popular' ? 'views_desc' : sortBy === 'trending' ? 'likes_desc' : 'updated_at'
        }) :
        await articlesApi.v1ArticlesGet({
          page,
          perPage: 20,
          status: 'published',
          featured: false,
          categories: categoryIds.length > 0 ? categoryIds.join(',') : undefined,
          sort: sortBy === 'popular' ? 'views_desc' : sortBy === 'trending' ? 'likes_desc' : 'updated_at'
        });
      
      if (response.data?.data) {
        if (append) {
          // Append new articles for infinite scroll
          setArticles(prev => [...prev, ...response.data.data]);
        } else {
          // Replace articles for new search/filter
          setArticles(response.data.data);
        }
        const total = response.data.meta?.total || 0;
        setTotalCount(total);
        const totalPagesCount = Math.ceil(total / 20);
        setTotalPages(totalPagesCount);
        setCurrentPage(page);
        
        // Check if there are more pages to load
        setHasMore(page < totalPagesCount);
      }
    } catch (err: any) {
      console.error('Failed to fetch articles:', err);
      throw err;
    }
  }, [sortBy]);

  // Fetch featured articles
  const fetchFeaturedArticles = useCallback(async (search = '', categoryIds: number[] = []) => {
    try {
      // Use search API only when there's a search term
      const response = search ?
        await articlesApi.v1ArticlesSearchGet({
          q: search,
          page: 1,
          perPage: 4,
          status: 'published',
          categories: categoryIds.length > 0 ? categoryIds.join(',') : undefined,
          sort: 'updated_at'
        }) :
        await articlesApi.v1ArticlesGet({
          page: 1,
          perPage: 4,
          status: 'published',
          featured: true,
          categories: categoryIds.length > 0 ? categoryIds.join(',') : undefined,
          sort: 'updated_at',
        });
      
      if (response.data?.data) {
        setFeaturedArticles(response.data.data);
      }
    } catch (err: any) {
      console.error('Failed to fetch featured articles:', err);
    }
  }, []);

  // Fetch collections
  const fetchCollections = useCallback(async () => {
    try {
      const response = await collectionsApi.v1CollectionsGet({
        page: 1,
        perPage: 12,
        contentType: 'article'
      });
      
      if (response.data?.data) {
        setCollections(response.data.data);
      }
    } catch (err: any) {
      console.error('Failed to fetch collections:', err);
    }
  }, []);

  const fetchCollectionItems = useCallback(async (collectionId: number) => {
    try {
      setLoadingCollection(true);
      const response = await collectionsApi.v1CollectionsIdItemsGet({ 
        id: collectionId,
        page: 1,
        perPage: 20,
        contentType: 'article' // Since we're on the articles page, filter for articles
      });
      
      console.log('Collection items response:', response.data);
      
      if (response.data?.data && Array.isArray(response.data.data)) {
        // Extract the actual article data from collection items
        const articles: DtoArticleResponse[] = [];
        
        response.data.data.forEach(item => {
          if (item.article) {
            // Use the nested article object
            articles.push(item.article);
          } else if (item.content_type === 'article') {
            // Fallback: create article object from content fields
            const article: DtoArticleResponse = {
              id: item.content_id,
              title: item.content_title || '',
              description: item.content_description || '',
              thumbnail_url: item.content_thumbnail,
              link: item.content_url,
              authors: item.content_author ? [{ username: item.content_author }] : [],
              created_at: item.created_at,
              updated_at: item.updated_at
            };
            articles.push(article);
          }
        });
        
        console.log('Processed articles:', articles);
        setCollectionItems(articles);
      } else {
        console.warn('No collection items found or invalid response structure');
        setCollectionItems([]);
      }
    } catch (err: any) {
      console.error('Failed to fetch collection items:', err);
      toast.error('Failed to load collection items');
    } finally {
      setLoadingCollection(false);
    }
  }, []);

  const handleCollectionClick = useCallback((collection: DtoCollectionResponse) => {
    setSelectedCollection(collection);
    if (collection.id) {
      fetchCollectionItems(collection.id);
    }
  }, [fetchCollectionItems]);

  // Combined fetch
  const fetchContent = async (page = 1, search = '', categoryIds: number[] = [], includeCollections = false) => {
    try {
      setIsLoading(true);
      setError(null);
      
      const promises = [
        fetchArticles(page, search, categoryIds),
        fetchFeaturedArticles(search, categoryIds),
        fetchCategories()
      ];
      
      // Only fetch collections if explicitly requested (e.g., on initial load)
      if (includeCollections) {
        promises.push(fetchCollections());
      }
      
      await Promise.all(promises);
    } catch (err: any) {
      setError(err.message || 'Failed to load content');
      toast.error('Failed to load content');
    } finally {
      setIsLoading(false);
    }
  };

  // Debounce search term
  useEffect(() => {
    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current);
    }
    
    // Only debounce if there's a search term
    if (searchTerm) {
      searchTimeoutRef.current = setTimeout(() => {
        setDebouncedSearchTerm(searchTerm);
      }, 800); // Wait 800ms after user stops typing
    } else {
      // Clear immediately if search is empty
      setDebouncedSearchTerm('');
    }
    
    return () => {
      if (searchTimeoutRef.current) {
        clearTimeout(searchTimeoutRef.current);
      }
    };
  }, [searchTerm]);
  
  // Create a stable reference for selected categories
  const selectedCategoriesKey = selectedCategoryIds.join(',');
  
  // Fetch content when debounced search term or filters change
  useEffect(() => {
    // Include collections only on the first load
    const includeCollections = isFirstLoad.current;
    fetchContent(1, debouncedSearchTerm, selectedCategoryIds, includeCollections);
    
    // Mark that first load is complete
    if (isFirstLoad.current) {
      isFirstLoad.current = false;
    }
  }, [debouncedSearchTerm, selectedCategoriesKey, sortBy]);
  
  // Handle immediate search on Enter key
  const handleSearchKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      // Clear any pending timeout
      if (searchTimeoutRef.current) {
        clearTimeout(searchTimeoutRef.current);
      }
      // Immediately update debounced term and trigger search
      setDebouncedSearchTerm(searchTerm);
    }
  };

  // Load more articles for infinite scroll
  const loadMoreArticles = useCallback(async () => {
    if (isLoadingMore || !hasMore) return;
    
    try {
      setIsLoadingMore(true);
      const nextPage = currentPage + 1;
      await fetchArticles(nextPage, debouncedSearchTerm, selectedCategoryIds, true);
    } catch (err) {
      console.error('Failed to load more articles:', err);
      showErrorToast(err, 'Failed to load more articles');
    } finally {
      setIsLoadingMore(false);
    }
  }, [currentPage, debouncedSearchTerm, selectedCategoryIds, isLoadingMore, hasMore, fetchArticles]);
  
  // Set up intersection observer for infinite scroll
  useEffect(() => {
    if (!loadMoreRef.current) return;
    
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasMore && !isLoadingMore && !isLoading) {
          loadMoreArticles();
        }
      },
      {
        root: null,
        rootMargin: '100px',
        threshold: 0.1
      }
    );
    
    observerRef.current = observer;
    observer.observe(loadMoreRef.current);
    
    return () => {
      if (observerRef.current) {
        observerRef.current.disconnect();
      }
    };
  }, [loadMoreArticles, hasMore, isLoadingMore, isLoading]);
  
  const handlePageChange = (page: number) => {
    // Don't include collections when changing pages
    fetchContent(page, searchTerm, selectedCategoryIds, false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const refresh = () => {
    // Don't refetch collections on refresh
    fetchContent(currentPage, searchTerm, selectedCategoryIds, false);
  };

  // Toggle category selection
  const toggleCategory = (categoryId: number) => {
    setSelectedCategoryIds(prev => {
      if (prev.includes(categoryId)) {
        return prev.filter(id => id !== categoryId);
      } else {
        return [...prev, categoryId];
      }
    });
  };

  // Handle tag click - toggle tag selection without page refresh
  const handleTagClick = useCallback((tag: string) => {
    setSelectedTags(prev => {
      if (prev.includes(tag)) {
        return prev.filter(t => t !== tag);
      } else {
        return [...prev, tag];
      }
    });
  }, []);

  // Filter articles by selected tags on client side
  const filteredArticles = useMemo(() => {
    if (selectedTags.length === 0) {
      return articles;
    }
    return articles.filter(article => {
      if (!article.tags || article.tags.length === 0) {
        return false;
      }
      // Check if article has at least one of the selected tags
      return selectedTags.some(tag => article.tags?.includes(tag));
    });
  }, [articles, selectedTags]);

  // Filter featured articles by selected tags
  const filteredFeaturedArticles = useMemo(() => {
    if (selectedTags.length === 0) {
      return featuredArticles;
    }
    return featuredArticles.filter(article => {
      if (!article.tags || article.tags.length === 0) {
        return false;
      }
      return selectedTags.some(tag => article.tags?.includes(tag));
    });
  }, [featuredArticles, selectedTags]);

  // Filter content based on active tab
  const showArticles = true; // Always show articles since collections are in separate section

  if (error) {
    return (
      <main className="min-h-screen bg-transparent">
        <div className="max-w-7xl mx-auto px-4 py-12">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center"
          >
            <div className="w-20 h-20 bg-red-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
              <X className="w-10 h-10 text-red-400" />
            </div>
            <h1 className="text-3xl font-bold text-red-400 mb-4">Failed to load content</h1>
            <p className="text-gray-400 mb-8 max-w-md mx-auto">{error}</p>
            <motion.button 
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={refresh}
              className="px-8 py-3 bg-gradient-to-r from-blue-600 to-cyan-600 text-white rounded-xl hover:from-blue-700 hover:to-cyan-700 transition-all font-semibold shadow-lg"
            >
              Try Again
            </motion.button>
          </motion.div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-transparent">
      <div className="max-w-7xl mx-auto px-4 py-12">
        {/* Enhanced Header with Background Effect */}
        <div className="relative mb-16">
          {/* Animated Background Gradient */}
          <div className="absolute inset-0 -top-40 -bottom-20">
            <div className="absolute inset-0 bg-gradient-to-br from-blue-600/10 via-purple-600/5 to-cyan-600/10 blur-3xl animate-pulse" />
            <div className="absolute inset-0 bg-gradient-to-tr from-cyan-600/10 via-blue-600/5 to-purple-600/10 blur-3xl animate-pulse animation-delay-2000" />
          </div>
          
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="relative text-center"
          >
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-blue-500/20 to-cyan-500/20 backdrop-blur-md border border-blue-400/30 rounded-full mb-8 shadow-lg shadow-blue-500/10"
            >
              <BookOpen className="w-5 h-5 text-blue-400 animate-pulse" />
              <span className="text-sm text-blue-300 font-semibold tracking-wide uppercase">Knowledge Hub</span>
            </motion.div>
            
            <motion.h1 
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="text-5xl md:text-6xl lg:text-7xl xl:text-8xl font-black mb-6"
            >
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-purple-400 to-cyan-400 animate-gradient-x">
                SuiVerse
              </span>
              <br />
              <span className="text-3xl md:text-4xl lg:text-5xl font-bold text-white/90">
                Articles & Insights
              </span>
            </motion.h1>
            
            <motion.p 
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.5, delay: 0.3 }}
              className="text-lg md:text-xl text-gray-300 max-w-4xl mx-auto leading-relaxed"
            >
              Explore cutting-edge tutorials, deep dives, and expert insights about the Sui blockchain ecosystem. 
              <br className="hidden md:block" />
              <span className="text-gray-400">Join our community of builders, researchers, and innovators.</span>
            </motion.p>

            {/* Quick Stats - Always show total counts, not filtered */}
            <motion.div 
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.5, delay: 0.4 }}
              className="flex items-center justify-center gap-8 mt-8"
            >
              <div className="text-center">
                <div className="text-2xl md:text-3xl font-bold text-white">
                  {totalCount}
                </div>
                <div className="text-sm text-gray-400">
                  Total Articles
                </div>
              </div>
              <div className="w-px h-8 bg-gray-700" />
              <div className="text-center">
                <div className="text-2xl md:text-3xl font-bold text-white">{categories.length}</div>
                <div className="text-sm text-gray-400">Categories</div>
              </div>
              <div className="w-px h-8 bg-gray-700" />
              <div className="text-center">
                <div className="text-2xl md:text-3xl font-bold text-white">{collections.length}</div>
                <div className="text-sm text-gray-400">Collections</div>
              </div>
            </motion.div>
          </motion.div>
        </div>

        {/* Curated Collections Section - Always show, not affected by tag filtering */}
        {!isLoading && collections.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.15 }}
            className="mb-16"
          >
            <div className="flex items-center justify-between mb-8">
              <motion.div
                initial={{ x: -20, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ duration: 0.5, delay: 0.2 }}
              >
                <h2 className="text-2xl md:text-3xl font-bold text-white mb-1">
                  Curated Collections
                </h2>
                <p className="text-gray-400">
                  Expertly organized article collections by the community
                </p>
              </motion.div>
            </div>
            
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-4">
              {collections.slice(0, 6).map((collection, index) => (
                <motion.div
                  key={collection.id || `collection-${index}`}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.3, delay: 0.05 * index }}
                  className="group cursor-pointer"
                >
                  <div 
                    onClick={() => handleCollectionClick(collection)}
                    className="relative overflow-hidden bg-gray-800/40 backdrop-blur-sm rounded-xl border border-gray-700/50 hover:border-cyan-500/50 hover:bg-gray-800/60 transition-all cursor-pointer"
                  >
                    {/* Cover Image */}
                    {collection.cover_image?.url ? (
                      <div className="relative h-32 w-full overflow-hidden">
                        <img 
                          src={collection.cover_image.url} 
                          alt={collection.name}
                          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-gray-900/80 to-transparent" />
                      </div>
                    ) : (
                      <div className="h-32 w-full bg-gradient-to-br from-gray-700 to-gray-800 flex items-center justify-center">
                        <div className="text-4xl opacity-50">
                          {collection.icon || '📚'}
                        </div>
                      </div>
                    )}
                    
                    {/* Content */}
                    <div className="p-4">
                      <h3 className="text-sm font-semibold text-gray-200 group-hover:text-cyan-300 transition-colors text-center line-clamp-1">
                        {collection.name}
                      </h3>
                      <p className="text-xs text-gray-500 mt-1 text-center">
                        {collection.item_count || 0} items
                      </p>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}

        {/* Enhanced Search and Controls */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="mb-12"
        >
          {/* Search Bar with enhanced design */}
          <div className="max-w-3xl mx-auto mb-8">
            <div className="relative group">
              <input
                type="text"
                placeholder="Search articles, collections, topics..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                onKeyDown={handleSearchKeyDown}
                className="w-full px-6 py-5 pl-14 bg-gray-800/60 backdrop-blur-md border-2 border-gray-700/50 rounded-2xl text-white placeholder-gray-400 focus:outline-none focus:ring-4 focus:ring-blue-500/20 focus:border-blue-500 transition-all text-lg group-hover:border-gray-600"
              />
              <Search className="absolute left-5 top-5 h-6 w-6 text-gray-400 group-hover:text-gray-300 transition-colors" />
              {searchTerm && searchTerm !== debouncedSearchTerm && (
                <div className="absolute right-14 top-5">
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-blue-500" />
                </div>
              )}
              {searchTerm && (
                <motion.button
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  onClick={() => setSearchTerm('')}
                  className="absolute right-4 top-4 p-2 hover:bg-gray-700 rounded-lg transition-colors"
                >
                  <X className="w-5 h-5 text-gray-400 hover:text-white" />
                </motion.button>
              )}
            </div>
          </div>
          
          {/* Enhanced Category Filter */}
          {categories.length > 0 && (
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="mb-8"
            >
              <div className="flex items-center justify-center gap-3 mb-4">
                <Tag className="w-5 h-5 text-gray-400" />
                <span className="text-sm font-semibold text-gray-300 uppercase tracking-wide">Browse by Category</span>
              </div>
              <div className="flex flex-wrap justify-center gap-3">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setSelectedCategoryIds([])}
                  className={`px-5 py-2.5 rounded-2xl font-semibold text-sm transition-all ${
                    selectedCategoryIds.length === 0
                      ? 'bg-gradient-to-r from-blue-600 to-cyan-600 text-white shadow-lg shadow-blue-500/25'
                      : 'bg-gray-800/60 text-gray-300 hover:bg-gray-700/60 border border-gray-700'
                  }`}
                >
                  ✨ All Categories
                </motion.button>
                {categories.slice(0, 8).map((category, index) => (
                  <motion.button
                    key={category.id || `category-${index}`}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => category.id && toggleCategory(category.id)}
                    className={`px-5 py-2.5 rounded-2xl font-semibold text-sm transition-all relative ${
                      category.id && selectedCategoryIds.includes(category.id)
                        ? 'bg-gradient-to-r from-blue-600 to-cyan-600 text-white shadow-lg shadow-blue-500/25'
                        : 'bg-gray-800/60 text-gray-300 hover:bg-gray-700/60 border border-gray-700'
                    }`}
                  >
                    {category.id && selectedCategoryIds.includes(category.id) && (
                      <span className="absolute -top-1 -right-1 w-5 h-5 bg-white text-blue-600 rounded-full text-xs flex items-center justify-center font-bold">
                        ✓
                      </span>
                    )}
                    {category.name}
                    {category.published_article_count !== undefined && (
                      <span className="ml-2 text-xs opacity-75">({category.published_article_count})</span>
                    )}
                  </motion.button>
                ))}
                {categories.length > 8 && (
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className="px-5 py-2.5 rounded-2xl font-semibold text-sm bg-gray-800/60 text-gray-300 hover:bg-gray-700/60 border border-gray-700 flex items-center gap-2"
                  >
                    View All
                    <ChevronDown className="w-4 h-4" />
                  </motion.button>
                )}
              </div>
              {(selectedCategoryIds.length > 0 || selectedTags.length > 0) && (
                <motion.div 
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-4 flex items-center justify-center gap-2 flex-wrap"
                >
                  <div className="text-sm text-gray-400">
                    Filtering by:
                  </div>
                  <div className="flex items-center gap-2 flex-wrap">
                    {selectedCategoryIds.map(id => {
                      const category = categories.find(c => c.id === id);
                      return category ? (
                        <span 
                          key={`cat-${id}`}
                          className="inline-flex items-center gap-1 px-3 py-1 bg-blue-600/20 border border-blue-500/50 rounded-full text-sm font-semibold text-blue-400"
                        >
                          {category.name}
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              toggleCategory(id);
                            }}
                            className="ml-1 hover:bg-blue-500/30 rounded-full p-0.5 transition-colors"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </span>
                      ) : null;
                    })}
                    {selectedTags.map(tag => (
                      <span 
                        key={`tag-${tag}`}
                        className="inline-flex items-center gap-1 px-3 py-1 bg-purple-600/20 border border-purple-500/50 rounded-full text-sm font-semibold text-purple-400"
                      >
                        <Hash className="w-3 h-3" />
                        {tag}
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleTagClick(tag);
                          }}
                          className="ml-1 hover:bg-purple-500/30 rounded-full p-0.5 transition-colors"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </span>
                    ))}
                  </div>
                  <button
                    onClick={() => {
                      setSelectedCategoryIds([]);
                      setSelectedTags([]);
                    }}
                    className="px-3 py-1 text-xs hover:bg-gray-700/50 rounded-lg transition-colors text-gray-400 hover:text-white"
                  >
                    Clear all
                  </button>
                </motion.div>
              )}
            </motion.div>
          )}
          
          {/* Control Bar with enhanced design */}
          <div className="flex items-center justify-end gap-4 w-full">
            
            {/* Enhanced Actions */}
            <div className="flex items-center gap-4">
              {/* Sort Dropdown */}
              <div className="relative">
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as 'latest' | 'popular' | 'trending')}
                  className="px-5 py-2.5 pr-10 bg-gray-800/60 border border-gray-700 rounded-xl text-white font-medium appearance-none cursor-pointer hover:bg-gray-700/60 transition-colors"
                >
                  <option value="latest">🕐 Latest</option>
                  <option value="popular">👁️ Most Viewed</option>
                  <option value="trending">🔥 Trending</option>
                </select>
                <ChevronDown className="absolute right-3 top-3 w-5 h-5 text-gray-400 pointer-events-none" />
              </div>

              {/* View Mode Toggle with animations */}
              <div className="flex items-center bg-gray-800/60 backdrop-blur-sm rounded-xl p-1">
                <motion.button
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={() => setViewMode('grid')}
                  className={`p-2.5 rounded-lg transition-all ${
                    viewMode === 'grid' 
                      ? 'bg-gray-700 text-white shadow-lg' 
                      : 'text-gray-400 hover:text-white'
                  }`}
                  title="Grid view"
                >
                  <Grid3X3 className="w-5 h-5" />
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={() => setViewMode('list')}
                  className={`p-2.5 rounded-lg transition-all ${
                    viewMode === 'list' 
                      ? 'bg-gray-700 text-white shadow-lg' 
                      : 'text-gray-400 hover:text-white'
                  }`}
                  title="List view"
                >
                  <List className="w-5 h-5" />
                </motion.button>
              </div>
              
              {/* Enhanced CTA Button */}
              {isAuthenticated && (
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => router.push('/articles/new')}
                  className="inline-flex items-center gap-2 px-6 py-2.5 bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 text-white font-bold rounded-xl transition-all duration-300 shadow-lg hover:shadow-xl group"
                >
                  <Plus className="w-5 h-5 group-hover:rotate-90 transition-transform" />
                  <span className="hidden sm:inline">Submit Article</span>
                </motion.button>
              )}
            </div>
          </div>
        </motion.div>

        {/* Content Section with minimum height */}
        <div className="min-h-[600px]">
          {/* Loading State with skeleton */}
          {isLoading ? (
            <div className="space-y-8">
              {/* Skeleton loader */}
              <div className="flex items-center justify-center min-h-[400px]">
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
                >
                  <Loader2 className="w-12 h-12 text-blue-400" />
                </motion.div>
              </div>
            </div>
          ) : (
          <AnimatePresence>
            {/* Featured Article Hero Section */}
            {filteredFeaturedArticles.length > 0 && showArticles && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.5, delay: 0.2 }}
                className="mb-20"
              >
                <FeaturedArticleHero articles={filteredFeaturedArticles} />
              </motion.div>
            )}



            {/* Articles Grid/List with enhanced design */}
            {showArticles && filteredArticles.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.4 }}
              >
                <div className="flex items-center justify-between mb-10">
                  <motion.h2 
                    initial={{ x: -20, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    transition={{ duration: 0.5, delay: 0.45 }}
                    className="text-3xl md:text-4xl font-black text-white"
                  >
                    Latest Articles
                  </motion.h2>
                  {selectedTags.length > 0 && (
                    <motion.div
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      className="text-sm text-gray-400"
                    >
                      Showing <span className="text-white font-semibold">{filteredArticles.length}</span> of <span className="text-white font-semibold">{articles.length}</span> articles
                    </motion.div>
                  )}
                </div>
                
                {viewMode === 'grid' ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {filteredArticles.map((article, index) => (
                      <motion.div
                        key={article.id || `article-grid-${index}`}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5, delay: 0.1 * Math.min(index, 8) }}
                        layout
                      >
                        <ArticleCard 
                          data={mapApiArticleToComponent(article)} 
                          motion={false}
                          onView={() => {}}
                          onTagClick={handleTagClick}
                        />
                      </motion.div>
                    ))}
                  </div>
                ) : (
                  <div className="space-y-6">
                    {filteredArticles.map((article, index) => (
                      <motion.div
                        key={article.id || `article-list-${index}`}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.5, delay: 0.1 * Math.min(index, 8) }}
                        layout
                      >
                        <ArticleCard 
                          data={mapApiArticleToComponent(article)} 
                          variant="list"
                          motion={false}
                          onView={() => {}}
                          onTagClick={handleTagClick}
                        />
                      </motion.div>
                    ))}
                  </div>
                )}
              </motion.div>
            )}

            {/* Empty State with enhanced design and maintained height */}
            {filteredArticles.length === 0 && (
              <motion.div 
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="flex flex-col items-center justify-center min-h-[500px] py-20"
              >
                <div className="max-w-md mx-auto text-center">
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ 
                      type: "spring",
                      stiffness: 260,
                      damping: 20,
                      delay: 0.1 
                    }}
                    className="w-32 h-32 bg-gradient-to-br from-gray-800/50 to-gray-900/50 rounded-full flex items-center justify-center mx-auto mb-8 shadow-xl"
                  >
                    <BookOpen className="w-16 h-16 text-gray-400" />
                  </motion.div>
                  
                  <motion.h3
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                    className="text-2xl font-bold text-gray-300 mb-3"
                  >
                    No articles found
                  </motion.h3>
                  
                  <motion.p
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 }}
                    className="text-gray-400 mb-8 leading-relaxed"
                  >
                    {searchTerm ? 
                      `We couldn't find any articles matching "${searchTerm}"` :
                      selectedTags.length > 0 ?
                        'No articles found with the selected tags' :
                        selectedCategoryIds.length > 0 ?
                          'No articles found in the selected categories' :
                          'No articles available at the moment'
                    }
                  </motion.p>
                  
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.4 }}
                    className="space-y-4"
                  >
                    {(searchTerm || selectedCategoryIds.length > 0 || selectedTags.length > 0) && (
                      <div className="flex flex-col sm:flex-row gap-3 justify-center">
                        {searchTerm && (
                          <button
                            onClick={() => setSearchTerm('')}
                            className="px-6 py-3 bg-gray-800/60 hover:bg-gray-700/60 text-gray-300 rounded-xl transition-all flex items-center justify-center gap-2 group"
                          >
                            <X className="w-4 h-4 group-hover:rotate-90 transition-transform" />
                            Clear search
                          </button>
                        )}
                        {(selectedCategoryIds.length > 0 || selectedTags.length > 0) && (
                          <button
                            onClick={() => {
                              setSelectedCategoryIds([]);
                              setSelectedTags([]);
                            }}
                            className="px-6 py-3 bg-gray-800/60 hover:bg-gray-700/60 text-gray-300 rounded-xl transition-all flex items-center justify-center gap-2 group"
                          >
                            <X className="w-4 h-4 group-hover:rotate-90 transition-transform" />
                            Clear filters
                          </button>
                        )}
                      </div>
                    )}
                    
                    <p className="text-sm text-gray-500">
                      Try different keywords or browse all articles
                    </p>
                  </motion.div>
                </div>
              </motion.div>
            )}

            {/* Infinite Scroll Loader */}
            <div ref={loadMoreRef} className="flex justify-center mt-16 mb-8">
              {isLoadingMore && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  className="flex flex-col items-center gap-4"
                >
                  <div className="relative">
                    <div className="w-16 h-16 border-4 border-gray-700 border-t-pink-500 rounded-full animate-spin" />
                    <div className="absolute inset-0 flex items-center justify-center">
                      <Loader2 className="w-6 h-6 text-pink-400 animate-pulse" />
                    </div>
                  </div>
                  <p className="text-gray-400 font-medium">Loading more articles...</p>
                </motion.div>
              )}
              
              {!isLoadingMore && !hasMore && articles.length > 0 && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex flex-col items-center gap-3 py-8"
                >
                  <div className="flex items-center gap-2 px-4 py-2 bg-gray-800/40 backdrop-blur-sm rounded-full">
                    <Check className="w-5 h-5 text-green-400" />
                    <span className="text-gray-300 font-medium">All articles loaded</span>
                  </div>
                  <p className="text-sm text-gray-500">
                    Total: {totalCount} articles
                  </p>
                </motion.div>
              )}
              
              {!isLoadingMore && hasMore && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="flex flex-col items-center gap-2 py-4"
                >
                  <div className="flex items-center gap-2 text-gray-400">
                    <ArrowDown className="w-4 h-4 animate-bounce" />
                    <span className="text-sm">Scroll for more</span>
                  </div>
                </motion.div>
              )}
            </div>
          </AnimatePresence>
          )}
        </div>
      </div>
      
      {/* CSS for animations */}
      <style jsx>{`
        @keyframes gradient {
          0% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
          100% { background-position: 0% 50%; }
        }
        .animate-gradient {
          background-size: 200% 200%;
          animation: gradient 15s ease infinite;
        }
        @keyframes gradient-x {
          0%, 100% {
            background-size: 200% 200%;
            background-position: left center;
          }
          50% {
            background-size: 200% 200%;
            background-position: right center;
          }
        }
        .animate-gradient-x {
          animation: gradient-x 15s ease infinite;
        }
        @keyframes blob {
          0% {
            transform: translate(0px, 0px) scale(1);
          }
          33% {
            transform: translate(30px, -50px) scale(1.1);
          }
          66% {
            transform: translate(-20px, 20px) scale(0.9);
          }
          100% {
            transform: translate(0px, 0px) scale(1);
          }
        }
        .animate-blob {
          animation: blob 7s infinite;
        }
        .animation-delay-2000 {
          animation-delay: 2s;
        }
      `}</style>

      {/* Collection Modal */}
      <AnimatePresence>
        {selectedCollection && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
            onClick={() => {
              setSelectedCollection(null);
              setCollectionItems([]);
            }}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              transition={{ type: "spring", duration: 0.3 }}
              className="relative w-full max-w-6xl max-h-[85vh] bg-gray-900/95 rounded-2xl border border-gray-700 overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Header with Cover Image */}
              <div className="relative">
                {/* Cover Image Background */}
                {selectedCollection.cover_image?.url && (
                  <div className="absolute inset-0 h-48">
                    <img 
                      src={selectedCollection.cover_image.url} 
                      alt={selectedCollection.name}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-gray-900 via-gray-900/80 to-transparent" />
                  </div>
                )}
                
                <div className="relative z-10 px-6 py-4 pt-32 bg-gradient-to-b from-transparent to-gray-900/95">
                  <div className="flex items-center justify-between">
                    <div>
                      <h2 className="text-3xl font-bold text-white mb-2">{selectedCollection.name}</h2>
                      <p className="text-gray-300 text-lg">{selectedCollection.description}</p>
                    </div>
                    <button
                      onClick={() => {
                        setSelectedCollection(null);
                        setCollectionItems([]);
                      }}
                      className="p-2 rounded-lg text-gray-400 hover:text-white hover:bg-gray-800/50 backdrop-blur-sm transition-colors"
                    >
                      <X className="w-6 h-6" />
                    </button>
                  </div>
                </div>
              </div>

              {/* Content */}
              <div className="p-6">
                {loadingCollection ? (
                  <div className="flex justify-center py-20">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-cyan-500" />
                  </div>
                ) : collectionItems.length === 0 ? (
                  <div className="text-center py-20">
                    <BookOpen className="w-16 h-16 text-gray-600 mx-auto mb-4" />
                    <h3 className="text-xl font-semibold text-white mb-2">No items in this collection</h3>
                    <p className="text-gray-400">This collection doesn't have any articles yet.</p>
                  </div>
                ) : (
                  <div className="relative">
                    {/* Horizontal Scroll Container */}
                    <div className="overflow-x-auto pb-4 scrollbar-thin scrollbar-thumb-gray-700 scrollbar-track-gray-900">
                      <div className="flex gap-4" style={{ minWidth: 'max-content' }}>
                        {collectionItems.map((article) => {
                          // Map DtoArticleResponse to Article format for ArticleCard
                          const mappedArticle = mapApiArticleToComponent(article);
                          
                          return (
                            <motion.div
                              key={article.id}
                              initial={{ opacity: 0, y: 20 }}
                              animate={{ opacity: 1, y: 0 }}
                              className="w-96 flex-shrink-0"
                            >
                              <ArticleCard
                                data={mappedArticle}
                                variant="default"
                                size="md"
                                showActions={true}
                                showCategories={true}
                                showTags={true}
                                showMetadata={true}
                                motion={false}
                                onView={() => {
                                  // Close modal and navigate
                                  setSelectedCollection(null);
                                  setCollectionItems([]);
                                  if (article.type === 'original') {
                                    router.push(`/articles/${article.slug || article.id}`);
                                  } else if (article.link) {
                                    window.open(article.link, '_blank', 'noopener,noreferrer');
                                  }
                                }}
                              />
                            </motion.div>
                          );
                        })}
                      </div>
                    </div>

                    {/* Scroll Indicators */}
                    <div className="absolute top-1/2 -translate-y-1/2 left-0 right-0 flex justify-between pointer-events-none">
                      <div className="bg-gradient-to-r from-gray-900 to-transparent w-20 h-full" />
                      <div className="bg-gradient-to-l from-gray-900 to-transparent w-20 h-full" />
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}