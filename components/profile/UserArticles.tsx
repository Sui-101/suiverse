// components/profile/UserArticles.tsx
'use client';

import React, { useState, useEffect } from 'react';
import { ArticleResponse, ArticleStatus } from '@/types/article';
import { ExternalLink, Edit2, Trash2, Eye, EyeOff, FileText, Heart, MessageCircle, Clock, User, BookOpen, Copy, Share2 } from 'lucide-react';
import { articlesApi, DtoArticleResponse } from '@/src/infrastructure/api';
import { V1ArticlesIdStatusPatchStatusEnum } from '@/src/infrastructure/api/generated/api/articles-api';
import { toast } from '@/src/presentation/utils/toast';
import Link from 'next/link';
import { decodeHtmlEntities } from '@/src/presentation/utils/htmlDecoder';

interface UserArticlesProps {
  articles: DtoArticleResponse[];
}

export default function UserArticles({ articles }: UserArticlesProps) {
  const [localArticles, setLocalArticles] = useState<DtoArticleResponse[]>(
    Array.isArray(articles) ? articles : []
  );
  const [loading, setLoading] = useState<number | undefined | null>(null);

  // Update localArticles when props change
  useEffect(() => {
    setLocalArticles(Array.isArray(articles) ? articles : []);
  }, [articles]);

  const handleStatusChange = async (articleId: number | undefined, newStatus: string) => {
    if (!articleId) {
      console.error('Article ID is undefined');
      toast.error('Unable to update article status: Missing article ID');
      return;
    }
    
    setLoading(articleId);
    try {
      // Map the status to the API enum
      let apiStatus: V1ArticlesIdStatusPatchStatusEnum;
      if (newStatus === 'published') {
        apiStatus = V1ArticlesIdStatusPatchStatusEnum.Published;
      } else if (newStatus === 'draft') {
        apiStatus = V1ArticlesIdStatusPatchStatusEnum.Draft;
      } else {
        apiStatus = V1ArticlesIdStatusPatchStatusEnum.Draft;
      }

      // Call the API to update the status
      await articlesApi.v1ArticlesIdStatusPatch({
        id: articleId,
        status: apiStatus
      });
      
      // Update local state after successful API call
      setLocalArticles(prev => 
        Array.isArray(prev) ? prev.map(article => {
          const id = article.id || article.external_id;
          return id === articleId 
            ? { ...article, status: newStatus as ArticleStatus }
            : article;
        }) : []
      );
      
      toast.success(`Article ${newStatus === 'published' ? 'published' : 'unpublished'} successfully`);
    } catch (error: any) {
      console.error('Failed to update article status:', error);
      toast.error(error?.response?.data?.message || 'Failed to update article status');
    } finally {
      setLoading(null);
    }
  };

  const handleDelete = async (articleId: number | undefined) => {
    if (!articleId) {
      console.error('Article ID is undefined');
      toast.error('Unable to delete article: Missing article ID');
      return;
    }
    
    if (!confirm('Are you sure you want to delete this article?')) return;

    setLoading(articleId);
    try {
      // Delete article using the API
      // Note: The actual API endpoint for deleting articles might be different
      // This is a placeholder - adjust according to your actual API
      await articlesApi.v1ArticlesIdDelete({ id: articleId });
      setLocalArticles(prev => 
        Array.isArray(prev) ? prev.filter(a => {
          const id = a.id || a.external_id;
          return id !== articleId;
        }) : []
      );
      toast.success('Article deleted successfully');
    } catch (error) {
      toast.error('Failed to delete article');
    } finally {
      setLoading(null);
    }
  };

  const getStatusBadge = (status: ArticleStatus) => {
    switch (status) {
      case ArticleStatus.PUBLISHED:
        return (
          <span className="px-2 py-1 bg-green-900/30 text-green-400 rounded-full text-xs font-medium">
            Published
          </span>
        );
      case ArticleStatus.DRAFT:
        return (
          <span className="px-2 py-1 bg-yellow-900/30 text-yellow-400 rounded-full text-xs font-medium">
            Draft
          </span>
        );
      case ArticleStatus.ARCHIVED:
        return (
          <span className="px-2 py-1 bg-gray-700 text-gray-400 rounded-full text-xs font-medium">
            Archived
          </span>
        );
    }
  };

  if (!Array.isArray(localArticles) || localArticles.length === 0) {
    return (
      <div className="text-center py-12">
        <FileText className="w-16 h-16 mx-auto text-gray-600 mb-4" />
        <h3 className="text-xl font-semibold text-white mb-2">No articles yet</h3>
        <p className="text-gray-400 mb-6">Start sharing your knowledge with the community</p>
        <Link
          href="/articles"
          className="inline-flex items-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
        >
          Browse Articles
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-xl font-semibold text-white">My Articles</h3>
        <div className="text-sm text-gray-400">
          {localArticles.length} {localArticles.length === 1 ? 'article' : 'articles'}
        </div>
      </div>

      {localArticles.map((article, index) => {
        const articleId = article.id;
        return (
        <div
          key={articleId || `article-${index}`}
          className="bg-gray-800/50 backdrop-blur-sm rounded-lg p-6 border border-gray-700"
        >
          <div className="flex items-start gap-4">
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-2">
                <h4 className="text-lg font-medium text-white">
                  {decodeHtmlEntities(article.title)}
                </h4>
                {/* Status Badge */}
                <span className={`px-2 py-1 text-xs rounded-full ${
                  article.status === 'published' || article.status === ArticleStatus.PUBLISHED
                    ? 'bg-green-900/50 text-green-300 border border-green-700'
                    : article.status === 'pending'
                    ? 'bg-yellow-900/50 text-yellow-300 border border-yellow-700'
                    : article.status === 'rejected'
                    ? 'bg-red-900/50 text-red-300 border border-red-700'
                    : 'bg-gray-700 text-gray-300 border border-gray-600'
                }`}>
                  {article.status || 'draft'}
                </span>
              </div>
              
              {article.description && (
                <p className="text-gray-400 mb-3 line-clamp-2">
                  {decodeHtmlEntities(article.description)}
                </p>
              )}
              
              {/* Enhanced data visualization */}
              <div className="space-y-3">
                {/* Primary stats */}
                <div className="flex flex-wrap items-center gap-4 text-sm">
                  <div className="flex items-center gap-1">
                    <Heart className="w-4 h-4 text-red-400" />
                    <span className="text-gray-300">{article.like_count || 0} likes</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Eye className="w-4 h-4 text-blue-400" />
                    <span className="text-gray-300">{article.view_count || 0} views</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <MessageCircle className="w-4 h-4 text-green-400" />
                    <span className="text-gray-300">{article.comment_count || 0} comments</span>
                  </div>
                  {article.reading_time && (
                    <div className="flex items-center gap-1">
                      <Clock className="w-4 h-4 text-purple-400" />
                      <span className="text-gray-300">{article.reading_time} min read</span>
                    </div>
                  )}
                </div>
                
                {/* Dates */}
                <div className="flex flex-wrap items-center gap-4 text-sm text-gray-400">
                  <span>
                    <span className="text-gray-500">Created:</span> {article.created_at 
                      ? new Date(article.created_at).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })
                      : 'Unknown'
                    }
                  </span>
                  {article.updated_at && article.updated_at !== article.created_at && (
                    <span>
                      <span className="text-gray-500">Updated:</span> {new Date(article.updated_at).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}
                    </span>
                  )}
                  {article.published_at && (
                    <span>
                      <span className="text-gray-500">Published:</span> {new Date(article.published_at).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}
                    </span>
                  )}
                </div>
                
                {/* Categories and Tags */}
                <div className="flex flex-wrap items-center gap-2">
                  {article.categories && Array.isArray(article.categories) && article.categories.length > 0 && (
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-gray-500">Categories:</span>
                      {article.categories.map((cat, catIndex) => (
                        <span
                          key={cat.id || `cat-${catIndex}`}
                          className="px-2 py-0.5 bg-blue-600/20 text-blue-400 rounded text-xs"
                        >
                          {decodeHtmlEntities(cat.name || 'Unknown')}
                        </span>
                      ))}
                    </div>
                  )}
                  {article.tags && Array.isArray(article.tags) && article.tags.length > 0 && (
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-gray-500">Tags:</span>
                      {article.tags.map((tag, tagIndex) => (
                        <span
                          key={`tag-${tagIndex}`}
                          className="px-2 py-0.5 bg-purple-600/20 text-purple-400 rounded text-xs"
                        >
                          {decodeHtmlEntities(tag)}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
                
                {/* Author info if available */}
                {article.authors && article.authors.length > 0 && (
                  <div className="flex items-center gap-2 text-sm text-gray-400">
                    <User className="w-4 h-4" />
                    <span>By {decodeHtmlEntities(article.authors[0]?.name || article.authors[0]?.username || 'Unknown')}</span>
                    {article.authors[0]?.twitter_handle && (
                      <a 
                        href={`https://twitter.com/${article.authors[0].twitter_handle}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-400 hover:text-blue-300"
                      >
                        @{article.authors[0].twitter_handle}
                      </a>
                    )}
                  </div>
                )}
                
                {/* Series info if part of a series */}
                {article.series && (
                  <div className="flex items-center gap-2 text-sm">
                    <BookOpen className="w-4 h-4 text-yellow-400" />
                    <span className="text-gray-400">Part of series:</span>
                    <span className="text-yellow-400">{decodeHtmlEntities(article.series.name)}</span>
                    {article.series_order && (
                      <span className="text-gray-500">(Part {article.series_order})</span>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-row items-center gap-1 flex-shrink-0 bg-gray-900/50 p-1.5 rounded-lg border border-gray-700">
              {/* Share Article */}
              <button
                onClick={async () => {
                  if (navigator.share && article.link) {
                    try {
                      await navigator.share({
                        title: decodeHtmlEntities(article.title),
                        text: decodeHtmlEntities(article.description || ''),
                        url: article.link
                      });
                    } catch (err) {
                      // User cancelled share
                    }
                  } else if (article.link) {
                    navigator.clipboard.writeText(article.link);
                    toast.success('Link copied to clipboard');
                  }
                }}
                className="p-2 text-gray-400 hover:text-blue-400 hover:bg-gray-800 rounded-md transition-all hover:scale-110"
                title="Share article"
              >
                <Share2 className="w-4 h-4" />
              </button>

              {/* View Article */}
              <a
                href={article.link}
                target="_blank"
                rel="noopener noreferrer"
                className="p-2 text-gray-400 hover:text-white hover:bg-gray-800 rounded-md transition-all hover:scale-110"
                title="View article"
              >
                <ExternalLink className="w-4 h-4" />
              </a>

              {/* Edit Article */}
              <Link
                href={`/articles/edit/${articleId}`}
                className="p-2 text-gray-400 hover:text-blue-400 hover:bg-gray-800 rounded-md transition-all hover:scale-110"
                title="Edit article"
              >
                <Edit2 className="w-4 h-4" />
              </Link>

              {/* Toggle Status */}
              {article.status === 'published' || article.status === ArticleStatus.PUBLISHED ? (
                <button
                  onClick={() => handleStatusChange(articleId, 'draft')}
                  disabled={loading === articleId}
                  className="p-2 text-gray-400 hover:text-orange-400 hover:bg-gray-800 rounded-md transition-all hover:scale-110 disabled:opacity-50 disabled:hover:scale-100"
                  title="Unpublish"
                >
                  <EyeOff className="w-4 h-4" />
                </button>
              ) : (
                <button
                  onClick={() => handleStatusChange(articleId, 'published')}
                  disabled={loading === articleId}
                  className="p-2 text-gray-400 hover:text-green-400 hover:bg-gray-800 rounded-md transition-all hover:scale-110 disabled:opacity-50 disabled:hover:scale-100"
                  title="Publish"
                >
                  <Eye className="w-4 h-4" />
                </button>
              )}

              {/* Delete */}
              <button
                onClick={() => handleDelete(articleId)}
                disabled={loading === articleId}
                className="p-2 text-gray-400 hover:text-red-400 hover:bg-gray-800 rounded-md transition-all hover:scale-110 disabled:opacity-50 disabled:hover:scale-100"
                title="Delete"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )})}
    </div>
  );
}