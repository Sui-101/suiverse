'use client';

import { motion } from 'framer-motion';
import { Trophy, XCircle, CheckCircle, RotateCcw, Home, Clock, Award } from 'lucide-react';
import Link from 'next/link';

interface ExamResultProps {
  examTitle: string;
  result: {
    score: number;
    passed: boolean;
    total_questions: number;
    correct_answers: number;
    reason?: string;
    message?: string;
  };
  onRetry?: () => void;
  onClose?: () => void;
  canRetry?: boolean;
  nextAvailableAt?: number;
}

export default function ExamResult({ 
  examTitle, 
  result, 
  onRetry, 
  onClose,
  canRetry = false,
  nextAvailableAt 
}: ExamResultProps) {
  const percentage = result.score || 0;
  const passed = result.passed;

  const getRetryMessage = () => {
    if (!canRetry && nextAvailableAt) {
      const daysUntilRetry = Math.ceil((nextAvailableAt - Date.now()) / (1000 * 60 * 60 * 24));
      return `You can retake this exam in ${daysUntilRetry} day${daysUntilRetry > 1 ? 's' : ''}`;
    }
    return null;
  };

  return (
    <div className="min-h-screen bg-gray-950 flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-2xl"
      >
        <div className="bg-gray-900/50 backdrop-blur-sm rounded-2xl border border-gray-800 overflow-hidden">
          {/* Result header */}
          <div className="p-8 text-center bg-gradient-to-br from-blue-500/20 to-purple-500/20">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", delay: 0.2 }}
              className="inline-flex items-center justify-center w-24 h-24 mb-4"
            >
              <CheckCircle className="w-20 h-20 text-blue-400" />
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="text-3xl font-bold text-white mb-2"
            >
              {result.reason === 'timeout' ? 'Time\'s Up!' : 'Exam Completed!'}
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="text-xl text-gray-300"
            >
              {result.message || 'Thank you for completing the exam!'}
            </motion.p>
          </div>

          {/* Score display */}
          <div className="p-8">
            <div className="text-center mb-8">
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", delay: 0.5 }}
                className="inline-flex items-center justify-center w-40 h-40 rounded-full border-8 border-gray-700 relative mb-4"
              >
                <div className="absolute inset-0 rounded-full bg-gradient-to-br from-blue-500/20 to-purple-500/20" />
                <div className="relative z-10">
                  <Clock className="w-16 h-16 text-blue-400" />
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6 }}
                className="max-w-md mx-auto"
              >
                <h3 className="text-lg font-semibold text-white mb-2">Results Under Review</h3>
                <p className="text-gray-400">
                  Your exam has been submitted successfully. The results will be sent to your email 
                  within 24-48 hours after our review process is complete.
                </p>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.7 }}
                className="grid grid-cols-2 gap-4 max-w-sm mx-auto mt-6"
              >
                <div className="bg-gray-800/50 rounded-xl p-4">
                  <div className="text-2xl font-bold text-gray-300">{result.total_questions}</div>
                  <div className="text-sm text-gray-400">Questions Answered</div>
                </div>
                <div className="bg-gray-800/50 rounded-xl p-4">
                  <div className="text-2xl font-bold text-blue-400">{Math.round((result.correct_answers / result.total_questions) * 100)}%</div>
                  <div className="text-sm text-gray-400">Completion Rate</div>
                </div>
              </motion.div>
            </div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.8 }}
              className="bg-gradient-to-r from-blue-500/10 to-purple-500/10 rounded-xl p-6 mb-6 border border-blue-500/20"
            >
              <div className="flex items-start gap-3">
                <Award className="w-6 h-6 text-blue-400 flex-shrink-0 mt-0.5" />
                <div>
                  <h3 className="font-semibold text-white mb-1">What Happens Next?</h3>
                  <ul className="text-sm text-gray-300 space-y-1 mt-2">
                    <li>• Your answers will be reviewed by our certification team</li>
                    <li>• You'll receive an email with your detailed score report</li>
                    <li>• If you pass, your NFT certificate will be minted and sent to you</li>
                    <li>• The certificate will be permanently stored on the Sui blockchain</li>
                  </ul>
                </div>
              </div>
            </motion.div>

            {getRetryMessage() && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.7 }}
                className="bg-yellow-500/10 rounded-xl p-4 mb-6 border border-yellow-500/20"
              >
                <div className="flex items-center gap-3">
                  <Clock className="w-5 h-5 text-yellow-400" />
                  <p className="text-sm text-gray-300">{getRetryMessage()}</p>
                </div>
              </motion.div>
            )}

            {/* Actions */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.9 }}
              className="flex gap-4"
            >
              <button 
                onClick={onClose}
                className="flex-1 px-6 py-3 bg-gray-800 hover:bg-gray-700 text-white rounded-xl font-medium transition-colors flex items-center justify-center gap-2"
              >
                <Home className="w-5 h-5" />
                Back to Certificates
              </button>
            </motion.div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}