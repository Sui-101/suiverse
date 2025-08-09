"use client";

import React from 'react';
import Link from 'next/link';
import dayjs from 'dayjs';
import { Heart, Eye, Clock, Award, Star, Bookmark, ExternalLink } from 'lucide-react';
import { ArticleThumbnail } from './ArticleCard';
import { useAuth } from '@/presentation/hooks/auth/useAuth';
import { BookmarkButton } from '@/components/bookmarks/BookmarkButton';
import { decodeHtmlEntities } from '@/src/presentation/utils/htmlDecoder';
import type { Article } from '@/types/article';

// Utility function to extract title
const extractTitle = (title: any): string => {
  if (typeof title === 'object' && title?._value) {
    return title._value;
  }
  return typeof title === 'string' ? title : '';
};

interface ArticleCardListProps {
  article: Article;
  liked: boolean;
  onLike: (e: React.MouseEvent) => void;
  showActions?: boolean;
  showBookmark?: boolean;
  showLikes?: boolean;
  showThumbnail?: boolean;
}

export const ArticleCardList: React.FC<ArticleCardListProps> = ({
  article,
  liked,
  onLike,
  showActions = true,
  showBookmark = true,
  showLikes = true,
  showThumbnail = true,
}) => {
  const { auth } = useAuth();
  
  return (
    <div className="flex gap-4 p-4 bg-white dark:bg-gray-900 rounded-lg border border-gray-200 dark:border-gray-800 hover:border-gray-300 dark:hover:border-gray-700 transition-all hover:shadow-sm">
      {/* Left content area */}
      <div className="flex-1 flex flex-col gap-2.5 min-w-0">
        {/* Top row: Categories and badges */}
        <div className="flex items-center gap-1.5 flex-wrap">
          {article?.categories && article.categories.length > 0 && (
            <>
              {article.categories.slice(0, 2).map(cat => {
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
                    key={cat.id}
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
          
          {/* Difficulty Badge */}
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
          
          {/* Article Type */}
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
        
        {/* Title and Description */}
        <div className="flex-1">
          <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100 leading-tight hover:text-blue-600 dark:hover:text-blue-400 transition-colors line-clamp-2">
            {article?.type === 'original' ? (
              <Link href={`/articles/${article.slug || article.article_id}`}>
                {extractTitle(article?.title) || 'Untitled'}
              </Link>
            ) : (
              <a 
                href={article?.link} 
                target="_blank" 
                rel="noopener noreferrer"
                className="flex items-center gap-1"
              >
                {extractTitle(article?.title) || 'Untitled'}
                <ExternalLink className="w-3 h-3 flex-shrink-0" />
              </a>
            )}
          </h3>
          
          {/* Description - compact for list view */}
          {article?.description && (
            <p className="text-xs text-gray-500 dark:text-gray-400 line-clamp-1 mt-1">
              {decodeHtmlEntities(article.description)}
            </p>
          )}
        </div>
        
        {/* Bottom row: Meta info and actions */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3 text-[11px] text-gray-500 dark:text-gray-400">
            {/* Author */}
            {article?.registrar && (
              <div className="flex items-center gap-1">
                <div className="w-4 h-4 rounded-full bg-gradient-to-br from-blue-400 to-purple-500 flex items-center justify-center">
                  <span className="text-[8px] font-bold text-white">
                    {article.registrar.username?.charAt(0)?.toUpperCase() || 'A'}
                  </span>
                </div>
                <span className="font-medium">{decodeHtmlEntities(article.registrar.username || 'Unknown')}</span>
              </div>
            )}
            
            {/* Date */}
            {article?.created_at && (
              <span>{dayjs(article.created_at).format('MMM DD')}</span>
            )}
            
            {/* Reading Time */}
            {article?.reading_time !== undefined && article.reading_time > 0 && (
              <span className="hidden sm:inline flex items-center gap-0.5">
                <Clock className="w-3 h-3" />
                {article.reading_time} min
              </span>
            )}
          </div>
          
          {/* Engagement Stats and Actions */}
          <div className="flex items-center gap-2">
            {/* Stats */}
            <div className="flex items-center gap-2 text-[11px] text-gray-400 mr-1">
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
            
            {/* Action Buttons */}
            {showActions && (
              <div className="flex items-center gap-1">
                {showLikes && (
                  <button
                    type="button"
                    onClick={onLike}
                    disabled={!auth?.user}
                    className={`p-1.5 rounded-md transition-all ${
                      liked 
                        ? 'text-red-500 bg-red-50 dark:bg-red-900/20' 
                        : 'text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20'
                    } disabled:opacity-50 disabled:cursor-not-allowed`}
                    aria-label={liked ? 'Unlike' : 'Like'}
                  >
                    <Heart size={12} fill={liked ? 'currentColor' : 'none'} />
                  </button>
                )}
                
                {showBookmark && auth?.user && (
                  <div onClick={(e) => e.stopPropagation()}>
                    <BookmarkButton
                      contentType="article"
                      contentId={article?.article_id || 0}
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
      </div>
      
      {/* Right side: Thumbnail */}
      {showThumbnail && (
        <div className="flex-shrink-0 w-32 h-24 sm:w-36 sm:h-28 relative rounded-md overflow-hidden bg-gray-100 dark:bg-gray-800">
          <ArticleThumbnail 
            article={article}
            aspectRatio="video"
            className="w-full h-full object-cover"
          />
        </div>
      )}
    </div>
  );
};