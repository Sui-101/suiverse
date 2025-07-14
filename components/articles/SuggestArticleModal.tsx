'use client';

import { useState } from 'react';
import { X } from 'lucide-react';
import { createPortal } from 'react-dom';
import ArticleRegistrationForm from './ArticleRegistrationForm';
import { motion, AnimatePresence } from 'framer-motion';
import { useToast } from '@/components/toast';
import { api } from '@/lib/api/client';
import { ArticleRequest } from '@/types/article';

interface SuggestArticleModalProps {
  onClose: () => void;
  onSuccess: () => void;
}

export default function SuggestArticleModal({ onClose, onSuccess }: SuggestArticleModalProps) {
  const [loading, setLoading] = useState(false);
  const { showToast } = useToast();

  const handleSubmit = async (articleData: ArticleRequest) => {
    setLoading(true);
    
    try {
      await api.article.create(articleData);
      showToast('Article submitted successfully! It will be reviewed by our team.', 'success');
      onSuccess();
    } catch (error: any) {
      showToast(error.message || 'Failed to submit article', 'error');
      throw error; // Re-throw to let ArticleRegistrationForm handle it
    } finally {
      setLoading(false);
    }
  };

  // Render modal using portal
  if (typeof window === 'undefined') return null;

  return createPortal(
    <AnimatePresence>
      <div className="fixed inset-0 z-50 overflow-y-auto">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-black/60 backdrop-blur-sm"
        />

        {/* Modal */}
        <div className="flex min-h-full items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-3xl bg-gray-900 rounded-xl shadow-2xl overflow-hidden"
          >
            {/* Header */}
            <div className="sticky top-0 z-10 bg-gray-900/95 backdrop-blur-sm border-b border-gray-800 px-6 py-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-2xl font-bold text-white">Suggest an Article</h2>
                  <p className="text-sm text-gray-400 mt-1">
                    Share valuable content with the Sui community
                  </p>
                </div>
                <button
                  onClick={onClose}
                  className="p-2 hover:bg-gray-800 rounded-lg transition-colors"
                  disabled={loading}
                >
                  <X className="w-5 h-5 text-gray-400 hover:text-white" />
                </button>
              </div>
            </div>

            {/* Content */}
            <div className="p-6">
              <div className="mb-6 bg-blue-900/20 border border-blue-700/50 rounded-lg p-4">
                <h3 className="text-sm font-medium text-blue-400 mb-2">Guidelines for Article Submission</h3>
                <ul className="text-sm text-gray-300 space-y-1 list-disc list-inside">
                  <li>Ensure the content is relevant to Sui blockchain ecosystem</li>
                  <li>Provide accurate and up-to-date information</li>
                  <li>Include proper attribution to original authors</li>
                  <li>Articles will be reviewed before publication</li>
                </ul>
              </div>

              {/* Article Registration Form */}
              <ArticleRegistrationForm
                onSubmit={handleSubmit}
                onCancel={onClose}
                isSubmitting={loading}
              />
            </div>
          </motion.div>
        </div>
      </div>
    </AnimatePresence>,
    document.body
  );
}