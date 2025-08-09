'use client';

import { motion } from 'framer-motion';
import { Clock, Trophy, DollarSign, RotateCcw, CheckCircle, XCircle, AlertCircle } from 'lucide-react';
import { DtoExamResponse } from '@/src/infrastructure/api/generated/models';

// Define ExamInfo type locally or import from mock data
interface ExamInfo {
  code: string;
  name: string;
  description?: string;
  duration_minutes?: number;
  total_questions?: number;
  passing_score?: number;
  retakeAllowed?: boolean;
  retakeWaitPeriod?: number;
}

interface ExamAttempt {
  examCode: string;
  attempts: number;
  lastAttempt?: Date;
  passed: boolean;
  score?: number;
}

interface CertificationExamListProps {
  exams: DtoExamResponse[] | ExamInfo[];
  attemptedExams?: ExamAttempt[];
  onSelectExam: (exam: DtoExamResponse | ExamInfo) => void;
}

export default function CertificationExamList({
  exams,
  attemptedExams = [],
  onSelectExam
}: CertificationExamListProps) {
  const getExamCode = (exam: DtoExamResponse | ExamInfo): string => {
    return 'code' in exam ? exam.code : `exam-${exam.id}`;
  };

  const getExamStatus = (examCode: string) => {
    const attempt = attemptedExams.find(a => a.examCode === examCode);
    if (!attempt) return { status: 'not-attempted', icon: <AlertCircle className="w-5 h-5 text-gray-400" /> };
    if (attempt.passed) return { status: 'passed', icon: <CheckCircle className="w-5 h-5 text-green-400" /> };
    return { status: 'failed', icon: <XCircle className="w-5 h-5 text-red-400" /> };
  };

  const getAttemptInfo = (examCode: string) => {
    return attemptedExams.find(a => a.examCode === examCode);
  };

  const canRetake = (exam: DtoExamResponse | ExamInfo) => {
    const examCode = getExamCode(exam);
    const attempt = getAttemptInfo(examCode);
    const retakeAllowed = 'retakeAllowed' in exam ? exam.retakeAllowed : true;
    if (!attempt || !retakeAllowed) return false;
    
    if (attempt.passed) return false; // Already passed
    
    const retakeWaitPeriod = 'retakeWaitPeriod' in exam ? exam.retakeWaitPeriod : 14;
    if (!retakeWaitPeriod || !attempt.lastAttempt) return true;
    
    const waitUntil = new Date(attempt.lastAttempt);
    waitUntil.setDate(waitUntil.getDate() + retakeWaitPeriod);
    
    return new Date() >= waitUntil;
  };

  return (
    <div className="space-y-4 mt-6">
      <h3 className="text-lg font-semibold text-white mb-4">Required Exams</h3>
      
      {exams.map((exam, index) => {
        const examCode = getExamCode(exam);
        const examName = 'name' in exam ? exam.name : exam.title;
        const examDescription = 'description' in exam ? exam.description : exam.description;
        const { status, icon } = getExamStatus(examCode);
        const attemptInfo = getAttemptInfo(examCode);
        const canTakeExam = status === 'not-attempted' || canRetake(exam);
        
        return (
          <motion.div
            key={examCode}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.1 }}
            whileHover={canTakeExam ? { scale: 1.01 } : {}}
            whileTap={canTakeExam ? { scale: 0.99 } : {}}
            onClick={() => canTakeExam && onSelectExam(exam)}
            className={`
              relative overflow-hidden rounded-lg border transition-all
              ${canTakeExam
                ? 'border-gray-700 bg-gray-800/70 hover:border-gray-600 cursor-pointer'
                : 'border-gray-700 bg-gray-800/30 cursor-not-allowed opacity-60'
              }
            `}
          >
            <div className="p-5">
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-start gap-3">
                  {icon}
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-sm font-semibold text-blue-400">{examCode}</span>
                      <h4 className="text-lg font-semibold text-white">{examName}</h4>
                    </div>
                    <p className="text-sm text-gray-400">{examDescription}</p>
                  </div>
                </div>
                
                {attemptInfo && (
                  <div className="text-right">
                    {attemptInfo.score !== undefined && (
                      <div className={`text-lg font-bold ${attemptInfo.passed ? 'text-green-400' : 'text-red-400'}`}>
                        {attemptInfo.score}%
                      </div>
                    )}
                    <div className="text-xs text-gray-500">
                      {attemptInfo.attempts} attempt{attemptInfo.attempts > 1 ? 's' : ''}
                    </div>
                  </div>
                )}
              </div>

              <div className="flex items-center gap-6 text-sm text-gray-500">
                <div className="flex items-center gap-1">
                  <Clock className="w-4 h-4" />
                  <span>{('duration_minutes' in exam ? exam.duration_minutes : exam.time_limit ? Math.floor(exam.time_limit / 60) : 30)} minutes</span>
                </div>
                <div className="flex items-center gap-1">
                  <Trophy className="w-4 h-4" />
                  <span>{('passing_score' in exam ? exam.passing_score : exam.passing_score) || 70}% to pass</span>
                </div>
                <div className="flex items-center gap-1">
                  <AlertCircle className="w-4 h-4" />
                  <span>{('total_questions' in exam ? exam.total_questions : exam.question_count) || 10} questions</span>
                </div>
                {'fee' in exam && (
                  <div className="flex items-center gap-1">
                    <DollarSign className="w-4 h-4" />
                    <span>${exam.fee}</span>
                  </div>
                )}
                {('retakeAllowed' in exam ? exam.retakeAllowed : true) && (
                  <div className="flex items-center gap-1">
                    <RotateCcw className="w-4 h-4" />
                    <span>Retake allowed</span>
                  </div>
                )}
              </div>

              {/* Retake Information */}
              {attemptInfo && !attemptInfo.passed && ('retakeWaitPeriod' in exam ? exam.retakeWaitPeriod : 14) && attemptInfo.lastAttempt && (
                <div className="mt-3 text-sm">
                  {canRetake(exam) ? (
                    <span className="text-green-400">Retake available now</span>
                  ) : (
                    <span className="text-yellow-400">
                      Retake available in {(() => {
                        const waitUntil = new Date(attemptInfo.lastAttempt);
                        waitUntil.setDate(waitUntil.getDate() + 14); // Default 14 days wait period
                        const daysLeft = Math.ceil((waitUntil.getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24));
                        return `${daysLeft} day${daysLeft > 1 ? 's' : ''}`;
                      })()}
                    </span>
                  )}
                </div>
              )}
            </div>

            {/* Status Indicator Bar */}
            {status === 'passed' && (
              <div className="h-1 bg-gradient-to-r from-green-500 to-green-700" />
            )}
            {status === 'failed' && canRetake(exam) && (
              <div className="h-1 bg-gradient-to-r from-yellow-500 to-yellow-700" />
            )}
            {status === 'not-attempted' && (
              <div className="h-1 bg-gradient-to-r from-blue-500 to-blue-700 opacity-0 group-hover:opacity-100 transition-opacity" />
            )}
          </motion.div>
        );
      })}
    </div>
  );
}