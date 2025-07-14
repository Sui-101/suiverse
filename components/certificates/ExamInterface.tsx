'use client';

import { useState, useEffect, useCallback } from 'react';
import { ExamResponse } from '@/types/exam';
import { QuizResponse } from '@/types/quiz';
import { ChevronLeft, ChevronRight, Clock, Flag, CheckCircle } from 'lucide-react';

interface ExamInterfaceProps {
  exam: ExamResponse;
  onSubmit: (answers: Record<number, number>) => void;
}

export default function ExamInterface({ exam, onSubmit }: ExamInterfaceProps) {
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [flagged, setFlagged] = useState<Set<number>>(new Set());
  const [timeRemaining, setTimeRemaining] = useState(exam.duration_minutes * 60);
  const [showReview, setShowReview] = useState(false);

  // Timer
  useEffect(() => {
    const timer = setInterval(() => {
      setTimeRemaining((prev) => {
        if (prev <= 1) {
          handleSubmit();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const handleAnswer = (questionId: number, answerIndex: number) => {
    setAnswers(prev => ({ ...prev, [questionId]: answerIndex }));
  };

  const handleFlag = (questionIndex: number) => {
    setFlagged(prev => {
      const newSet = new Set(prev);
      if (newSet.has(questionIndex)) {
        newSet.delete(questionIndex);
      } else {
        newSet.add(questionIndex);
      }
      return newSet;
    });
  };

  const handleSubmit = () => {
    if (Object.keys(answers).length < exam.quizzes.length) {
      if (!confirm('You have unanswered questions. Are you sure you want to submit?')) {
        return;
      }
    }
    onSubmit(answers);
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const quiz = exam.quizzes[currentQuestion];

  if (showReview) {
    return (
      <ExamReview
        exam={exam}
        answers={answers}
        flagged={flagged}
        onReturn={() => setShowReview(false)}
        onNavigate={setCurrentQuestion}
        onSubmit={handleSubmit}
      />
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="bg-gray-800/50 backdrop-blur-sm rounded-lg p-4 mb-6 flex items-center justify-between">
        <h2 className="text-xl font-semibold text-white">{exam.title}</h2>
        <div className="flex items-center gap-4">
          <div className={`flex items-center gap-2 ${timeRemaining < 300 ? 'text-red-400' : 'text-gray-300'}`}>
            <Clock className="w-5 h-5" />
            <span className="font-mono">{formatTime(timeRemaining)}</span>
          </div>
          <button
            onClick={() => setShowReview(true)}
            className="px-4 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded-md transition-colors"
          >
            Review All
          </button>
        </div>
      </div>

      {/* Question */}
      <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-8 border border-gray-700">
        <div className="flex items-start justify-between mb-6">
          <div>
            <span className="text-sm text-gray-400">
              Question {currentQuestion + 1} of {exam.quizzes.length}
            </span>
            <h3 className="text-2xl font-semibold text-white mt-2">
              {quiz.question}
            </h3>
          </div>
          <button
            onClick={() => handleFlag(currentQuestion)}
            className={`p-2 rounded-lg transition-colors ${
              flagged.has(currentQuestion)
                ? 'bg-yellow-500/20 text-yellow-400'
                : 'bg-gray-700 text-gray-400 hover:text-white'
            }`}
          >
            <Flag className="w-5 h-5" />
          </button>
        </div>

        {/* Options */}
        <div className="space-y-3 mb-8">
          {quiz.options.map((option, index) => (
            <label
              key={index}
              className={`
                block p-4 rounded-lg border-2 cursor-pointer transition-all
                ${answers[quiz.quiz_id] === index
                  ? 'border-blue-500 bg-blue-500/10'
                  : 'border-gray-700 hover:border-gray-600 bg-gray-900/30'
                }
              `}
            >
              <input
                type="radio"
                name={`question-${quiz.quiz_id}`}
                value={index}
                checked={answers[quiz.quiz_id] === index}
                onChange={() => handleAnswer(quiz.quiz_id, index)}
                className="sr-only"
              />
              <div className="flex items-center">
                <div className={`
                  w-5 h-5 rounded-full border-2 mr-3 flex items-center justify-center
                  ${answers[quiz.quiz_id] === index
                    ? 'border-blue-500 bg-blue-500'
                    : 'border-gray-500'
                  }
                `}>
                  {answers[quiz.quiz_id] === index && (
                    <div className="w-2 h-2 bg-white rounded-full" />
                  )}
                </div>
                <span className="text-gray-200">{option}</span>
              </div>
            </label>
          ))}
        </div>

        {/* Navigation */}
        <div className="flex items-center justify-between">
          <button
            onClick={() => setCurrentQuestion(prev => Math.max(0, prev - 1))}
            disabled={currentQuestion === 0}
            className="flex items-center gap-2 px-4 py-2 bg-gray-700 hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-md transition-colors"
          >
            <ChevronLeft className="w-5 h-5" />
            Previous
          </button>

          <div className="flex gap-2">
            {exam.quizzes.map((_, index) => (
              <button
                key={index}
                onClick={() => setCurrentQuestion(index)}
                className={`
                  w-10 h-10 rounded-md font-medium transition-all
                  ${index === currentQuestion
                    ? 'bg-blue-600 text-white'
                    : answers[exam.quizzes[index].quiz_id] !== undefined
                    ? 'bg-green-600/20 text-green-400 border border-green-600/50'
                    : flagged.has(index)
                    ? 'bg-yellow-600/20 text-yellow-400 border border-yellow-600/50'
                    : 'bg-gray-700 text-gray-400 hover:bg-gray-600'
                  }
                `}
              >
                {index + 1}
              </button>
            ))}
          </div>

          {currentQuestion < exam.quizzes.length - 1 ? (
            <button
              onClick={() => setCurrentQuestion(prev => prev + 1)}
              className="flex items-center gap-2 px-4 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded-md transition-colors"
            >
              Next
              <ChevronRight className="w-5 h-5" />
            </button>
          ) : (
            <button
              onClick={handleSubmit}
              className="flex items-center gap-2 px-6 py-2 bg-green-600 hover:bg-green-700 text-white rounded-md transition-colors font-semibold"
            >
              Submit Exam
              <CheckCircle className="w-5 h-5" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

// Exam Review Component
function ExamReview({ 
  exam, 
  answers, 
  flagged,
  onReturn,
  onNavigate,
  onSubmit
}: any) {
  const answeredCount = Object.keys(answers).length;
  const flaggedCount = flagged.size;

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-8 border border-gray-700">
        <h2 className="text-2xl font-bold text-white mb-6">Review Your Answers</h2>
        
        <div className="grid grid-cols-2 gap-4 mb-8">
          <div className="bg-gray-900/50 rounded-lg p-4">
            <div className="text-3xl font-bold text-green-400">{answeredCount}</div>
            <div className="text-gray-400">Answered</div>
          </div>
          <div className="bg-gray-900/50 rounded-lg p-4">
            <div className="text-3xl font-bold text-yellow-400">{flaggedCount}</div>
            <div className="text-gray-400">Flagged for Review</div>
          </div>
        </div>

        <div className="grid grid-cols-5 gap-2 mb-8">
          {exam.quizzes.map((quiz: QuizResponse, index: number) => (
            <button
              key={index}
              onClick={() => {
                onNavigate(index);
                onReturn();
              }}
              className={`
                p-3 rounded-md font-medium transition-all
                ${answers[quiz.quiz_id] !== undefined
                  ? 'bg-green-600/20 text-green-400 border border-green-600/50'
                  : 'bg-red-600/20 text-red-400 border border-red-600/50'
                }
                ${flagged.has(index) ? 'ring-2 ring-yellow-500' : ''}
              `}
            >
              {index + 1}
            </button>
          ))}
        </div>

        <div className="flex gap-4">
          <button
            onClick={onReturn}
            className="flex-1 py-3 bg-gray-700 hover:bg-gray-600 text-white rounded-lg transition-colors"
          >
            Continue Review
          </button>
          <button
            onClick={onSubmit}
            className="flex-1 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-semibold transition-colors"
          >
            Submit Exam
          </button>
        </div>
      </div>
    </div>
  );
}