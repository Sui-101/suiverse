'use client';

import { useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, BookOpen, Target, Sparkles } from 'lucide-react';
import type { TopicNode } from '@/types/graph';

interface NodeInfoModalProps {
  node: TopicNode | null;
  isOpen: boolean;
  onClose: () => void;
}

export default function NodeInfoModal({ node, isOpen, onClose }: NodeInfoModalProps) {
  const modalRef = useRef<HTMLDivElement>(null);

  // Handle escape key
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };

    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [isOpen, onClose]);

  // Handle click outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (modalRef.current && !modalRef.current.contains(e.target as Node)) {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }
  }, [isOpen, onClose]);

  if (!node) return null;

  const difficultyColors = {
    1: { bg: 'from-green-500/20 to-emerald-500/20', text: 'text-green-300', label: 'Beginner' },
    2: { bg: 'from-blue-500/20 to-cyan-500/20', text: 'text-blue-300', label: 'Intermediate' },
    3: { bg: 'from-purple-500/20 to-pink-500/20', text: 'text-purple-300', label: 'Advanced' },
    4: { bg: 'from-red-500/20 to-orange-500/20', text: 'text-red-300', label: 'Expert' },
  };

  const difficulty = difficultyColors[node.difficulty as keyof typeof difficultyColors] || difficultyColors[1];

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
        >
          {/* Backdrop */}
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" />

          {/* Modal */}
          <motion.div
            ref={modalRef}
            initial={{ scale: 0.9, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.9, opacity: 0, y: 20 }}
            transition={{ duration: 0.3, type: 'spring', damping: 25 }}
            className="relative w-full max-w-2xl"
          >
            {/* Glassmorphism card */}
            <div className="relative overflow-hidden rounded-2xl bg-white/5 backdrop-blur-xl border border-white/10 shadow-2xl">
              {/* Gradient background */}
              <div className={`absolute inset-0 bg-gradient-to-br ${difficulty.bg} opacity-30`} />
              
              {/* Content */}
              <div className="relative p-8">
                {/* Header */}
                <div className="flex items-start justify-between mb-6">
                  <div className="flex items-center gap-4">
                    <div className="w-16 h-16 rounded-full bg-gradient-to-br from-cyan-400 to-blue-500 flex items-center justify-center shadow-lg">
                      <Sparkles className="w-8 h-8 text-white" />
                    </div>
                    <div>
                      <h2 className="text-3xl font-bold text-white mb-1">{node.title}</h2>
                      <div className="flex items-center gap-3">
                        <span className={`inline-flex items-center gap-1 px-3 py-1 text-xs font-medium ${difficulty.text} bg-white/10 rounded-full`}>
                          <Target className="w-3 h-3" />
                          {difficulty.label}
                        </span>
                      </div>
                    </div>
                  </div>
                  
                  <button
                    onClick={onClose}
                    className="p-2 rounded-lg bg-white/10 hover:bg-white/20 transition-colors"
                    aria-label="Close modal"
                  >
                    <X className="w-5 h-5 text-white" />
                  </button>
                </div>

                {/* Description */}
                <div className="space-y-4 mb-6">
                  <p className="text-lg text-gray-200">{node.shortDesc}</p>
                  {node.longDesc && (
                    <p className="text-gray-300 leading-relaxed whitespace-pre-line">
                      {node.longDesc}
                    </p>
                  )}
                </div>

                {/* Table of Contents */}
                {node.toc && node.toc.length > 0 && (
                  <div className="mb-6">
                    <h3 className="text-xl font-semibold text-white mb-3 flex items-center gap-2">
                      <BookOpen className="w-5 h-5" />
                      Learning Path
                    </h3>
                    <div className="space-y-2">
                      {node.toc.map((item, index) => (
                        <a
                          key={index}
                          href={item.link}
                          className="block p-3 rounded-lg bg-white/5 hover:bg-white/10 transition-colors"
                        >
                          <span className="text-cyan-300">{item.name}</span>
                        </a>
                      ))}
                    </div>
                  </div>
                )}

                {/* Resources (if available from mock data) */}
                {(node as any).resources && (
                  <div className="grid grid-cols-3 gap-4">
                    <div className="text-center p-4 rounded-lg bg-white/5">
                      <div className="text-2xl font-bold text-white">{(node as any).resources.articles || 0}</div>
                      <div className="text-sm text-gray-400">Articles</div>
                    </div>
                    <div className="text-center p-4 rounded-lg bg-white/5">
                      <div className="text-2xl font-bold text-white">{(node as any).resources.videos || 0}</div>
                      <div className="text-sm text-gray-400">Videos</div>
                    </div>
                    <div className="text-center p-4 rounded-lg bg-white/5">
                      <div className="text-2xl font-bold text-white">{(node as any).resources.quizzes || 0}</div>
                      <div className="text-sm text-gray-400">Quizzes</div>
                    </div>
                  </div>
                )}

                {/* Action buttons */}
                <div className="flex gap-4 mt-6">
                  <button className="flex-1 px-6 py-3 bg-gradient-to-r from-cyan-500 to-blue-500 text-white rounded-lg font-semibold hover:from-cyan-600 hover:to-blue-600 transition-all duration-300 shadow-lg">
                    Start Learning
                  </button>
                  <button className="px-6 py-3 bg-white/10 text-white rounded-lg font-semibold hover:bg-white/20 transition-colors">
                    Save for Later
                  </button>
                </div>
              </div>

              {/* Decorative elements */}
              <div className="absolute -top-24 -right-24 w-48 h-48 bg-cyan-500/20 rounded-full filter blur-3xl" />
              <div className="absolute -bottom-24 -left-24 w-48 h-48 bg-blue-500/20 rounded-full filter blur-3xl" />
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}