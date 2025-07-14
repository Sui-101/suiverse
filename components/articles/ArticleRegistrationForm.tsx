'use client';

import { useState, useEffect } from 'react';
import { ArticleRequest } from '@/types/article';
import { CategoryResponse, CategoryType } from '@/types/category';
import { api } from '@/lib/api/client';
import { Link2, Image, Tag, Users, Building, AlertCircle, X } from 'lucide-react';

interface ArticleRegistrationFormProps {
  onSubmit: (data: ArticleRequest) => Promise<void>;
  onCancel: () => void;
  isSubmitting?: boolean;
  initialData?: Partial<ArticleRequest>;
}

export default function ArticleRegistrationForm({
  onSubmit,
  onCancel,
  isSubmitting = false,
  initialData
}: ArticleRegistrationFormProps) {
  const [formData, setFormData] = useState<ArticleRequest>({
    title: initialData?.title || '',
    link: initialData?.link || '',
    description: initialData?.description || '',
    image_url: initialData?.image_url || '',
    author_ids: initialData?.author_ids || [],
    org_id: initialData?.org_id || undefined,
    category_ids: initialData?.category_ids || [],
    tags: initialData?.tags || [],
  });

  const [categories, setCategories] = useState<CategoryResponse[]>([]);
  const [tagInput, setTagInput] = useState('');
  const [error, setError] = useState('');
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    loadCategories();
  }, []);

  const loadCategories = async () => {
    try {
      const response = await api.category.listProjects({ idx: 1, size: 100 });
      const articleCategories = response.items.filter(c => c.type === CategoryType.ARTICLE);
      setCategories(articleCategories);
    } catch (error) {
      console.error('Failed to load categories:', error);
    }
  };

  const validateForm = (): boolean => {
    const errors: Record<string, string> = {};

    if (!formData.title.trim()) {
      errors.title = 'Title is required';
    }

    if (!formData.link.trim()) {
      errors.link = 'Link is required';
    } else {
      try {
        new URL(formData.link);
      } catch {
        errors.link = 'Please enter a valid URL';
      }
    }

    if (formData.image_url && formData.image_url.trim()) {
      try {
        new URL(formData.image_url);
      } catch {
        errors.image_url = 'Please enter a valid image URL';
      }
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

    try {
      await onSubmit(formData);
    } catch (error: any) {
      setError(error.message || 'Failed to submit article');
    }
  };

  const handleAddTag = () => {
    if (tagInput.trim() && !formData.tags.includes(tagInput.trim())) {
      setFormData({
        ...formData,
        tags: [...formData.tags, tagInput.trim()]
      });
      setTagInput('');
    }
  };

  const handleRemoveTag = (tagToRemove: string) => {
    setFormData({
      ...formData,
      tags: formData.tags.filter(tag => tag !== tagToRemove)
    });
  };

  const toggleCategory = (categoryId: number) => {
    setFormData({
      ...formData,
      category_ids: formData.category_ids?.includes(categoryId)
        ? formData.category_ids.filter(id => id !== categoryId)
        : [...(formData.category_ids || []), categoryId]
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Title */}
      <div>
        <label className="block text-sm font-medium text-gray-300 mb-2">
          Article Title <span className="text-red-400">*</span>
        </label>
        <input
          type="text"
          value={formData.title}
          onChange={(e) => setFormData({ ...formData, title: e.target.value })}
          className={`w-full px-4 py-3 bg-gray-800 border rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-blue-500 transition-colors ${
            validationErrors.title ? 'border-red-500' : 'border-gray-700'
          }`}
          placeholder="e.g., Understanding Sui Move: A Comprehensive Guide"
          disabled={isSubmitting}
        />
        {validationErrors.title && (
          <p className="mt-1 text-sm text-red-400">{validationErrors.title}</p>
        )}
      </div>

      {/* Link */}
      <div>
        <label className="block text-sm font-medium text-gray-300 mb-2">
          Article URL <span className="text-red-400">*</span>
        </label>
        <div className="relative">
          <Link2 className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="url"
            value={formData.link}
            onChange={(e) => setFormData({ ...formData, link: e.target.value })}
            className={`w-full pl-12 pr-4 py-3 bg-gray-800 border rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-blue-500 transition-colors ${
              validationErrors.link ? 'border-red-500' : 'border-gray-700'
            }`}
            placeholder="https://medium.com/..."
            disabled={isSubmitting}
          />
        </div>
        {validationErrors.link && (
          <p className="mt-1 text-sm text-red-400">{validationErrors.link}</p>
        )}
      </div>

      {/* Description */}
      <div>
        <label className="block text-sm font-medium text-gray-300 mb-2">
          Description
        </label>
        <textarea
          value={formData.description}
          onChange={(e) => setFormData({ ...formData, description: e.target.value })}
          className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-blue-500 transition-colors"
          placeholder="Brief description of the article..."
          rows={3}
          disabled={isSubmitting}
        />
      </div>

      {/* Image URL */}
      <div>
        <label className="block text-sm font-medium text-gray-300 mb-2">
          Preview Image URL
        </label>
        <div className="relative">
          <Image className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="url"
            value={formData.image_url}
            onChange={(e) => setFormData({ ...formData, image_url: e.target.value })}
            className={`w-full pl-12 pr-4 py-3 bg-gray-800 border rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-blue-500 transition-colors ${
              validationErrors.image_url ? 'border-red-500' : 'border-gray-700'
            }`}
            placeholder="https://example.com/image.jpg"
            disabled={isSubmitting}
          />
        </div>
        {validationErrors.image_url && (
          <p className="mt-1 text-sm text-red-400">{validationErrors.image_url}</p>
        )}
      </div>

      {/* Categories */}
      <div>
        <label className="block text-sm font-medium text-gray-300 mb-2">
          Categories
        </label>
        <div className="flex flex-wrap gap-2">
          {categories.map((category) => (
            <button
              key={category.category_id}
              type="button"
              onClick={() => toggleCategory(category.category_id)}
              disabled={isSubmitting}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                formData.category_ids?.includes(category.category_id)
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
              }`}
            >
              {category.name}
            </button>
          ))}
        </div>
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
            onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddTag())}
            className="flex-1 px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-blue-500"
            placeholder="Add a tag..."
            disabled={isSubmitting}
          />
          <button
            type="button"
            onClick={handleAddTag}
            disabled={isSubmitting || !tagInput.trim()}
            className="px-4 py-2 bg-gray-700 hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-lg transition-colors"
          >
            Add
          </button>
        </div>
        <div className="flex flex-wrap gap-2">
          {formData.tags.map((tag) => (
            <span
              key={tag}
              className="inline-flex items-center gap-1 px-3 py-1 bg-gray-700 text-gray-300 rounded-full text-sm"
            >
              {tag}
              <button
                type="button"
                onClick={() => handleRemoveTag(tag)}
                disabled={isSubmitting}
                className="hover:text-white"
              >
                <X className="w-3 h-3" />
              </button>
            </span>
          ))}
        </div>
      </div>

      {/* Error Message */}
      {error && (
        <div className="flex items-center gap-2 p-4 bg-red-900/20 border border-red-700 rounded-lg">
          <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0" />
          <p className="text-red-400">{error}</p>
        </div>
      )}

      {/* Actions */}
      <div className="flex gap-3 pt-4">
        <button
          type="button"
          onClick={onCancel}
          disabled={isSubmitting}
          className="flex-1 py-3 bg-gray-700 hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-lg transition-colors font-medium"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={isSubmitting}
          className="flex-1 py-3 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-lg transition-colors font-medium"
        >
          {isSubmitting ? 'Submitting...' : 'Submit Article'}
        </button>
      </div>
    </form>
  );
}