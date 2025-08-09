'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { AlertTriangle, Clock, Trophy, FileText, Zap, X, LogIn } from 'lucide-react';
import { ExamWithStatus } from '@/types/examInstance';
import { DtoExamResponse } from '@/src/infrastructure/api/generated/models';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';

interface ExamStartDialogProps {
  isOpen: boolean;
  onClose: () => void;
  exam: ExamWithStatus | DtoExamResponse | null;
  onStart: () => void;
  loading?: boolean;
}

export default function ExamStartDialog({
  isOpen,
  onClose,
  exam,
  onStart,
  loading = false,
}: ExamStartDialogProps) {
  const { data: session } = useSession();
  const router = useRouter();
  
  if (!isOpen || !exam) return null;
  
  const handleStartClick = () => {
    // For mock mode, skip authentication check
    const USE_MOCK_API = process.env.NEXT_PUBLIC_USE_MOCK_API === 'true';
    
    if (!USE_MOCK_API && !session) {
      router.push('/login');
      return;
    }
    onStart();
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="absolute inset-0 bg-black/70 backdrop-blur-sm"
          onClick={onClose}
        />
        
        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: 20 }}
          className="relative w-full max-w-md bg-gray-900 rounded-2xl shadow-2xl overflow-hidden"
        >
          <div className="relative p-6">
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-500 to-purple-500" />
            
            <div className="flex items-center justify-center mb-6">
              <div className="relative">
                <div className="absolute inset-0 bg-blue-500 blur-2xl opacity-20 animate-pulse" />
                <div className="relative w-20 h-20 bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl flex items-center justify-center">
                  <Zap className="w-10 h-10 text-white" />
                </div>
              </div>
            </div>

            <h2 className="text-2xl font-bold text-white text-center mb-2">
              Ready to Start?
            </h2>
            <p className="text-gray-400 text-center mb-6">
              {exam.title || exam.name}
            </p>

            <div className="space-y-4 mb-6">
              {!session && process.env.NEXT_PUBLIC_USE_MOCK_API !== 'true' && (
                <div className="bg-blue-900/20 border border-blue-500/30 rounded-xl p-4 mb-4">
                  <div className="flex items-center gap-3">
                    <LogIn className="w-5 h-5 text-blue-400" />
                    <p className="text-sm text-blue-300">
                      You need to login to start this exam
                    </p>
                  </div>
                </div>
              )}
              
              <div className="bg-gray-800/50 rounded-xl p-4">
                <div className="flex items-center gap-3 mb-3">
                  <AlertTriangle className="w-5 h-5 text-yellow-400" />
                  <h3 className="font-semibold text-white">Important Information</h3>
                </div>
                <ul className="space-y-2 text-sm text-gray-300">
                  <li className="flex items-start gap-2">
                    <span className="text-gray-500 mt-0.5">•</span>
                    <span>Once started, you must complete the exam in one session</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-gray-500 mt-0.5">•</span>
                    <span>The timer will start immediately when you click "Yes, Start Exam"</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-gray-500 mt-0.5">•</span>
                    <span>You cannot pause or resume the exam once started</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-gray-500 mt-0.5">•</span>
                    <span>Make sure you have a stable internet connection</span>
                  </li>
                </ul>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div className="bg-gray-800/30 rounded-lg p-3 text-center">
                  <Clock className="w-6 h-6 text-blue-400 mx-auto mb-1" />
                  <div className="text-white font-semibold">
                    {'duration_minutes' in exam ? exam.duration_minutes : (exam.time_limit ? Math.floor(exam.time_limit / 60) : 30)}
                  </div>
                  <div className="text-xs text-gray-500">Minutes</div>
                </div>
                <div className="bg-gray-800/30 rounded-lg p-3 text-center">
                  <FileText className="w-6 h-6 text-purple-400 mx-auto mb-1" />
                  <div className="text-white font-semibold">
                    {'total_questions' in exam ? exam.total_questions : (exam.question_count || 10)}
                  </div>
                  <div className="text-xs text-gray-500">Questions</div>
                </div>
                <div className="bg-gray-800/30 rounded-lg p-3 text-center">
                  <Trophy className="w-6 h-6 text-green-400 mx-auto mb-1" />
                  <div className="text-white font-semibold">{exam.passing_score}%</div>
                  <div className="text-xs text-gray-500">To Pass</div>
                </div>
              </div>
            </div>

            <div className="flex gap-3">
              <button
                onClick={onClose}
                disabled={loading}
                className="flex-1 px-4 py-3 bg-gray-800 hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-xl font-medium transition-colors"
              >
                No, Go Back
              </button>
              <button
                onClick={handleStartClick}
                disabled={loading}
                className="flex-1 px-4 py-3 bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-xl font-medium transition-all transform hover:scale-[1.02]"
              >
                {loading ? (
                  <span className="flex items-center justify-center gap-2">
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Starting...
                  </span>
                ) : (session || process.env.NEXT_PUBLIC_USE_MOCK_API === 'true') ? (
                  'Yes, Start Exam'
                ) : (
                  <span className="flex items-center justify-center gap-2">
                    <LogIn className="w-4 h-4" />
                    Login to Start Exam
                  </span>
                )}
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}