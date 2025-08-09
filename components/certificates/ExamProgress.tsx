'use client';

import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ExamInstance, QuizInstance, SubmitAnswerResponse } from '@/types/examInstance';
import { Clock, Flag, ChevronRight, AlertCircle, CheckCircle, XCircle } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { examsApi } from '@/src/infrastructure/api';

interface ExamProgressProps {
  examInstance: ExamInstance;
  currentQuiz: QuizInstance;
  onComplete: (result: any) => void;
}

export default function ExamProgress({ examInstance, currentQuiz: initialQuiz, onComplete }: ExamProgressProps) {
  const [currentQuiz, setCurrentQuiz] = useState<QuizInstance>(initialQuiz);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [answering, setAnswering] = useState(false);
  const [timeRemaining, setTimeRemaining] = useState(0);
  const [flaggedQuestions, setFlaggedQuestions] = useState<Set<string>>(new Set());
  const [answeredQuestions, setAnsweredQuestions] = useState<Set<string>>(new Set());

  // Calculate time remaining
  useEffect(() => {
    const updateTimer = () => {
      const now = Date.now();
      const remaining = Math.max(0, examInstance.expires_at - now);
      setTimeRemaining(remaining);
      
      if (remaining === 0) {
        handleTimeout();
      }
    };

    updateTimer();
    const interval = setInterval(updateTimer, 1000);
    return () => clearInterval(interval);
  }, [examInstance.expires_at]);

  const handleTimeout = useCallback(() => {
    onComplete({
      reason: 'timeout',
      score: 0,
      passed: false,
      message: 'Exam time has expired'
    });
  }, [onComplete]);

  const handleSubmitAnswer = async () => {
    if (selectedAnswer === null || answering) return;
    
    setAnswering(true);
    try {
      // TODO: Call actual submit API when available
      // For now, simulate the response
      const response: SubmitAnswerResponse = {
        correct: Math.random() > 0.5,
        exam_completed: currentQuestionIndex === totalQuestions - 1,
        exam_result: currentQuestionIndex === totalQuestions - 1 ? {
          score: Math.floor(Math.random() * 40) + 60,
          passed: true,
          total_questions: totalQuestions,
          correct_answers: Math.floor(totalQuestions * 0.7)
        } : undefined,
        next_quiz: currentQuestionIndex < totalQuestions - 1 ? 
          examInstance.quiz_instances[currentQuestionIndex + 1] : undefined
      };
      
      // Mark as answered
      setAnsweredQuestions(prev => new Set([...prev, currentQuiz.quiz_instance_id]));
      
      if (response.exam_completed) {
        // Exam is complete
        onComplete({
          reason: 'completed',
          ...response.exam_result
        });
      } else if (response.next_quiz) {
        // Move to next question
        setCurrentQuiz(response.next_quiz);
        setSelectedAnswer(null);
      }
    } catch (error) {
      console.error('Failed to submit answer:', error);
      // Show error toast in real implementation
    } finally {
      setAnswering(false);
    }
  };

  const toggleFlag = () => {
    setFlaggedQuestions(prev => {
      const newSet = new Set(prev);
      if (newSet.has(currentQuiz.quiz_instance_id)) {
        newSet.delete(currentQuiz.quiz_instance_id);
      } else {
        newSet.add(currentQuiz.quiz_instance_id);
      }
      return newSet;
    });
  };

  const formatTime = (ms: number) => {
    const totalSeconds = Math.floor(ms / 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  const currentQuestionIndex = examInstance.quiz_instances.findIndex(
    q => q.quiz_instance_id === currentQuiz.quiz_instance_id
  );
  const totalQuestions = examInstance.quiz_instances.length;
  const progress = ((answeredQuestions.size) / totalQuestions) * 100;

  return (
    <div className="min-h-screen bg-gray-950">
      {/* Header */}
      <div className="sticky top-0 z-10 bg-gray-900/95 backdrop-blur-sm border-b border-gray-800">
        <div className="max-w-5xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <h2 className="text-lg font-semibold text-white">Certification Exam</h2>
              <div className="text-sm text-gray-400">
                Question {currentQuestionIndex + 1} of {totalQuestions}
              </div>
            </div>
            
            <div className="flex items-center gap-6">
              <div className={`flex items-center gap-2 ${
                timeRemaining < 300000 ? 'text-red-400' : 'text-gray-300'
              }`}>
                <Clock className="w-5 h-5" />
                <span className="font-mono text-lg">{formatTime(timeRemaining)}</span>
              </div>
            </div>
          </div>
          
          {/* Progress bar */}
          <div className="mt-4 h-2 bg-gray-800 rounded-full overflow-hidden">
            <motion.div
              className="h-full bg-gradient-to-r from-blue-500 to-purple-500"
              initial={{ width: '0%' }}
              animate={{ width: `${progress}%` }}
              transition={{ duration: 0.3 }}
            />
          </div>
        </div>
      </div>

      {/* Main content */}
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="bg-gray-900/50 backdrop-blur-sm rounded-2xl border border-gray-800 p-8">
          <div className="flex items-start justify-between mb-8">
            <div className="flex-1">
              <AnimatePresence mode="wait">
                <motion.h3
                  key={currentQuiz.quiz_instance_id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className="text-2xl font-medium text-white leading-relaxed"
                >
                  {currentQuiz.question}
                </motion.h3>
              </AnimatePresence>
            </div>
            
            <button
              onClick={toggleFlag}
              className={`ml-4 p-3 rounded-xl transition-all ${
                flaggedQuestions.has(currentQuiz.quiz_instance_id)
                  ? 'bg-yellow-500/20 text-yellow-400'
                  : 'bg-gray-800 text-gray-400 hover:text-white hover:bg-gray-700'
              }`}
            >
              <Flag className="w-5 h-5" />
            </button>
          </div>

          {/* Options */}
          <AnimatePresence mode="wait">
            <motion.div
              key={currentQuiz.quiz_instance_id}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="space-y-3 mb-8"
            >
              {currentQuiz.options.map((option, index) => (
                <motion.label
                  key={index}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className={`
                    block p-6 rounded-xl border-2 cursor-pointer transition-all
                    ${selectedAnswer === index
                      ? 'border-blue-500 bg-blue-500/10'
                      : 'border-gray-700 hover:border-gray-600 bg-gray-800/30 hover:bg-gray-800/50'
                    }
                  `}
                >
                  <input
                    type="radio"
                    name="answer"
                    value={index}
                    checked={selectedAnswer === index}
                    onChange={() => setSelectedAnswer(index)}
                    className="sr-only"
                  />
                  <div className="flex items-start gap-4">
                    <div className={`
                      flex-shrink-0 w-6 h-6 rounded-full border-2 mt-0.5
                      flex items-center justify-center transition-all
                      ${selectedAnswer === index
                        ? 'border-blue-500 bg-blue-500'
                        : 'border-gray-500'
                      }
                    `}>
                      {selectedAnswer === index && (
                        <div className="w-2.5 h-2.5 bg-white rounded-full" />
                      )}
                    </div>
                    <span className="text-gray-200 leading-relaxed">{option}</span>
                  </div>
                </motion.label>
              ))}
            </motion.div>
          </AnimatePresence>

          {/* Submit button */}
          <div className="flex justify-end">
            <button
              onClick={handleSubmitAnswer}
              disabled={selectedAnswer === null || answering}
              className={`
                px-8 py-3 rounded-xl font-medium transition-all
                flex items-center gap-2
                ${selectedAnswer === null || answering
                  ? 'bg-gray-800 text-gray-500 cursor-not-allowed'
                  : 'bg-gradient-to-r from-blue-500 to-purple-600 text-white hover:from-blue-600 hover:to-purple-700 transform hover:scale-[1.02]'
                }
              `}
            >
              {answering ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Submitting...
                </>
              ) : currentQuestionIndex === totalQuestions - 1 ? (
                <>
                  Complete Exam
                  <CheckCircle className="w-5 h-5" />
                </>
              ) : (
                <>
                  Next Question
                  <ChevronRight className="w-5 h-5" />
                </>
              )}
            </button>
          </div>
        </div>

        {/* Question navigator */}
        <div className="mt-8 bg-gray-900/50 backdrop-blur-sm rounded-xl border border-gray-800 p-6">
          <h4 className="text-sm font-medium text-gray-400 mb-4">Question Navigator</h4>
          <div className="grid grid-cols-10 gap-2">
            {examInstance.quiz_instances.map((quiz, index) => {
              const isCurrent = quiz.quiz_instance_id === currentQuiz.quiz_instance_id;
              const isAnswered = answeredQuestions.has(quiz.quiz_instance_id);
              const isFlagged = flaggedQuestions.has(quiz.quiz_instance_id);
              
              return (
                <div
                  key={quiz.quiz_instance_id}
                  className={`
                    relative w-full aspect-square rounded-lg flex items-center justify-center
                    text-sm font-medium transition-all cursor-pointer
                    ${isCurrent
                      ? 'bg-blue-500 text-white ring-2 ring-blue-400 ring-offset-2 ring-offset-gray-900'
                      : isAnswered
                      ? 'bg-green-500/20 text-green-400 border border-green-500/50'
                      : 'bg-gray-800 text-gray-400 hover:bg-gray-700'
                    }
                  `}
                >
                  {index + 1}
                  {isFlagged && (
                    <div className="absolute -top-1 -right-1 w-3 h-3 bg-yellow-500 rounded-full" />
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}