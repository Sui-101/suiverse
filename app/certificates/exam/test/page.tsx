'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { getExamsApi, getQuizzesApi } from '@/src/infrastructure/api/mockClient';
import type { 
  DtoExamResponse,
  DtoExamQuestionResponse,
  DtoExamInstanceResponse
} from '@/src/infrastructure/api/generated/models';
import { 
  Brain, Clock, Award, CheckCircle, XCircle, 
  AlertCircle, ChevronRight, Play, RotateCcw 
} from 'lucide-react';

export default function TestExamPage() {
  const [exam, setExam] = useState<DtoExamResponse | null>(null);
  const [questions, setQuestions] = useState<DtoExamQuestionResponse[]>([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, number>>({});
  const [examInstance, setExamInstance] = useState<DtoExamInstanceResponse | null>(null);
  const [timeLeft, setTimeLeft] = useState(0);
  const [examStarted, setExamStarted] = useState(false);
  const [examCompleted, setExamCompleted] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadExam();
  }, []);

  useEffect(() => {
    if (examStarted && timeLeft > 0 && !examCompleted) {
      const timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
      return () => clearTimeout(timer);
    } else if (timeLeft === 0 && examStarted && !examCompleted) {
      handleSubmitExam();
    }
  }, [timeLeft, examStarted, examCompleted]);

  const loadExam = async () => {
    try {
      setLoading(true);
      const examsApi = getExamsApi();
      
      // Load the first exam for testing
      const response = await examsApi.v1ExamsGet({ page: 1, size: 1 });
      if (response.data?.data?.items?.[0]) {
        setExam(response.data.data.items[0]);
      }
    } catch (error) {
      console.error('Failed to load exam:', error);
    } finally {
      setLoading(false);
    }
  };

  const startExam = async () => {
    if (!exam) return;
    
    try {
      setLoading(true);
      const examsApi = getExamsApi();
      
      // Start exam instance
      const instanceResponse = await examsApi.v1ExamsIdStartPost({ id: exam.id });
      setExamInstance(instanceResponse.data?.data || null);
      
      // Load questions
      const questionsResponse = await examsApi.v1ExamsIdQuestionsGet({ id: exam.id });
      if (questionsResponse.data?.data?.questions) {
        setQuestions(questionsResponse.data.data.questions);
      }
      
      setTimeLeft(exam.time_limit || 600);
      setExamStarted(true);
    } catch (error) {
      console.error('Failed to start exam:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSelectAnswer = (questionId: number, answerIndex: number) => {
    setSelectedAnswers(prev => ({
      ...prev,
      [questionId]: answerIndex
    }));
  };

  const handleNextQuestion = () => {
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
    }
  };

  const handlePreviousQuestion = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(currentQuestionIndex - 1);
    }
  };

  const handleSubmitExam = async () => {
    if (!exam || !examInstance) return;
    
    try {
      setLoading(true);
      const examsApi = getExamsApi();
      
      const submitResponse = await examsApi.v1ExamsIdSubmitPost({
        id: exam.id,
        request: {
          instance_id: examInstance.id,
          answers: selectedAnswers,
          time_spent: (exam.time_limit || 600) - timeLeft
        }
      });
      
      setResult(submitResponse.data?.data);
      setExamCompleted(true);
    } catch (error) {
      console.error('Failed to submit exam:', error);
    } finally {
      setLoading(false);
    }
  };

  const resetExam = () => {
    setExamStarted(false);
    setExamCompleted(false);
    setCurrentQuestionIndex(0);
    setSelectedAnswers({});
    setExamInstance(null);
    setResult(null);
    setQuestions([]);
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <Brain className="w-12 h-12 text-pink-500 animate-pulse mx-auto mb-4" />
          <p className="text-gray-400">Loading exam...</p>
        </div>
      </div>
    );
  }

  if (!exam) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
          <p className="text-red-400">No exam available</p>
        </div>
      </div>
    );
  }

  if (!examStarted) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-2xl w-full bg-gray-800/50 backdrop-blur-sm rounded-xl p-8 border border-gray-700"
        >
          <div className="text-center mb-8">
            <Brain className="w-16 h-16 text-pink-500 mx-auto mb-4" />
            <h1 className="text-3xl font-bold text-white mb-2">{exam.title}</h1>
            <p className="text-gray-400">{exam.description}</p>
          </div>
          
          <div className="grid grid-cols-2 gap-4 mb-8">
            <div className="bg-gray-700/50 rounded-lg p-4">
              <div className="flex items-center gap-2 text-gray-400 mb-1">
                <Clock className="w-4 h-4" />
                <span className="text-sm">Time Limit</span>
              </div>
              <p className="text-xl font-semibold text-white">
                {Math.floor((exam.time_limit || 600) / 60)} minutes
              </p>
            </div>
            
            <div className="bg-gray-700/50 rounded-lg p-4">
              <div className="flex items-center gap-2 text-gray-400 mb-1">
                <CheckCircle className="w-4 h-4" />
                <span className="text-sm">Passing Score</span>
              </div>
              <p className="text-xl font-semibold text-white">{exam.passing_score}%</p>
            </div>
            
            <div className="bg-gray-700/50 rounded-lg p-4">
              <div className="flex items-center gap-2 text-gray-400 mb-1">
                <Brain className="w-4 h-4" />
                <span className="text-sm">Questions</span>
              </div>
              <p className="text-xl font-semibold text-white">{exam.question_count}</p>
            </div>
            
            <div className="bg-gray-700/50 rounded-lg p-4">
              <div className="flex items-center gap-2 text-gray-400 mb-1">
                <Award className="w-4 h-4" />
                <span className="text-sm">Difficulty</span>
              </div>
              <p className="text-xl font-semibold capitalize text-white">{exam.difficulty}</p>
            </div>
          </div>
          
          <button
            onClick={startExam}
            className="w-full py-3 bg-pink-500 hover:bg-pink-600 text-white rounded-lg font-semibold transition-colors flex items-center justify-center gap-2"
          >
            <Play className="w-5 h-5" />
            Start Exam
          </button>
        </motion.div>
      </div>
    );
  }

  if (examCompleted && result) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="max-w-2xl w-full bg-gray-800/50 backdrop-blur-sm rounded-xl p-8 border border-gray-700"
        >
          <div className="text-center mb-8">
            {result.passed ? (
              <CheckCircle className="w-20 h-20 text-green-500 mx-auto mb-4" />
            ) : (
              <XCircle className="w-20 h-20 text-red-500 mx-auto mb-4" />
            )}
            
            <h1 className="text-3xl font-bold text-white mb-2">
              {result.passed ? 'Congratulations!' : 'Keep Trying!'}
            </h1>
            
            <p className="text-gray-400">{result.feedback}</p>
          </div>
          
          <div className="bg-gray-700/50 rounded-lg p-6 mb-6">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-gray-400 text-sm mb-1">Your Score</p>
                <p className="text-3xl font-bold text-white">{result.score}%</p>
              </div>
              <div>
                <p className="text-gray-400 text-sm mb-1">Passing Score</p>
                <p className="text-3xl font-bold text-white">{result.passing_score}%</p>
              </div>
              <div>
                <p className="text-gray-400 text-sm mb-1">Correct Answers</p>
                <p className="text-xl font-semibold text-white">
                  {result.correct_answers} / {result.total_questions}
                </p>
              </div>
              <div>
                <p className="text-gray-400 text-sm mb-1">Time Spent</p>
                <p className="text-xl font-semibold text-white">
                  {formatTime(result.time_spent)}
                </p>
              </div>
            </div>
          </div>
          
          {result.certificate_issued && (
            <div className="bg-green-500/10 border border-green-500/30 rounded-lg p-4 mb-6">
              <div className="flex items-center gap-3">
                <Award className="w-6 h-6 text-green-500" />
                <div>
                  <p className="text-green-400 font-semibold">Certificate Earned!</p>
                  <p className="text-gray-400 text-sm">
                    Your certificate has been issued and added to your profile.
                  </p>
                </div>
              </div>
            </div>
          )}
          
          <button
            onClick={resetExam}
            className="w-full py-3 bg-gray-700 hover:bg-gray-600 text-white rounded-lg font-semibold transition-colors flex items-center justify-center gap-2"
          >
            <RotateCcw className="w-5 h-5" />
            Try Another Exam
          </button>
        </motion.div>
      </div>
    );
  }

  const currentQuestion = questions[currentQuestionIndex];
  
  return (
    <div className="min-h-screen p-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-4 mb-6 border border-gray-700">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold text-white">{exam.title}</h2>
              <p className="text-gray-400 text-sm">
                Question {currentQuestionIndex + 1} of {questions.length}
              </p>
            </div>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2 text-white">
                <Clock className="w-5 h-5 text-pink-500" />
                <span className="font-mono text-lg">{formatTime(timeLeft)}</span>
              </div>
            </div>
          </div>
          
          {/* Progress bar */}
          <div className="mt-4 bg-gray-700 rounded-full h-2 overflow-hidden">
            <motion.div
              className="h-full bg-pink-500"
              initial={{ width: 0 }}
              animate={{ width: `${((currentQuestionIndex + 1) / questions.length) * 100}%` }}
              transition={{ duration: 0.3 }}
            />
          </div>
        </div>
        
        {/* Question */}
        {currentQuestion && (
          <AnimatePresence mode="wait">
            <motion.div
              key={currentQuestion.id}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-6 border border-gray-700"
            >
              <div className="mb-6">
                <div className="flex items-start gap-3 mb-4">
                  <span className="flex-shrink-0 w-8 h-8 bg-pink-500 rounded-full flex items-center justify-center text-white font-semibold">
                    {currentQuestionIndex + 1}
                  </span>
                  <h3 className="text-lg font-medium text-white">{currentQuestion.question}</h3>
                </div>
                
                {currentQuestion.hint && (
                  <div className="bg-blue-500/10 border border-blue-500/30 rounded-lg p-3 mb-4">
                    <div className="flex items-start gap-2">
                      <AlertCircle className="w-4 h-4 text-blue-400 flex-shrink-0 mt-0.5" />
                      <p className="text-sm text-blue-400">{currentQuestion.hint}</p>
                    </div>
                  </div>
                )}
              </div>
              
              <div className="space-y-3">
                {currentQuestion.options?.map((option, index) => (
                  <button
                    key={index}
                    onClick={() => handleSelectAnswer(currentQuestion.id || 0, index)}
                    className={`w-full text-left p-4 rounded-lg border transition-all ${
                      selectedAnswers[currentQuestion.id || 0] === index
                        ? 'bg-pink-500/20 border-pink-500 text-white'
                        : 'bg-gray-700/30 border-gray-600 text-gray-300 hover:bg-gray-700/50'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span className={`w-8 h-8 rounded-full flex items-center justify-center font-semibold ${
                        selectedAnswers[currentQuestion.id || 0] === index
                          ? 'bg-pink-500 text-white'
                          : 'bg-gray-600 text-gray-300'
                      }`}>
                        {String.fromCharCode(65 + index)}
                      </span>
                      <span>{option}</span>
                    </div>
                  </button>
                ))}
              </div>
            </motion.div>
          </AnimatePresence>
        )}
        
        {/* Navigation */}
        <div className="mt-6 flex items-center justify-between">
          <button
            onClick={handlePreviousQuestion}
            disabled={currentQuestionIndex === 0}
            className="px-4 py-2 bg-gray-700 hover:bg-gray-600 disabled:bg-gray-800 disabled:opacity-50 text-white rounded-lg transition-colors"
          >
            Previous
          </button>
          
          <div className="flex items-center gap-2">
            {questions.map((_, index) => (
              <button
                key={index}
                onClick={() => setCurrentQuestionIndex(index)}
                className={`w-8 h-8 rounded-full font-semibold transition-all ${
                  index === currentQuestionIndex
                    ? 'bg-pink-500 text-white'
                    : selectedAnswers[questions[index]?.id || 0] !== undefined
                    ? 'bg-green-500/20 text-green-400 border border-green-500/30'
                    : 'bg-gray-700 text-gray-400'
                }`}
              >
                {index + 1}
              </button>
            ))}
          </div>
          
          {currentQuestionIndex === questions.length - 1 ? (
            <button
              onClick={handleSubmitExam}
              className="px-6 py-2 bg-green-500 hover:bg-green-600 text-white rounded-lg font-semibold transition-colors flex items-center gap-2"
            >
              Submit Exam
              <CheckCircle className="w-4 h-4" />
            </button>
          ) : (
            <button
              onClick={handleNextQuestion}
              className="px-4 py-2 bg-pink-500 hover:bg-pink-600 text-white rounded-lg transition-colors flex items-center gap-2"
            >
              Next
              <ChevronRight className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}