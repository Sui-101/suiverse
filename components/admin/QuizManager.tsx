'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Brain, Plus, Edit, Trash2, Eye, Search, Filter,
  ChevronLeft, ChevronRight, RefreshCw, Check, X,
  Clock, AlertCircle, HelpCircle, ListOrdered, 
  CheckCircle, XCircle, Award, TrendingUp, BarChart,
  Zap, Target, Sparkles, Lock, Unlock, Send,
  BookOpen, Lightbulb, GraduationCap, Gauge
} from 'lucide-react';
import { useToast } from '@/src/presentation/contexts/ToastContext';
import { getQuizzesApi } from '@/src/infrastructure/api/mockClient';
import type {
  DtoQuizResponse,
  DtoQuizRequest,
  DtoQuizRequestDifficultyEnum,
  DtoQuizResponseWrapped,
  DtoQuizListPagedResponse,
  DtoSuccessMessageResponse,
  DtoStandardResponse
} from '@/src/infrastructure/api/generated/models';

// Type definitions
interface QuizFormData {
  question: string;
  options: string[];
  answer: number;
  difficulty: string;
}

interface QuizFilters {
  difficulty?: string;
  searchQuery?: string;
  status?: 'all' | 'pending' | 'approved';
}

// Constants
const ITEMS_PER_PAGE = 10;

const DIFFICULTY_OPTIONS: Array<{
  value: string;
  label: string;
  color: string;
  icon: string;
}> = [
  { value: 'easy', label: 'Easy', color: 'green', icon: '🟢' },
  { value: 'medium', label: 'Medium', color: 'yellow', icon: '🟡' },
  { value: 'hard', label: 'Hard', color: 'orange', icon: '🔶' },
  { value: 'expert', label: 'Expert', color: 'red', icon: '🔴' }
];

const DEFAULT_FORM_DATA: QuizFormData = {
  question: '',
  options: ['', '', '', ''],
  answer: 0,
  difficulty: 'easy'
};

export default function QuizManager() {
  // State management
  const [quizzes, setQuizzes] = useState<DtoQuizResponse[]>([]);
  const [pendingQuizzes, setPendingQuizzes] = useState<DtoQuizResponse[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [totalPages, setTotalPages] = useState<number>(1);
  const [totalItems, setTotalItems] = useState<number>(0);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [filters, setFilters] = useState<QuizFilters>({});
  const [showEditModal, setShowEditModal] = useState<boolean>(false);
  const [showDetailsModal, setShowDetailsModal] = useState<boolean>(false);
  const [editingQuiz, setEditingQuiz] = useState<DtoQuizResponse | null>(null);
  const [viewingQuiz, setViewingQuiz] = useState<DtoQuizResponse | null>(null);
  const [formData, setFormData] = useState<QuizFormData>(DEFAULT_FORM_DATA);
  const [activeTab, setActiveTab] = useState<'all' | 'pending'>('all');
  
  const { showSuccess, showError, showInfo } = useToast();
  
  // Fetch all quizzes
  const fetchQuizzes = useCallback(async (): Promise<void> => {
    setLoading(true);
    try {
      const quizzesApi = getQuizzesApi();
      const response = await quizzesApi.v1QuizzesGet({
        page: currentPage,
        size: ITEMS_PER_PAGE
      });
      
      if (response.data?.data?.items) {
        setQuizzes(response.data.data.items);
        setTotalItems(response.data.data.meta?.total || 0);
        setTotalPages(response.data.data.meta?.total_pages || 1);
      } else if (response.data?.data) {
        // Fallback if items is not nested
        setQuizzes(response.data.data as any);
      }
    } catch (error) {
      console.error('Failed to fetch quizzes:', error);
      showError('Failed to load quizzes');
    } finally {
      setLoading(false);
    }
  }, [currentPage, showError]);
  
  // Fetch pending quizzes (admin)
  const fetchPendingQuizzes = useCallback(async (): Promise<void> => {
    try {
      const quizzesApi = getQuizzesApi();
      const response = await quizzesApi.v1QuizzesAdminPendingGet();
      
      if (response.data?.data) {
        setPendingQuizzes(response.data.data as any);
      }
    } catch (error) {
      console.error('Failed to fetch pending quizzes:', error);
      // Don't show error for pending quizzes as it might be a permission issue
    }
  }, []);
  
  useEffect(() => {
    void fetchQuizzes();
    void fetchPendingQuizzes();
  }, [fetchQuizzes, fetchPendingQuizzes]);
  
  // Handle quiz deletion
  const handleDelete = useCallback(async (id: number): Promise<void> => {
    const confirmed = window.confirm('Are you sure you want to delete this quiz?');
    if (!confirmed) return;
    
    try {
      const quizzesApi = getQuizzesApi();
      await quizzesApi.v1QuizzesAdminIdDelete({ id });
      showSuccess('Quiz deleted successfully');
      await fetchQuizzes();
      await fetchPendingQuizzes();
    } catch (error) {
      console.error('Failed to delete quiz:', error);
      showError('Failed to delete quiz');
    }
  }, [showSuccess, showError, fetchQuizzes, fetchPendingQuizzes]);
  
  // Handle quiz approval
  const handleApprove = useCallback(async (id: number): Promise<void> => {
    try {
      const quizzesApi = getQuizzesApi();
      await quizzesApi.v1QuizzesAdminIdApprovePut({ id });
      showSuccess('Quiz approved successfully');
      await fetchQuizzes();
      await fetchPendingQuizzes();
    } catch (error) {
      console.error('Failed to approve quiz:', error);
      showError('Failed to approve quiz');
    }
  }, [showSuccess, showError, fetchQuizzes, fetchPendingQuizzes]);
  
  // Open edit modal
  const handleEditClick = useCallback((quiz: DtoQuizResponse): void => {
    setEditingQuiz(quiz);
    setFormData({
      question: quiz.question || '',
      options: quiz.options || ['', '', '', ''],
      answer: 0, // The API doesn't return the answer in the response
      difficulty: quiz.difficulty || 'easy'
    });
    setShowEditModal(true);
  }, []);
  
  // Open details modal
  const handleViewDetails = useCallback((quiz: DtoQuizResponse): void => {
    setViewingQuiz(quiz);
    setShowDetailsModal(true);
  }, []);
  
  // Handle form submission
  const handleSubmit = useCallback(async (e: React.FormEvent): Promise<void> => {
    e.preventDefault();
    
    // Validate form data
    if (!formData.question.trim()) {
      showError('Question is required');
      return;
    }
    
    if (formData.options.some(opt => !opt.trim())) {
      showError('All options must be filled');
      return;
    }
    
    if (formData.answer < 0 || formData.answer >= formData.options.length) {
      showError('Please select a valid answer');
      return;
    }
    
    try {
      const request: DtoQuizRequest = {
        question: formData.question,
        options: formData.options,
        answer: formData.answer,
        difficulty: formData.difficulty as string
      };
      
      if (editingQuiz?.id) {
        // Update existing quiz
        const quizzesApi = getQuizzesApi();
        await quizzesApi.v1QuizzesAdminIdPatch({
          id: editingQuiz.id,
          request
        });
        showSuccess('Quiz updated successfully');
      } else {
        // Create new quiz
        const quizzesApi = getQuizzesApi();
        await quizzesApi.v1QuizzesPost({ request });
        showSuccess('Quiz created successfully');
      }
      
      setShowEditModal(false);
      setEditingQuiz(null);
      setFormData(DEFAULT_FORM_DATA);
      await fetchQuizzes();
      await fetchPendingQuizzes();
    } catch (error) {
      console.error('Failed to save quiz:', error);
      showError('Failed to save quiz');
    }
  }, [editingQuiz, formData, showSuccess, showError, fetchQuizzes, fetchPendingQuizzes]);
  
  // Update option
  const updateOption = useCallback((index: number, value: string): void => {
    setFormData(prev => ({
      ...prev,
      options: prev.options.map((opt, i) => i === index ? value : opt)
    }));
  }, []);
  
  // Add option
  const addOption = useCallback((): void => {
    if (formData.options.length < 6) {
      setFormData(prev => ({
        ...prev,
        options: [...prev.options, '']
      }));
    }
  }, [formData.options.length]);
  
  // Remove option
  const removeOption = useCallback((index: number): void => {
    if (formData.options.length > 2) {
      setFormData(prev => ({
        ...prev,
        options: prev.options.filter((_, i) => i !== index),
        answer: prev.answer >= index ? Math.max(0, prev.answer - 1) : prev.answer
      }));
    }
  }, [formData.options.length]);
  
  // Get difficulty color
  const getDifficultyColor = (difficulty?: string): string => {
    const option = DIFFICULTY_OPTIONS.find(d => d.value === difficulty);
    return option?.color || 'gray';
  };
  
  // Filter quizzes based on search and filters
  const filteredQuizzes = useMemo(() => {
    let filtered = activeTab === 'pending' ? pendingQuizzes : quizzes;
    
    if (searchQuery) {
      filtered = filtered.filter(quiz =>
        quiz.question?.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }
    
    if (filters.difficulty) {
      filtered = filtered.filter(quiz => quiz.difficulty === filters.difficulty);
    }
    
    return filtered;
  }, [quizzes, pendingQuizzes, activeTab, searchQuery, filters]);
  
  // Format date
  const formatDate = (dateString?: string): string => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };
  
  return (
    <div className="space-y-6">
      {/* Header Section */}
      <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-6 border border-gray-700/50">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold text-white flex items-center gap-2">
              <Brain className="w-7 h-7 text-pink-400" />
              Quiz Management
            </h2>
            <p className="text-gray-400 mt-1">Create and manage quiz questions</p>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => {
                setEditingQuiz(null);
                setFormData(DEFAULT_FORM_DATA);
                setShowEditModal(true);
              }}
              className="px-4 py-2 bg-pink-500 hover:bg-pink-600 text-white rounded-lg transition-colors flex items-center gap-2"
            >
              <Plus className="w-5 h-5" />
              New Quiz
            </button>
            <button
              onClick={() => {
                void fetchQuizzes();
                void fetchPendingQuizzes();
              }}
              className="p-2 hover:bg-gray-700 rounded-lg transition-colors"
              disabled={loading}
            >
              <RefreshCw className={`w-5 h-5 text-gray-400 ${loading ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>
        
        {/* Tabs */}
        <div className="flex items-center gap-2 mb-4">
          <button
            onClick={() => setActiveTab('all')}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              activeTab === 'all'
                ? 'bg-pink-500 text-white'
                : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
            }`}
          >
            All Quizzes ({quizzes.length})
          </button>
          {pendingQuizzes.length > 0 && (
            <button
              onClick={() => setActiveTab('pending')}
              className={`px-4 py-2 rounded-lg font-medium transition-colors flex items-center gap-2 ${
                activeTab === 'pending'
                  ? 'bg-yellow-500 text-white'
                  : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
              }`}
            >
              Pending Review
              <span className="px-2 py-0.5 bg-white/20 rounded-full text-xs">
                {pendingQuizzes.length}
              </span>
            </button>
          )}
        </div>
        
        {/* Search and Filters */}
        <div className="flex flex-col lg:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search quizzes..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-gray-700/50 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-pink-500"
            />
          </div>
          
          <select
            value={filters.difficulty || ''}
            onChange={(e) => setFilters(prev => ({
              ...prev,
              difficulty: e.target.value || undefined
            }))}
            className="px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white"
          >
            <option value="">All Difficulties</option>
            {DIFFICULTY_OPTIONS.map(option => (
              <option key={option.value} value={option.value}>
                {option.icon} {option.label}
              </option>
            ))}
          </select>
        </div>
      </div>
      
      {/* Statistics Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-4 border border-gray-700/50">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm">Total Quizzes</p>
              <p className="text-2xl font-bold text-white">{totalItems}</p>
            </div>
            <Brain className="w-8 h-8 text-pink-400/20" />
          </div>
        </div>
        
        <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-4 border border-gray-700/50">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm">Easy</p>
              <p className="text-2xl font-bold text-green-400">
                {quizzes.filter(q => q.difficulty === 'easy').length}
              </p>
            </div>
            <Sparkles className="w-8 h-8 text-green-400/20" />
          </div>
        </div>
        
        <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-4 border border-gray-700/50">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm">Medium</p>
              <p className="text-2xl font-bold text-yellow-400">
                {quizzes.filter(q => q.difficulty === 'medium').length}
              </p>
            </div>
            <Target className="w-8 h-8 text-yellow-400/20" />
          </div>
        </div>
        
        <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-4 border border-gray-700/50">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm">Hard/Expert</p>
              <p className="text-2xl font-bold text-red-400">
                {quizzes.filter(q => q.difficulty === 'hard' || q.difficulty === 'expert').length}
              </p>
            </div>
            <Zap className="w-8 h-8 text-red-400/20" />
          </div>
        </div>
      </div>
      
      {/* Quizzes Table */}
      <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl border border-gray-700/50 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-900/50 border-b border-gray-700">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                  Question
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                  Difficulty
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                  Options
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                  Created
                </th>
                {activeTab === 'pending' && (
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                    Status
                  </th>
                )}
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-700">
              {loading ? (
                <tr>
                  <td colSpan={activeTab === 'pending' ? 6 : 5} className="px-6 py-12 text-center">
                    <RefreshCw className="w-8 h-8 text-pink-400 animate-spin mx-auto mb-2" />
                    <p className="text-gray-400">Loading quizzes...</p>
                  </td>
                </tr>
              ) : filteredQuizzes.length === 0 ? (
                <tr>
                  <td colSpan={activeTab === 'pending' ? 6 : 5} className="px-6 py-12 text-center">
                    <HelpCircle className="w-12 h-12 text-gray-600 mx-auto mb-3" />
                    <p className="text-gray-400">No quizzes found</p>
                  </td>
                </tr>
              ) : (
                filteredQuizzes.map((quiz) => (
                  <tr key={quiz.id} className="hover:bg-gray-700/30 transition-colors">
                    <td className="px-6 py-4">
                      <p className="text-white font-medium line-clamp-2">
                        {quiz.question || 'No question'}
                      </p>
                    </td>
                    
                    <td className="px-6 py-4">
                      <span className={`px-2 py-1 rounded text-xs font-medium inline-flex items-center gap-1
                        ${getDifficultyColor(quiz.difficulty) === 'green' ? 'bg-green-500/20 text-green-400' :
                          getDifficultyColor(quiz.difficulty) === 'yellow' ? 'bg-yellow-500/20 text-yellow-400' :
                          getDifficultyColor(quiz.difficulty) === 'orange' ? 'bg-orange-500/20 text-orange-400' :
                          getDifficultyColor(quiz.difficulty) === 'red' ? 'bg-red-500/20 text-red-400' :
                          'bg-gray-500/20 text-gray-400'}
                      `}>
                        {DIFFICULTY_OPTIONS.find(d => d.value === quiz.difficulty)?.icon}
                        {quiz.difficulty || 'Unknown'}
                      </span>
                    </td>
                    
                    <td className="px-6 py-4">
                      <span className="text-gray-300">
                        {quiz.options?.length || 0} options
                      </span>
                    </td>
                    
                    <td className="px-6 py-4">
                      <span className="text-sm text-gray-400">
                        {formatDate(quiz.created_at)}
                      </span>
                    </td>
                    
                    {activeTab === 'pending' && (
                      <td className="px-6 py-4">
                        <span className="px-2 py-1 bg-yellow-500/20 text-yellow-400 rounded text-xs font-medium">
                          Pending Review
                        </span>
                      </td>
                    )}
                    
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => handleViewDetails(quiz)}
                          className="p-1 hover:bg-gray-700 rounded transition-colors"
                          title="View Details"
                        >
                          <Eye className="w-4 h-4 text-gray-400" />
                        </button>
                        
                        {activeTab === 'pending' ? (
                          <>
                            <button
                              onClick={() => quiz.id && handleApprove(quiz.id)}
                              className="p-1 hover:bg-gray-700 rounded transition-colors"
                              title="Approve"
                            >
                              <CheckCircle className="w-4 h-4 text-green-400" />
                            </button>
                            <button
                              onClick={() => quiz.id && handleDelete(quiz.id)}
                              className="p-1 hover:bg-gray-700 rounded transition-colors"
                              title="Reject"
                            >
                              <XCircle className="w-4 h-4 text-red-400" />
                            </button>
                          </>
                        ) : (
                          <>
                            <button
                              onClick={() => handleEditClick(quiz)}
                              className="p-1 hover:bg-gray-700 rounded transition-colors"
                              title="Edit"
                            >
                              <Edit className="w-4 h-4 text-pink-400" />
                            </button>
                            <button
                              onClick={() => quiz.id && handleDelete(quiz.id)}
                              className="p-1 hover:bg-gray-700 rounded transition-colors"
                              title="Delete"
                            >
                              <Trash2 className="w-4 h-4 text-red-400" />
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        
        {/* Pagination */}
        {totalPages > 1 && activeTab === 'all' && (
          <div className="px-6 py-4 border-t border-gray-700 flex items-center justify-between">
            <div className="text-sm text-gray-400">
              Showing {((currentPage - 1) * ITEMS_PER_PAGE) + 1} to{' '}
              {Math.min(currentPage * ITEMS_PER_PAGE, totalItems)} of {totalItems} quizzes
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                disabled={currentPage === 1}
                className="p-2 hover:bg-gray-700 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                <ChevronLeft className="w-5 h-5 text-gray-400" />
              </button>
              <span className="px-3 py-1 text-sm text-white">
                Page {currentPage} of {totalPages}
              </span>
              <button
                onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                disabled={currentPage === totalPages}
                className="p-2 hover:bg-gray-700 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                <ChevronRight className="w-5 h-5 text-gray-400" />
              </button>
            </div>
          </div>
        )}
      </div>
      
      {/* Edit/Create Modal */}
      <AnimatePresence>
        {showEditModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4"
            onClick={() => setShowEditModal(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-gray-800 rounded-xl max-w-2xl w-full max-h-[90vh] overflow-hidden border border-gray-700"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Modal Header */}
              <div className="px-6 py-4 border-b border-gray-700 flex items-center justify-between">
                <h3 className="text-xl font-bold text-white flex items-center gap-2">
                  <Brain className="w-6 h-6 text-pink-400" />
                  {editingQuiz ? 'Edit Quiz' : 'Create New Quiz'}
                </h3>
                <button
                  onClick={() => setShowEditModal(false)}
                  className="p-2 hover:bg-gray-700 rounded-lg transition-colors"
                >
                  <X className="w-5 h-5 text-gray-400" />
                </button>
              </div>
              
              {/* Modal Content */}
              <form onSubmit={handleSubmit} className="p-6 space-y-6 max-h-[calc(90vh-120px)] overflow-y-auto">
                {/* Question */}
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-gray-300">
                    Question <span className="text-red-400">*</span>
                  </label>
                  <textarea
                    value={formData.question}
                    onChange={(e) => setFormData(prev => ({ ...prev, question: e.target.value }))}
                    className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-pink-500"
                    placeholder="Enter the quiz question..."
                    rows={3}
                    required
                  />
                </div>
                
                {/* Difficulty */}
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-gray-300">
                    Difficulty <span className="text-red-400">*</span>
                  </label>
                  <select
                    value={formData.difficulty}
                    onChange={(e) => setFormData(prev => ({ 
                      ...prev, 
                      difficulty: e.target.value
                    }))}
                    className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:border-pink-500"
                    required
                  >
                    {DIFFICULTY_OPTIONS.map(option => (
                      <option key={option.value} value={option.value}>
                        {option.icon} {option.label}
                      </option>
                    ))}
                  </select>
                </div>
                
                {/* Options */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="block text-sm font-medium text-gray-300">
                      Options <span className="text-red-400">*</span>
                    </label>
                    {formData.options.length < 6 && (
                      <button
                        type="button"
                        onClick={addOption}
                        className="px-3 py-1 bg-gray-700 hover:bg-gray-600 text-white rounded-lg text-sm transition-colors flex items-center gap-1"
                      >
                        <Plus className="w-4 h-4" />
                        Add Option
                      </button>
                    )}
                  </div>
                  
                  <div className="space-y-3">
                    {formData.options.map((option, index) => (
                      <div key={index} className="flex items-center gap-2">
                        <input
                          type="radio"
                          name="answer"
                          checked={formData.answer === index}
                          onChange={() => setFormData(prev => ({ ...prev, answer: index }))}
                          className="text-pink-500 focus:ring-pink-500"
                        />
                        <input
                          type="text"
                          value={option}
                          onChange={(e) => updateOption(index, e.target.value)}
                          className="flex-1 px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-pink-500"
                          placeholder={`Option ${index + 1}`}
                          required
                        />
                        {formData.options.length > 2 && (
                          <button
                            type="button"
                            onClick={() => removeOption(index)}
                            className="p-2 hover:bg-gray-700 rounded-lg transition-colors"
                          >
                            <X className="w-4 h-4 text-red-400" />
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                  
                  <p className="text-xs text-gray-400 mt-2">
                    Select the radio button next to the correct answer
                  </p>
                </div>
              </form>
              
              {/* Modal Footer */}
              <div className="px-6 py-4 border-t border-gray-700 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowEditModal(false)}
                  className="px-4 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded-lg transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  onClick={handleSubmit}
                  className="px-6 py-2 bg-pink-500 hover:bg-pink-600 text-white rounded-lg transition-colors flex items-center gap-2"
                >
                  <Check className="w-5 h-5" />
                  {editingQuiz ? 'Update Quiz' : 'Create Quiz'}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
      
      {/* Details Modal */}
      <AnimatePresence>
        {showDetailsModal && viewingQuiz && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4"
            onClick={() => setShowDetailsModal(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-gray-800 rounded-xl max-w-2xl w-full max-h-[90vh] overflow-hidden border border-gray-700"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Modal Header */}
              <div className="px-6 py-4 border-b border-gray-700 flex items-center justify-between">
                <h3 className="text-xl font-bold text-white">Quiz Details</h3>
                <button
                  onClick={() => setShowDetailsModal(false)}
                  className="p-2 hover:bg-gray-700 rounded-lg transition-colors"
                >
                  <X className="w-5 h-5 text-gray-400" />
                </button>
              </div>
              
              {/* Modal Content */}
              <div className="p-6 space-y-6 max-h-[calc(90vh-80px)] overflow-y-auto">
                {/* Question */}
                <div>
                  <h4 className="text-sm font-medium text-gray-400 mb-2">Question</h4>
                  <p className="text-white text-lg">{viewingQuiz.question}</p>
                </div>
                
                {/* Metadata */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <h4 className="text-sm font-medium text-gray-400 mb-2">ID</h4>
                    <p className="text-white">{viewingQuiz.id}</p>
                  </div>
                  
                  <div>
                    <h4 className="text-sm font-medium text-gray-400 mb-2">Difficulty</h4>
                    <span className={`px-3 py-1 rounded-lg text-sm font-medium inline-flex items-center gap-1
                      ${getDifficultyColor(viewingQuiz.difficulty) === 'green' ? 'bg-green-500/20 text-green-400' :
                        getDifficultyColor(viewingQuiz.difficulty) === 'yellow' ? 'bg-yellow-500/20 text-yellow-400' :
                        getDifficultyColor(viewingQuiz.difficulty) === 'orange' ? 'bg-orange-500/20 text-orange-400' :
                        getDifficultyColor(viewingQuiz.difficulty) === 'red' ? 'bg-red-500/20 text-red-400' :
                        'bg-gray-500/20 text-gray-400'}
                    `}>
                      {DIFFICULTY_OPTIONS.find(d => d.value === viewingQuiz.difficulty)?.icon}
                      {viewingQuiz.difficulty || 'Unknown'}
                    </span>
                  </div>
                  
                  <div>
                    <h4 className="text-sm font-medium text-gray-400 mb-2">Created At</h4>
                    <p className="text-white">{formatDate(viewingQuiz.created_at)}</p>
                  </div>
                  
                  <div>
                    <h4 className="text-sm font-medium text-gray-400 mb-2">Number of Options</h4>
                    <p className="text-white">{viewingQuiz.options?.length || 0}</p>
                  </div>
                </div>
                
                {/* Options */}
                <div>
                  <h4 className="text-sm font-medium text-gray-400 mb-3">Answer Options</h4>
                  <div className="space-y-2">
                    {viewingQuiz.options?.map((option, index) => (
                      <div 
                        key={index} 
                        className="flex items-center gap-3 p-3 bg-gray-700/50 rounded-lg"
                      >
                        <span className="flex items-center justify-center w-8 h-8 bg-gray-600 rounded-full text-sm font-medium text-white">
                          {String.fromCharCode(65 + index)}
                        </span>
                        <span className="text-gray-300">{option}</span>
                      </div>
                    ))}
                  </div>
                </div>
                
                {/* Note */}
                <div className="p-4 bg-yellow-500/10 border border-yellow-500/20 rounded-lg">
                  <div className="flex items-start gap-3">
                    <AlertCircle className="w-5 h-5 text-yellow-400 flex-shrink-0 mt-0.5" />
                    <div className="text-sm text-yellow-400">
                      <p className="font-medium mb-1">Note</p>
                      <p>The correct answer is not displayed here for security reasons. It is stored securely on the server.</p>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}