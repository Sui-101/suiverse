/**
 * Bookmarks List Component
 * 
 * Display and manage user's bookmarked content with filtering and pagination
 */

'use client';

import { useState } from 'react';
import { useBookmarks } from '@/presentation/hooks/data/useBookmarks';
import { BookmarkContentType, BOOKMARK_CONTENT_TYPES } from '@/types/bookmark';
import { BookmarkButton } from './BookmarkButton';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Pagination } from '@/components/Pagination';
import { Loading } from '@/components/Loading';
import { Filter, Search, RefreshCw } from 'lucide-react';

interface BookmarksListProps {
  initialContentType?: BookmarkContentType;
  showFilters?: boolean;
  itemsPerPage?: number;
  showContentDetails?: boolean;
}

export function BookmarksList({
  initialContentType,
  showFilters = true,
  itemsPerPage = 10,
  showContentDetails = true,
}: BookmarksListProps) {
  const [contentTypeFilter, setContentTypeFilter] = useState<BookmarkContentType | undefined>(initialContentType);
  const [searchQuery, setSearchQuery] = useState('');
  
  const {
    bookmarks,
    loading,
    error,
    hasMore,
    page,
    totalPages,
    refreshBookmarks,
    loadMore,
    toggleBookmark,
    removeBookmark,
  } = useBookmarks({
    content_type: contentTypeFilter,
    size: itemsPerPage,
  });

  // Filter bookmarks based on search query (client-side)
  const filteredBookmarks = bookmarks.filter(bookmark => {
    if (!searchQuery) return true;
    
    const query = searchQuery.toLowerCase();
    
    // Search in content title/name/username
    const searchableText = [
      bookmark.article?.title,
      bookmark.project?.name,
      bookmark.user?.username,
      bookmark.article?.description,
      bookmark.project?.description,
    ].filter(Boolean).join(' ').toLowerCase();
    
    return searchableText.includes(query);
  });

  const handleRemoveBookmark = async (contentType: BookmarkContentType, contentId: number) => {
    const success = await removeBookmark(contentType, contentId);
    if (success) {
      // Optionally show a success message
      console.log('Bookmark removed successfully');
    }
  };

  const renderBookmarkContent = (bookmark: any) => {
    const contentMeta = BOOKMARK_CONTENT_TYPES[bookmark.content_type];
    
    return (
      <div className="flex items-start space-x-4 p-4 bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 hover:shadow-md transition-shadow">
        {/* Content Type Icon */}
        <div className={`
          flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center text-white text-lg
          ${contentMeta.color === 'blue' ? 'bg-blue-500' : ''}
          ${contentMeta.color === 'green' ? 'bg-green-500' : ''}
          ${contentMeta.color === 'purple' ? 'bg-purple-500' : ''}
        `}>
          {contentMeta.icon}
        </div>

        {/* Content Details */}
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 truncate">
                {bookmark.article?.title || bookmark.project?.name || bookmark.user?.username}
              </h3>
              
              {showContentDetails && (
                <div className="mt-1 space-y-1">
                  {bookmark.article && (
                    <div>
                      <p className="text-sm text-gray-600 dark:text-gray-400 line-clamp-2">
                        {bookmark.article.description}
                      </p>
                      <div className="flex items-center mt-2 space-x-4 text-xs text-gray-500">
                        <span>👤 {bookmark.article.registrar.username}</span>
                        <span>👁 {bookmark.article.view_count} views</span>
                        <span>❤️ {bookmark.article.like_count} likes</span>
                      </div>
                    </div>
                  )}
                  
                  {bookmark.project && (
                    <div>
                      <p className="text-sm text-gray-600 dark:text-gray-400 line-clamp-2">
                        {bookmark.project.description}
                      </p>
                      <div className="flex items-center mt-2 space-x-4 text-xs text-gray-500">
                        <span>👤 {bookmark.project.user.username}</span>
                        <span>👁 {bookmark.project.view_count} views</span>
                        <span>❤️ {bookmark.project.heart_count} hearts</span>
                        <span className={`px-2 py-1 rounded-full ${
                          bookmark.project.status === 'approved' ? 'bg-green-100 text-green-800' :
                          bookmark.project.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                          'bg-red-100 text-red-800'
                        }`}>
                          {bookmark.project.status}
                        </span>
                      </div>
                    </div>
                  )}
                  
                  {bookmark.user && (
                    <div>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        User Profile
                      </p>
                    </div>
                  )}
                </div>
              )}
              
              <div className="mt-2 text-xs text-gray-500">
                Bookmarked {new Date(bookmark.created_at).toLocaleDateString()}
              </div>
            </div>

            {/* Actions */}
            <div className="flex items-center space-x-2 ml-4">
              <BookmarkButton
                contentType={bookmark.content_type}
                contentId={bookmark.content_id}
                initialBookmarked={true}
                size="sm"
                variant="icon"
                onToggle={(bookmarked) => {
                  if (!bookmarked) {
                    // Refresh the list when bookmark is removed
                    refreshBookmarks();
                  }
                }}
              />
            </div>
          </div>
        </div>
      </div>
    );
  };

  if (loading && bookmarks.length === 0) {
    return <Loading message="Loading bookmarks..." />;
  }

  return (
    <div className="space-y-6">
      {/* Filters and Search */}
      {showFilters && (
        <div className="bg-white dark:bg-gray-800 p-4 rounded-lg border border-gray-200 dark:border-gray-700">
          <div className="flex flex-col sm:flex-row gap-4">
            {/* Content Type Filter */}
            <div className="flex-1">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Content Type
              </label>
              <select
                value={contentTypeFilter || ''}
                onChange={(e) => setContentTypeFilter(e.target.value as BookmarkContentType || undefined)}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-cyan-500 focus:border-transparent"
              >
                <option value="">All Types</option>
                {Object.entries(BOOKMARK_CONTENT_TYPES).map(([key, meta]) => (
                  <option key={key} value={key}>
                    {meta.icon} {meta.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Search */}
            <div className="flex-2">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Search
              </label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  type="text"
                  placeholder="Search bookmarks..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>

            {/* Refresh Button */}
            <div className="flex items-end">
              <Button
                onClick={refreshBookmarks}
                variant="outline"
                size="sm"
                disabled={loading}
                className="flex items-center space-x-2"
              >
                <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
                <span>Refresh</span>
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Error State */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <p className="text-red-800">Error: {error}</p>
          <Button
            onClick={refreshBookmarks}
            variant="outline"
            size="sm"
            className="mt-2"
          >
            Try Again
          </Button>
        </div>
      )}

      {/* Empty State */}
      {!loading && filteredBookmarks.length === 0 && (
        <div className="text-center py-12">
          <div className="text-6xl mb-4">📑</div>
          <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-2">
            {searchQuery ? 'No matching bookmarks' : 'No bookmarks yet'}
          </h3>
          <p className="text-gray-600 dark:text-gray-400 max-w-md mx-auto">
            {searchQuery 
              ? 'Try adjusting your search terms or filters.'
              : 'Start bookmarking articles, projects, and users to see them here.'
            }
          </p>
          {searchQuery && (
            <Button
              onClick={() => setSearchQuery('')}
              variant="outline"
              className="mt-4"
            >
              Clear Search
            </Button>
          )}
        </div>
      )}

      {/* Bookmarks List */}
      {filteredBookmarks.length > 0 && (
        <div className="space-y-4">
          {filteredBookmarks.map((bookmark) => (
            <div key={`${bookmark.content_type}-${bookmark.content_id}`}>
              {renderBookmarkContent(bookmark)}
            </div>
          ))}
        </div>
      )}

      {/* Load More */}
      {hasMore && !loading && (
        <div className="text-center">
          <Button
            onClick={loadMore}
            variant="outline"
            disabled={loading}
          >
            {loading ? 'Loading...' : 'Load More'}
          </Button>
        </div>
      )}

      {/* Loading Indicator for Load More */}
      {loading && bookmarks.length > 0 && (
        <div className="text-center py-4">
          <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-cyan-500 mx-auto"></div>
        </div>
      )}
    </div>
  );
}