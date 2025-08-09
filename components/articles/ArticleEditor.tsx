'use client';

import { useState, useEffect, useRef } from 'react';
import { ArticleRequest } from '@/types/article';
import { CategoryResponse } from '@/types/category';
import { categoriesApi, articlesApi } from '@/src/infrastructure/api';
import { DtoArticleUpdateRequestV2, DtoArticleRequest } from '@/src/infrastructure/api/generated/models';
import { Link2, BookOpen, AlertCircle, X, Plus, Eye, EyeOff, Bold, Italic, Link, ListOrdered, ListChecks, Quote, Code, Image as ImageIcon, Heading1, Heading2, Heading3, Save, Send, Clock } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import ImageUpload from '@/components/ImageUpload';
import { toast } from '@/src/presentation/utils/toast';
import { decodeHtmlEntities } from '@/src/presentation/utils/htmlDecoder';

interface ArticleEditorProps {
  onSubmit?: (data: any) => Promise<void>;
  onCancel: () => void;
  isSubmitting?: boolean;
  initialData?: Partial<ArticleRequest>;
  autoSave?: boolean;
  onAuthError?: () => void;
}

// Removed language selection - not used by backend API

export default function ArticleEditor({
  onSubmit,
  onCancel,
  isSubmitting = false,
  initialData,
  autoSave = true,
  onAuthError
}: ArticleEditorProps) {
  const [formData, setFormData] = useState({
    title: decodeHtmlEntities(initialData?.title) || '',
    type: 'external' as 'external' | 'original',
    link: initialData?.link || '',
    description: decodeHtmlEntities(initialData?.description) || '',
    content: decodeHtmlEntities(''),
    image_id: undefined as string | undefined,
    category_ids: initialData?.category_ids || [],
    author_names: [] as string[],
    tags: initialData?.tags?.map(tag => decodeHtmlEntities(tag)) || [],
  });

  const [draftId, setDraftId] = useState<number | null>(null);
  const [articleStatus, setArticleStatus] = useState<'draft' | 'pending' | 'published'>('draft');
  const [lastSaved, setLastSaved] = useState<Date | null>(null);
  const [autoSaveLoading, setAutoSaveLoading] = useState(false);
  const [userHasInteracted, setUserHasInteracted] = useState(false);
  const [isExistingArticle, setIsExistingArticle] = useState(false);

  const [categories, setCategories] = useState<CategoryResponse[]>([]);
  const [authorInput, setAuthorInput] = useState('');
  const [tagInput, setTagInput] = useState('');
  const [error, setError] = useState('');
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [showPreview, setShowPreview] = useState(false);
  const contentRef = useRef<HTMLTextAreaElement>(null);
  const autoSaveTimerRef = useRef<NodeJS.Timeout | null>(null);
  const isInitialMount = useRef(true);

  useEffect(() => {
    loadCategories();
    // Load existing article data if initialData has an ID
    if (initialData && 'id' in initialData && initialData.id) {
      setDraftId(initialData.id as number);
      setIsExistingArticle(true);
      if ('status' in initialData) {
        setArticleStatus(initialData.status as any || 'draft');
      }
    }
  }, []);

  // Auto-save functionality
  useEffect(() => {
    if (!autoSave) return;
    
    // Skip auto-save on initial mount
    if (isInitialMount.current) {
      isInitialMount.current = false;
      return;
    }

    // Only auto-save if user has actually interacted with the form
    // OR if this is an existing article being edited
    if (!userHasInteracted && !isExistingArticle) {
      return;
    }

    // Clear existing timer
    if (autoSaveTimerRef.current) {
      clearTimeout(autoSaveTimerRef.current);
    }

    // Set new timer for auto-save after 2 seconds of inactivity
    autoSaveTimerRef.current = setTimeout(() => {
      // Only save if there's meaningful content
      const hasMeaningfulContent = 
        (formData.title && formData.title.length > 2) || 
        (formData.content && formData.content.length > 10) || 
        (formData.link && formData.link.length > 5);
      
      if (hasMeaningfulContent) {
        saveDraft();
      }
    }, 2000);

    return () => {
      if (autoSaveTimerRef.current) {
        clearTimeout(autoSaveTimerRef.current);
      }
    };
  }, [formData, autoSave]);

  // Removed read time calculation - not used by backend

  // Track user interaction with the form
  const handleUserInteraction = () => {
    if (!userHasInteracted) {
      setUserHasInteracted(true);
    }
  };

  // Helper to update form data with interaction tracking
  const updateFormData = (updates: Partial<typeof formData>) => {
    handleUserInteraction();
    setFormData(prev => ({ ...prev, ...updates }));
  };

  const loadCategories = async () => {
    try {
      const response = await categoriesApi.v1CategoriesArticlesGet();
      const categoriesData = response?.data?.data as CategoryResponse[] || [];
      setCategories(Array.isArray(categoriesData) ? categoriesData : []);
    } catch (error) {
      console.error('Failed to load categories:', error);
    }
  };

  const saveDraft = async () => {
    console.log('saveDraft called', { draftId, formData, autoSaveLoading, userHasInteracted });
    
    // Don't save if already saving
    if (autoSaveLoading) return;
    
    // Don't create new draft unless user has actually interacted
    if (!draftId && !userHasInteracted && !isExistingArticle) {
      console.log('Skipping save - user has not interacted yet');
      return;
    }
    
    // Require minimal content to save
    const hasMinimalContent = formData.title || formData.content || formData.link;
    if (!hasMinimalContent) return;

    setAutoSaveLoading(true);
    try {
      if (draftId) {
        console.log('Updating existing draft:', draftId);
        // Update existing draft using PUT
        const updateData: DtoArticleUpdateRequestV2 = {};

        // Add all available fields from the form
        if (formData.title?.trim()) updateData.title = formData.title;
        if (formData.description?.trim()) updateData.description = formData.description;
        if (formData.link?.trim()) {
          updateData.link = formData.link;
          updateData.external_url = formData.link; // Also set external_url
        }
        if (formData.content?.trim()) updateData.content = formData.content;
        if (formData.category_ids.length > 0) {
          updateData.category_ids = formData.category_ids;
        }
        if (formData.author_names.length > 0) updateData.author_names = formData.author_names;
        if (formData.tags.length > 0) updateData.tags = formData.tags;
        if (formData.image_id) {
          const imageId = parseInt(formData.image_id);
          updateData.image_id = imageId;
          updateData.thumbnail_image_id = imageId; // Also set thumbnail
        }
        
        // Generate slug from title if not already set
        if (formData.title?.trim() && !updateData.slug) {
          updateData.slug = formData.title
            .toLowerCase()
            .trim()
            .replace(/[^a-z0-9\s-]/g, '')
            .replace(/\s+/g, '-')
            .replace(/-+/g, '-');
        }
        
        await articlesApi.v1ArticlesIdPut({ 
          id: draftId,
          request: updateData
        });
      } else {
        // Create new draft using POST
        const createData: DtoArticleRequest = {
          title: formData.title || 'Untitled Draft',
          type: formData.type as any,
        };

        // Add optional fields
        if (formData.description?.trim()) createData.description = formData.description;
        if (formData.link?.trim()) createData.link = formData.link;
        if (formData.content?.trim()) createData.content = formData.content;
        if (formData.category_ids.length > 0) {
          createData.category_ids = formData.category_ids;
        }
        if (formData.author_names.length > 0) createData.author_names = formData.author_names;
        if (formData.tags.length > 0) createData.tags = formData.tags;
        if (formData.image_id) createData.image_id = parseInt(formData.image_id);

        const response = await articlesApi.v1ArticlesPost({ 
          request: createData 
        });
        if (response?.data?.data?.id) {
          setDraftId(response.data.data.id);
          setArticleStatus('draft');
        }
      }

      setLastSaved(new Date());
      setError(''); // Clear any previous errors
    } catch (error: any) {
      console.error('Failed to auto-save draft:', error);
      
      // Handle specific error cases
      if (error.response?.status === 403) {
        setError('You are not authorized to save articles. Please log in again.');
        // Optionally disable auto-save on auth errors
        if (autoSaveTimerRef.current) {
          clearTimeout(autoSaveTimerRef.current);
        }
        // Call onAuthError callback if provided
        if (onAuthError) {
          onAuthError();
        }
      } else if (error.response?.status === 401) {
        setError('Your session has expired. Please log in again.');
        if (autoSaveTimerRef.current) {
          clearTimeout(autoSaveTimerRef.current);
        }
        // Call onAuthError callback if provided
        if (onAuthError) {
          onAuthError();
        }
      } else {
        // For other errors, just log them but don't show to user during auto-save
        console.error('Auto-save error:', error.response?.data?.message || error.message);
      }
    } finally {
      setAutoSaveLoading(false);
    }
  };

  const submitForReview = async () => {
    if (!draftId) {
      await saveDraft();
    }

    if (!draftId) {
      setError('Please save the draft first');
      return;
    }

    try {
      // Use the status patch endpoint to update status to pending
      await articlesApi.v1ArticlesIdStatusPatch({ 
        id: draftId,
        status: 'pending' as any // Status will be validated by the API
      });
      
      setArticleStatus('pending');
      toast.success('Article submitted for review!');
      
      // Call onSubmit if provided
      if (onSubmit) {
        await onSubmit({ ...formData, status: 'pending' });
      }
    } catch (error: any) {
      setError(error.message || 'Failed to submit for review');
      toast.error('Failed to submit article for review');
    }
  };

  const validateForm = (): boolean => {
    const errors: Record<string, string> = {};

    if (!formData.title.trim()) {
      errors.title = 'Title is required';
    } else if (formData.title.length > 200) {
      errors.title = 'Title must be less than 200 characters';
    }

    if (formData.type === 'external' && !formData.link.trim()) {
      errors.link = 'Link is required for external articles';
    } else if (formData.link && formData.link.trim()) {
      try {
        new URL(formData.link);
      } catch {
        errors.link = 'Please enter a valid URL';
      }
    }

    if (formData.type === 'original' && !formData.content.trim()) {
      errors.content = 'Content is required for original articles';
    }

    if (formData.category_ids.length === 0) {
      errors.category = 'Please select at least one category';
    }

    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!validateForm()) {
      return;
    }

    // If autoSave is enabled, save as draft first then submit for review
    if (autoSave) {
      await saveDraft();
      await submitForReview();
    } else if (onSubmit) {
      // Legacy behavior for when onSubmit is provided
      try {
        const submitData: DtoArticleRequest = {
          title: formData.title,
          type: formData.type as any,
        };

        // Add optional fields only if they have values
        if (formData.description?.trim()) {
          submitData.description = formData.description;
        }
        if (formData.link?.trim()) {
          submitData.link = formData.link;
        }
        if (formData.content?.trim()) {
          submitData.content = formData.content;
        }
        if (formData.category_ids.length > 0) {
          submitData.category_ids = formData.category_ids;
        }
        if (formData.author_names.length > 0) {
          submitData.author_names = formData.author_names;
        }
        if (formData.tags.length > 0) {
          submitData.tags = formData.tags;
        }
        if (formData.image_id) {
          submitData.image_id = parseInt(formData.image_id);
        }

        await onSubmit(submitData);
      } catch (error: any) {
        setError(error.message || 'Failed to submit article');
      }
    }
  };

  const insertMarkdown = (prefix: string, suffix: string = '') => {
    if (!contentRef.current) return;
    
    const textarea = contentRef.current;
    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const selectedText = textarea.value.substring(start, end);
    const replacement = prefix + selectedText + suffix;
    
    const newValue = textarea.value.substring(0, start) + replacement + textarea.value.substring(end);
    setFormData({ ...formData, content: newValue });
    
    // Reset cursor position
    setTimeout(() => {
      textarea.focus();
      textarea.setSelectionRange(start + prefix.length, start + prefix.length + selectedText.length);
    }, 0);
  };

  const handleAddAuthor = () => {
    const trimmedAuthor = authorInput.trim();
    if (trimmedAuthor && !formData.author_names.includes(trimmedAuthor)) {
      setFormData({
        ...formData,
        author_names: [...formData.author_names, trimmedAuthor]
      });
      setAuthorInput('');
    }
  };

  const handleAddTag = () => {
    const trimmedTag = tagInput.trim().toLowerCase();
    if (trimmedTag && !formData.tags.includes(trimmedTag)) {
      setFormData({
        ...formData,
        tags: [...formData.tags, trimmedTag]
      });
      setTagInput('');
    }
  };

  const renderMarkdownPreview = (content: string) => {
    // Basic markdown rendering for preview
    return content
      .split('\n\n')
      .map((paragraph, i) => {
        let html = paragraph
          .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
          .replace(/\*(.*?)\*/g, '<em>$1</em>')
          .replace(/`(.*?)`/g, '<code>$1</code>')
          .replace(/^# (.*)/gm, '<h1>$1</h1>')
          .replace(/^## (.*)/gm, '<h2>$1</h2>')
          .replace(/^### (.*)/gm, '<h3>$1</h3>')
          .replace(/^\* (.*)/gm, '<li>$1</li>')
          .replace(/^\d+\. (.*)/gm, '<li>$1</li>')
          .replace(/^> (.*)/gm, '<blockquote>$1</blockquote>');

        return (
          <div 
            key={i} 
            className="mb-4 prose prose-invert max-w-none"
            dangerouslySetInnerHTML={{ __html: html }}
          />
        );
      });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Status Bar */}
      {autoSave && (
        <div className="flex items-center justify-between p-4 bg-gray-800 rounded-lg border border-gray-700">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <span className="text-sm text-gray-400">Status:</span>
              <span className={`text-sm font-medium px-2 py-1 rounded ${
                articleStatus === 'draft' ? 'bg-gray-700 text-gray-300' :
                articleStatus === 'pending' ? 'bg-yellow-700 text-yellow-300' :
                'bg-green-700 text-green-300'
              }`}>
                {articleStatus.charAt(0).toUpperCase() + articleStatus.slice(1)}
              </span>
            </div>
            {draftId && (
              <div className="flex items-center gap-2 text-sm text-gray-400">
                <span>Draft ID: #{draftId}</span>
              </div>
            )}
          </div>
          
          <div className="flex items-center gap-4">
            {autoSaveLoading && (
              <div className="flex items-center gap-2 text-sm text-cyan-400">
                <div className="animate-spin rounded-full h-3 w-3 border-b-2 border-cyan-400" />
                <span>Saving...</span>
              </div>
            )}
            {lastSaved && !autoSaveLoading && (
              <div className="flex items-center gap-2 text-sm text-gray-400">
                <Clock className="w-4 h-4" />
                <span>Saved {lastSaved.toLocaleTimeString()}</span>
              </div>
            )}
            {articleStatus === 'draft' && draftId && (
              <button
                type="button"
                onClick={saveDraft}
                disabled={autoSaveLoading}
                className="flex items-center gap-2 px-3 py-1.5 bg-gray-700 hover:bg-gray-600 text-white rounded transition-colors text-sm"
              >
                <Save className="w-4 h-4" />
                Save Draft
              </button>
            )}
          </div>
        </div>
      )}

      {/* Article Type Selection */}
      <div>
        <label className="block text-sm font-medium text-gray-300 mb-3">
          Article Type <span className="text-red-400">*</span>
        </label>
        <div className="grid grid-cols-2 gap-4">
          <motion.button
            whileTap={{ scale: 0.98 }}
            type="button"
            onClick={() => updateFormData({ type: 'external' })}
            className={`relative p-6 rounded-xl border-2 transition-all ${
              formData.type === 'external'
                ? 'border-cyan-500 bg-cyan-500/10 text-cyan-300'
                : 'border-gray-700 hover:border-gray-600 text-gray-400 hover:text-gray-300'
            }`}
          >
            <Link2 className="w-8 h-8 mb-3 mx-auto" />
            <div className="font-semibold text-lg">External Article</div>
            <div className="text-sm mt-2 opacity-80">Share content from other platforms</div>
            {formData.type === 'external' && (
              <motion.div
                layoutId="type-indicator"
                className="absolute inset-0 border-2 border-cyan-500 rounded-xl pointer-events-none"
                transition={{ type: "spring", stiffness: 500, damping: 30 }}
              />
            )}
          </motion.button>
          
          <motion.button
            whileTap={{ scale: 0.98 }}
            type="button"
            onClick={() => updateFormData({ type: 'original' })}
            className={`relative p-6 rounded-xl border-2 transition-all ${
              formData.type === 'original'
                ? 'border-cyan-500 bg-cyan-500/10 text-cyan-300'
                : 'border-gray-700 hover:border-gray-600 text-gray-400 hover:text-gray-300'
            }`}
          >
            <BookOpen className="w-8 h-8 mb-3 mx-auto" />
            <div className="font-semibold text-lg">Original Article</div>
            <div className="text-sm mt-2 opacity-80">Write your own content</div>
            {formData.type === 'original' && (
              <motion.div
                layoutId="type-indicator"
                className="absolute inset-0 border-2 border-cyan-500 rounded-xl pointer-events-none"
                transition={{ type: "spring", stiffness: 500, damping: 30 }}
              />
            )}
          </motion.button>
        </div>
      </div>

      {/* Title */}
      <div>
        <label className="block text-sm font-medium text-gray-300 mb-2">
          Article Title <span className="text-red-400">*</span>
        </label>
        <input
          type="text"
          value={formData.title}
          onChange={(e) => updateFormData({ title: e.target.value })}
          className={`w-full px-4 py-3 bg-gray-800 border rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500/50 transition-all ${
            validationErrors.title ? 'border-red-500' : 'border-gray-700'
          }`}
          placeholder="e.g., Understanding Sui Move: A Comprehensive Guide"
          disabled={isSubmitting}
          maxLength={200}
        />
        <div className="mt-1 flex justify-between">
          {validationErrors.title ? (
            <p className="text-sm text-red-400">{validationErrors.title}</p>
          ) : (
            <span />
          )}
          <span className="text-xs text-gray-500">{formData.title.length}/200</span>
        </div>
      </div>

      {/* Removed Language Selection - not used by backend */}

      {/* Link (for external articles) */}
      <AnimatePresence>
        {formData.type === 'external' && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
          >
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Article URL <span className="text-red-400">*</span>
            </label>
            <div className="relative">
              <Link2 className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="url"
                value={formData.link}
                onChange={(e) => updateFormData({ link: e.target.value })}
                className={`w-full pl-12 pr-4 py-3 bg-gray-800 border rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500/50 transition-all ${
                  validationErrors.link ? 'border-red-500' : 'border-gray-700'
                }`}
                placeholder="https://medium.com/..."
                disabled={isSubmitting}
              />
            </div>
            {validationErrors.link && (
              <p className="mt-1 text-sm text-red-400">{validationErrors.link}</p>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Content (for original articles) */}
      <AnimatePresence>
        {formData.type === 'original' && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="space-y-3"
          >
            <div className="flex items-center justify-between">
              <label className="block text-sm font-medium text-gray-300">
                Article Content <span className="text-red-400">*</span>
              </label>
              <button
                type="button"
                onClick={() => setShowPreview(!showPreview)}
                className="flex items-center gap-2 px-3 py-1.5 text-sm bg-gray-800 hover:bg-gray-700 rounded-lg transition-colors"
              >
                {showPreview ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                {showPreview ? 'Hide Preview' : 'Show Preview'}
              </button>
            </div>

            {/* Markdown Toolbar */}
            <div className="flex items-center gap-1 p-2 bg-gray-800 rounded-lg border border-gray-700">
              <button
                type="button"
                onClick={() => insertMarkdown('**', '**')}
                className="p-2 hover:bg-gray-700 rounded transition-colors"
                title="Bold"
              >
                <Bold className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => insertMarkdown('*', '*')}
                className="p-2 hover:bg-gray-700 rounded transition-colors"
                title="Italic"
              >
                <Italic className="w-4 h-4" />
              </button>
              <div className="w-px h-6 bg-gray-700 mx-1" />
              <button
                type="button"
                onClick={() => insertMarkdown('# ')}
                className="p-2 hover:bg-gray-700 rounded transition-colors"
                title="Heading 1"
              >
                <Heading1 className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => insertMarkdown('## ')}
                className="p-2 hover:bg-gray-700 rounded transition-colors"
                title="Heading 2"
              >
                <Heading2 className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => insertMarkdown('### ')}
                className="p-2 hover:bg-gray-700 rounded transition-colors"
                title="Heading 3"
              >
                <Heading3 className="w-4 h-4" />
              </button>
              <div className="w-px h-6 bg-gray-700 mx-1" />
              <button
                type="button"
                onClick={() => insertMarkdown('[', '](url)')}
                className="p-2 hover:bg-gray-700 rounded transition-colors"
                title="Link"
              >
                <Link className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => insertMarkdown('![alt text](', ')')}
                className="p-2 hover:bg-gray-700 rounded transition-colors"
                title="Image"
              >
                <ImageIcon className="w-4 h-4" />
              </button>
              <div className="w-px h-6 bg-gray-700 mx-1" />
              <button
                type="button"
                onClick={() => insertMarkdown('* ')}
                className="p-2 hover:bg-gray-700 rounded transition-colors"
                title="Bullet List"
              >
                <ListChecks className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => insertMarkdown('1. ')}
                className="p-2 hover:bg-gray-700 rounded transition-colors"
                title="Numbered List"
              >
                <ListOrdered className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => insertMarkdown('> ')}
                className="p-2 hover:bg-gray-700 rounded transition-colors"
                title="Quote"
              >
                <Quote className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => insertMarkdown('`', '`')}
                className="p-2 hover:bg-gray-700 rounded transition-colors"
                title="Inline Code"
              >
                <Code className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <div>
                <textarea
                  ref={contentRef}
                  value={formData.content}
                  onChange={(e) => updateFormData({ content: e.target.value })}
                  className={`w-full px-4 py-3 bg-gray-800 border rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500/50 transition-all font-mono text-sm ${
                    validationErrors.content ? 'border-red-500' : 'border-gray-700'
                  }`}
                  placeholder="Write your article content in Markdown format..."
                  rows={15}
                  disabled={isSubmitting}
                />
                {validationErrors.content && (
                  <p className="mt-1 text-sm text-red-400">{validationErrors.content}</p>
                )}
              </div>
              
              {showPreview && (
                <div className="bg-gray-800 border border-gray-700 rounded-lg p-4 overflow-y-auto max-h-[400px]">
                  <div className="text-sm text-gray-300">
                    {formData.content ? renderMarkdownPreview(formData.content) : (
                      <p className="text-gray-500 italic">Preview will appear here...</p>
                    )}
                  </div>
                </div>
              )}
            </div>

            <p className="text-xs text-gray-500">
              {/* Removed estimated read time display */}
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Description */}
      <div>
        <label className="block text-sm font-medium text-gray-300 mb-2">
          Description
        </label>
        <textarea
          value={formData.description}
          onChange={(e) => updateFormData({ description: e.target.value })}
          className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500/50 transition-all"
          placeholder="Brief description of the article..."
          rows={3}
          disabled={isSubmitting}
        />
      </div>

      {/* Removed SEO Description - not used by backend */}

      {/* Categories */}
      <div>
        <label className="block text-sm font-medium text-gray-300 mb-2">
          Categories <span className="text-red-400">*</span>
          <span className="ml-2 text-xs text-gray-500">(Select multiple)</span>
        </label>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
          {categories.map((category) => (
            <motion.button
              key={category.id}
              whileTap={{ scale: 0.95 }}
              type="button"
              onClick={() => {
                const currentIds = formData.category_ids;
                const isSelected = currentIds.includes(category.id);
                updateFormData({ 
                  category_ids: isSelected 
                    ? currentIds.filter(id => id !== category.id)
                    : [...currentIds, category.id]
                });
              }}
              disabled={isSubmitting}
              className={`px-4 py-2.5 rounded-lg text-sm font-medium transition-all ${
                formData.category_ids.includes(category.id)
                  ? 'bg-cyan-600 text-white ring-2 ring-cyan-500 ring-offset-2 ring-offset-gray-900'
                  : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
              }`}
            >
              {category.name}
            </motion.button>
          ))}
        </div>
        {validationErrors.category && (
          <p className="mt-2 text-sm text-red-400">{validationErrors.category}</p>
        )}
      </div>

      {/* Tags */}
      <div>
        <label className="block text-sm font-medium text-gray-300 mb-2">
          Tags
        </label>
        <div className="flex gap-2 mb-2">
          <input
            type="text"
            value={tagInput}
            onChange={(e) => setTagInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddTag())}
            className="flex-1 px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500/50"
            placeholder="Add a tag..."
            disabled={isSubmitting}
          />
          <motion.button
            whileTap={{ scale: 0.95 }}
            type="button"
            onClick={handleAddTag}
            disabled={isSubmitting || !tagInput.trim()}
            className="px-4 py-2 bg-gray-700 hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-lg transition-colors"
          >
            <Plus className="w-4 h-4" />
          </motion.button>
        </div>
        <div className="flex flex-wrap gap-2">
          {formData.tags.map((tag) => (
            <motion.span
              key={tag}
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0 }}
              className="inline-flex items-center gap-1 px-3 py-1 bg-cyan-900/30 text-cyan-300 rounded-full text-sm border border-cyan-700/50"
            >
              #{tag}
              <button
                type="button"
                onClick={() => setFormData({
                  ...formData,
                  tags: formData.tags.filter(t => t !== tag)
                })}
                disabled={isSubmitting}
                className="hover:text-cyan-100 transition-colors"
              >
                <X className="w-3 h-3" />
              </button>
            </motion.span>
          ))}
        </div>
      </div>

      {/* Image Upload */}
      <div>
        <label className="block text-sm font-medium text-gray-300 mb-2">
          Featured Image
        </label>
        <ImageUpload
          imagePreview={imagePreview}
          imageId={formData.image_id}
          onFileChange={(file, preview, id) => {
            setImagePreview(preview);
            setFormData({ ...formData, image_id: id || undefined });
          }}
          disabled={isSubmitting}
        />
        {/* Removed image alt text field - not used by backend */}
      </div>

      {/* Authors */}
      <div>
        <label className="block text-sm font-medium text-gray-300 mb-2">
          Authors (Twitter Usernames)
        </label>
        <div className="flex gap-2 mb-2">
          <input
            type="text"
            value={authorInput}
            onChange={(e) => setAuthorInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddAuthor())}
            className="flex-1 px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500/50"
            placeholder="@username"
            disabled={isSubmitting}
          />
          <motion.button
            whileTap={{ scale: 0.95 }}
            type="button"
            onClick={handleAddAuthor}
            disabled={isSubmitting || !authorInput.trim()}
            className="px-4 py-2 bg-gray-700 hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-lg transition-colors"
          >
            <Plus className="w-4 h-4" />
          </motion.button>
        </div>
        <div className="flex flex-wrap gap-2">
          {formData.author_names.map((author) => (
            <motion.span
              key={author}
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0 }}
              className="inline-flex items-center gap-1 px-3 py-1 bg-gray-700 text-gray-300 rounded-full text-sm"
            >
              @{author}
              <button
                type="button"
                onClick={() => setFormData({
                  ...formData,
                  author_names: formData.author_names.filter(a => a !== author)
                })}
                disabled={isSubmitting}
                className="hover:text-white transition-colors"
              >
                <X className="w-3 h-3" />
              </button>
            </motion.span>
          ))}
        </div>
      </div>

      {/* Error Message */}
      {error && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center gap-2 p-4 bg-red-900/20 border border-red-700 rounded-lg"
        >
          <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0" />
          <p className="text-red-400">{error}</p>
        </motion.div>
      )}

      {/* Actions */}
      <div className="flex gap-3 pt-4">
        <button
          type="button"
          onClick={onCancel}
          disabled={isSubmitting || autoSaveLoading}
          className="flex-1 py-3 bg-gray-700 hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-lg transition-colors font-medium"
        >
          Cancel
        </button>
        
        {autoSave ? (
          <>
            {articleStatus === 'draft' && (
              <button
                type="submit"
                disabled={isSubmitting || autoSaveLoading || articleStatus !== 'draft'}
                className="flex-1 py-3 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-lg transition-all font-medium shadow-lg hover:shadow-cyan-500/25 flex items-center justify-center gap-2"
              >
                <Send className="w-4 h-4" />
                {isSubmitting ? 'Submitting for Review...' : 'Submit for Review'}
              </button>
            )}
            {articleStatus === 'pending' && (
              <div className="flex-1 py-3 bg-yellow-700/50 text-yellow-300 rounded-lg font-medium text-center">
                <div className="flex items-center justify-center gap-2">
                  <Clock className="w-4 h-4" />
                  Pending Review
                </div>
              </div>
            )}
          </>
        ) : (
          <button
            type="submit"
            disabled={isSubmitting}
            className="flex-1 py-3 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-lg transition-all font-medium shadow-lg hover:shadow-cyan-500/25"
          >
            {isSubmitting ? 'Submitting...' : 'Submit Article'}
          </button>
        )}
      </div>
    </form>
  );
}