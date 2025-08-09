'use client';

import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { BookOpen, Target, Sparkles, ArrowRight } from 'lucide-react';
import type { TopicNode } from '@/types/graph';
import { Html } from '@react-three/drei';

interface NodeInfoTooltipProps {
  node: TopicNode | null;
  isOpen: boolean;
  position: [number, number, number] | null;
  onClose: () => void;
}

export default function NodeInfoTooltip({ node, isOpen, position, onClose }: NodeInfoTooltipProps) {
  if (!node || !position || !isOpen) return null;

  const difficultyColors = {
    1: { bg: 'from-green-500/20 to-emerald-500/20', text: 'text-green-300', label: 'Beginner' },
    2: { bg: 'from-blue-500/20 to-cyan-500/20', text: 'text-blue-300', label: 'Intermediate' },
    3: { bg: 'from-purple-500/20 to-pink-500/20', text: 'text-purple-300', label: 'Advanced' },
    4: { bg: 'from-red-500/20 to-orange-500/20', text: 'text-red-300', label: 'Expert' },
  };

  const difficulty = difficultyColors[node.difficulty as keyof typeof difficultyColors] || difficultyColors[1];

  return (
    <Html
      position={[position[0] + 2.5, position[1] + 1, position[2]]}
      distanceFactor={10}
      style={{ pointerEvents: 'auto' }}
      center
    >
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8, x: -20 }}
            animate={{ opacity: 1, scale: 1, x: 0 }}
            exit={{ opacity: 0, scale: 0.8, x: -20 }}
            transition={{ duration: 0.2 }}
            className="relative"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Tooltip card */}
            <div className="relative w-80 overflow-hidden rounded-xl bg-black/80 backdrop-blur-md border border-cyan-500/30 shadow-2xl">
              {/* Gradient background */}
              <div className={`absolute inset-0 bg-gradient-to-br ${difficulty.bg} opacity-20`} />
              
              {/* Content */}
              <div className="relative p-6">
                {/* Header */}
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <h3 className="text-xl font-bold text-white mb-1">{node.title}</h3>
                    <span className={`inline-flex items-center gap-1 px-2 py-0.5 text-xs font-medium ${difficulty.text} bg-white/10 rounded-full`}>
                      <Target className="w-3 h-3" />
                      {difficulty.label}
                    </span>
                  </div>
                  <div className="w-12 h-12 rounded-full bg-gradient-to-br from-cyan-400 to-blue-500 flex items-center justify-center shadow-lg flex-shrink-0">
                    <Sparkles className="w-6 h-6 text-white" />
                  </div>
                </div>

                {/* Description */}
                <p className="text-sm text-gray-300 mb-4 line-clamp-3">
                  {node.shortDesc}
                </p>

                {/* Resources */}
                {(node as any).resources && (
                  <div className="grid grid-cols-3 gap-2 mb-4">
                    <div className="text-center p-2 rounded bg-white/5">
                      <div className="text-lg font-bold text-white">{(node as any).resources.articles || 0}</div>
                      <div className="text-xs text-gray-400">Articles</div>
                    </div>
                    <div className="text-center p-2 rounded bg-white/5">
                      <div className="text-lg font-bold text-white">{(node as any).resources.videos || 0}</div>
                      <div className="text-xs text-gray-400">Videos</div>
                    </div>
                    <div className="text-center p-2 rounded bg-white/5">
                      <div className="text-lg font-bold text-white">{(node as any).resources.quizzes || 0}</div>
                      <div className="text-xs text-gray-400">Quizzes</div>
                    </div>
                  </div>
                )}

                {/* Action button */}
                <button className="w-full px-4 py-2 bg-gradient-to-r from-cyan-500 to-blue-500 text-white rounded-lg font-medium hover:from-cyan-600 hover:to-blue-600 transition-all duration-300 shadow-lg flex items-center justify-center gap-2">
                  Start Learning
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>

              {/* Arrow pointing to node */}
              <div className="absolute -left-2 top-1/2 -translate-y-1/2 w-0 h-0 border-t-8 border-t-transparent border-b-8 border-b-transparent border-r-8 border-r-black/80" />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </Html>
  );
}

// 3D Scene에서 사용할 Tooltip Wrapper
export function NodeTooltipWrapper({ 
  node, 
  isOpen, 
  position, 
  onClose 
}: NodeInfoTooltipProps) {
  // Click outside handler를 위한 ref
  const wrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (isOpen && wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
        onClose();
      }
    };

    // Three.js canvas 클릭 이벤트 처리
    const canvas = document.querySelector('canvas');
    if (canvas) {
      canvas.addEventListener('click', handleClickOutside);
    }

    return () => {
      if (canvas) {
        canvas.removeEventListener('click', handleClickOutside);
      }
    };
  }, [isOpen, onClose]);

  return (
    <div ref={wrapperRef}>
      <NodeInfoTooltip 
        node={node} 
        isOpen={isOpen} 
        position={position} 
        onClose={onClose} 
      />
    </div>
  );
}