'use client';

import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '@/providers/AuthProvider';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api/client';
import { ExamResponse, CertificationRequest } from '@/types/exam';
import { QuizResponse } from '@/types/quiz';
import ExamInterface from './ExamInterface';
import ExamResults from './ExamResults';
import { AlertCircle, Clock, Shield } from 'lucide-react';

export default function ExamContainer({ examId }: { examId: number }) {
  const { user } = useAuth();
  const router = useRouter();
  const [exam, setExam] = useState<ExamResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [examStarted, setExamStarted] = useState(false);
  const [examCompleted, setExamCompleted] = useState(false);
  const [results, setResults] = useState<any>(null);

  useEffect(() => {
    if (!user) {
      router.push('/auth/login');
      return;
    }
    loadExam();
  }, [user, examId]);

  const loadExam = async () => {
    try {
      const response = await api.exam.list({ idx: 1, size: 100 });
      const exam = response.items.find(e => e.exam_id === examId);
      if (exam) {
        setExam(exam);
      } else {
        router.push('/certificates');
      }
    } catch (error) {
      console.error('Failed to load exam:', error);
      router.push('/certificates');
    } finally {
      setLoading(false);
    }
  };

  const handleStartExam = () => {
    setExamStarted(true);
  };

  const handleSubmitExam = async (answers: Record<number, number>) => {
    try {
      const certRequest: CertificationRequest = {
        exam_id: examId,
        answers,
      };
      
      const result = await api.certification.create(certRequest);
      setResults(result);
      setExamCompleted(true);
    } catch (error) {
      console.error('Failed to submit exam:', error);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500" />
      </div>
    );
  }

  if (!exam) {
    return null;
  }

  if (examCompleted && results) {
    return <ExamResults exam={exam} results={results} />;
  }

  if (!examStarted) {
    return <ExamStartScreen exam={exam} onStart={handleStartExam} />;
  }

  return (
    <ExamInterface
      exam={exam}
      onSubmit={handleSubmitExam}
    />
  );
}

// Exam Start Screen
function ExamStartScreen({ 
  exam, 
  onStart 
}: { 
  exam: ExamResponse; 
  onStart: () => void;
}) {
  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-8 border border-gray-700">
        <h1 className="text-3xl font-bold text-white mb-4">{exam.title}</h1>
        <p className="text-gray-300 mb-8">{exam.description}</p>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-gray-900/50 rounded-lg p-4">
            <Clock className="w-8 h-8 text-blue-400 mb-2" />
            <h3 className="font-semibold text-white mb-1">Duration</h3>
            <p className="text-gray-400">{exam.duration_minutes} minutes</p>
          </div>
          
          <div className="bg-gray-900/50 rounded-lg p-4">
            <Shield className="w-8 h-8 text-green-400 mb-2" />
            <h3 className="font-semibold text-white mb-1">Passing Score</h3>
            <p className="text-gray-400">{exam.passing_score}%</p>
          </div>
          
          <div className="bg-gray-900/50 rounded-lg p-4">
            <AlertCircle className="w-8 h-8 text-purple-400 mb-2" />
            <h3 className="font-semibold text-white mb-1">Questions</h3>
            <p className="text-gray-400">{exam.quizzes.length} questions</p>
          </div>
        </div>
        
        <div className="bg-yellow-900/20 border border-yellow-700/50 rounded-lg p-4 mb-8">
          <h3 className="font-semibold text-yellow-400 mb-2">Important Instructions</h3>
          <ul className="text-sm text-gray-300 space-y-1 list-disc list-inside">
            <li>Once started, the exam must be completed in one session</li>
            <li>You cannot pause or resume the exam</li>
            <li>All questions must be answered before submission</li>
            <li>Your answers are automatically saved as you progress</li>
            <li>The timer will start as soon as you click "Start Exam"</li>
          </ul>
        </div>
        
        <button
          onClick={onStart}
          className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-semibold transition-colors"
        >
          Start Exam
        </button>
      </div>
    </div>
  );
}