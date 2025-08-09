'use client';

import { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { ArrowLeft, FileText, Link2, Info, Tag, Hash, Plus, X, Image as ImageIcon, Loader2, Save, Send, Clock, Eye, EyeOff, Bold, Italic, Link as LinkIcon, ListOrdered, ListChecks, Quote, Code, Heading1, Heading2, Heading3, CheckCircle } from 'lucide-react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from '@/src/presentation/utils/toast';
import { articlesApi, categoriesApi } from '@/src/infrastructure/api';
import { useAuth } from '@/presentation/hooks/auth/useAuth';
import { DtoArticleRequest, DtoArticleRequestTypeEnum, DtoArticleRequestDifficultyEnum, DtoCategoryResponse, DtoArticleResponse } from '@/src/infrastructure/api/generated/models';
import { V1ArticlesIdStatusPatchStatusEnum } from '@/src/infrastructure/api/generated/api/articles-api';
import ImageUpload from '@/components/ImageUpload';
import { decodeHtmlEntities } from '@/src/presentation/utils/htmlDecoder';

function ArticleEditorContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const editId = searchParams.get('edit');
  const isEditMode = !!editId;
  const { isAuthenticated, auth } = useAuth();
  
  // Form state
  const [formData, setFormData] = useState<DtoArticleRequest>({
    title: '',
    type: DtoArticleRequestTypeEnum.External,
    link: '',
    description: '',
    content: '',
    category_ids: [],
    author_names: [],
    tags: [],
    difficulty: DtoArticleRequestDifficultyEnum.Beginner,
    image_id: undefined as number | undefined
  });
  
  // UI state
  const [loading, setLoading] = useState(false);
  const [loadingArticle, setLoadingArticle] = useState(false);
  const [categories, setCategories] = useState<DtoCategoryResponse[]>([]);
  const [newTag, setNewTag] = useState('');
  const [newAuthor, setNewAuthor] = useState('');
  const [imageUrl, setImageUrl] = useState<string>('');
  const [showPreview, setShowPreview] = useState(false);
  const [autoSaving, setAutoSaving] = useState(false);
  const [lastSaved, setLastSaved] = useState<Date | null>(null);
  const [wordCount, setWordCount] = useState(0);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [articleStatus, setArticleStatus] = useState<string>('draft');
  const [statusLoading, setStatusLoading] = useState(false);

  // Redirect if not authenticated
  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/login');
    }
  }, [isAuthenticated, router]);

  // Calculate word count
  useEffect(() => {
    const content = formData.content || '';
    const words = content.trim().split(/\s+/).filter(word => word.length > 0);
    setWordCount(words.length);
  }, [formData.content]);

  // Auto-save functionality
  useEffect(() => {
    if (!hasUnsavedChanges) return;
    
    const saveTimer = setTimeout(() => {
      const saveDraft = async () => {
        setAutoSaving(true);
        try {
          localStorage.setItem('article-draft', JSON.stringify(formData));
          localStorage.setItem('article-draft-timestamp', new Date().toISOString());
          setLastSaved(new Date());
          setHasUnsavedChanges(false);
        } catch (error) {
          console.error('Failed to save draft:', error);
        } finally {
          setAutoSaving(false);
        }
      };
      saveDraft();
    }, 3000); // Auto-save after 3 seconds of inactivity
    
    return () => clearTimeout(saveTimer);
  }, [formData, hasUnsavedChanges]);

  // Track changes
  const updateFormData = (updates: Partial<typeof formData>) => {
    setFormData(prev => ({ ...prev, ...updates }));
    setHasUnsavedChanges(true);
  };

  // Load article data if in edit mode
  useEffect(() => {
    const loadArticle = async (articleId: string) => {
      setLoadingArticle(true);
      try {
        const response = await articlesApi.v1ArticlesIdGet({ id: parseInt(articleId) });
        const article = response.data?.data;
        
        // Debug: Log the tags to see what we're receiving
        console.log('Article tags from API:', article?.tags);
        console.log('Article tags type:', typeof article?.tags);
        console.log('Is array?', Array.isArray(article?.tags));
        
        if (article) {
          // Map difficulty string to enum value
          const mapDifficulty = (diff?: string): DtoArticleRequestDifficultyEnum => {
            const diffLower = diff?.toLowerCase();
            switch(diffLower) {
              case 'beginner':
                return DtoArticleRequestDifficultyEnum.Beginner;
              case 'intermediate':
                return DtoArticleRequestDifficultyEnum.Intermediate;
              case 'advanced':
                return DtoArticleRequestDifficultyEnum.Advanced;
              default:
                return DtoArticleRequestDifficultyEnum.Beginner;
            }
          };

          // Map type string to enum value
          const mapType = (type?: string): DtoArticleRequestTypeEnum => {
            const typeLower = type?.toLowerCase();
            switch(typeLower) {
              case 'external':
                return DtoArticleRequestTypeEnum.External;
              case 'original':
                return DtoArticleRequestTypeEnum.Original;
              default:
                return DtoArticleRequestTypeEnum.External;
            }
          };

          setFormData({
            title: decodeHtmlEntities(article.title) || '',
            type: mapType(article.type),
            link: article.link || '',
            description: decodeHtmlEntities(article.description) || '',
            content: decodeHtmlEntities(article.content) || '',
            // Fixed: Use categories array instead of single category
            category_ids: article.categories?.map(cat => cat.id).filter((id): id is number => id !== undefined) || [],
            // Fixed: authors is an array of DtoTwitterUserResponse, get usernames
            author_names: article.authors?.map(author => author.username || '').filter(Boolean) || [],
            // Ensure tags is always an array and decode each tag
            tags: Array.isArray(article.tags) 
              ? article.tags.map(tag => decodeHtmlEntities(String(tag))).filter(Boolean)
              : [],
            difficulty: mapDifficulty(article.difficulty),
            image_id: article.image?.id ? parseInt(article.image.id.toString()) : undefined
          });
          
          // Handle image URL from different possible sources
          if (article.image?.url) {
            setImageUrl(article.image.url);
          } else if (article.thumbnail_url) {
            setImageUrl(article.thumbnail_url);
          }
          
          // Set the article status
          if (article.status) {
            setArticleStatus(article.status);
          }
        }
      } catch (error) {
        console.error('Failed to load article:', error);
        toast.error('Failed to load article');
        router.push('/articles');
      } finally {
        setLoadingArticle(false);
      }
    };
    
    if (isEditMode && editId) {
      loadArticle(editId);
    }
  }, [editId, isEditMode, router]);

  // Fetch categories
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await categoriesApi.v1CategoriesArticlesGet();
        if (response.data?.data) {
          setCategories(response.data.data);
        }
      } catch (error) {
        console.error('Failed to fetch categories:', error);
      }
    };
    fetchCategories();
  }, []);


  const handleImageChange = (file: File | null, preview: string | null, id?: string | null) => {
    if (preview) {
      setImageUrl(preview);
    }
    if (id) {
      const imageId = parseInt(id);
      if (!isNaN(imageId)) {
        updateFormData({ image_id: imageId });
      }
    } else if (file === null) {
      updateFormData({ image_id: undefined });
      setImageUrl('');
    }
  };

  const addTag = () => {
    const trimmedTag = newTag.trim();
    if (trimmedTag) {
      // Ensure tags is always an array
      const currentTags = Array.isArray(formData.tags) ? formData.tags : [];
      
      // Check if tag already exists (case-insensitive)
      const tagExists = currentTags.some(tag => 
        tag.toLowerCase() === trimmedTag.toLowerCase()
      );
      
      if (!tagExists) {
        setFormData(prev => ({
          ...prev,
          tags: [...currentTags, trimmedTag]
        }));
        setNewTag('');
      } else {
        toast.error('Tag already exists');
      }
    }
  };

  const removeTag = (tagToRemove: string) => {
    setFormData(prev => ({
      ...prev,
      tags: Array.isArray(prev.tags) 
        ? prev.tags.filter(tag => tag !== tagToRemove) 
        : []
    }));
  };

  const addAuthor = () => {
    if (newAuthor.trim() && formData.author_names && !formData.author_names.includes(newAuthor.trim())) {
      setFormData(prev => ({
        ...prev,
        author_names: [...(prev.author_names || []), newAuthor.trim()]
      }));
      setNewAuthor('');
    }
  };

  const removeAuthor = (authorToRemove: string) => {
    setFormData(prev => ({
      ...prev,
      author_names: prev.author_names?.filter(author => author !== authorToRemove) || []
    }));
  };

  const handleSaveDraft = async () => {
    setAutoSaving(true);
    try {
      // Save logic here - could be localStorage or API
      localStorage.setItem('article-draft', JSON.stringify(formData));
      localStorage.setItem('article-draft-timestamp', new Date().toISOString());
      setLastSaved(new Date());
      setHasUnsavedChanges(false);
      toast.success('Draft saved', {
        duration: 2000,
        icon: <CheckCircle className="w-4 h-4" />,
      });
    } catch (error) {
      toast.error('Failed to save draft');
    } finally {
      setAutoSaving(false);
    }
  };

  const handleRequestReview = async () => {
    if (!isEditMode || !editId) {
      toast.error('Article must be saved first');
      return;
    }
    
    // Only allow requesting review from draft status
    if (articleStatus !== 'draft') {
      toast.error('Only draft articles can be submitted for review');
      return;
    }
    
    setStatusLoading(true);
    
    try {
      // Change status to pending for review
      const response = await articlesApi.v1ArticlesIdStatusPatch({
        id: parseInt(editId),
        status: V1ArticlesIdStatusPatchStatusEnum.Pending
      });
      
      if (response.data?.data?.status) {
        toast.success('Article submitted for review successfully!', {
          duration: 2000,
          icon: <CheckCircle className="w-4 h-4" />,
        });
        
        // Navigate to profile page after successful submission
        setTimeout(() => {
          router.push('/profile');
        }, 1000);
      }
    } catch (error: any) {
      console.error('Failed to submit article for review:', error);
      const errorMessage = error.response?.data?.message || 'Failed to submit article for review';
      toast.error(errorMessage);
      setStatusLoading(false);
    }
  };

  const handleSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    
    // Validation
    if (!formData.title.trim()) {
      toast.error('Title is required');
      return;
    }
    
    if (formData.type === DtoArticleRequestTypeEnum.External && !formData.link?.trim()) {
      toast.error('Link is required for external articles');
      return;
    }
    
    if (formData.type === DtoArticleRequestTypeEnum.Original && !formData.content?.trim()) {
      toast.error('Content is required for original articles');
      return;
    }
    
    setLoading(true);
    
    try {
      // Ensure tags is properly formatted as an array
      const requestData = {
        ...formData,
        tags: Array.isArray(formData.tags) ? formData.tags : []
      };
      
      if (isEditMode && editId) {
        // Update existing article
        await articlesApi.v1ArticlesIdPut({ 
          id: parseInt(editId),
          request: requestData as any
        });
        toast.success('Article updated successfully!');
      } else {
        // Create new article
        await articlesApi.v1ArticlesPost({ 
          request: requestData 
        });
        toast.success('Article created successfully!');
      }
      router.push('/articles');
    } catch (error: any) {
      console.error('Failed to save article:', error);
      const errorMessage = error.response?.data?.message || `Failed to ${isEditMode ? 'update' : 'create'} article`;
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const insertMarkdown = (markdown: string) => {
    const textarea = document.getElementById('content-textarea') as HTMLTextAreaElement;
    if (textarea) {
      const start = textarea.selectionStart;
      const end = textarea.selectionEnd;
      const text = textarea.value;
      const before = text.substring(0, start);
      const after = text.substring(end);
      
      setFormData(prev => ({
        ...prev,
        content: before + markdown + after
      }));
      
      setTimeout(() => {
        textarea.focus();
        textarea.setSelectionRange(start + markdown.length, start + markdown.length);
      }, 0);
    }
  };

  if (!isAuthenticated) {
    return null;
  }

  if (loadingArticle) {
    return (
      <div className="min-h-screen bg-gray-950 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-12 h-12 text-cyan-500 animate-spin mx-auto mb-4" />
          <p className="text-gray-400">Loading article...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-950">
      {/* Full-width Header */}
      <div className="sticky top-0 z-50 bg-gray-950/95 backdrop-blur-xl border-b border-gray-800">
        <div className="max-w-screen-2xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-6">
              <Link
                href="/articles"
                className="text-gray-400 hover:text-white transition-colors"
              >
                <ArrowLeft className="w-5 h-5" />
              </Link>
              <div className="flex items-center gap-4">
                <h1 className="text-xl font-bold text-white">
                  {isEditMode ? 'Edit Article' : 'Create New Article'}
                </h1>
                {lastSaved && (
                  <span className="px-3 py-1 bg-gray-800/50 text-gray-400 rounded-full text-xs flex items-center gap-2">
                    <Clock className="w-3 h-3" />
                    Saved {lastSaved.toLocaleTimeString()}
                  </span>
                )}
              </div>
            </div>
            
            <div className="flex items-center gap-3">
              {autoSaving && (
                <div className="flex items-center gap-2 text-gray-400">
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-cyan-500" />
                  <span className="text-sm">Saving...</span>
                </div>
              )}
              
              <button
                type="button"
                onClick={() => setShowPreview(!showPreview)}
                className="px-4 py-2 text-gray-400 hover:text-white transition-colors flex items-center gap-2"
              >
                {showPreview ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                {showPreview ? 'Hide' : 'Preview'}
              </button>
              
              <button
                type="button"
                onClick={handleSaveDraft}
                disabled={autoSaving}
                className="px-5 py-2.5 text-gray-400 hover:text-white border border-gray-700 hover:border-gray-600 rounded-lg transition-all flex items-center gap-2"
              >
                <Save className="w-4 h-4" />
                Save Draft
              </button>
              
              {isEditMode && articleStatus === 'draft' && (
                <button
                  type="button"
                  onClick={handleRequestReview}
                  disabled={statusLoading}
                  className="px-5 py-2.5 rounded-lg transition-all flex items-center gap-2 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white disabled:opacity-50 disabled:cursor-not-allowed shadow-lg hover:shadow-xl"
                >
                  {statusLoading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Submitting...</span>
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4" />
                      <span>Request Review</span>
                    </>
                  )}
                </button>
              )}
              
              <button
                type="button"
                onClick={() => handleSubmit()}
                disabled={loading}
                className="px-6 py-2.5 bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 text-white font-semibold rounded-lg disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg hover:shadow-xl flex items-center gap-2"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>{isEditMode ? 'Updating...' : 'Publishing...'}</span>
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4" />
                    <span>{isEditMode ? 'Update' : 'Publish'}</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content - Full Width */}
      <div className="max-w-screen-2xl mx-auto px-6 py-8">
        <div className="grid grid-cols-1 xl:grid-cols-4 gap-8">
          {/* Main Editor Column - Wider */}
          <div className="xl:col-span-3 space-y-6">
            {/* Title - Large and prominent */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <input
                type="text"
                value={formData.title}
                onChange={(e) => updateFormData({ title: e.target.value })}
                className="w-full px-8 py-6 bg-gray-900/50 border-2 border-gray-800 rounded-2xl text-4xl font-bold text-white placeholder-gray-500 focus:outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20 transition-all"
                placeholder="Enter your article title..."
                required
              />
            </motion.div>

            {/* Description */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.05 }}
            >
              <textarea
                value={formData.description || ''}
                onChange={(e) => updateFormData({ description: e.target.value })}
                className="w-full px-8 py-4 bg-gray-900/50 border-2 border-gray-800 rounded-xl text-lg text-gray-300 placeholder-gray-500 focus:outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20 transition-all resize-none"
                placeholder="Write a compelling description that will appear in article previews..."
                rows={2}
              />
            </motion.div>

            {/* Article Type Toggle */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="bg-gray-900/30 rounded-xl p-6 border border-gray-800"
            >
              <div className="grid grid-cols-2 gap-4">
                {[
                  { value: DtoArticleRequestTypeEnum.External, label: 'External Article', icon: Link2, description: 'Share content from other platforms' },
                  { value: DtoArticleRequestTypeEnum.Original, label: 'Original Article', icon: FileText, description: 'Write your own content' }
                ].map(({ value, label, icon: Icon, description }) => (
                  <button
                    key={value}
                    type="button"
                    onClick={() => updateFormData({ type: value })}
                    className={`relative p-6 rounded-xl border-2 transition-all ${
                      formData.type === value
                        ? 'bg-cyan-900/20 border-cyan-600 text-cyan-300'
                        : 'bg-gray-900/50 border-gray-800 text-gray-400 hover:border-gray-700'
                    }`}
                  >
                    <Icon className="w-8 h-8 mb-3" />
                    <div className="font-semibold text-lg">{label}</div>
                    <div className="text-sm mt-1 opacity-80">{description}</div>
                    {formData.type === value && (
                      <motion.div
                        layoutId="type-indicator"
                        className="absolute inset-0 border-2 border-cyan-500 rounded-xl pointer-events-none"
                      />
                    )}
                  </button>
                ))}
              </div>
            </motion.div>

            {/* Content based on type */}
            <AnimatePresence mode="wait">
              {formData.type === DtoArticleRequestTypeEnum.External ? (
                <motion.div
                  key="external"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  className="bg-gray-900/30 rounded-xl p-6 border border-gray-800"
                >
                  <label className="block text-sm font-medium text-gray-300 mb-3">
                    Article URL <span className="text-red-400">*</span>
                  </label>
                  <input
                    type="url"
                    value={formData.link || ''}
                    onChange={(e) => updateFormData({ link: e.target.value })}
                    className="w-full px-6 py-4 bg-gray-900/50 border-2 border-gray-800 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-cyan-600 focus:ring-2 focus:ring-cyan-600/20 transition-all"
                    placeholder="https://example.com/article"
                    required
                  />
                </motion.div>
              ) : (
                <motion.div
                  key="original"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  className="bg-gray-900/30 rounded-xl border border-gray-800 overflow-hidden"
                >
                  {/* Markdown Toolbar */}
                  <div className="flex items-center gap-1 p-4 border-b border-gray-800 bg-gray-900/50">
                    <button
                      type="button"
                      onClick={() => insertMarkdown('**bold**')}
                      className="p-2 text-gray-400 hover:text-white hover:bg-gray-800 rounded transition-all"
                      title="Bold"
                    >
                      <Bold className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => insertMarkdown('*italic*')}
                      className="p-2 text-gray-400 hover:text-white hover:bg-gray-800 rounded transition-all"
                      title="Italic"
                    >
                      <Italic className="w-4 h-4" />
                    </button>
                    <div className="w-px h-6 bg-gray-700 mx-1" />
                    <button
                      type="button"
                      onClick={() => insertMarkdown('# ')}
                      className="p-2 text-gray-400 hover:text-white hover:bg-gray-800 rounded transition-all"
                      title="Heading 1"
                    >
                      <Heading1 className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => insertMarkdown('## ')}
                      className="p-2 text-gray-400 hover:text-white hover:bg-gray-800 rounded transition-all"
                      title="Heading 2"
                    >
                      <Heading2 className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => insertMarkdown('### ')}
                      className="p-2 text-gray-400 hover:text-white hover:bg-gray-800 rounded transition-all"
                      title="Heading 3"
                    >
                      <Heading3 className="w-4 h-4" />
                    </button>
                    <div className="w-px h-6 bg-gray-700 mx-1" />
                    <button
                      type="button"
                      onClick={() => insertMarkdown('1. ')}
                      className="p-2 text-gray-400 hover:text-white hover:bg-gray-800 rounded transition-all"
                      title="Ordered List"
                    >
                      <ListOrdered className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => insertMarkdown('- ')}
                      className="p-2 text-gray-400 hover:text-white hover:bg-gray-800 rounded transition-all"
                      title="Unordered List"
                    >
                      <ListChecks className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => insertMarkdown('> ')}
                      className="p-2 text-gray-400 hover:text-white hover:bg-gray-800 rounded transition-all"
                      title="Quote"
                    >
                      <Quote className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => insertMarkdown('```\\n\\n```')}
                      className="p-2 text-gray-400 hover:text-white hover:bg-gray-800 rounded transition-all"
                      title="Code Block"
                    >
                      <Code className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => insertMarkdown('[text](url)')}
                      className="p-2 text-gray-400 hover:text-white hover:bg-gray-800 rounded transition-all"
                      title="Link"
                    >
                      <LinkIcon className="w-4 h-4" />
                    </button>
                  </div>
                  
                  {/* Content Editor */}
                  <textarea
                    id="content-textarea"
                    value={formData.content || ''}
                    onChange={(e) => updateFormData({ content: e.target.value })}
                    className="w-full px-8 py-6 bg-gray-900/50 text-white placeholder-gray-500 focus:outline-none transition-all resize-none font-mono text-sm leading-relaxed"
                    placeholder="Write your article content here using Markdown..."
                    rows={20}
                    required
                  />
                </motion.div>
              )}
            </AnimatePresence>

            {/* Image Upload */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="bg-gradient-to-br from-gray-900/60 to-gray-900/40 rounded-2xl p-8 border border-gray-800/50 backdrop-blur-sm shadow-xl"
            >
              <div className="flex items-center gap-3 mb-4">
                <div className="p-2 bg-purple-500/20 rounded-lg">
                  <ImageIcon className="w-5 h-5 text-purple-400" />
                </div>
                <label className="text-lg font-semibold text-gray-200">
                  Cover Image
                </label>
              </div>
              <ImageUpload
                imagePreview={imageUrl}
                imageId={formData.image_id?.toString()}
                onFileChange={handleImageChange}
                disabled={loading}
              />
            </motion.div>
          </div>

          {/* Sidebar - Settings and Metadata */}
          <div className="xl:col-span-1 space-y-6">
            {/* Categories */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 }}
              className="bg-gray-900/30 rounded-xl p-6 border border-gray-800"
            >
              <h3 className="text-sm font-medium text-gray-300 mb-4">Categories</h3>
              <div className="space-y-2">
                {categories.map((category) => (
                  <button
                    key={category.id}
                    type="button"
                    onClick={() => {
                      updateFormData({
                        category_ids: formData.category_ids?.includes(category.id!)
                          ? formData.category_ids.filter(id => id !== category.id)
                          : [...(formData.category_ids || []), category.id!]
                      });
                    }}
                    className={`w-full px-4 py-2.5 rounded-lg text-sm text-left transition-all ${
                      formData.category_ids?.includes(category.id!)
                        ? 'bg-blue-900/30 text-blue-300 border border-blue-600'
                        : 'bg-gray-900/50 text-gray-400 border border-gray-800 hover:border-gray-700'
                    }`}
                  >
                    {category.name}
                  </button>
                ))}
              </div>
            </motion.div>

            {/* Difficulty */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.15 }}
              className="bg-gradient-to-br from-gray-900/60 to-gray-900/40 rounded-2xl p-6 border border-gray-800/50 backdrop-blur-sm"
            >
              <label className="text-base font-semibold text-gray-200 mb-4 flex items-center gap-2">
                <div className="w-1 h-4 bg-purple-500 rounded-full" />
                Difficulty Level
              </label>
              <select
                value={formData.difficulty}
                onChange={(e) => updateFormData({ difficulty: e.target.value as DtoArticleRequestDifficultyEnum })}
                className="w-full px-4 py-3 bg-gray-900/30 border border-gray-800/50 rounded-xl text-white focus:outline-none focus:border-cyan-500 focus:ring-4 focus:ring-cyan-500/10 transition-all"
              >
                <option value={DtoArticleRequestDifficultyEnum.Beginner}>Beginner</option>
                <option value={DtoArticleRequestDifficultyEnum.Intermediate}>Intermediate</option>
                <option value={DtoArticleRequestDifficultyEnum.Advanced}>Advanced</option>
              </select>
            </motion.div>

            {/* Authors */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 }}
              className="bg-gradient-to-br from-gray-900/60 to-gray-900/40 rounded-2xl p-6 border border-gray-800/50 backdrop-blur-sm"
            >
              <label className="text-base font-semibold text-gray-200 mb-4 flex items-center gap-2">
                <div className="w-1 h-4 bg-green-500 rounded-full" />
                Authors
              </label>
              <div className="flex gap-2 mb-3">
                <input
                  type="text"
                  value={newAuthor}
                  onChange={(e) => setNewAuthor(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      addAuthor();
                    }
                  }}
                  className="flex-1 px-3 py-2 bg-gray-900/50 border border-gray-800 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-cyan-600 transition-colors text-sm"
                  placeholder="@username"
                />
                <button
                  type="button"
                  onClick={addAuthor}
                  className="px-3 py-2 bg-cyan-600 hover:bg-cyan-700 text-white rounded-lg transition-colors"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
              <div className="space-y-2">
                {formData.author_names?.map((author) => (
                  <div
                    key={author}
                    className="flex items-center justify-between px-3 py-2 bg-gray-900/50 rounded-lg"
                  >
                    <span className="text-sm text-gray-300">{author}</span>
                    <button
                      type="button"
                      onClick={() => removeAuthor(author)}
                      className="text-gray-500 hover:text-red-400 transition-colors"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>
            </motion.div>

            {/* Tags */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.25 }}
              className="bg-gradient-to-br from-gray-900/60 to-gray-900/40 rounded-2xl p-6 border border-gray-800/50 backdrop-blur-sm"
            >
              <label className="text-base font-semibold text-gray-200 mb-4 flex items-center gap-2">
                <div className="w-1 h-4 bg-orange-500 rounded-full" />
                Tags
              </label>
              <div className="flex gap-2 mb-3">
                <input
                  type="text"
                  value={newTag}
                  onChange={(e) => setNewTag(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      addTag();
                    }
                  }}
                  className="flex-1 px-3 py-2 bg-gray-900/50 border border-gray-800 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-cyan-600 transition-colors text-sm"
                  placeholder="Add tag"
                />
                <button
                  type="button"
                  onClick={addTag}
                  className="px-3 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg transition-colors"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
              <div className="flex flex-wrap gap-2">
                {Array.isArray(formData.tags) && formData.tags.length > 0 ? (
                  formData.tags.map((tag, index) => (
                    <span
                      key={`${tag}-${index}`}
                      className="px-3 py-1 bg-purple-900/30 text-purple-300 rounded-full text-sm flex items-center gap-2"
                    >
                      {String(tag)}
                      <button
                        type="button"
                        onClick={() => removeTag(tag)}
                        className="text-purple-400 hover:text-red-400 transition-colors"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  ))
                ) : (
                  <span className="text-gray-500 text-sm">No tags added yet</span>
                )}
              </div>
            </motion.div>

            {/* Article Stats */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.28 }}
              className="bg-gradient-to-br from-gray-900/60 to-gray-900/40 rounded-2xl p-6 border border-gray-800/50 backdrop-blur-sm"
            >
              <h3 className="text-base font-semibold text-gray-200 mb-4 flex items-center gap-2">
                <div className="w-1 h-4 bg-yellow-500 rounded-full" />
                Statistics
              </h3>
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-400">Word Count</span>
                  <span className="text-sm font-medium text-white">{wordCount.toLocaleString()}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-400">Reading Time</span>
                  <span className="text-sm font-medium text-white">{Math.max(1, Math.ceil(wordCount / 200))} min</span>
                </div>
                {isEditMode && (
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-400">Article Status</span>
                    <span className={`text-sm font-medium px-2 py-1 rounded-full ${
                      articleStatus === 'draft' 
                        ? 'bg-gray-700 text-gray-300' 
                        : articleStatus === 'pending'
                        ? 'bg-amber-900/30 text-amber-400'
                        : articleStatus === 'published'
                        ? 'bg-green-900/30 text-green-400'
                        : 'bg-red-900/30 text-red-400'
                    }`}>
                      {articleStatus.charAt(0).toUpperCase() + articleStatus.slice(1)}
                    </span>
                  </div>
                )}
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-400">Save Status</span>
                  <span className={`text-sm font-medium ${
                    hasUnsavedChanges ? 'text-yellow-400' : 'text-green-400'
                  }`}>
                    {hasUnsavedChanges ? 'Unsaved changes' : 'All changes saved'}
                  </span>
                </div>
              </div>
            </motion.div>

            {/* Guidelines */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3 }}
              className="bg-gradient-to-br from-blue-900/30 to-cyan-900/20 border border-blue-600/30 rounded-2xl p-6 backdrop-blur-sm shadow-lg shadow-blue-500/5"
            >
              <div className="flex items-start gap-3">
                <Info className="w-5 h-5 text-blue-400 flex-shrink-0 mt-0.5" />
                <div>
                  <h3 className="font-medium text-blue-300 mb-3">Guidelines</h3>
                  <ul className="text-sm text-gray-300 space-y-2 list-disc list-inside">
                    <li>Content must be Sui blockchain related</li>
                    <li>Provide accurate information</li>
                    <li>Include proper references</li>
                    <li>Use clear and concise language</li>
                    <li>Add relevant tags and categories</li>
                  </ul>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function NewArticlePage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-gray-950 flex items-center justify-center">
        <Loader2 className="w-12 h-12 text-cyan-500 animate-spin" />
      </div>
    }>
      <ArticleEditorContent />
    </Suspense>
  );
}