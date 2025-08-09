'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Clock, Trophy, Lock, CheckCircle, AlertCircle, Zap } from 'lucide-react';
import { DtoExamResponse } from '@/src/infrastructure/api/generated/models';
import { examsApi } from '@/src/infrastructure/api';
import { formatDistanceToNow } from 'date-fns';

interface ExamListModalProps {
  isOpen: boolean;
  onClose: () => void;
  pathwayId: string;
  pathwayTitle: string;
  pathwayColor: string;
  onSelectExam: (exam: DtoExamResponse) => void;
}

export default function ExamListModal({
  isOpen,
  onClose,
  pathwayId,
  pathwayTitle,
  pathwayColor,
  onSelectExam,
}: ExamListModalProps) {
  const [exams, setExams] = useState<DtoExamResponse[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (isOpen && pathwayId) {
      loadExams();
    }
  }, [isOpen, pathwayId]);

  const loadExams = async () => {
    setLoading(true);
    try {
      const response = await examsApi.v1ExamsGet({
        certificationId: parseInt(pathwayId),
        isActive: true,
        page: 1,
        limit: 50
      });
      
      if (response.data?.data) {
        setExams(response.data.data);
      }
    } catch (error) {
      console.error('Failed to load exams:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusIcon = (exam: DtoExamResponse) => {
    // TODO: Get actual exam status from user progress API
    const status = exam.status || 'pending';
    switch (status) {
      case 'active':
        return <Zap className="w-5 h-5 text-green-400" />;
      case 'completed':
        return <CheckCircle className="w-5 h-5 text-blue-400" />;
      default:
        return <AlertCircle className="w-5 h-5 text-gray-400" />;
    }
  };

  const getStatusText = (exam: DtoExamResponse) => {
    // TODO: Get actual exam status from user progress API
    const status = exam.status || 'pending';
    if (status === 'active') {
      return 'Ready to start';
    }
    return 'Not available';
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="absolute inset-0 bg-black/60 backdrop-blur-sm"
          onClick={onClose}
        />
        
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          className="relative w-full max-w-4xl max-h-[80vh] bg-gray-900 rounded-2xl shadow-2xl overflow-hidden"
        >
          <div className={`h-2 bg-gradient-to-r ${pathwayColor}`} />
          
          <div className="p-6">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-2xl font-bold text-white">{pathwayTitle} Exams</h2>
                <p className="text-gray-400 mt-1">Complete exams to earn your certification</p>
              </div>
              <button
                onClick={onClose}
                className="p-2 hover:bg-gray-800 rounded-lg transition-colors"
              >
                <X className="w-6 h-6 text-gray-400" />
              </button>
            </div>

            <div className="overflow-y-auto max-h-[calc(80vh-200px)] pr-2 space-y-4">
              {loading ? (
                <div className="space-y-4">
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="animate-pulse">
                      <div className="h-32 bg-gray-800 rounded-xl" />
                    </div>
                  ))}
                </div>
              ) : (
                <div className="space-y-4">
                  {exams.map((exam) => (
                    <motion.div
                      key={exam.id}
                      whileHover={{ scale: 1.01 }}
                      whileTap={{ scale: 0.99 }}
                      onClick={() => onSelectExam(exam)}
                      className={`
                        relative overflow-hidden rounded-xl border transition-all
                        ${exam.status !== 'active' 
                          ? 'border-gray-700 bg-gray-800/30 cursor-not-allowed opacity-60' 
                          : 'border-gray-700 bg-gray-800/50 hover:border-gray-600 cursor-pointer'
                        }
                      `}
                    >
                      <div className="p-6">
                        <div className="flex items-start justify-between mb-4">
                          <div className="flex items-start gap-3">
                            {getStatusIcon(exam)}
                            <div>
                              <h3 className="text-lg font-semibold text-white">
                                {exam.title || 'Certification Exam'}
                              </h3>
                              <p className="text-sm text-gray-400 mt-1">
                                {exam.description}
                              </p>
                            </div>
                          </div>
                          
                          {/* TODO: Show last attempt from user progress API */}
                          {false && (
                            <div className="text-right">
                              <div className={`text-sm font-medium ${
                                exam.last_attempt.passed ? 'text-green-400' : 'text-red-400'
                              }`}>
                                {exam.last_attempt.score}% Score
                              </div>
                              <div className="text-xs text-gray-500 mt-1">
                                {exam.last_attempt.passed ? 'Passed' : 'Failed'}
                              </div>
                            </div>
                          )}
                        </div>

                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-4 text-sm text-gray-500">
                            <div className="flex items-center gap-1">
                              <Clock className="w-4 h-4" />
                              <span>{exam.duration || 60} min</span>
                            </div>
                            <div className="flex items-center gap-1">
                              <Trophy className="w-4 h-4" />
                              <span>{exam.pass_score || 70}% to pass</span>
                            </div>
                            <div className="flex items-center gap-1">
                              <AlertCircle className="w-4 h-4" />
                              <span>{exam.questions?.length || 'Multiple'} questions</span>
                            </div>
                          </div>
                          
                          <span className="text-sm text-gray-400">
                            {getStatusText(exam)}
                          </span>
                        </div>
                        
                        {/* TODO: Get tags from API when available */}
                        {false && (
                          <div className="flex flex-wrap gap-2 mt-4">
                            {exam.tags.map((tag, index) => (
                              <span
                                key={index}
                                className="px-2 py-1 bg-gray-700/50 rounded-full text-xs text-gray-300"
                              >
                                {tag}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                      
                      {exam.status === 'active' && (
                        <div className={`h-1 bg-gradient-to-r ${pathwayColor} opacity-0 group-hover:opacity-100 transition-opacity`} />
                      )}
                    </motion.div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}