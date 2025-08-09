/**
 * Bookmark Button Component
 * 
 * A reusable button component for bookmarking content (articles, projects, users)
 */

'use client';

import { useState } from 'react';
import { useBookmarkStatus } from '@/presentation/hooks/data/useBookmarks';
import { BookmarkContentType } from '@/types/bookmark';
import { Button } from '@/components/ui/button';
import { Heart, HeartIcon, BookmarkIcon, Bookmark } from 'lucide-react';

interface BookmarkButtonProps {
contentType: BookmarkContentType;
contentId: number;
initialBookmarked?: boolean;
size?: 'sm' | 'md' | 'lg';
variant?: 'icon' | 'button' | 'text';
showLabel?: boolean;
onToggle?: (bookmarked: boolean) => void;
className?: string;
}

export function BookmarkButton({
contentType,
contentId,
initialBookmarked = false,
size = 'md',
variant = 'icon',
showLabel = false,
onToggle,
className = '',
}: BookmarkButtonProps) {
const { isBookmarked, loading, toggleBookmark } = useBookmarkStatus(contentType, contentId);
const [localOptimistic, setLocalOptimistic] = useState<boolean | null>(null);

// Use optimistic state, fallback to actual state, fallback to initial prop
const currentBookmarked = localOptimistic !== null ? localOptimistic : isBookmarked ?? initialBookmarked;

const handleToggle = async () => {
  if (loading) return;

  // Optimistic update
  const newState = !currentBookmarked;
  setLocalOptimistic(newState);

  try {
    const result = await toggleBookmark();
    // Update optimistic state with actual result
    setLocalOptimistic(result);
    onToggle?.(result);
  } catch (error) {
    // Revert optimistic state on error
    setLocalOptimistic(!newState);
    console.error('Failed to toggle bookmark:', error);
  }
};

const sizeClasses = {
  sm: 'h-6 w-6 text-xs',
  md: 'h-8 w-8 text-sm',
  lg: 'h-10 w-10 text-base',
};

const iconSizes = {
  sm: 12,
  md: 16,
  lg: 20,
};

// Get appropriate icon based on content type
const getIcon = (bookmarked: boolean) => {
  if (contentType === 'article' || contentType === 'user') {
    return bookmarked ? (
      <BookmarkIcon size={iconSizes[size]} className="fill-current" />
    ) : (
      <BookmarkIcon size={iconSizes[size]} />
    );
  } else if (contentType === 'project') {
    return bookmarked ? (
      <Heart size={iconSizes[size]} className="fill-current" />
    ) : (
      <Heart size={iconSizes[size]} />
    );
  }
  return bookmarked ? (
    <BookmarkIcon size={iconSizes[size]} className="fill-current" />
  ) : (
    <BookmarkIcon size={iconSizes[size]} />
  );
};

const getLabel = (bookmarked: boolean) => {
  const action = bookmarked ? 'Remove' : 'Add';
  const contentLabel = {
    article: 'Bookmark',
    project: 'Heart',
    user: 'Follow',
  }[contentType];
  
  return showLabel ? `${action} ${contentLabel}` : '';
};

const getAriaLabel = (bookmarked: boolean) => {
  const action = bookmarked ? 'Remove from' : 'Add to';
  const contentLabel = {
    article: 'bookmarks',
    project: 'favorites',
    user: 'following',
  }[contentType];
  
  return `${action} ${contentLabel}`;
};

if (variant === 'icon') {
  return (
    <button
      onClick={handleToggle}
      disabled={loading}
      aria-label={getAriaLabel(currentBookmarked)}
      className={`
        inline-flex items-center justify-center rounded-full transition-all duration-200
        ${sizeClasses[size]}
        ${currentBookmarked 
          ? contentType === 'project' 
            ? 'text-red-500 hover:text-red-600 hover:bg-red-50' 
            : 'text-cyan-500 hover:text-cyan-600 hover:bg-cyan-50'
          : 'text-gray-400 hover:text-gray-600 hover:bg-gray-50'
        }
        ${loading ? 'opacity-50 cursor-not-allowed' : 'hover:scale-110 active:scale-95'}
        dark:hover:bg-gray-800
        ${className}
      `}
    >
      {loading ? (
        <div className={`animate-spin rounded-full border-2 border-gray-300 border-t-transparent ${
          size === 'sm' ? 'h-3 w-3' : size === 'md' ? 'h-4 w-4' : 'h-5 w-5'
        }`} />
      ) : (
        getIcon(currentBookmarked)
      )}
    </button>
  );
}

if (variant === 'button') {
  return (
    <Button
      onClick={handleToggle}
      disabled={loading}
      size={size}
      variant={currentBookmarked ? 'default' : 'outline'}
      className={`
        ${currentBookmarked 
          ? contentType === 'project'
            ? 'bg-red-500 hover:bg-red-600 text-white'
            : 'bg-cyan-500 hover:bg-cyan-600 text-white'
          : 'border-gray-300 text-gray-700 hover:bg-gray-50'
        }
        ${className}
      `}
    >
      {loading ? (
        <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent mr-2" />
      ) : (
        <>
          {getIcon(currentBookmarked)}
          {showLabel && <span className="ml-2">{getLabel(currentBookmarked)}</span>}
        </>
      )}
    </Button>
  );
}

// Text variant
return (
  <button
    onClick={handleToggle}
    disabled={loading}
    className={`
      inline-flex items-center space-x-1 text-sm transition-colors duration-200
      ${currentBookmarked 
        ? contentType === 'project'
          ? 'text-red-500 hover:text-red-600'
          : 'text-cyan-500 hover:text-cyan-600'
        : 'text-gray-500 hover:text-gray-700'
      }
      ${loading ? 'opacity-50 cursor-not-allowed' : ''}
      ${className}
    `}
  >
    {loading ? (
      <div className="animate-spin rounded-full h-3 w-3 border border-gray-300 border-t-transparent" />
    ) : (
      getIcon(currentBookmarked)
    )}
    <span>{getLabel(currentBookmarked) || (currentBookmarked ? 'Bookmarked' : 'Bookmark')}</span>
  </button>
);
}