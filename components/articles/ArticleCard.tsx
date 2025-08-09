"use client";

import React, { forwardRef, useState, useCallback, useMemo } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import dayjs from 'dayjs';
import { Heart, ExternalLink, Calendar, User, Tag, Edit2, Globe, Hash, Eye, MessageCircle, BookOpen, Clock, Award, Bookmark, Users, TrendingUp, FileText, CheckCircle, Star } from 'lucide-react';
import { motion as framerMotion, MotionProps } from 'framer-motion';
import { useAuth } from '@/presentation/hooks/auth/useAuth';
import type { Article } from '@/types/article';
import { useHeartArticle, useUnheartArticle } from '@/src/presentation/hooks/api';
import { BookmarkButton } from '@/components/bookmarks/BookmarkButton';
// import { Card, CardCompound } from '../ui/Card/Card';
// import { Button } from '../ui/Button/Button';
// import { useComponentAnalytics } from '../core/BaseComponent';
// import { ContentProps, SizeVariant } from '../core/types';
import { toast } from '@/src/presentation/utils/toast';
import { isUserOwner } from '@/src/presentation/utils/compareIds';
import { useOGMetadata } from '@/hooks/useOGMetadata';
import { articlesApi } from '@/src/infrastructure/api';
import { decodeHtmlEntities, truncateAndDecode } from '@/src/presentation/utils/htmlDecoder';

// Utility function to extract title from domain entity or API data
const extractTitle = (title: any): string => {
  if (typeof title === 'object' && title?._value) {
    return title._value;
  }
  return typeof title === 'string' ? title : '';
};

// Helper function to extract domain from URL
const getDomainFromUrl = (url: string): string => {
  try {
    const domain = new URL(url).hostname;
    return domain.replace('www.', '');
  } catch {
    return '';
  }
};

// Define SizeVariant locally
type SizeVariant = 'xs' | 'sm' | 'md' | 'lg' | 'xl';

// Article card specific props
interface ArticleCardProps {
  data?: Article;
  variant?: 'default' | 'compact' | 'featured' | 'list';
  size?: SizeVariant;
  loading?: boolean;
  error?: string;
  onClick?: () => void;
  className?: string;
  style?: React.CSSProperties;
  testId?: string;
  showThumbnail?: boolean;
  showMetadata?: boolean;
  showActions?: boolean;
  showCategories?: boolean;
  showTags?: boolean;
  showAdminControls?: boolean;
  showBookmark?: boolean;
  showLikes?: boolean;
  motion?: boolean;
  motionProps?: MotionProps;
  onLike?: (articleId: number, liked: boolean) => void;
  onStateChange?: (articleId: number, newState: string) => void;
  onView?: (article: Article) => void;
  onTagClick?: (tag: string) => void;
  maxTitleLength?: number;
  dateFormat?: string;
  imageAspectRatio?: 'video' | 'square' | 'wide';
}

// Article interaction service interface
interface ArticleInteractionService {
  like(articleId: string): Promise<void>;
  unlike(articleId: string): Promise<void>;
  setState(articleId: string, state: string): Promise<void>;
}

// Article interaction hook
const useArticleInteraction = () => {
  const heartMutation = useHeartArticle();
  const unheartMutation = useUnheartArticle();
  
  const like = useCallback(async (articleId: string) => {
    await heartMutation.mutateAsync(Number(articleId));
  }, [heartMutation]);
  
  const unlike = useCallback(async (articleId: string) => {
    await unheartMutation.mutateAsync(Number(articleId));
  }, [unheartMutation]);
  
  const setState = useCallback(async (articleId: string, state: string) => {
    // setState API는 현재 생성된 API에 없으므로 주석 처리
    // TODO: setState API가 추가되면 구현
    console.warn('setState API not implemented yet');
  }, []);
  
  return { like, unlike, setState };
};

// Article metadata component
const ArticleMetadata = forwardRef<HTMLDivElement, {
  article: Article;
  dateFormat?: string;
  className?: string;
}>(({ article, dateFormat = 'YYYY-MM-DD', className = '' }, ref) => (
  <div ref={ref} className={`flex items-center text-sm text-gray-500 dark:text-gray-400 space-x-2 ${className}`}>
    {article.pubDate && (
      <div className="flex items-center gap-1">
        <Calendar className="w-3 h-3" />
        <time>{dayjs(article.pubDate).format(dateFormat)}</time>
      </div>
    )}
    {article.pubDate && article.author && <span>·</span>}
    {article.author && (
      <div className="flex items-center gap-1">
        <User className="w-3 h-3" />
        <span>by {article.author.username}</span>
      </div>
    )}
  </div>
));

// Article categories component with color support
const ArticleCategories = forwardRef<HTMLDivElement, {
  categories: Article['categories'];
  variant?: 'pill' | 'badge' | 'minimal';
  limit?: number;
  className?: string;
}>(({ categories, variant = 'pill', limit, className = '' }, ref) => {
  if (!categories?.length) return null;
  
  const displayCategories = limit ? categories.slice(0, limit) : categories;
  const hasMore = limit && categories.length > limit;
  
  // Helper function to get category color styles
  const getCategoryStyles = (category: any) => {
    const color = category.color || '#3B82F6'; // Default blue if no color
    
    // Convert hex to RGB for opacity support
    const hexToRgb = (hex: string) => {
      const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
      return result ? {
        r: parseInt(result[1], 16),
        g: parseInt(result[2], 16),
        b: parseInt(result[3], 16)
      } : { r: 59, g: 130, b: 246 }; // Default blue RGB
    };
    
    const rgb = hexToRgb(color);
    
    if (variant === 'pill') {
      return {
        backgroundColor: `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0.15)`,
        color: color,
        borderColor: `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0.3)`,
        border: '1px solid'
      };
    } else if (variant === 'badge') {
      return {
        backgroundColor: `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0.1)`,
        color: color
      };
    } else {
      return {
        color: color
      };
    }
  };
  
  const variantClasses = {
    pill: 'px-3 py-1 text-xs rounded-full font-medium',
    badge: 'px-2 py-0.5 text-xs rounded font-medium',
    minimal: 'text-xs font-medium'
  };
  
  return (
    <div ref={ref} className={`flex items-center gap-2 ${className}`}>
      <div className="flex items-center gap-1 text-gray-500">
        <Tag className="w-3 h-3" />
        <span className="text-xs">Categories:</span>
      </div>
      <div className="flex flex-wrap gap-2">
        {displayCategories.map(cat => (
          <span 
            key={cat.id} 
            className={variantClasses[variant]}
            style={getCategoryStyles(cat)}
          >
            {decodeHtmlEntities(cat.name)}
          </span>
        ))}
        {hasMore && (
          <span className="text-xs text-gray-400">+{categories.length - limit!} more</span>
        )}
      </div>
    </div>
  );
});

// Article tags component
const ArticleTags = forwardRef<HTMLDivElement, {
  tags: Article['tags'];
  variant?: 'pill' | 'badge' | 'minimal';
  limit?: number;
  className?: string;
  onTagClick?: (tag: string) => void;
}>(({ tags, variant = 'pill', limit, className = '', onTagClick }, ref) => {
  if (!tags?.length) return null;
  
  const displayTags = limit ? tags.slice(0, limit) : tags;
  const hasMore = limit && tags.length > limit;
  
  const variantStyles = {
    pill: 'px-2 py-1 text-xs rounded-full bg-purple-100 dark:bg-purple-400/30 text-purple-800 dark:text-purple-200',
    badge: 'px-1.5 py-0.5 text-xs rounded bg-gray-100 dark:bg-gray-400/30 text-gray-800 dark:text-gray-200',
    minimal: 'text-xs text-purple-600 dark:text-purple-400'
  };
  
  const handleTagClick = (e: React.MouseEvent, tag: string) => {
    e.preventDefault();
    e.stopPropagation();
    if (onTagClick) {
      onTagClick(tag);
    }
  };
  
  return (
    <div ref={ref} className={`flex items-center gap-1 ${className}`}>
      <Hash className="w-3 h-3 text-gray-400" />
      <div className="flex flex-wrap gap-1">
        {displayTags.map((tag, index) => (
          <span 
            key={index} 
            className={`${variantStyles[variant]} ${onTagClick ? 'cursor-pointer hover:opacity-80 transition-opacity' : ''}`}
            onClick={onTagClick ? (e) => handleTagClick(e, tag) : undefined}
          >
            {tag}
          </span>
        ))}
        {hasMore && (
          <span className="text-xs text-gray-400">+{tags.length - limit!} more</span>
        )}
      </div>
    </div>
  );
});

// Enhanced Article thumbnail component with OG metadata support
const ArticleThumbnail = forwardRef<HTMLDivElement, {
  article: Article;
  aspectRatio?: 'video' | 'square' | 'wide';
  showExternalIcon?: boolean;
  className?: string;
}>(({ article, aspectRatio = 'video', showExternalIcon = true, className = '' }, ref) => {
  const [imageError, setImageError] = useState(false);
  const [embedError, setEmbedError] = useState(false);
  const [showEmbed, setShowEmbed] = useState(false);
  
  const aspectRatioClasses = {
    video: 'aspect-video',
    square: 'aspect-square',
    wide: 'aspect-[3/2]'
  };
  
  // Use OG metadata hook for external articles without thumbnails
  const hasThumbnail = article?.thumbnail && article.thumbnail.trim() !== '';
  const hasImage = article?.image?.url && article.image.url.trim() !== '';
  const hasImageUrl = article?.image_url && article.image_url.trim() !== '';
  const shouldFetchOG = article?.type === 'external' && article?.link && !hasThumbnail && !hasImage && !hasImageUrl;
  
  const { metadata: ogMetadata, loading: ogLoading } = useOGMetadata(shouldFetchOG ? article.link : null);
  
  // Get embed URL for supported platforms
  const getEmbedUrl = (url: string): string | null => {
    if (!url) return null;
    
    try {
      const urlObj = new URL(url);
      const hostname = urlObj.hostname.replace('www.', '');
      
      // YouTube
      if (hostname.includes('youtube.com') || hostname.includes('youtu.be')) {
        const videoId = hostname.includes('youtube.com') 
          ? urlObj.searchParams.get('v') 
          : urlObj.pathname.split('/')[1];
        if (videoId) {
          return `https://www.youtube.com/embed/${videoId}?modestbranding=1&rel=0`;
        }
      }
      
      // Twitter/X
      if (hostname.includes('twitter.com') || hostname.includes('x.com')) {
        const tweetId = urlObj.pathname.match(/\/status\/(\d+)/)?.[1];
        if (tweetId) {
          // Twitter doesn't support direct iframe embeds, return null
          return null;
        }
      }
      
      // Medium
      if (hostname.includes('medium.com')) {
        // Medium doesn't support iframe embeds well
        return null;
      }
      
      // GitHub Gist
      if (hostname === 'gist.github.com') {
        return `${url}.pibb`;
      }
      
      // CodePen
      if (hostname.includes('codepen.io')) {
        const penMatch = url.match(/codepen\.io\/([^\/]+)\/pen\/([^\/\?]+)/);
        if (penMatch) {
          return `https://codepen.io/${penMatch[1]}/embed/${penMatch[2]}?default-tab=result&theme-id=dark`;
        }
      }
      
      // CodeSandbox
      if (hostname.includes('codesandbox.io')) {
        const sandboxMatch = url.match(/codesandbox\.io\/s\/([^\/\?]+)/);
        if (sandboxMatch) {
          return `https://codesandbox.io/embed/${sandboxMatch[1]}?fontsize=14&theme=dark`;
        }
      }
      
      // StackBlitz
      if (hostname.includes('stackblitz.com')) {
        return `${url}?embed=1&theme=dark`;
      }
      
      // Vimeo
      if (hostname.includes('vimeo.com')) {
        const videoId = urlObj.pathname.split('/')[1];
        if (videoId && /^\d+$/.test(videoId)) {
          return `https://player.vimeo.com/video/${videoId}?color=3b82f6&title=0&byline=0&portrait=0`;
        }
      }
      
      // Default: no embed
      return null;
    } catch {
      return null;
    }
  };
  
  // Check if URL is embeddable
  const isEmbeddableUrl = (url: string): boolean => {
    const embedUrl = getEmbedUrl(url);
    return embedUrl !== null;
  };
  
  const embedUrl = article?.link ? getEmbedUrl(article.link) : null;
  const canEmbed = embedUrl !== null && !embedError;
  
  // Validate and fix image URL
  const getValidImageUrl = (url: string | undefined): string | null => {
    if (!url) return null;
    
    try {
      // Check if it's already a valid absolute URL
      new URL(url);
      return url;
    } catch {
      // Not a valid absolute URL, try to fix it
      
      // If it starts with a slash, it's already a proper relative path
      if (url.startsWith('/')) {
        return url;
      }
      
      // If it's a relative path without leading slash (like from backend)
      // Add the leading slash
      if (url.startsWith('images/')) {
        console.warn(`Invalid image URL from backend: ${url}. Adding leading slash.`);
        return `/${url}`;
      }
      
      // For other cases, log and return null
      console.error(`Invalid image URL format: ${url}`);
      return null;
    }
  };
  
  // Get the best available image source
  const getBestImageUrl = () => {
    // Priority: article thumbnail -> OG image -> article image
    const articleThumbnail = article?.thumbnail || article?.image?.url || article?.image_url;
    const ogImage = ogMetadata?.image;
    
    return getValidImageUrl(articleThumbnail) || getValidImageUrl(ogImage);
  };
  
  const bestImageUrl = getBestImageUrl();
  
  // Get the best available title and description
  const getBestTitle = () => {
    const title = extractTitle(article?.title) || ogMetadata?.title || 'External Article';
    return decodeHtmlEntities(title);
  };
  
  const getBestDescription = () => {
    const description = article?.description || ogMetadata?.description || '';
    return decodeHtmlEntities(description);
  };
  
  const getBestSiteName = () => {
    return ogMetadata?.siteName || getDomainFromUrl(article?.link || '');
  };
  
  return (
    <div 
      ref={ref} 
      className={`relative overflow-hidden rounded-lg ${aspectRatioClasses[aspectRatio]} ${className} group`}>
      {bestImageUrl && !imageError && !showEmbed ? (
        <div className="relative w-full h-full">
          <Image
            src={bestImageUrl}
            alt={getBestTitle()}
            fill
            sizes="(min-width:1024px) 33vw, (min-width:640px) 50vw, 100vw"
            className="object-cover transition-transform duration-300 group-hover:scale-105"
            onError={() => {
              console.error(`Failed to load image: ${bestImageUrl}`);
              setImageError(true);
            }}
          />
          {/* Gradient overlay for better text readability */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
          
          {/* Play button overlay for embeddable content */}
          {canEmbed && (
            <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setShowEmbed(true);
                }}
                className="bg-black/70 backdrop-blur-sm rounded-full p-4 hover:bg-black/80 transition-colors"
              >
                <svg className="w-8 h-8 text-white" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M8 5v14l11-7z" />
                </svg>
              </button>
            </div>
          )}
          
          {/* OG metadata overlay for external articles */}
          {article?.type === 'external' && ogMetadata && (
            <div className="absolute bottom-0 left-0 right-0 p-3">
              <div className="flex items-center gap-2 mb-2">
                {ogMetadata.favicon && (
                  <img 
                    src={ogMetadata.favicon} 
                    alt="" 
                    className="w-4 h-4 rounded-sm"
                    onError={(e) => {
                      (e.target as HTMLImageElement).style.display = 'none';
                    }}
                  />
                )}
                <span className="text-xs text-white/80 font-medium">
                  {getBestSiteName()}
                </span>
              </div>
            </div>
          )}
        </div>
      ) : showEmbed && canEmbed ? (
        <div className="relative w-full h-full bg-gray-900">
          <iframe
            src={embedUrl}
            className="absolute inset-0 w-full h-full"
            frameBorder="0"
            allowFullScreen
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            onError={() => {
              setEmbedError(true);
              setShowEmbed(false);
            }}
          />
          <button
            onClick={(e) => {
              e.stopPropagation();
              setShowEmbed(false);
            }}
            className="absolute top-2 right-2 bg-black/70 backdrop-blur-sm rounded-full p-2 hover:bg-black/80 transition-colors z-10"
          >
            <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
      ) : article?.type === 'external' && article?.link ? (
        <AdvancedEmbedPreview 
          article={article}
          ogMetadata={ogMetadata}
          ogLoading={ogLoading}
          getBestTitle={getBestTitle}
          getBestDescription={getBestDescription}
          getBestSiteName={getBestSiteName}
          canEmbed={canEmbed}
          onPlayClick={() => setShowEmbed(true)}
        />
      ) : shouldFetchOG ? (
        <AdvancedEmbedPreview 
          article={article}
          ogMetadata={ogMetadata}
          ogLoading={ogLoading}
          getBestTitle={getBestTitle}
          getBestDescription={getBestDescription}
          getBestSiteName={getBestSiteName}
          canEmbed={canEmbed}
          onPlayClick={() => setShowEmbed(true)}
        />
      ) : (
        <div className="w-full h-full bg-gradient-to-br from-gray-100 to-gray-200 dark:from-gray-700 dark:to-gray-800 flex items-center justify-center">
          <div className="text-center text-gray-400 dark:text-gray-500">
            <div className="w-12 h-12 mx-auto mb-2 rounded-full bg-gray-200 dark:bg-gray-600 flex items-center justify-center">
              <ExternalLink className="w-6 h-6" />
            </div>
            <p className="text-xs">No Preview</p>
          </div>
        </div>
      )}
      
      {showExternalIcon && (
        <div className="absolute top-2 right-2 z-20">
          <div className={`px-2 py-1 rounded-full backdrop-blur-sm ${
            article?.type === 'original' 
              ? 'bg-green-400/80 text-white' 
              : 'bg-blue-400/80 text-white'
          } shadow-lg`}>
            <span className="text-xs font-medium">
              {article?.type === 'original' ? 'Original' : 'External'}
            </span>
          </div>
        </div>
      )}
    </div>
  );
});

// Advanced Embed Preview Component
const AdvancedEmbedPreview = ({ 
  article, 
  ogMetadata, 
  ogLoading, 
  getBestTitle, 
  getBestDescription, 
  getBestSiteName,
  canEmbed,
  onPlayClick
}: {
  article: Article;
  ogMetadata: any;
  ogLoading: boolean;
  getBestTitle: () => string;
  getBestDescription: () => string;
  getBestSiteName: () => string;
  canEmbed: boolean;
  onPlayClick: () => void;
}) => {
  const [showRichPreview, setShowRichPreview] = useState(true);
  
  if (ogLoading) {
    return (
      <div className="w-full h-full bg-gradient-to-br from-gray-900 to-gray-800 relative overflow-hidden">
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-400"></div>
        </div>
      </div>
    );
  }
  
  // Get platform-specific styling
  const getPlatformStyle = (): { bgGradient: string; accentColor: string; icon: string } => {
    const domain = getDomainFromUrl(article?.link || '');
    
    if (domain.includes('youtube.com') || domain.includes('youtu.be')) {
      return {
        bgGradient: 'from-red-900/20 via-gray-900 to-black',
        accentColor: 'red',
        icon: '▶️'
      };
    } else if (domain.includes('medium.com')) {
      return {
        bgGradient: 'from-green-900/20 via-gray-900 to-black',
        accentColor: 'green',
        icon: '📝'
      };
    } else if (domain.includes('github.com')) {
      return {
        bgGradient: 'from-purple-900/20 via-gray-900 to-black',
        accentColor: 'purple',
        icon: '💻'
      };
    } else if (domain.includes('twitter.com') || domain.includes('x.com')) {
      return {
        bgGradient: 'from-blue-900/20 via-gray-900 to-black',
        accentColor: 'blue',
        icon: '🐦'
      };
    } else if (domain.includes('dev.to')) {
      return {
        bgGradient: 'from-indigo-900/20 via-gray-900 to-black',
        accentColor: 'indigo',
        icon: '👨‍💻'
      };
    } else if (domain.includes('hashnode.dev')) {
      return {
        bgGradient: 'from-blue-900/20 via-gray-900 to-black',
        accentColor: 'blue',
        icon: '📘'
      };
    }
    
    return {
      bgGradient: 'from-gray-900 via-gray-850 to-gray-800',
      accentColor: 'gray',
      icon: '🌐'
    };
  };
  
  const platformStyle = getPlatformStyle();
  const domain = getDomainFromUrl(article?.link || '');

  return (
    <div className={`w-full h-full bg-gradient-to-br ${platformStyle.bgGradient} relative overflow-hidden group`}>
      {/* Animated background effects */}
      <div className="absolute inset-0">
        {/* Gradient animation */}
        <div className="absolute inset-0 opacity-20">
          <div className={`absolute inset-0 bg-gradient-to-r from-${platformStyle.accentColor}-500/20 via-purple-500/20 to-cyan-500/20 animate-gradient`} />
        </div>
        
        {/* Pattern overlay */}
        <div className="absolute inset-0 opacity-[0.02]" style={{
          backgroundImage: `
            repeating-linear-gradient(45deg, transparent, transparent 35px, rgba(255,255,255,.05) 35px, rgba(255,255,255,.05) 70px),
            repeating-linear-gradient(-45deg, transparent, transparent 35px, rgba(255,255,255,.03) 35px, rgba(255,255,255,.03) 70px)
          `,
        }} />
        
        {/* Floating orbs */}
        <div className="absolute top-10 left-10 w-20 h-20 bg-blue-500/10 rounded-full blur-xl animate-pulse" />
        <div className="absolute bottom-10 right-10 w-32 h-32 bg-purple-500/10 rounded-full blur-2xl animate-pulse" style={{ animationDelay: '1s' }} />
      </div>
      
      {/* Main content */}
      <div className="relative z-10 w-full h-full flex flex-col p-4">
        {/* Header with rich metadata */}
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-center gap-3 min-w-0 flex-1">
            <div className="relative">
              <div className={`w-12 h-12 rounded-xl bg-gradient-to-br from-${platformStyle.accentColor}-600/20 to-${platformStyle.accentColor}-800/20 backdrop-blur-sm flex items-center justify-center flex-shrink-0 border border-${platformStyle.accentColor}-500/30 shadow-lg`}>
                <span className="text-lg">{platformStyle.icon}</span>
              </div>
              {ogMetadata?.favicon && (
                <img 
                  src={ogMetadata.favicon} 
                  alt="" 
                  className="absolute -bottom-1 -right-1 w-5 h-5 rounded border-2 border-gray-900"
                  onError={(e) => {
                    (e.target as HTMLImageElement).style.display = 'none';
                  }}
                />
              )}
            </div>
            <div className="flex flex-col min-w-0 flex-1">
              <p className={`text-sm font-semibold text-${platformStyle.accentColor}-300 truncate`}>
                {getBestSiteName()}
              </p>
              <p className="text-xs text-gray-400">
                {domain.includes('youtube') ? 'Video Content' : 
                 domain.includes('github') ? 'Code Repository' :
                 domain.includes('medium') ? 'Article' :
                 'External Content'}
              </p>
            </div>
          </div>
          {canEmbed && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                onPlayClick();
              }}
              className={`p-2 bg-${platformStyle.accentColor}-500/20 hover:bg-${platformStyle.accentColor}-500/30 rounded-lg transition-all backdrop-blur-sm border border-${platformStyle.accentColor}-500/30`}
              title="Play embedded content"
            >
              <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 24 24">
                <path d="M8 5v14l11-7z" />
              </svg>
            </button>
          )}
        </div>
        
        {/* Rich content preview */}
        <div className="flex-1 flex flex-col justify-center">
          <h3 className="text-base font-bold text-white line-clamp-2 mb-3 group-hover:text-blue-100 transition-colors leading-tight">
            {getBestTitle()}
          </h3>
          
          {getBestDescription() && (
            <p className="text-sm text-gray-300 line-clamp-3 leading-relaxed mb-3">
              {getBestDescription()}
            </p>
          )}
          
          {/* Rich metadata badges */}
          <div className="flex flex-wrap gap-2 mb-3">
            {article?.categories?.map((cat, idx) => (
              <span key={cat.id || `plat-cat-${idx}`} className={`text-xs px-2 py-1 bg-${platformStyle.accentColor}-500/20 border border-${platformStyle.accentColor}-500/30 rounded-full text-${platformStyle.accentColor}-200 backdrop-blur-sm`}>
                {cat.name}
              </span>
            ))}
            {ogMetadata?.type && ogMetadata.type !== 'website' && (
              <span className="text-xs px-2 py-1 bg-purple-500/20 border border-purple-500/30 rounded-full text-purple-200 backdrop-blur-sm capitalize">
                {ogMetadata.type}
              </span>
            )}
          </div>
        </div>
        
        {/* Interactive footer */}
        <div className="mt-auto pt-3 border-t border-gray-700/50">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              {canEmbed ? (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onPlayClick();
                  }}
                  className="flex items-center gap-2 text-xs text-gray-300 hover:text-white transition-colors group/btn"
                >
                  <div className="w-8 h-8 rounded-full bg-white/10 backdrop-blur-sm flex items-center justify-center group-hover/btn:bg-white/20 transition-colors">
                    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M8 5v14l11-7z" />
                    </svg>
                  </div>
                  <span>Play Preview</span>
                </button>
              ) : (
                <div className="flex items-center gap-2">
                  <div className="relative">
                    <div className="w-2 h-2 rounded-full bg-blue-400 animate-ping absolute" />
                    <div className="w-2 h-2 rounded-full bg-blue-400" />
                  </div>
                  <p className="text-xs text-gray-400 group-hover:text-gray-300 transition-colors">
                    Click to visit
                  </p>
                </div>
              )}
            </div>
            
            <div className="flex items-center gap-2">
              <ExternalLink className="w-3.5 h-3.5 text-gray-500 group-hover:text-blue-400 transition-colors" />
            </div>
          </div>
        </div>
      </div>
      
      {/* Premium hover effects */}
      <div className={`absolute inset-0 bg-gradient-to-t from-${platformStyle.accentColor}-500/10 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-all duration-500`} />
      <div className={`absolute inset-0 ring-1 ring-${platformStyle.accentColor}-500/20 opacity-0 group-hover:opacity-100 transition-all duration-300 rounded-lg`} />
      
      {/* Glow effect on hover */}
      <div className={`absolute -inset-4 bg-${platformStyle.accentColor}-500/20 blur-2xl opacity-0 group-hover:opacity-30 transition-opacity duration-500 pointer-events-none`} />
    </div>
  );
};

// Article actions component
const ArticleActions = forwardRef<HTMLDivElement, {
  article: Article;
  liked: boolean;
  likeCount: number;
  onLike: (e: React.MouseEvent) => void;
  showBookmark?: boolean;
  showLikes?: boolean;
  className?: string;
}>(({ 
  article, 
  liked, 
  likeCount, 
  onLike, 
  showBookmark = true, 
  showLikes = true, 
  className = '' 
}, ref) => {
  const { auth } = useAuth();
  
  if (!showBookmark && !showLikes) return null;
  
  return (
    <div ref={ref} className={`flex items-center justify-end gap-2 ${className}`}>
      {/* Edit button - removed as we don't have registrar info */}
      {false && (
        <Link
          href={`/articles/edit/${article.article_id || article.id}`}
          className="p-2 text-gray-400 hover:text-blue-400 hover:bg-gray-700 rounded-lg transition-colors"
          title="Edit article"
          onClick={(e) => e.stopPropagation()}
        >
          <Edit2 className="w-4 h-4" />
        </Link>
      )}
      
      {showBookmark && auth?.user && article?.article_id && (
        <div onClick={(e) => e.stopPropagation()}>
          <BookmarkButton
            contentType="article"
            contentId={article.article_id}
            initialBookmarked={false}
            size="sm"
            variant="icon"
          />
        </div>
      )}
      
      {showLikes && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            e.preventDefault();
            onLike(e);
          }}
          disabled={!auth?.user}
          className={`flex items-center gap-1 text-sm transition-colors ${
            liked 
              ? 'text-red-500 hover:text-red-600' 
              : 'text-gray-400 hover:text-gray-600 dark:hover:text-gray-300'
          } disabled:opacity-50 disabled:cursor-not-allowed`}
          aria-label={liked ? 'Unlike article' : 'Like article'}
        >
          <Heart 
            size={16} 
            fill={liked ? 'currentColor' : 'none'} 
            className="transition-transform hover:scale-110"
          />
          <span>{likeCount}</span>
        </button>
      )}
    </div>
  );
});

// Admin controls component
const ArticleAdminControls = forwardRef<HTMLDivElement, {
  article: Article;
  onStateChange: (newState: string) => void;
  className?: string;
}>(({ article, onStateChange, className = '' }, ref) => (
  <div ref={ref} className={`pt-3 border-t border-gray-200 dark:border-gray-700 ${className}`}>
    <div className="flex items-center justify-between">
      <span className="text-xs text-gray-500 dark:text-gray-400 uppercase font-medium">
        Status: {article.state}
      </span>
      <button
        className={`px-3 py-1 text-xs rounded font-medium transition-colors ${
          article.state === 'PUBLIC' 
            ? 'bg-yellow-100 dark:bg-yellow-900/20 text-yellow-800 dark:text-yellow-200 hover:bg-yellow-200 dark:hover:bg-yellow-900/30' 
            : 'bg-green-100 dark:bg-green-900/20 text-green-800 dark:text-green-200 hover:bg-green-200 dark:hover:bg-green-900/30'
        }`}
        onClick={(e) => {
          e.stopPropagation();
          onStateChange(article.state === 'PUBLIC' ? 'PRIVATE' : 'PUBLIC');
        }}
      >
        {article.state === 'PUBLIC' ? 'Make Private' : 'Make Public'}
      </button>
    </div>
  </div>
));

// Article title component
const ArticleTitle = forwardRef<HTMLHeadingElement, {
  title: string;
  maxLength?: number;
  link?: string;
  level?: 1 | 2 | 3 | 4 | 5 | 6;
  className?: string;
  articleType?: 'external' | 'original';
  articleId?: number;
}>(({ title, maxLength, link, level = 3, className = '', articleType, articleId }, ref) => {
  const Component = `h${level}` as keyof JSX.IntrinsicElements;
  // Decode HTML entities before truncating
  const decodedTitle = decodeHtmlEntities(title);
  const displayTitle = maxLength ? truncateAndDecode(title, maxLength) : decodedTitle;
  
  const titleElement = React.createElement(
    Component,
    {
      ref,
      className: `font-semibold text-gray-900 dark:text-gray-100 line-clamp-2 ${className}`,
      title: decodedTitle
    },
    displayTitle
  );
  
  // For external articles (external type), show external link
  if (link && articleType !== 'original') {
    return (
      <a 
        href={link} 
        target="_blank" 
        rel="noopener noreferrer"
        className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
        onClick={async (e) => {
          e.stopPropagation(); // Prevent card click when clicking title
          
          // Increment view count for external articles
          if (articleId) {
            try {
              await articlesApi.v1ArticlesIdViewPost({ id: articleId });
            } catch (error) {
              console.error('Failed to increment view count:', error);
            }
          }
        }}
      >
        {titleElement}
      </a>
    );
  }
  
  return titleElement;
});

// Main Article Card Component
export const ArticleCard = forwardRef<HTMLDivElement, ArticleCardProps>(
  ({
    data: article,
    loading = false,
    error,
    variant = 'default',
    size = 'md',
    showThumbnail = true,
    showMetadata = true,
    showActions = true,
    showCategories = true,
    showTags = true,
    showAdminControls,
    showBookmark = true,
    showLikes = true,
    motion = false,
    motionProps,
    onLike,
    onStateChange,
    onView,
    maxTitleLength,
    dateFormat,
    imageAspectRatio = 'video',
    className = '',
    testId,
    ...props
  }, ref) => {
    // const { trackEvent } = useComponentAnalytics('ArticleCard');
    const { auth } = useAuth();
    const [liked, setLiked] = useState(article?.am_i_like || false);
    const [likeCount, setLikeCount] = useState(article?.heart || 0);
    const [articleState, setArticleState] = useState(article?.state || 'published');
    
    // Article interaction hooks
    const heartMutation = useHeartArticle();
    const unheartMutation = useUnheartArticle();
    
    const like = useCallback(async (articleId: string) => {
      await heartMutation.mutateAsync(Number(articleId));
    }, [heartMutation]);
    
    const unlike = useCallback(async (articleId: string) => {
      await unheartMutation.mutateAsync(Number(articleId));
    }, [unheartMutation]);
    
    const setState = useCallback(async (articleId: string, state: string) => {
      // TODO: Implement setState when API is available
      console.warn('setState not implemented');
    }, []);
    
    // Determine if user is admin
    const isAdmin = showAdminControls ?? (auth?.user?.role === 'admin');
    
    // Handle like toggle
    const handleLike = useCallback(async (e: React.MouseEvent) => {
      e.stopPropagation(); // Prevent card click event
      e.preventDefault();
      
      if (!auth?.user) return;
      
      try {
        const newLiked = !liked;
        
        if (newLiked) {
          await like(article?.article_id?.toString() || '');
          setLikeCount(prev => prev + 1);
        } else {
          await unlike(article?.article_id?.toString() || '');
          setLikeCount(prev => prev - 1);
        }
        
        setLiked(newLiked);
        onLike?.(article?.article_id, newLiked);
        
        // Analytics tracking removed
      } catch (err: any) {
        console.error('Failed to toggle like:', err);
        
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
        
        // Error tracking removed
      }
    }, [auth?.user, liked, article?.article_id, article?.title, like, unlike, onLike]);
    
    // Handle state change
    const handleStateChange = useCallback(async (newState: string) => {
      try {
        await setState(article?.article_id?.toString() || '', newState);
        setArticleState(newState);
        onStateChange?.(article?.article_id, newState);
        
        // State change tracking removed
      } catch (err) {
        console.error('Failed to change article state:', err);
        // Error tracking removed
      }
    }, [article?.article_id, article?.title, articleState, setState, onStateChange]);
    
    // Handle card click
    const handleCardClick = useCallback(async (e: React.MouseEvent) => {
      // Check if the click target is an interactive element
      const target = e.target as HTMLElement;
      const isInteractiveElement = target.closest('button, a, input, textarea, select');
      
      // Don't handle card click if an interactive element was clicked
      if (isInteractiveElement) {
        return;
      }
      
      // Track article view
      if (article?.id) {
        try {
          // Call the view tracking API
          articlesApi.v1ArticlesIdViewPost({ id: article.id }).catch(err => {
            console.error('Failed to track view:', err);
          });
        } catch (err) {
          console.error('View tracking error:', err);
        }
      }

      // If it's an original article, navigate to the article detail page
      if (article?.type === 'original') {
        window.location.href = `/articles/${article.slug || article.article_id}`;
      } else if (article?.type === 'external' && article?.link) {
        // For external articles, increment view count first
        try {
          const articleId = article.article_id || article.id;
          if (articleId) {
            await articlesApi.v1ArticlesIdViewPost({ id: articleId });
          }
        } catch (error) {
          console.error('Failed to increment view count:', error);
          // Don't block the user from viewing the article even if view count fails
        }
        
        // Then open in new tab
        window.open(article.link, '_blank', 'noopener,noreferrer');
      } else {
        // Fallback for compatibility
        onView?.(article);
      }
    }, [article, onView, variant]);
    
    // Variant configurations
    const variantConfig = useMemo(() => {
      switch (variant) {
        case 'compact':
          return {
            cardSize: 'sm' as SizeVariant,
            thumbnailAspect: 'square' as const,
            showMetadata: false,
            showCategories: false,
            showTags: false,
            showLikes: true
          };
        case 'featured':
          return {
            cardSize: 'lg' as SizeVariant,
            thumbnailAspect: 'wide' as const,
            showMetadata: true,
            showCategories: true,
            showTags: true,
            showLikes: true
          };
        case 'list':
          return {
            cardSize: 'md' as SizeVariant,
            thumbnailAspect: 'video' as const,
            showMetadata: true,
            showCategories: true,
            showTags: true,
            horizontal: true,
            showLikes: true
          };
        default:
          return {
            cardSize: size,
            thumbnailAspect: imageAspectRatio,
            showMetadata,
            showCategories,
            showTags,
            showLikes: showLikes !== false
          };
      }
    }, [variant, size, imageAspectRatio, showMetadata, showCategories, showTags, showLikes]);
    
    // Loading state
    if (loading) {
      return (
        <div ref={ref} data-testid={testId} className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-4">
          <div className="animate-pulse">
            <div className="h-40 bg-gray-200 dark:bg-gray-700 rounded mb-4"></div>
            <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded mb-2"></div>
            <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-2/3"></div>
          </div>
        </div>
      );
    }
    
    // Error state
    if (error) {
      return (
        <div ref={ref} data-testid={testId} className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-4 border border-red-200 dark:border-red-800">
          <p className="text-red-600 dark:text-red-400">{typeof error === 'string' ? error : 'An error occurred'}</p>
        </div>
      );
    }
    
    // Card content - different layout for list view
    const cardContent = variant === 'list' ? (
      // Horizontal layout with modern design
      <div className="flex gap-5 group">
        {/* Left content area */}
        <div className="flex-1 flex flex-col gap-3 min-w-0">
          {/* Top row: Categories and Tags */}
          <div className="flex items-center gap-2 flex-wrap">
            {/* Categories first */}
            {article?.categories && article.categories.length > 0 && (
              <>
                {article.categories.slice(0, 2).map((cat, index) => {
                  const color = cat.color || '#3B82F6';
                  const hexToRgb = (hex: string) => {
                    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
                    return result ? {
                      r: parseInt(result[1], 16),
                      g: parseInt(result[2], 16),
                      b: parseInt(result[3], 16)
                    } : { r: 59, g: 130, b: 246 };
                  };
                  const rgb = hexToRgb(color);
                  
                  return (
                    <span 
                      key={cat.id || `cat-${index}`}
                      className="inline-flex items-center px-2 py-0.5 text-[10px] font-semibold rounded"
                      style={{
                        backgroundColor: `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0.08)`,
                        color: color,
                        border: `1px solid rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0.15)`
                      }}
                    >
                      {decodeHtmlEntities(cat.name)}
                    </span>
                  );
                })}
              </>
            )}
            
            {/* Tags after categories with rectangular design */}
            {article?.tags && article.tags.length > 0 && (
              <>
                {article.tags.slice(0, 1).map((tag, index) => (
                  <span 
                    key={`tag-${index}`}
                    className="inline-flex items-center px-1.5 py-0.5 text-[9px] font-medium rounded
                             bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400
                             border border-gray-200 dark:border-gray-700"
                  >
                    #{tag}
                  </span>
                ))}
              </>
            )}
            
            {/* Difficulty Badge - compact */}
            {article?.difficulty && (
              <span className={`inline-flex items-center gap-0.5 px-2 py-0.5 rounded text-[10px] font-medium ${
                article.difficulty.toLowerCase() === 'beginner' 
                  ? 'bg-emerald-50 dark:bg-emerald-900/10 text-emerald-600 dark:text-emerald-400'
                  : article.difficulty.toLowerCase() === 'intermediate'
                  ? 'bg-amber-50 dark:bg-amber-900/10 text-amber-600 dark:text-amber-400'
                  : 'bg-rose-50 dark:bg-rose-900/10 text-rose-600 dark:text-rose-400'
              }`}>
                <Award className="w-2.5 h-2.5" />
                {article.difficulty}
              </span>
            )}
            
            {/* Article Type - only for original */}
            {article?.type === 'original' && (
              <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-medium bg-indigo-50 dark:bg-indigo-900/10 text-indigo-600 dark:text-indigo-400">
                Original
              </span>
            )}
            
            {/* Featured */}
            {article?.is_featured && (
              <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded text-[10px] font-medium bg-yellow-50 dark:bg-yellow-900/10 text-yellow-600 dark:text-yellow-400">
                <Star className="w-2.5 h-2.5 fill-current" />
                Featured
              </span>
            )}
          </div>
          
          {/* Title and Description - compact */}
          <div className="flex-1">
            <ArticleTitle
              title={extractTitle(article?.title) || article?.link || 'Untitled'}
              maxLength={maxTitleLength}
              link={article?.link}
              articleType={article?.type}
              articleId={article?.article_id || article?.id}
              className="text-sm font-semibold text-gray-900 dark:text-gray-100 leading-tight hover:text-blue-600 dark:hover:text-blue-400 transition-colors line-clamp-2"
            />
            
            {/* Description - only show if available, single line */}
            {article?.description && (
              <p className="text-xs text-gray-500 dark:text-gray-400 line-clamp-1 mt-1">
                {decodeHtmlEntities(article.description)}
              </p>
            )}
          </div>
          
          {/* Bottom row: Meta info and actions - compact for list view */}
          <div className="flex items-center justify-between mt-auto">
            <div className="flex items-center gap-3 text-[11px] text-gray-500 dark:text-gray-400">
              
              {/* Date */}
              {article?.created_at && (
                <span>{dayjs(article.created_at).format('MMM DD')}</span>
              )}
              
              {/* Reading Time */}
              {article?.reading_time !== undefined && article.reading_time > 0 && (
                <span className="hidden sm:inline">{article.reading_time} min read</span>
              )}
            </div>
            
            {/* Right side: Stats and Actions */}
            <div className="flex items-center gap-2">
              {/* Stats */}
              <div className="flex items-center gap-2 text-[11px] text-gray-400 mr-2">
                {article?.view_count !== undefined && article.view_count > 0 && (
                  <span className="flex items-center gap-0.5">
                    <Eye className="w-3 h-3" />
                    {article.view_count >= 1000 ? `${(article.view_count/1000).toFixed(1)}k` : article.view_count}
                  </span>
                )}
                {article?.like_count !== undefined && article.like_count > 0 && (
                  <span className="flex items-center gap-0.5">
                    <Heart className="w-3 h-3" />
                    {article.like_count}
                  </span>
                )}
              </div>
              
              {/* Action Buttons - compact */}
              {showActions && (
                <div className="flex items-center gap-1">
                  {showLikes && (
                    <button
                      type="button"
                      onClick={handleLike}
                      disabled={!auth?.user}
                      className={`p-1.5 rounded transition-all ${
                        liked 
                          ? 'text-red-500 bg-red-50 dark:bg-red-900/20' 
                          : 'text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20'
                      } disabled:opacity-50 disabled:cursor-not-allowed`}
                      aria-label={liked ? 'Unlike' : 'Like'}
                    >
                      <Heart size={12} fill={liked ? 'currentColor' : 'none'} />
                    </button>
                  )}
                  
                  {showBookmark && auth?.user && article?.article_id && (
                    <div onClick={(e) => e.stopPropagation()}>
                      <BookmarkButton
                        contentType="article"
                        contentId={article.article_id}
                        initialBookmarked={false}
                        size="sm"
                        variant="icon"
                        className="p-1.5"
                      />
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
          
          {/* Admin Controls */}
          {isAdmin && (
            <ArticleAdminControls
              article={{ ...article, state: articleState }}
              onStateChange={handleStateChange}
            />
          )}
        </div>
        
        {/* Right side: Thumbnail */}
        {showThumbnail && (
          <div className="flex-shrink-0 w-32 h-24 sm:w-40 sm:h-28 relative rounded-xl overflow-hidden bg-gradient-to-br from-purple-100 to-blue-100 dark:from-purple-900/20 dark:to-blue-900/20">
            <div className="absolute inset-0 bg-gradient-to-br from-transparent to-black/20 z-10" />
            <ArticleThumbnail 
              article={article}
              aspectRatio="video"
              className="w-full h-full object-cover transform transition-transform duration-500 group-hover:scale-110"
            />
          </div>
        )}
      </div>
    ) : (
      // Modern vertical card with enhanced design
      <div className="group flex flex-col h-full overflow-hidden">
        {/* Enhanced thumbnail with overlay effects */}
        {showThumbnail && (
          <div className="relative overflow-hidden rounded-2xl mb-5 bg-gradient-to-br from-purple-100 to-blue-100 dark:from-purple-900/20 dark:to-blue-900/20">
            <div className="relative aspect-[16/10] overflow-hidden">
              <ArticleThumbnail 
                article={article}
                aspectRatio={variantConfig.thumbnailAspect}
                className="w-full h-full object-cover transform transition-transform duration-700 group-hover:scale-110"
              />
              
              {/* Gradient overlay */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
              
              {/* Reading time badge only */}
              {article?.reading_time && (
                <div className="absolute top-4 right-4 z-10">
                  <div className="px-3 py-1.5 backdrop-blur-md bg-black/60 rounded-full flex items-center gap-1.5">
                    <Clock className="w-3 h-3 text-white" />
                    <span className="text-xs font-medium text-white">{article.reading_time} min</span>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
        
        {/* Content with elegant spacing and modern design */}
        <div className="flex flex-col flex-1">
          {/* Categories at the top with beautiful styling */}
          {variantConfig.showCategories && article?.categories && article.categories.length > 0 && (
            <div className="flex flex-wrap gap-2 mb-3">
              {article.categories.slice(0, variant === 'compact' ? 2 : 3).map((cat, index) => {
                const color = cat.color || '#3B82F6';
                const hexToRgb = (hex: string) => {
                  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
                  return result ? {
                    r: parseInt(result[1], 16),
                    g: parseInt(result[2], 16),
                    b: parseInt(result[3], 16)
                  } : { r: 59, g: 130, b: 246 };
                };
                const rgb = hexToRgb(color);
                
                return (
                  <span 
                    key={cat.id || `category-${index}`}
                    className="inline-flex items-center px-3 py-1 text-xs font-semibold rounded-full transition-all hover:scale-105 cursor-default"
                    style={{
                      backgroundColor: `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0.1)`,
                      color: color,
                      border: `1.5px solid rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0.2)`
                    }}
                  >
                    {decodeHtmlEntities(cat.name)}
                  </span>
                );
              })}
              {article.categories.length > 3 && (
                <span className="inline-flex items-center px-3 py-1 text-xs font-medium text-gray-500 dark:text-gray-400">
                  +{article.categories.length - 3} more
                </span>
              )}
            </div>
          )}
          
          {/* Tags with rectangular design and # prefix */}
          {variantConfig.showTags && article?.tags && article.tags.length > 0 && (
            <div className="flex flex-wrap gap-1.5 mb-3">
              {article.tags.slice(0, 3).map((tag, index) => (
                <span
                  key={index}
                  className="px-2 py-1 text-[10px] font-medium rounded-md 
                           bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400
                           border border-gray-200 dark:border-gray-700"
                >
                  #{tag}
                </span>
              ))}
            </div>
          )}
          
          {/* Title with gradient effect */}
          <h3 className="font-black text-xl mb-3 leading-tight bg-gradient-to-br from-gray-900 to-gray-700 dark:from-white dark:to-gray-300 
                       bg-clip-text text-transparent transition-all duration-300
                       group-hover:from-blue-600 group-hover:to-purple-600 dark:group-hover:from-blue-400 dark:group-hover:to-purple-400
                       line-clamp-2">
            {decodeHtmlEntities(extractTitle(article?.title) || '')}
          </h3>
          
          {/* Description with elegant typography */}
          {article?.description && (
            <p className="text-sm text-gray-600 dark:text-gray-400 line-clamp-2 leading-relaxed mb-4
                       group-hover:text-gray-700 dark:group-hover:text-gray-300 transition-colors duration-300">
              {truncateAndDecode(article.description, 120)}
            </p>
          )}
          
          {/* Spacer to push metadata to bottom */}
          <div className="flex-1" />
          
          {/* Modern metadata section with glass effect */}
          <div className="mt-4 pt-4 border-t border-gray-200/50 dark:border-gray-700/30">
            <div className="flex items-center justify-between">
              {/* Date and stats */}
              <div className="flex items-center gap-3">
                {article?.pubDate && (
                  <time className="text-[10px] font-medium text-gray-500 dark:text-gray-400">
                    {dayjs(article.pubDate).format('MMM D, YYYY')}
                  </time>
                )}
                {/* Interactive stats */}
                <div className="flex items-center gap-2">
                  {/* Views */}
                  {article?.view_count !== undefined && (
                    <div className="flex items-center gap-1 px-2 py-1 rounded-lg bg-gray-50 dark:bg-gray-800/50">
                      <Eye className="w-3.5 h-3.5 text-gray-400" />
                      <span className="text-xs font-medium text-gray-600 dark:text-gray-400">
                        {article.view_count >= 1000 ? `${(article.view_count/1000).toFixed(1)}k` : article.view_count}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            
              {/* Enhanced interaction buttons */}
              <div className="flex items-center gap-1.5">
                {variantConfig.showLikes && (
                  <button
                    onClick={handleLike}
                    className={`relative flex items-center gap-1.5 px-3 py-1.5 rounded-full transition-all duration-300 transform hover:scale-105 active:scale-95 ${
                      liked
                        ? 'bg-gradient-to-r from-red-500 to-pink-500 text-white shadow-lg shadow-red-500/25'
                        : 'bg-gray-100 dark:bg-gray-800/50 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700/50'
                    }`}
                    disabled={!auth?.user}
                  >
                    <Heart className={`w-3.5 h-3.5 transition-transform ${liked ? 'fill-current scale-110' : 'scale-100'}`} />
                    <span className="text-xs font-semibold">{likeCount || 0}</span>
                    {liked && (
                      <span className="absolute inset-0 rounded-full bg-gradient-to-r from-red-400 to-pink-400 opacity-0 group-hover:opacity-20 blur transition-opacity" />
                    )}
                  </button>
                )}
                
                {showBookmark && article?.id && (
                  <BookmarkButton
                    contentType="article"
                    contentId={article.id}
                    initialBookmarked={article?.has_bookmarked || false}
                    size="sm"
                    variant="icon"
                    className="p-2 rounded-full bg-gray-100 dark:bg-gray-800/50 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700/50 transition-all duration-300 hover:scale-105"
                  />
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
    
    // Wrap with motion if enabled
    const finalContent = motion ? (
      <framerMotion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        {...motionProps}
      >
        {cardContent}
      </framerMotion.div>
    ) : cardContent;
    
    return (
      <div
        ref={ref}
        onClick={handleCardClick}
        className={`
          relative bg-white dark:bg-gray-900/50 backdrop-blur-sm
          rounded-2xl overflow-hidden cursor-pointer
          border border-gray-200/50 dark:border-gray-700/50
          shadow-lg shadow-gray-200/20 dark:shadow-black/20
          hover:shadow-xl hover:shadow-purple-500/10 dark:hover:shadow-purple-500/20
          hover:border-purple-300/50 dark:hover:border-purple-600/50
          transform transition-all duration-500 hover:-translate-y-1
          ${className} ${variant !== 'list' ? 'h-full flex flex-col' : ''}
        `}
        data-testid={testId}
        {...props}
      >
        {/* Gradient border effect */}
        <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-purple-500/0 via-transparent to-blue-500/0 group-hover:from-purple-500/10 group-hover:to-blue-500/10 transition-all duration-500 pointer-events-none" />
        
        {/* Content */}
        <div className="relative p-5">
          {finalContent}
        </div>
      </div>
    );
  }
);

ArticleCard.displayName = 'ArticleCard';
ArticleMetadata.displayName = 'ArticleCard.Metadata';
ArticleCategories.displayName = 'ArticleCard.Categories';
ArticleTags.displayName = 'ArticleCard.Tags';
ArticleThumbnail.displayName = 'ArticleCard.Thumbnail';
ArticleActions.displayName = 'ArticleCard.Actions';
ArticleAdminControls.displayName = 'ArticleCard.AdminControls';
ArticleTitle.displayName = 'ArticleCard.Title';

// Compound component pattern
export const ArticleCardCompound = Object.assign(ArticleCard, {
  Metadata: ArticleMetadata,
  Categories: ArticleCategories,
  Tags: ArticleTags,
  Thumbnail: ArticleThumbnail,
  Actions: ArticleActions,
  AdminControls: ArticleAdminControls,
  Title: ArticleTitle
});

// Specialized variants
export const CompactArticleCard = forwardRef<HTMLDivElement,
  Omit<ArticleCardProps, 'variant'>
>((props, ref) => (
  <ArticleCard {...props} variant="compact" ref={ref} />
));

export const FeaturedArticleCard = forwardRef<HTMLDivElement,
  Omit<ArticleCardProps, 'variant'>
>((props, ref) => (
  <ArticleCard {...props} variant="featured" ref={ref} />
));

export const ListArticleCard = forwardRef<HTMLDivElement,
  Omit<ArticleCardProps, 'variant'>
>((props, ref) => (
  <ArticleCard {...props} variant="list" ref={ref} />
));

CompactArticleCard.displayName = 'CompactArticleCard';
FeaturedArticleCard.displayName = 'FeaturedArticleCard';
ListArticleCard.displayName = 'ListArticleCard';

// Export default for backward compatibility
export default ArticleCard;