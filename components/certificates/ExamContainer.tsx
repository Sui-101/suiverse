'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { getExamsApi } from '@/src/infrastructure/api/mockClient';
import type { 
  DtoExamResponse,
  DtoExamQuestionResponse,
  DtoExamInstanceResponse,
  DtoExamResultResponse
} from '@/src/infrastructure/api/generated/models';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Brain, Clock, Award, CheckCircle, XCircle, 
  AlertCircle, ChevronRight, ChevronLeft, Home,
  Trophy, Target, Send, RefreshCw, Play, Mail, User
} from 'lucide-react';

export default function ExamContainer({ examId }: { examId: number }) {
  const router = useRouter();
  
  // Exam state
  const [exam, setExam] = useState<DtoExamResponse | null>(null);
  const [questions, setQuestions] = useState<DtoExamQuestionResponse[]>([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, number>>({});
  const [examInstance, setExamInstance] = useState<DtoExamInstanceResponse | null>(null);
  
  // UI state
  const [timeLeft, setTimeLeft] = useState(0);
  const [loading, setLoading] = useState(true);
  const [examStarted, setExamStarted] = useState(false);
  const [examCompleted, setExamCompleted] = useState(false);
  const [result, setResult] = useState<DtoExamResultResponse['data'] | null>(null);
  const [showWarning, setShowWarning] = useState(false);
  const [showStartScreen, setShowStartScreen] = useState(true);

  // Load exam data on mount
  useEffect(() => {
    loadExam();
  }, [examId]);

  // Timer countdown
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
      
      // Fetch exam details from mock API
      const response = await fetch(`/api/exams/${examId}`);
      const data = await response.json();
      
      if (data.success && data.data) {
        setExam({
          id: data.data.id,
          title: data.data.title,
          description: data.data.description,
          passing_score: data.data.pass_score || data.data.passing_score,
          time_limit: data.data.duration || data.data.time_limit,
          question_count: data.data.question_count,
          difficulty: data.data.difficulty,
          status: data.data.status
        } as any);
      } else {
        console.error('Failed to load exam data');
        router.push('/certificates');
      }
    } catch (error) {
      console.error('Failed to load exam:', error);
      router.push('/certificates');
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
      setShowStartScreen(false);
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
    
    // Check for unanswered questions
    const unansweredCount = questions.filter(q => 
      selectedAnswers[q.id || 0] === undefined
    ).length;
    
    if (unansweredCount > 0 && !showWarning) {
      setShowWarning(true);
      return;
    }
    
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
      
      // Don't show score - just mark as completed
      setResult({
        passed: false, // Hidden - will be sent via email
        score: 0, // Hidden from user
        correct_answers: 0, // Hidden from user
        total_questions: questions.length,
        time_spent: (exam.time_limit || 600) - timeLeft
      } as any);
      setExamCompleted(true);
    } catch (error) {
      console.error('Failed to submit exam:', error);
    } finally {
      setLoading(false);
      setShowWarning(false);
    }
  };

  const fetchExamStats = async (score: number, timeSpent: number) => {
    try {
      // Fetch general exam statistics
      const statsResponse = await fetch(`/api/exams/${examId}/stats`);
      const statsData = await statsResponse.json();
      if (statsData.success) {
        setExamStats(statsData.data);
      }
      
      // Calculate user performance
      const perfResponse = await fetch(`/api/exams/${examId}/stats`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ score, timeSpent })
      });
      const perfData = await perfResponse.json();
      if (perfData.success) {
        setUserPerformance(perfData.data);
      }
    } catch (error) {
      console.error('Failed to fetch exam statistics:', error);
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const getTimeColor = () => {
    if (timeLeft < 60) return 'text-red-500';
    if (timeLeft < 300) return 'text-yellow-500';
    return 'text-green-500';
  };

  // Loading state
  if (loading && !examStarted) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-center"
        >
          <Brain className="w-16 h-16 text-pink-500 animate-pulse mx-auto mb-4" />
          <p className="text-gray-400 text-lg">Loading exam...</p>
        </motion.div>
      </div>
    );
  }

  // Start screen
  if (showStartScreen && exam && !examStarted) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-2xl w-full bg-gray-800/50 backdrop-blur-xl rounded-2xl p-8 border border-gray-700"
        >
          <div className="text-center mb-8">
            <Brain className="w-20 h-20 text-pink-500 mx-auto mb-4" />
            <h1 className="text-3xl font-bold text-white mb-2">{exam.title}</h1>
            <p className="text-gray-400">{exam.description}</p>
          </div>
          
          <div className="grid grid-cols-2 gap-4 mb-8">
            <div className="bg-gray-700/50 rounded-lg p-4">
              <Clock className="w-5 h-5 text-pink-400 mb-2" />
              <p className="text-sm text-gray-400">Time Limit</p>
              <p className="text-xl font-semibold text-white">
                {Math.floor((exam.time_limit || 600) / 60)} minutes
              </p>
            </div>
            
            <div className="bg-gray-700/50 rounded-lg p-4">
              <CheckCircle className="w-5 h-5 text-green-400 mb-2" />
              <p className="text-sm text-gray-400">Passing Score</p>
              <p className="text-xl font-semibold text-white">{exam.passing_score}%</p>
            </div>
            
            <div className="bg-gray-700/50 rounded-lg p-4">
              <Brain className="w-5 h-5 text-blue-400 mb-2" />
              <p className="text-sm text-gray-400">Questions</p>
              <p className="text-xl font-semibold text-white">{exam.question_count}</p>
            </div>
            
            <div className="bg-gray-700/50 rounded-lg p-4">
              <Award className="w-5 h-5 text-yellow-400 mb-2" />
              <p className="text-sm text-gray-400">Difficulty</p>
              <p className="text-xl font-semibold capitalize text-white">{exam.difficulty}</p>
            </div>
          </div>
          
          <button
            onClick={startExam}
            className="w-full py-3 bg-gradient-to-r from-pink-500 to-purple-500 hover:from-pink-600 hover:to-purple-600 text-white rounded-xl font-semibold transition-all flex items-center justify-center gap-2"
          >
            <Play className="w-5 h-5" />
            Start Exam
          </button>
        </motion.div>
      </div>
    );
  }

  // Results screen
  if (examCompleted && result) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900/10 to-gray-900 flex items-center justify-center p-4">
        {/* Background decoration */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute -top-40 -right-40 w-80 h-80 bg-purple-500/20 rounded-full blur-3xl" />
          <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-blue-500/20 rounded-full blur-3xl" />
        </div>
        
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="max-w-3xl w-full relative"
        >
          {/* Main Card */}
          <div className="bg-gray-800/40 backdrop-blur-2xl rounded-3xl border border-gray-700/50 shadow-2xl overflow-hidden">
            {/* Header Section */}
            <div className="relative bg-gradient-to-r from-purple-600/20 to-blue-600/20 px-8 py-12 text-center border-b border-gray-700/50">
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", bounce: 0.5, duration: 0.8 }}
                className="inline-block mb-6"
              >
                <div className="relative">
                  <div className="absolute inset-0 bg-blue-500/30 blur-2xl animate-pulse" />
                  <Mail className="w-32 h-32 text-blue-400 relative" />
                </div>
              </motion.div>
              
              <motion.h1
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.3 }}
                className="text-4xl md:text-5xl font-bold mb-3"
              >
                <span className="bg-gradient-to-r from-white to-gray-300 bg-clip-text text-transparent">
                  Exam Completed
                </span>
              </motion.h1>
              
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.4 }}
                className="text-gray-400 text-lg max-w-lg mx-auto"
              >
                Thank you for completing the {exam.title || 'certification exam'}
              </motion.p>
            </div>
            
            {/* Email Notification Section */}
            <div className="px-8 py-10">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
                className="text-center mb-10"
              >
                <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-blue-500 to-purple-500 rounded-full mb-4">
                  <Mail className="w-10 h-10 text-white" />
                </div>
                <h2 className="text-2xl font-bold text-white mb-3">Exam Submitted Successfully</h2>
                <p className="text-gray-400 max-w-md mx-auto">
                  Your answers have been recorded and are being reviewed.
                </p>
                <div className="mt-6 p-4 bg-blue-500/10 rounded-xl border border-blue-500/30 max-w-sm mx-auto">
                  <p className="text-sm text-gray-300">Results will be sent via email in</p>
                  <p className="text-2xl font-bold text-blue-400 mt-1">2-3 Business Days</p>
                </div>
              </motion.div>
              
              {/* Stats Grid */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6 }}
                className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-10"
              >
                <div className="bg-gray-900/50 backdrop-blur rounded-2xl p-5 border border-gray-700/30">
                  <div className="flex items-center gap-3 mb-2">
                    <CheckCircle className="w-5 h-5 text-blue-400" />
                    <p className="text-gray-400 text-sm">Questions Answered</p>
                  </div>
                  <p className="text-3xl font-bold text-white">
                    {Object.keys(selectedAnswers).length}<span className="text-gray-500 text-lg">/{questions.length}</span>
                  </p>
                </div>
                
                <div className="bg-gray-900/50 backdrop-blur rounded-2xl p-5 border border-gray-700/30">
                  <div className="flex items-center gap-3 mb-2">
                    <Clock className="w-5 h-5 text-purple-400" />
                    <p className="text-gray-400 text-sm">Time Spent</p>
                  </div>
                  <p className="text-3xl font-bold text-white">
                    {formatTime(result.time_spent || 0)}
                  </p>
                </div>
                
                <div className="bg-gray-900/50 backdrop-blur rounded-2xl p-5 border border-gray-700/30">
                  <div className="flex items-center gap-3 mb-2">
                    <User className="w-5 h-5 text-green-400" />
                    <p className="text-gray-400 text-sm">Submission ID</p>
                  </div>
                  <p className="text-xl font-mono text-white">
                    #{String(examId).padStart(3, '0')}-{String(Date.now()).slice(-6)}
                  </p>
                </div>
              </motion.div>
              
              {/* What Happens Next */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.7 }}
                className="bg-gradient-to-r from-blue-600/10 to-purple-600/10 backdrop-blur rounded-2xl p-6 border border-blue-500/20 mb-8"
              >
                <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                  <AlertCircle className="w-5 h-5 text-blue-400" />
                  What Happens Next?
                </h3>
                <div className="space-y-3">
                  <div className="flex items-start gap-3">
                    <div className="w-6 h-6 rounded-full bg-blue-500/20 flex items-center justify-center flex-shrink-0 mt-0.5">
                      <span className="text-xs text-blue-400 font-bold">1</span>
                    </div>
                    <div>
                      <p className="text-white font-medium">Expert Review</p>
                      <p className="text-gray-400 text-sm">Our certification team will carefully review your answers</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="w-6 h-6 rounded-full bg-blue-500/20 flex items-center justify-center flex-shrink-0 mt-0.5">
                      <span className="text-xs text-blue-400 font-bold">2</span>
                    </div>
                    <div>
                      <p className="text-white font-medium">Email Notification</p>
                      <p className="text-gray-400 text-sm">You'll receive your score and detailed feedback via email</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="w-6 h-6 rounded-full bg-blue-500/20 flex items-center justify-center flex-shrink-0 mt-0.5">
                      <span className="text-xs text-blue-400 font-bold">3</span>
                    </div>
                    <div>
                      <p className="text-white font-medium">Certificate Issuance</p>
                      <p className="text-gray-400 text-sm">If you pass, your certificate will be available in your profile</p>
                    </div>
                  </div>
                </div>
              </motion.div>
              
              {/* Important Notice */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.8 }}
                className="bg-yellow-500/5 backdrop-blur rounded-2xl p-6 border border-yellow-500/20 mb-8"
              >
                <div className="flex items-start gap-4">
                  <div className="flex-shrink-0">
                    <div className="w-12 h-12 bg-yellow-500/20 rounded-xl flex items-center justify-center">
                      <AlertCircle className="w-6 h-6 text-yellow-400" />
                    </div>
                  </div>
                  <div className="flex-1">
                    <h3 className="text-lg font-semibold text-white mb-2">
                      Important Information
                    </h3>
                    <ul className="space-y-2 text-gray-400 text-sm">
                      <li className="flex items-start gap-2">
                        <span className="text-yellow-400 mt-1">•</span>
                        <span>Keep your submission ID for reference: <span className="font-mono text-white">#{String(examId).padStart(3, '0')}-{String(Date.now()).slice(-6)}</span></span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-yellow-400 mt-1">•</span>
                        <span>Check your email inbox and spam folder for results</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-yellow-400 mt-1">•</span>
                        <span>You can retake this exam after 7 days if needed</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-yellow-400 mt-1">•</span>
                        <span>Contact support@suiverse.org if you don't receive results within 3 days</span>
                      </li>
                    </ul>
                  </div>
                </div>
              </motion.div>
              
              {/* Action Buttons */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.9 }}
                className="flex flex-col sm:flex-row gap-4"
              >
                <button
                  onClick={() => router.push('/certificates')}
                  className="flex-1 relative group overflow-hidden rounded-xl"
                >
                  <div className="absolute inset-0 bg-gradient-to-r from-gray-700 to-gray-600 transition-all duration-300 group-hover:scale-105" />
                  <div className="relative px-6 py-4 flex items-center justify-center gap-3">
                    <Home className="w-5 h-5 text-white" />
                    <span className="text-white font-semibold">Back to Certificates</span>
                  </div>
                </button>
                
                {!result.passed && (
                  <button
                    onClick={() => window.location.reload()}
                    className="flex-1 relative group overflow-hidden rounded-xl"
                  >
                    <div className="absolute inset-0 bg-gradient-to-r from-orange-500 to-red-500 transition-all duration-300 group-hover:scale-105" />
                    <div className="relative px-6 py-4 flex items-center justify-center gap-3">
                      <RefreshCw className="w-5 h-5 text-white" />
                      <span className="text-white font-semibold">Retake Exam</span>
                    </div>
                  </button>
                )}
                
                <button
                  onClick={() => router.push('/dashboard')}
                  className="flex-1 relative group overflow-hidden rounded-xl"
                >
                  <div className="absolute inset-0 bg-gradient-to-r from-blue-600 to-purple-600 transition-all duration-300 group-hover:scale-105" />
                  <div className="relative px-6 py-4 flex items-center justify-center gap-3">
                    <User className="w-5 h-5 text-white" />
                    <span className="text-white font-semibold">Go to Dashboard</span>
                  </div>
                </button>
              </motion.div>
            </div>
          </div>
        </motion.div>
      </div>
    );
  }

  // Exam questions screen
  if (examStarted && questions.length > 0) {
    const currentQuestion = questions[currentQuestionIndex];
    const progress = ((currentQuestionIndex + 1) / questions.length) * 100;
    
    return (
      <div className="min-h-screen p-4">
        <div className="max-w-5xl mx-auto">
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-gray-800/50 backdrop-blur-xl rounded-2xl p-6 mb-6 border border-gray-700"
          >
            <div className="flex items-center justify-between mb-4">
              <div>
                <h1 className="text-2xl font-bold text-white">{exam?.title}</h1>
                <p className="text-gray-400">
                  Question {currentQuestionIndex + 1} of {questions.length}
                </p>
              </div>
              <div className={`text-2xl font-mono font-bold ${getTimeColor()}`}>
                {formatTime(timeLeft)}
              </div>
            </div>
            
            <div className="h-2 bg-gray-700 rounded-full overflow-hidden">
              <motion.div
                className="h-full bg-gradient-to-r from-pink-500 to-purple-500"
                initial={{ width: 0 }}
                animate={{ width: `${progress}%` }}
                transition={{ duration: 0.3 }}
              />
            </div>
          </motion.div>
          
          {/* Question */}
          {currentQuestion && (
            <AnimatePresence mode="wait">
              <motion.div
                key={currentQuestion.id}
                initial={{ opacity: 0, x: 50 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -50 }}
                className="bg-gray-800/50 backdrop-blur-xl rounded-2xl p-8 border border-gray-700 mb-6"
              >
                <div className="mb-6">
                  <h2 className="text-xl font-medium text-white mb-4">
                    {currentQuestion.question}
                  </h2>
                  
                  {currentQuestion.hint && (
                    <div className="bg-blue-500/10 border border-blue-500/30 rounded-lg p-3">
                      <div className="flex items-start gap-2">
                        <AlertCircle className="w-4 h-4 text-blue-400 mt-0.5" />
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
                      className={`w-full text-left p-4 rounded-xl border-2 transition-all ${
                        selectedAnswers[currentQuestion.id || 0] === index
                          ? 'bg-pink-500/20 border-pink-500'
                          : 'bg-gray-700/30 border-gray-600 hover:border-gray-500'
                      }`}
                    >
                      <div className="flex items-center gap-4">
                        <span className={`w-10 h-10 rounded-lg flex items-center justify-center font-bold ${
                          selectedAnswers[currentQuestion.id || 0] === index
                            ? 'bg-pink-500 text-white'
                            : 'bg-gray-600 text-gray-300'
                        }`}>
                          {String.fromCharCode(65 + index)}
                        </span>
                        <span className="text-lg text-gray-300">{option}</span>
                      </div>
                    </button>
                  ))}
                </div>
              </motion.div>
            </AnimatePresence>
          )}
          
          {/* Navigation */}
          <div className="bg-gray-800/50 backdrop-blur-xl rounded-2xl p-6 border border-gray-700">
            <div className="grid grid-cols-10 gap-2 mb-6">
              {questions.map((q, index) => (
                <button
                  key={index}
                  onClick={() => setCurrentQuestionIndex(index)}
                  className={`aspect-square rounded-lg font-semibold text-sm transition-all ${
                    index === currentQuestionIndex
                      ? 'bg-pink-500 text-white'
                      : selectedAnswers[q.id || 0] !== undefined
                      ? 'bg-green-500/20 text-green-400 border border-green-500/30'
                      : 'bg-gray-700 text-gray-400'
                  }`}
                >
                  {index + 1}
                </button>
              ))}
            </div>
            
            <div className="flex items-center justify-between">
              <button
                onClick={handlePreviousQuestion}
                disabled={currentQuestionIndex === 0}
                className="px-6 py-3 bg-gray-700 hover:bg-gray-600 disabled:opacity-50 text-white rounded-xl transition-all flex items-center gap-2"
              >
                <ChevronLeft className="w-5 h-5" />
                Previous
              </button>
              
              {currentQuestionIndex === questions.length - 1 ? (
                <button
                  onClick={handleSubmitExam}
                  className="px-6 py-3 bg-green-500 hover:bg-green-600 text-white rounded-xl font-semibold transition-all flex items-center gap-2"
                >
                  <Send className="w-5 h-5" />
                  Submit Exam
                </button>
              ) : (
                <button
                  onClick={handleNextQuestion}
                  className="px-6 py-3 bg-pink-500 hover:bg-pink-600 text-white rounded-xl transition-all flex items-center gap-2"
                >
                  Next
                  <ChevronRight className="w-5 h-5" />
                </button>
              )}
            </div>
          </div>
        </div>
        
        {/* Warning Modal */}
        <AnimatePresence>
          {showWarning && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4"
              onClick={() => setShowWarning(false)}
            >
              <motion.div
                initial={{ scale: 0.9 }}
                animate={{ scale: 1 }}
                className="bg-gray-800 rounded-xl p-6 max-w-md w-full border border-gray-700"
                onClick={(e) => e.stopPropagation()}
              >
                <AlertCircle className="w-12 h-12 text-yellow-500 mx-auto mb-4" />
                <h3 className="text-xl font-bold text-white text-center mb-2">
                  Unanswered Questions
                </h3>
                <p className="text-gray-400 text-center mb-6">
                  You have {questions.filter(q => selectedAnswers[q.id || 0] === undefined).length} unanswered questions. 
                  Are you sure you want to submit?
                </p>
                <div className="flex gap-3">
                  <button
                    onClick={() => setShowWarning(false)}
                    className="flex-1 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded-lg"
                  >
                    Go Back
                  </button>
                  <button
                    onClick={handleSubmitExam}
                    className="flex-1 py-2 bg-red-500 hover:bg-red-600 text-white rounded-lg"
                  >
                    Submit Anyway
                  </button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    );
  }

  return null;
}