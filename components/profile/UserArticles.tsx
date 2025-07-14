// components/profile/UserArticles.tsx
'use client';

import { useState } from 'react';
import { ArticleResponse, ArticleStatus } from '@/types/article';
import { ExternalLink, Edit2, Trash2, Eye, EyeOff, FileText } from 'lucide-react';
import { api } from '@/lib/api/client';
import { useToast } from '@/components/toast';
import Link from 'next/link';

interface UserArticlesProps {
  articles: ArticleResponse[];
}

export default function UserArticles({ articles }: UserArticlesProps) {
  const { showToast } = useToast();
  const [localArticles, setLocalArticles] = useState(articles);
  const [loading, setLoading] = useState<number | null>(null);

  const handleStatusChange = async (articleId: number, newStatus: ArticleStatus) => {
    setLoading(articleId);
    try {
      await api.article.update({ 
        article_id: articleId,
        status: newStatus 
      });
      
      setLocalArticles(prev => prev.map(article => 
        article.article_id === articleId 
          ? { ...article, status: newStatus }
          : article
      ));
      
      showToast('Article status updated successfully', 'success');
    } catch (error) {
      showToast('Failed to update article status', 'error');
    } finally {
      setLoading(null);
    }
  };

  const handleDelete = async (articleId: number) => {
    if (!confirm('Are you sure you want to delete this article?')) return;

    setLoading(articleId);
    try {
      await api.article.delete(articleId);
      setLocalArticles(prev => prev.filter(a => a.article_id !== articleId));
      showToast('Article deleted successfully', 'success');
    } catch (error) {
      showToast('Failed to delete article', 'error');
    } finally {
      setLoading(null);
    }
  };

  const getStatusBadge = (status: ArticleStatus) => {
    switch (status) {
      case ArticleStatus.PUBLIC:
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
      case ArticleStatus.PRIVATE:
        return (
          <span className="px-2 py-1 bg-gray-700 text-gray-400 rounded-full text-xs font-medium">
            Private
          </span>
        );
    }
  };

  if (localArticles.length === 0) {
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

      {localArticles.map((article) => (
        <div
          key={article.article_id}
          className="bg-gray-800/50 backdrop-blur-sm rounded-lg p-6 border border-gray-700"
        >
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-2">
                <h4 className="text-lg font-medium text-white">
                  {article.title}
                </h4>
                {getStatusBadge(article.status)}
              </div>
              
              {article.description && (
                <p className="text-gray-400 mb-3 line-clamp-2">
                  {article.description}
                </p>
              )}
              
              <div className="flex items-center gap-4 text-sm text-gray-500">
                <span>{article.likes.length} likes</span>
                <span>·</span>
                <span>
                  Created {new Date(article.created_at * 1000).toLocaleDateString()}
                </span>
                {article.categories.length > 0 && (
                  <>
                    <span>·</span>
                    <div className="flex items-center gap-2">
                      {article.categories.map((cat) => (
                        <span
                          key={cat.category_id}
                          className="px-2 py-0.5 bg-gray-700 rounded text-xs"
                        >
                          {cat.name}
                        </span>
                      ))}
                    </div>
                  </>
                )}
              </div>
            </div>

            <div className="flex items-center gap-2 ml-4">
              {/* View Article */}
              <a
                href={article.link}
                target="_blank"
                rel="noopener noreferrer"
                className="p-2 text-gray-400 hover:text-white hover:bg-gray-700 rounded-lg transition-colors"
                title="View article"
              >
                <ExternalLink className="w-4 h-4" />
              </a>

              {/* Toggle Status */}
              {article.status === ArticleStatus.PUBLIC ? (
                <button
                  onClick={() => handleStatusChange(article.article_id, ArticleStatus.DRAFT)}
                  disabled={loading === article.article_id}
                  className="p-2 text-gray-400 hover:text-yellow-400 hover:bg-gray-700 rounded-lg transition-colors disabled:opacity-50"
                  title="Unpublish"
                >
                  <EyeOff className="w-4 h-4" />
                </button>
              ) : (
                <button
                  onClick={() => handleStatusChange(article.article_id, ArticleStatus.PUBLIC)}
                  disabled={loading === article.article_id}
                  className="p-2 text-gray-400 hover:text-green-400 hover:bg-gray-700 rounded-lg transition-colors disabled:opacity-50"
                  title="Publish"
                >
                  <Eye className="w-4 h-4" />
                </button>
              )}

              {/* Delete */}
              <button
                onClick={() => handleDelete(article.article_id)}
                disabled={loading === article.article_id}
                className="p-2 text-gray-400 hover:text-red-400 hover:bg-gray-700 rounded-lg transition-colors disabled:opacity-50"
                title="Delete"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}