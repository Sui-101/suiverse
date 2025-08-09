'use client';

import { useEffect, useState, use } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { ArrowLeft, Calendar, User, Heart, Share2, BookOpen, Clock, Edit2, Tag, Hash, ExternalLink, Eye, Trash2, Globe } from 'lucide-react';
import { articlesApi } from '@/src/infrastructure/api';
import { DtoArticleResponse } from '@/src/infrastructure/api/generated/models';
import ReactMarkdown from 'react-markdown';
import Image from 'next/image';
import { useSession } from 'next-auth/react';
import { toast } from '@/src/presentation/utils/toast';
import { isUserOwner } from '@/src/presentation/utils/compareIds';
import { BookmarkButton } from '@/components/bookmarks/BookmarkButton';
import { decodeHtmlEntities } from '@/src/presentation/utils/htmlDecoder';

export default function ArticleDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const resolvedParams = use(params);
  const router = useRouter();
  const { data: session } = useSession();
  const [article, setArticle] = useState<DtoArticleResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [liked, setLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(0);
  const [viewCount, setViewCount] = useState(0);

  useEffect(() => {
    const fetchArticle = async () => {
      try {
        setLoading(true);
        setError(null);
        
        let articleId: number | null = null;
        
        // Check if slug is a number (ID)
        if (!isNaN(Number(resolvedParams.slug))) {
          articleId = Number(resolvedParams.slug);
        } else {
          // For slug lookup, we need to fetch articles and find by slug
          const response = await articlesApi.v1ArticlesGet({ 
            page: 1,
            perPage: 100,
            status: 'published' as any
          });
          
          if (response.data?.data && Array.isArray(response.data.data)) {
            const foundArticle = response.data.data.find((article: any) => 
              article.slug === resolvedParams.slug
            );
            
            if (foundArticle?.id) {
              articleId = foundArticle.id;
            }
          }
        }
        
        if (!articleId) {
          setError('Article not found');
          return;
        }
        
        // Fetch the specific article
        const response = await articlesApi.v1ArticlesIdGet({ id: articleId });
        
        if (response.data?.data) {
          setArticle(response.data.data);
          setLiked(response.data.data.has_liked || false);
          setLikeCount(response.data.data.like_count || 0);
          setViewCount(response.data.data.view_count || 0);
          
          // Increment view count
          articlesApi.v1ArticlesIdViewPost({ id: articleId }).catch(console.error);
        } else {
          setError('Article not found');
        }
      } catch (err: any) {
        if (err?.response?.status === 404) {
          setError('Article not found');
        } else {
          setError('Failed to load article');
        }
        console.error('Error fetching article:', err);
      } finally {
        setLoading(false);
      }
    };

    if (resolvedParams.slug) {
      fetchArticle();
    }
  }, [resolvedParams.slug]);

  const handleLike = async () => {
    if (!article || !session) {
      // Redirect to login if not authenticated
      router.push('/login');
      return;
    }
    
    try {
      if (liked) {
        await articlesApi.v1ArticlesIdUnheartPost({ id: article.id! });
        setLiked(false);
        setLikeCount(prev => Math.max(0, prev - 1));
      } else {
        await articlesApi.v1ArticlesIdHeartPost({ id: article.id! });
        setLiked(true);
        setLikeCount(prev => prev + 1);
      }
    } catch (err: any) {
      console.error('Failed to toggle like:', err);
      toast.error('Failed to update like status');
    }
  };

  const handleDelete = async () => {
    if (!article?.id || !confirm('Are you sure you want to delete this article?')) return;
    
    try {
      await articlesApi.v1ArticlesIdDelete({ id: article.id });
      toast.success('Article deleted successfully');
      router.push('/articles');
    } catch (error) {
      console.error('Failed to delete article:', error);
      toast.error('Failed to delete article');
    }
  };

  const handleShare = () => {
    if (navigator.share && article) {
      navigator.share({
        title: article.title,
        text: article.description || article.meta_description || '',
        url: window.location.href,
      });
    } else {
      // Copy to clipboard as fallback
      navigator.clipboard.writeText(window.location.href);
      toast.success('Link copied to clipboard');
    }
  };

  const formatDate = (dateString: string | number | undefined) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const isOwner = session?.user && article && isUserOwner(session.user.id, article.registrar?.id);
  const isAdmin = session?.user?.role === 'admin';
  const canEdit = isOwner || isAdmin;

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-cyan-500"></div>
      </div>
    );
  }

  if (error || !article) {
    return (
      <div className="min-h-screen bg-gray-900 flex flex-col items-center justify-center">
        <h1 className="text-2xl font-bold mb-4 text-white">{error || 'Article not found'}</h1>
        <button
          onClick={() => router.push('/articles')}
          className="px-4 py-2 bg-cyan-600 text-white rounded-lg hover:bg-cyan-700 transition-colors"
        >
          Back to Articles
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-900">
      {/* Header */}
      <div className="sticky top-0 z-50 bg-gray-900/80 backdrop-blur-md border-b border-gray-800">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <motion.button
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              onClick={() => router.push('/articles')}
              className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
              <span>Back to Articles</span>
            </motion.button>
            
            <div className="flex items-center gap-2">
              {canEdit && (
                <>
                  <button
                    onClick={() => router.push(`/articles/edit/${article.id}`)}
                    className="p-2 bg-gray-800 hover:bg-gray-700 rounded-lg transition-colors"
                  >
                    <Edit2 className="w-5 h-5 text-gray-400" />
                  </button>
                  <button
                    onClick={handleDelete}
                    className="p-2 bg-gray-800 hover:bg-red-900/20 hover:text-red-400 rounded-lg transition-colors"
                  >
                    <Trash2 className="w-5 h-5 text-gray-400" />
                  </button>
                </>
              )}
              <button
                onClick={handleShare}
                className="p-2 bg-gray-800 hover:bg-gray-700 rounded-lg transition-colors"
              >
                <Share2 className="w-5 h-5 text-gray-400" />
              </button>
            </div>
          </div>
        </div>
      </div>

      <motion.article
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="max-w-4xl mx-auto"
      >
        {/* Hero Section */}
        {article.image?.url && (
          <div className="relative h-96 overflow-hidden mb-8">
            <Image
              src={article.image.url}
              alt={article.title || ''}
              fill
              className="object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-gray-900 via-gray-900/50 to-transparent" />
          </div>
        )}

        <div className="px-4 py-8">
            {/* Categories and Tags */}
            <div className="flex flex-wrap gap-3 mb-6">
              {article.category && (
                <div className="flex items-center gap-1.5">
                  <Tag className="w-4 h-4 text-gray-400" />
                  <span className="px-3 py-1 bg-blue-900/30 text-blue-300 rounded-full text-sm">
                    {article.category.name}
                  </span>
                </div>
              )}
              {article.tags && article.tags.length > 0 && (
                <div className="flex items-center gap-1.5">
                  <Hash className="w-4 h-4 text-gray-400" />
                  <div className="flex flex-wrap gap-2">
                    {article.tags.map((tag, index) => (
                      <span
                        key={index}
                        className="px-3 py-1 bg-purple-900/30 text-purple-300 rounded-full text-sm"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Title */}
            <h1 className="text-3xl md:text-5xl font-bold text-white leading-tight mb-6">
              {decodeHtmlEntities(article.title)}
            </h1>

            {/* Description */}
            {article.description && (
              <p className="text-xl text-gray-300 leading-relaxed mb-6">
                {decodeHtmlEntities(article.description)}
              </p>
            )}

            {/* Metadata */}
            <div className="flex flex-wrap items-center gap-6 text-sm text-gray-400 mb-8">
              {article.authors && article.authors.length > 0 && (
                <div className="flex items-center gap-2">
                  <User className="w-4 h-4" />
                  <span>
                    {article.authors.map(author => author.name || author.username).join(', ')}
                  </span>
                </div>
              )}
              
              {article.created_at && (
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4" />
                  <span>{formatDate(article.created_at)}</span>
                </div>
              )}
              
              {article.reading_time && (
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4" />
                  <span>{article.reading_time} min read</span>
                </div>
              )}
              
              <div className="flex items-center gap-2">
                <Eye className="w-4 h-4" />
                <span>{viewCount} views</span>
              </div>
            </div>

            {/* Actions */}
            <div className="flex items-center gap-4 pt-4 border-t border-gray-800">
              <button
                onClick={handleLike}
                disabled={!session}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-all ${
                  liked
                    ? 'bg-red-900/20 text-red-400'
                    : 'bg-gray-800 text-gray-400 hover:bg-gray-700'
                } disabled:opacity-50 disabled:cursor-not-allowed`}
              >
                <Heart className={`w-5 h-5 ${liked ? 'fill-current' : ''}`} />
                <span>{likeCount}</span>
              </button>
              
              {session?.user && (
                <BookmarkButton
                  contentType="article"
                  contentId={article.id!}
                  size="md"
                  variant="default"
                />
              )}
              
              {article.type === 'external' && article.link && (
                <a
                  href={article.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 px-4 py-2 bg-gray-800 hover:bg-gray-700 text-gray-400 rounded-lg transition-colors ml-auto"
                >
                  <ExternalLink className="w-5 h-5" />
                  <span>View Original</span>
                </a>
              )}
            </div>

            {/* Content */}
            <div className="mt-12">
              {article.type === 'original' && article.content ? (
                <div className="prose prose-invert prose-lg max-w-none">
                  <ReactMarkdown>{article.content}</ReactMarkdown>
                </div>
              ) : article.type === 'external' && article.link ? (
                <div className="bg-gray-800/50 rounded-xl p-8 border border-gray-700">
                  <div className="flex items-center gap-3 mb-6">
                    <Globe className="w-6 h-6 text-blue-400" />
                    <h2 className="text-xl font-semibold text-white">External Article</h2>
                  </div>
                  <p className="text-gray-300 mb-6">
                    This article is hosted on an external website. Click the button below to read the full article.
                  </p>
                  <a
                    href={article.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
                  >
                    <ExternalLink className="w-5 h-5" />
                    <span>Read on Original Site</span>
                  </a>
                </div>
              ) : (
                <p className="text-gray-500">No content available</p>
              )}
            </div>
          </div>
        </motion.article>
    </div>
  );
}