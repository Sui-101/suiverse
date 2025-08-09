'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  X, 
  Award, 
  Clock, 
  Target, 
  BookOpen, 
  ChevronRight,
  AlertCircle,
  CheckCircle,
  Lock,
  Trophy,
  Timer,
  Brain,
  Sparkles
} from 'lucide-react';
import { DtoCertificationResponse, DtoExamResponse } from '@/src/infrastructure/api/generated/models';
import { mockExams } from '@/app/api/mock/data/examData';
import Link from 'next/link';

interface CertificateDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  certification: DtoCertificationResponse | null;
}

export default function CertificateDetailModal({ 
  isOpen, 
  onClose, 
  certification 
}: CertificateDetailModalProps) {
  const [selectedExamId, setSelectedExamId] = useState<number | null>(null);
  const [showConfirmation, setShowConfirmation] = useState(false);

  if (!certification) return null;

  // Get exams for this certification
  const certificationExams = mockExams.filter(exam => 
    certification.exam_ids?.includes(exam.id)
  );

  const selectedExam = certificationExams.find(e => e.id === selectedExamId);

  const getLevelColor = (level?: string) => {
    switch (level?.toLowerCase()) {
      case 'beginner': return 'from-blue-500 to-blue-600';
      case 'intermediate': return 'from-purple-500 to-purple-600';
      case 'advanced': return 'from-orange-500 to-orange-600';
      case 'expert': return 'from-red-500 to-red-600';
      default: return 'from-gray-500 to-gray-600';
    }
  };

  const getDifficultyColor = (exam: DtoExamResponse) => {
    const difficulty = exam.title?.toLowerCase();
    if (difficulty?.includes('fundamental') || difficulty?.includes('basics')) {
      return 'text-green-400 bg-green-400/20';
    } else if (difficulty?.includes('advanced') || difficulty?.includes('developer')) {
      return 'text-orange-400 bg-orange-400/20';
    } else if (difficulty?.includes('expert') || difficulty?.includes('master')) {
      return 'text-red-400 bg-red-400/20';
    }
    return 'text-blue-400 bg-blue-400/20';
  };

  const handleExamSelect = (examId: number) => {
    setSelectedExamId(examId);
    const exam = certificationExams.find(e => e.id === examId);
    console.log('Selected exam data:', {
      id: exam?.id,
      title: exam?.title,
      duration: exam?.duration,
      pass_score: exam?.pass_score,
      questions_length: exam?.questions?.length,
      questions_exist: !!exam?.questions
    });
    setShowConfirmation(true);
  };

  const handleConfirmExam = () => {
    if (selectedExamId) {
      // Navigation will be handled by the Link component
      onClose();
    }
  };

  const handleCancelConfirmation = () => {
    setShowConfirmation(false);
    setSelectedExamId(null);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50"
          />

          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ type: "spring", duration: 0.3 }}
            className="fixed inset-0 flex items-center justify-center z-50 p-4 overflow-y-auto"
          >
            <div className="bg-gray-900/95 backdrop-blur-xl rounded-2xl border border-gray-700/50 shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden">
              {/* Header */}
              <div className="relative bg-gradient-to-r from-gray-800/50 to-gray-900/50 px-8 py-6 border-b border-gray-700/50">
                <button
                  onClick={onClose}
                  className="absolute top-6 right-6 p-2 hover:bg-gray-700/50 rounded-lg transition-colors"
                >
                  <X className="w-5 h-5 text-gray-400" />
                </button>

                <div className="flex items-center gap-4">
                  <div className={`p-3 bg-gradient-to-br ${getLevelColor(certification.level)} rounded-xl shadow-lg`}>
                    <Award className="w-8 h-8 text-white" />
                  </div>
                  <div>
                    <h2 className="text-2xl font-bold text-white">{certification.name}</h2>
                    <p className="text-gray-400 mt-1">{certification.description}</p>
                  </div>
                </div>
              </div>

              {/* Content */}
              <div className="p-8 overflow-y-auto max-h-[calc(90vh-200px)]">
                {!showConfirmation ? (
                  <>
                    {/* Certification Info */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
                      <div className="bg-gray-800/50 rounded-xl p-4 border border-gray-700/30">
                        <div className="flex items-center gap-2 mb-2">
                          <Target className="w-4 h-4 text-blue-400" />
                          <span className="text-sm text-gray-400">Level</span>
                        </div>
                        <p className="text-lg font-semibold text-white capitalize">{certification.level}</p>
                      </div>
                      
                      <div className="bg-gray-800/50 rounded-xl p-4 border border-gray-700/30">
                        <div className="flex items-center gap-2 mb-2">
                          <Clock className="w-4 h-4 text-purple-400" />
                          <span className="text-sm text-gray-400">Validity</span>
                        </div>
                        <p className="text-lg font-semibold text-white">{certification.validity_period} days</p>
                      </div>
                      
                      <div className="bg-gray-800/50 rounded-xl p-4 border border-gray-700/30">
                        <div className="flex items-center gap-2 mb-2">
                          <BookOpen className="w-4 h-4 text-green-400" />
                          <span className="text-sm text-gray-400">Exams</span>
                        </div>
                        <p className="text-lg font-semibold text-white">{certificationExams.length} available</p>
                      </div>
                    </div>

                    {/* Requirements */}
                    <div className="mb-8">
                      <h3 className="text-lg font-semibold text-white mb-4">Requirements</h3>
                      <div className="bg-gray-800/30 rounded-xl p-4 border border-gray-700/30">
                        <p className="text-gray-300">{certification.requirements}</p>
                      </div>
                    </div>

                    {/* Available Exams */}
                    <div>
                      <h3 className="text-lg font-semibold text-white mb-4">Choose an Exam</h3>
                      <div className="space-y-4">
                        {certificationExams.map((exam) => (
                          <motion.div
                            key={exam.id}
                            whileHover={{ scale: 1.01 }}
                            whileTap={{ scale: 0.99 }}
                            onClick={() => handleExamSelect(exam.id)}
                            className="relative bg-gray-800/50 hover:bg-gray-800/70 rounded-xl p-6 border border-gray-700/30 hover:border-blue-500/50 cursor-pointer transition-all group"
                          >
                            <div className="flex items-start justify-between">
                              <div className="flex-1">
                                <div className="flex items-center gap-3 mb-2">
                                  <Brain className="w-5 h-5 text-blue-400" />
                                  <h4 className="text-lg font-semibold text-white">{exam.title}</h4>
                                  <span className={`px-2 py-1 text-xs font-medium rounded-full ${getDifficultyColor(exam)}`}>
                                    {exam.title?.includes('Fundamental') || exam.title?.includes('Basics') ? 'Beginner' :
                                     exam.title?.includes('Advanced') || exam.title?.includes('Developer') ? 'Intermediate' :
                                     exam.title?.includes('Expert') ? 'Expert' : 'Intermediate'}
                                  </span>
                                </div>
                                <p className="text-gray-400 text-sm mb-4">{exam.description}</p>
                                
                                <div className="flex flex-wrap gap-4 text-sm">
                                  <div className="flex items-center gap-2">
                                    <Timer className="w-4 h-4 text-gray-500" />
                                    <span className="text-gray-300">{Math.floor((exam.duration || 600) / 60)} minutes</span>
                                  </div>
                                  <div className="flex items-center gap-2">
                                    <Target className="w-4 h-4 text-gray-500" />
                                    <span className="text-gray-300">Pass: {exam.pass_score}%</span>
                                  </div>
                                  <div className="flex items-center gap-2">
                                    <BookOpen className="w-4 h-4 text-gray-500" />
                                    <span className="text-gray-300">
                                      {(() => {
                                        // Determine question count based on exam title
                                        if (exam.title?.includes('Fundamental') || exam.title?.includes('Basics')) return '10 questions';
                                        if (exam.title?.includes('Advanced') || exam.title?.includes('Developer') || exam.title?.includes('Contributor')) return '15 questions';
                                        if (exam.title?.includes('Master')) return '30 questions';
                                        if (exam.title?.includes('Expert')) return '20 questions';
                                        return `${exam.questions?.length || 10} questions`;
                                      })()}
                                    </span>
                                  </div>
                                </div>
                              </div>
                              
                              <ChevronRight className="w-6 h-6 text-gray-400 group-hover:text-blue-400 transition-colors" />
                            </div>
                          </motion.div>
                        ))}
                      </div>
                    </div>
                  </>
                ) : (
                  /* Confirmation Screen */
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-center py-8"
                  >
                    <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-blue-500 to-purple-500 rounded-full mb-6">
                      <AlertCircle className="w-10 h-10 text-white" />
                    </div>
                    
                    <h3 className="text-2xl font-bold text-white mb-4">Ready to Start?</h3>
                    
                    {selectedExam && (
                      <div className="bg-gray-800/50 rounded-xl p-6 mb-6 max-w-md mx-auto border border-gray-700/30">
                        <h4 className="text-lg font-semibold text-white mb-2">{selectedExam.title}</h4>
                        <div className="space-y-2 text-sm">
                          <div className="flex justify-between">
                            <span className="text-gray-400">Duration:</span>
                            <span className="text-white">{Math.floor((selectedExam.duration || 600) / 60)} minutes</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-gray-400">Questions:</span>
                            <span className="text-white">
                              {(() => {
                                // Determine question count based on exam title
                                if (selectedExam.title?.includes('Fundamental') || selectedExam.title?.includes('Basics')) return 10;
                                if (selectedExam.title?.includes('Advanced') || selectedExam.title?.includes('Developer') || selectedExam.title?.includes('Contributor')) return 15;
                                if (selectedExam.title?.includes('Master')) return 30;
                                if (selectedExam.title?.includes('Expert')) return 20;
                                return selectedExam.questions?.length || 10;
                              })()}
                            </span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-gray-400">Passing Score:</span>
                            <span className="text-white">{selectedExam.pass_score}%</span>
                          </div>
                        </div>
                      </div>
                    )}
                    
                    <p className="text-gray-400 mb-8 max-w-md mx-auto">
                      Once you start the exam, you cannot pause or restart. Make sure you have enough time to complete it.
                    </p>
                    
                    <div className="flex gap-4 justify-center">
                      <button
                        onClick={handleCancelConfirmation}
                        className="px-6 py-3 bg-gray-700 hover:bg-gray-600 text-white rounded-xl font-medium transition-colors"
                      >
                        Choose Different Exam
                      </button>
                      
                      <Link
                        href={`/certificates/exam/${selectedExamId}`}
                        onClick={handleConfirmExam}
                        className="px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white rounded-xl font-medium transition-all shadow-lg hover:shadow-xl flex items-center gap-2"
                      >
                        <Sparkles className="w-5 h-5" />
                        Start Exam
                      </Link>
                    </div>
                  </motion.div>
                )}
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}