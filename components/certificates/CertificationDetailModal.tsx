'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Award, Shield, Star, Clock, Calendar, CheckCircle, BookOpen, Timer, Target } from 'lucide-react';
import { DtoCertificationResponse, DtoExamResponse } from '@/src/infrastructure/api/generated/models';
import { getExamsApi } from '@/src/infrastructure/api/mockClient';
import CertificationExamList from './CertificationExamList';

interface CertificationDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  certification: DtoCertificationResponse | null;
  userStatus?: any;
  onSelectExam: (exam: DtoExamResponse) => void;
}

export default function CertificationDetailModal({
  isOpen,
  onClose,
  certification,
  userStatus,
  onSelectExam
}: CertificationDetailModalProps) {
  const [exams, setExams] = useState<DtoExamResponse[]>([]);
  const [loadingExams, setLoadingExams] = useState(false);
  const [examsError, setExamsError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen && certification?.id) {
      fetchExams();
    }
  }, [isOpen, certification?.id]);

  const fetchExams = async () => {
    if (!certification?.id) return;
    
    try {
      setLoadingExams(true);
      setExamsError(null);
      
      const examsApi = getExamsApi();
      const response = await examsApi.v1ExamsGet({
        page: 1,
        size: 100
      });
      
      if (response.data?.data?.items) {
        // Filter exams by certification ID if needed
        const filteredExams = response.data.data.items.filter(
          (exam: DtoExamResponse) => exam.certification_id === certification.id
        );
        setExams(filteredExams);
      } else if (response.data?.data) {
        setExams(response.data.data);
      }
    } catch (error: any) {
      console.error('Failed to fetch exams:', error);
      setExamsError('Failed to load exams');
    } finally {
      setLoadingExams(false);
    }
  };

  if (!isOpen || !certification) return null;

  const getLevelColor = () => {
    switch (certification.level?.toLowerCase()) {
      case 'beginner': return 'from-blue-500 to-blue-700';
      case 'intermediate': return 'from-purple-500 to-purple-700';
      case 'advanced': return 'from-orange-500 to-orange-700';
      case 'expert': return 'from-red-500 to-red-700';
      default: return 'from-gray-500 to-gray-700';
    }
  };

  const getCompletionPercentage = () => {
    if (!userStatus) return 0;
    // Since we don't have exams data yet, return 0
    return 0;
  };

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
          className="relative w-full max-w-5xl max-h-[90vh] bg-gray-900 rounded-2xl shadow-2xl overflow-hidden"
        >
          {/* Header with Gradient */}
          <div className={`h-2 bg-gradient-to-r ${getLevelColor()}`} />
          
          <div className="p-6">
            {/* Close Button */}
            <button
              onClick={onClose}
              className="absolute top-4 right-4 p-2 hover:bg-gray-800 rounded-lg transition-colors"
            >
              <X className="w-6 h-6 text-gray-400" />
            </button>

            {/* Certification Header */}
            <div className="flex items-start gap-6 mb-8">
              {/* Logo */}
              <div className={`w-24 h-24 rounded-xl bg-gradient-to-br ${getLevelColor()} flex items-center justify-center shadow-xl`}>
                <span className="text-3xl font-bold text-white">{certification.name?.substring(0, 2).toUpperCase() || 'CT'}</span>
              </div>
              
              {/* Title and Info */}
              <div className="flex-1">
                <h2 className="text-3xl font-bold text-white mb-2">{certification.name}</h2>
                <p className="text-gray-400 mb-4">{certification.description}</p>
                
                <div className="flex items-center gap-6 text-sm">
                  <span className="px-3 py-1 bg-gray-800 rounded-full text-gray-300 capitalize">
                    {certification.category}
                  </span>
                  <span className="px-3 py-1 bg-gray-800 rounded-full text-gray-300 capitalize">
                    {certification.level} Level
                  </span>
                  <div className="flex items-center gap-1 text-gray-400">
                    <Clock className="w-4 h-4" />
                    <span>{Math.round((certification.validity_duration || 365) / 30)} months validity</span>
                  </div>
                </div>
              </div>

              {/* Status Badge */}
              {userStatus && (
                <div className="text-center">
                  {userStatus.status === 'completed' ? (
                    <>
                      <div className="w-16 h-16 bg-green-500/20 rounded-full flex items-center justify-center mb-2">
                        <Award className="w-8 h-8 text-green-400" />
                      </div>
                      <span className="text-sm text-green-400 font-medium">Certified</span>
                      {userStatus.expiryDate && (
                        <div className="text-xs text-gray-500 mt-1">
                          Expires {new Date(userStatus.expiryDate).toLocaleDateString()}
                        </div>
                      )}
                    </>
                  ) : userStatus.status === 'in-progress' ? (
                    <>
                      <div className="relative w-16 h-16 mb-2">
                        <svg className="w-16 h-16 transform -rotate-90">
                          <circle
                            cx="32"
                            cy="32"
                            r="28"
                            fill="none"
                            stroke="#374151"
                            strokeWidth="8"
                          />
                          <circle
                            cx="32"
                            cy="32"
                            r="28"
                            fill="none"
                            stroke="#3B82F6"
                            strokeWidth="8"
                            strokeDasharray={`${2 * Math.PI * 28}`}
                            strokeDashoffset={`${2 * Math.PI * 28 * (1 - getCompletionPercentage() / 100)}`}
                            className="transition-all duration-500"
                          />
                        </svg>
                        <div className="absolute inset-0 flex items-center justify-center">
                          <span className="text-lg font-bold text-white">{getCompletionPercentage()}%</span>
                        </div>
                      </div>
                      <span className="text-sm text-blue-400 font-medium">In Progress</span>
                    </>
                  ) : (
                    <>
                      <div className="w-16 h-16 bg-gray-700 rounded-full flex items-center justify-center mb-2">
                        <Shield className="w-8 h-8 text-gray-400" />
                      </div>
                      <span className="text-sm text-gray-400 font-medium">Not Started</span>
                    </>
                  )}
                </div>
              )}
            </div>

            {/* Content Sections */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Main Content */}
              <div className="lg:col-span-2 space-y-6">
                {/* Certification Overview */}
                <div>
                  <h3 className="text-lg font-semibold text-white mb-3">Certification Overview</h3>
                  <div className="bg-gray-800/50 rounded-lg p-4 space-y-3">
                    <div>
                      <span className="text-xs text-gray-500 uppercase">Passing Score</span>
                      <p className="text-sm text-gray-300 font-medium">{certification.passing_score || 70}%</p>
                    </div>
                    <div>
                      <span className="text-xs text-gray-500 uppercase">Maximum Score</span>
                      <p className="text-sm text-gray-300 font-medium">{certification.max_score || 100} points</p>
                    </div>
                    <div>
                      <span className="text-xs text-gray-500 uppercase">Total Instances</span>
                      <p className="text-sm text-gray-300 font-medium">{certification.instance_count || 0} attempts</p>
                    </div>
                  </div>
                </div>

                {/* Exams List */}
                <div className="bg-gray-800/50 rounded-lg p-6">
                  <h3 className="text-lg font-semibold text-white mb-4">Available Exams</h3>
                  
                  {loadingExams ? (
                    <div className="flex justify-center py-8">
                      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-cyan-500" />
                    </div>
                  ) : examsError ? (
                    <div className="text-center py-6">
                      <p className="text-red-400 mb-3">{examsError}</p>
                      <button
                        onClick={fetchExams}
                        className="px-4 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded-lg transition-colors text-sm"
                      >
                        Retry
                      </button>
                    </div>
                  ) : exams.length === 0 ? (
                    <p className="text-gray-400 text-center py-6">No exams available for this certification yet.</p>
                  ) : (
                    <div className="space-y-3">
                      {exams.map((exam) => (
                        <div
                          key={exam.id}
                          className="p-4 bg-gray-900/50 rounded-lg border border-gray-700 hover:border-cyan-500/50 transition-all cursor-pointer group"
                          onClick={() => onSelectExam(exam)}
                        >
                          <div className="flex items-start justify-between">
                            <div className="flex-1">
                              <h4 className="font-medium text-white group-hover:text-cyan-400 transition-colors mb-1">
                                {exam.name}
                              </h4>
                              {exam.description && (
                                <p className="text-sm text-gray-400 mb-2 line-clamp-2">
                                  {exam.description}
                                </p>
                              )}
                              <div className="flex items-center gap-4 text-xs text-gray-500">
                                {exam.questions_count !== undefined && (
                                  <span className="flex items-center gap-1">
                                    <BookOpen className="w-3 h-3" />
                                    {exam.questions_count} questions
                                  </span>
                                )}
                                {exam.duration !== undefined && (
                                  <span className="flex items-center gap-1">
                                    <Timer className="w-3 h-3" />
                                    {Math.round(exam.duration / 60)} minutes
                                  </span>
                                )}
                                {exam.passing_score !== undefined && (
                                  <span className="flex items-center gap-1">
                                    <Target className="w-3 h-3" />
                                    Pass: {exam.passing_score}%
                                  </span>
                                )}
                              </div>
                            </div>
                            <button
                              className="px-3 py-1.5 bg-cyan-600 hover:bg-cyan-500 text-white text-sm rounded-lg transition-colors"
                              onClick={(e) => {
                                e.stopPropagation();
                                onSelectExam(exam);
                              }}
                            >
                              Start Exam
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Sidebar */}
              <div className="space-y-6">
                {/* Key Features */}
                <div>
                  <h3 className="text-lg font-semibold text-white mb-3">Key Features</h3>
                  <div className="bg-gray-800/50 rounded-lg p-4">
                    <ul className="space-y-2">
                      <li className="text-sm text-gray-300 flex items-start gap-2">
                        <Star className="w-4 h-4 text-yellow-400 flex-shrink-0 mt-0.5" />
                        <span>Industry-recognized certification</span>
                      </li>
                      <li className="text-sm text-gray-300 flex items-start gap-2">
                        <Star className="w-4 h-4 text-yellow-400 flex-shrink-0 mt-0.5" />
                        <span>Valid for {Math.round((certification.validity_duration || 365) / 30)} months</span>
                      </li>
                      <li className="text-sm text-gray-300 flex items-start gap-2">
                        <Star className="w-4 h-4 text-yellow-400 flex-shrink-0 mt-0.5" />
                        <span>{certification.level} level expertise</span>
                      </li>
                    </ul>
                  </div>
                </div>

                {/* Certification Details */}
                <div>
                  <h3 className="text-lg font-semibold text-white mb-3">Certification Details</h3>
                  <div className="bg-gray-800/50 rounded-lg p-4 space-y-3">
                    <div>
                      <span className="text-xs text-gray-500 uppercase">Status</span>
                      <p className="text-sm text-gray-300 font-medium">{certification.is_active ? 'Active' : 'Inactive'}</p>
                    </div>
                    <div>
                      <span className="text-xs text-gray-500 uppercase">Created</span>
                      <p className="text-sm text-gray-300 font-medium">
                        {certification.created_at ? new Date(certification.created_at).toLocaleDateString() : 'N/A'}
                      </p>
                    </div>
                    <div>
                      <span className="text-xs text-gray-500 uppercase">Last Updated</span>
                      <p className="text-sm text-gray-300 font-medium">
                        {certification.updated_at ? new Date(certification.updated_at).toLocaleDateString() : 'N/A'}
                      </p>
                    </div>
                    <div>
                      <span className="text-xs text-gray-500 uppercase">Validity Period</span>
                      <p className="text-sm text-gray-300 font-medium">
                        {Math.round((certification.validity_duration || 365) / 30)} months from completion
                      </p>
                    </div>
                  </div>
                </div>

                {/* Category */}
                <div>
                  <h3 className="text-lg font-semibold text-white mb-3">Category</h3>
                  <div className="bg-gray-800/50 rounded-lg p-4">
                    <span className="px-3 py-1 bg-gray-700 rounded-full text-sm text-gray-300 capitalize">
                      {certification.category || 'General'}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}