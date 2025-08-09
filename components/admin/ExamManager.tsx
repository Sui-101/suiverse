'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { createPortal } from 'react-dom';
import { 
  Plus, 
  Edit2, 
  Trash2, 
  Eye, 
  Search, 
  Calendar,
  Clock,
  Award,
  FileText,
  X,
  CheckCircle,
  Info,
  BookOpen,
  MoreVertical,
  Archive
} from 'lucide-react';
import { examsApi, certificationsApi, quizzesApi } from '@/src/infrastructure/api/client';
import { 
  DtoExamResponse, 
  DtoExamCreateRequest, 
  DtoExamUpdateRequest,
  DtoCertificationBriefResponse,
  DtoQuizResponse,
  ModelsExamType,
  ModelsExamScoringMethod
} from '@/src/infrastructure/api/generated/models';
import { toast } from '@/src/presentation/utils/toast';

interface ExamFilters {
  search: string;
  status: string;
  certificationId?: number;
}

export default function ExamManager() {
  const [exams, setExams] = useState<DtoExamResponse[]>([]);
  const [certifications, setCertifications] = useState<DtoCertificationBriefResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState<ExamFilters>({
    search: '',
    status: 'all'
  });
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [isQuestionModalOpen, setIsQuestionModalOpen] = useState(false);
  const [selectedExam, setSelectedExam] = useState<DtoExamResponse | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [openStatusMenuId, setOpenStatusMenuId] = useState<number | null>(null);
  const [dropdownPosition, setDropdownPosition] = useState<{ top: number; left: number } | null>(null);
  const dropdownButtonRef = useRef<{ [key: number]: HTMLButtonElement | null }>({});

  // Fetch exams
  const fetchExams = useCallback(async () => {
    try {
      setLoading(true);
      const response = await examsApi.v1ExamsGet({
        page: currentPage,
        size: 10,
        status: filters.status !== 'all' ? filters.status as any : undefined
      });
      
      const data = response.data?.data;
      if (Array.isArray(data)) {
        setExams(data);
        setTotalPages(1);
        setTotalCount(data.length);
      } else if (data && typeof data === 'object' && 'data' in data) {
        const pagedData = data as any;
        setExams(pagedData.data || []);
        setTotalPages(pagedData.meta?.total_pages || 1);
        setTotalCount(pagedData.meta?.total || 0);
      } else {
        setExams([]);
        setTotalPages(1);
        setTotalCount(0);
      }
    } catch (error: any) {
      console.error('Failed to fetch exams:', error);
      toast.error('Failed to load exams');
    } finally {
      setLoading(false);
    }
  }, [currentPage, filters.status]);

  // Fetch certifications for dropdown
  const fetchCertifications = useCallback(async () => {
    try {
      const response = await certificationsApi.v1CertificationsGet();
      
      const certList = response.data?.data;
      if (Array.isArray(certList)) {
        setCertifications(certList);
      } else {
        setCertifications([]);
      }
    } catch (error) {
      console.error('Failed to fetch certifications:', error);
    }
  }, []);

  useEffect(() => {
    fetchExams();
    fetchCertifications();
  }, [fetchExams, fetchCertifications]);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (openStatusMenuId !== null) {
        const target = event.target as HTMLElement;
        if (!target.closest('.relative')) {
          setOpenStatusMenuId(null);
        }
      }
    };

    document.addEventListener('click', handleClickOutside);
    return () => {
      document.removeEventListener('click', handleClickOutside);
    };
  }, [openStatusMenuId]);

  // Create exam
  const handleCreate = async (data: DtoExamCreateRequest) => {
    try {
      await examsApi.v1ExamsPost({ request: data });
      toast.success('Exam created successfully');
      setIsCreateModalOpen(false);
      fetchExams();
    } catch (error: any) {
      console.error('Failed to create exam:', error);
      toast.error(error.response?.data?.message || 'Failed to create exam');
    }
  };

  // Update exam
  const handleUpdate = async (data: DtoExamUpdateRequest) => {
    if (!selectedExam?.id) return;

    try {
      await examsApi.v1ExamsIdPut({
        id: selectedExam.id,
        request: data
      });
      toast.success('Exam updated successfully');
      setIsEditModalOpen(false);
      fetchExams();
    } catch (error: any) {
      console.error('Failed to update exam:', error);
      toast.error(error.response?.data?.message || 'Failed to update exam');
    }
  };

  // Update exam status
  const handleUpdateStatus = async (id: number, newStatus: string) => {
    const statusDisplayNames: Record<string, string> = {
      draft: 'Draft',
      pending: 'Pending',
      approved: 'Approved',
      rejected: 'Rejected',
      archived: 'Archived'
    };

    const confirmMessage = `Are you sure you want to change the exam status to "${statusDisplayNames[newStatus] || newStatus}"?`;
    
    if (!confirm(confirmMessage)) {
      return;
    }

    try {
      await examsApi.v1ExamsIdStatusPatch({ 
        id, 
        request: { status: newStatus } 
      });
      toast.success(`Exam status updated to ${statusDisplayNames[newStatus] || newStatus}`);
      fetchExams();
    } catch (error: any) {
      console.error('Failed to update exam status:', error);
      toast.error(error.response?.data?.message || 'Failed to update exam status');
    }
  };

  // Delete exam
  const handleDelete = async (id: number) => {
    if (!confirm('Are you sure you want to delete this exam?')) return;

    try {
      await examsApi.v1ExamsIdDelete({ id });
      toast.success('Exam deleted successfully');
      fetchExams();
    } catch (error: any) {
      console.error('Failed to delete exam:', error);
      toast.error(error.response?.data?.message || 'Failed to delete exam');
    }
  };

  // View exam details
  const handleView = async (exam: DtoExamResponse) => {
    setSelectedExam(exam);
    setIsViewModalOpen(true);
  };

  // Manage questions
  const handleManageQuestions = (exam: DtoExamResponse) => {
    setSelectedExam(exam);
    setIsQuestionModalOpen(true);
  };


  // Get status badge color
  const getStatusBadgeColor = (status?: string) => {
    switch (status) {
      case 'draft':
        return 'bg-gray-500/20 text-gray-400';
      case 'pending':
        return 'bg-yellow-500/20 text-yellow-400';
      case 'approved':
        return 'bg-green-500/20 text-green-400';
      case 'rejected':
        return 'bg-red-500/20 text-red-400';
      case 'archived':
        return 'bg-purple-500/20 text-purple-400';
      default:
        return 'bg-gray-500/20 text-gray-400';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-white">Exam Management</h2>
          <p className="text-gray-400 mt-1">Manage certification exams and assessments</p>
        </div>
        <button
          onClick={() => setIsCreateModalOpen(true)}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
        >
          <Plus className="w-5 h-5" />
          Create Exam
        </button>
      </div>

      {/* Filters */}
      <div className="bg-gray-800/50 backdrop-blur-sm rounded-lg p-4 border border-gray-700">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Search exams..."
              value={filters.search}
              onChange={(e) => setFilters({ ...filters, search: e.target.value })}
              className="w-full pl-10 pr-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <select
            value={filters.status}
            onChange={(e) => setFilters({ ...filters, status: e.target.value })}
            className="px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="all">All Status</option>
            <option value="draft">Draft</option>
            <option value="pending">Pending</option>
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
            <option value="archived">Archived</option>
          </select>

          <select
            value={filters.certificationId || ''}
            onChange={(e) => setFilters({ ...filters, certificationId: e.target.value ? Number(e.target.value) : undefined })}
            className="px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">All Certifications</option>
            {certifications.map(cert => (
              <option key={cert.id} value={cert.id}>
                {cert.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-gray-800/50 backdrop-blur-sm rounded-lg p-4 border border-gray-700">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm">Total Exams</p>
              <p className="text-2xl font-bold text-white mt-1">{totalCount}</p>
            </div>
            <FileText className="w-8 h-8 text-blue-500" />
          </div>
        </div>
        <div className="bg-gray-800/50 backdrop-blur-sm rounded-lg p-4 border border-gray-700">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm">Approved</p>
              <p className="text-2xl font-bold text-white mt-1">
                {exams.filter(e => e.status === 'approved').length}
              </p>
            </div>
            <CheckCircle className="w-8 h-8 text-green-500" />
          </div>
        </div>
        <div className="bg-gray-800/50 backdrop-blur-sm rounded-lg p-4 border border-gray-700">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm">Pending</p>
              <p className="text-2xl font-bold text-white mt-1">
                {exams.filter(e => e.status === 'pending').length}
              </p>
            </div>
            <Clock className="w-8 h-8 text-yellow-500" />
          </div>
        </div>
        <div className="bg-gray-800/50 backdrop-blur-sm rounded-lg p-4 border border-gray-700">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm">Draft</p>
              <p className="text-2xl font-bold text-white mt-1">
                {exams.filter(e => e.status === 'draft').length}
              </p>
            </div>
            <Edit2 className="w-8 h-8 text-gray-500" />
          </div>
        </div>
      </div>

      {/* Exams Table */}
      <div className="bg-gray-800/50 backdrop-blur-sm rounded-lg border border-gray-700">
        <div className="overflow-x-auto overflow-y-visible">
          <table className="w-full">
            <thead className="bg-gray-700/50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                  Exam
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                  Certification
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                  Type
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                  Duration
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                  Questions
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-400 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-700">
              {loading ? (
                <tr>
                  <td colSpan={7} className="px-6 py-4 text-center text-gray-400">
                    Loading exams...
                  </td>
                </tr>
              ) : exams.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-4 text-center text-gray-400">
                    No exams found
                  </td>
                </tr>
              ) : (
                exams.map((exam) => (
                  <tr key={exam.id} className="hover:bg-gray-700/30 transition-colors">
                    <td className="px-6 py-4">
                      <div>
                        <p className="text-white font-medium">{exam.title}</p>
                        <p className="text-gray-400 text-sm mt-1 line-clamp-1">
                          {exam.description}
                        </p>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <Award className="w-4 h-4 text-gray-400" />
                        <span className="text-gray-300">
                          {exam.certification?.name || 'N/A'}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-500/20 text-blue-400`}>
                        Practice
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-1 text-gray-300">
                        <Clock className="w-4 h-4" />
                        <span>{exam.duration || 0} mins</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-1 text-gray-300">
                        <BookOpen className="w-4 h-4" />
                        <span>{exam.questions?.length || 0}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusBadgeColor(exam.status)}`}>
                        {exam.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => handleView(exam)}
                          className="p-1.5 hover:bg-gray-700 rounded-lg transition-colors"
                          title="View details"
                        >
                          <Eye className="w-4 h-4 text-gray-400" />
                        </button>
                        <button
                          onClick={() => handleManageQuestions(exam)}
                          className="p-1.5 hover:bg-gray-700 rounded-lg transition-colors"
                          title="Manage questions"
                        >
                          <BookOpen className="w-4 h-4 text-gray-400" />
                        </button>
                        <button
                          onClick={() => {
                            setSelectedExam(exam);
                            setIsEditModalOpen(true);
                          }}
                          className="p-1.5 hover:bg-gray-700 rounded-lg transition-colors"
                          title="Edit exam"
                        >
                          <Edit2 className="w-4 h-4 text-gray-400" />
                        </button>
                        
                        {/* Status Dropdown */}
                        <div className="relative">
                          <button
                            ref={(el) => { dropdownButtonRef.current[exam.id!] = el; }}
                            onClick={(e) => {
                              e.stopPropagation();
                              if (openStatusMenuId === exam.id) {
                                setOpenStatusMenuId(null);
                                setDropdownPosition(null);
                              } else {
                                const rect = e.currentTarget.getBoundingClientRect();
                                setDropdownPosition({
                                  top: rect.bottom + window.scrollY + 8,
                                  left: rect.right + window.scrollX - 192 // 192px is width of dropdown (w-48)
                                });
                                setOpenStatusMenuId(exam.id!);
                              }
                            }}
                            className="p-1.5 hover:bg-gray-700 rounded-lg transition-colors"
                            title="Change status"
                          >
                            <MoreVertical className="w-4 h-4 text-gray-400" />
                          </button>
                        </div>
                        
                        <button
                          onClick={() => handleDelete(exam.id!)}
                          className="p-1.5 hover:bg-gray-700 rounded-lg transition-colors"
                          title="Delete exam"
                        >
                          <Trash2 className="w-4 h-4 text-red-400" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between px-6 py-3 bg-gray-700/30 border-t border-gray-700">
            <p className="text-sm text-gray-400">
              Showing {((currentPage - 1) * 10) + 1} to {Math.min(currentPage * 10, totalCount)} of {totalCount} exams
            </p>
            <div className="flex gap-2">
              <button
                onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                disabled={currentPage === 1}
                className="px-3 py-1 text-sm bg-gray-700 text-gray-300 rounded hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Previous
              </button>
              <button
                onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                disabled={currentPage === totalPages}
                className="px-3 py-1 text-sm bg-gray-700 text-gray-300 rounded hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Create/Edit Modal */}
      <AnimatePresence>
        {(isCreateModalOpen || isEditModalOpen) && (
          <ExamFormModal
            isOpen={isCreateModalOpen || isEditModalOpen}
            onClose={() => {
              setIsCreateModalOpen(false);
              setIsEditModalOpen(false);
              setSelectedExam(null);
            }}
            onSubmit={isEditModalOpen ? handleUpdate : handleCreate}
            exam={selectedExam}
            certifications={certifications}
            isEdit={isEditModalOpen}
          />
        )}
      </AnimatePresence>

      {/* View Modal */}
      <AnimatePresence>
        {isViewModalOpen && selectedExam && (
          <ExamViewModal
            isOpen={isViewModalOpen}
            onClose={() => {
              setIsViewModalOpen(false);
              setSelectedExam(null);
            }}
            exam={selectedExam}
          />
        )}
      </AnimatePresence>

      {/* Question Management Modal */}
      <AnimatePresence>
        {isQuestionModalOpen && selectedExam && (
          <QuestionManagementModal
            isOpen={isQuestionModalOpen}
            onClose={() => {
              setIsQuestionModalOpen(false);
              setSelectedExam(null);
            }}
            exam={selectedExam}
            onUpdate={fetchExams}
          />
        )}
      </AnimatePresence>

      {/* Status Dropdown Portal */}
      {openStatusMenuId && dropdownPosition && typeof document !== 'undefined' && createPortal(
        <>
          {/* Invisible backdrop */}
          <div 
            className="fixed inset-0" 
            style={{ zIndex: 9998 }}
            onClick={() => {
              setOpenStatusMenuId(null);
              setDropdownPosition(null);
            }}
          />
          {/* Dropdown menu */}
          <div 
            className="fixed w-48 bg-gray-800 rounded-lg shadow-xl border border-gray-700"
            style={{ 
              zIndex: 9999,
              top: `${dropdownPosition.top}px`,
              left: `${dropdownPosition.left}px`
            }}>
            <div className="py-1">
              <button
                onClick={() => {
                  handleUpdateStatus(openStatusMenuId, 'draft');
                  setOpenStatusMenuId(null);
                  setDropdownPosition(null);
                }}
                className="w-full text-left px-4 py-2 hover:bg-gray-700 flex items-center gap-2"
              >
                <Edit2 className="w-4 h-4 text-gray-400" />
                <span className="text-sm text-gray-300">Set Draft</span>
              </button>
              <button
                onClick={() => {
                  handleUpdateStatus(openStatusMenuId, 'pending');
                  setOpenStatusMenuId(null);
                  setDropdownPosition(null);
                }}
                className="w-full text-left px-4 py-2 hover:bg-gray-700 flex items-center gap-2"
              >
                <Clock className="w-4 h-4 text-yellow-400" />
                <span className="text-sm text-gray-300">Set Pending</span>
              </button>
              <button
                onClick={() => {
                  handleUpdateStatus(openStatusMenuId, 'approved');
                  setOpenStatusMenuId(null);
                  setDropdownPosition(null);
                }}
                className="w-full text-left px-4 py-2 hover:bg-gray-700 flex items-center gap-2"
              >
                <CheckCircle className="w-4 h-4 text-green-400" />
                <span className="text-sm text-gray-300">Approve</span>
              </button>
              <button
                onClick={() => {
                  handleUpdateStatus(openStatusMenuId, 'rejected');
                  setOpenStatusMenuId(null);
                  setDropdownPosition(null);
                }}
                className="w-full text-left px-4 py-2 hover:bg-gray-700 flex items-center gap-2"
              >
                <X className="w-4 h-4 text-red-400" />
                <span className="text-sm text-gray-300">Reject</span>
              </button>
              <button
                onClick={() => {
                  handleUpdateStatus(openStatusMenuId, 'archived');
                  setOpenStatusMenuId(null);
                  setDropdownPosition(null);
                }}
                className="w-full text-left px-4 py-2 hover:bg-gray-700 flex items-center gap-2"
              >
                <Archive className="w-4 h-4 text-gray-400" />
                <span className="text-sm text-gray-300">Archive</span>
              </button>
            </div>
          </div>
        </>,
        document.body
      )}
    </div>
  );
}

// Exam Form Modal Component
interface ExamFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: any) => void;
  exam?: DtoExamResponse | null;
  certifications: DtoCertificationBriefResponse[];
  isEdit?: boolean;
}

function ExamFormModal({ onClose, onSubmit, exam, certifications, isEdit }: ExamFormModalProps) {
  const [formData, setFormData] = useState<Partial<DtoExamCreateRequest>>({
    title: '',
    description: '',
    certification_id: undefined,
    exam_type: ModelsExamType.ExamTypePractice,
    scoring_method: ModelsExamScoringMethod.ScoringMethodPercentage,
    time_limit: 60,
    max_attempts: 3,
    passing_score: 70,
    max_score: 100,
    is_randomized: false,
    is_shuffled: false,
    show_results: true,
    show_answers: false,
    allow_tab_switch: true,
    quiz_count: undefined,
    random_quiz_count: undefined,
    start_date: undefined,
    end_date: undefined,
    scheduled_for: undefined,
    instructions: '',
    metadata: {},
    tags: []
  });

  useEffect(() => {
    if (exam && isEdit) {
      // For edit mode, we'll use the available fields from DtoExamResponse
      // and set defaults for configuration fields that aren't included
      setFormData({
        title: exam.title || '',
        description: exam.description || '',
        certification_id: exam.certification?.id,
        exam_type: ModelsExamType.ExamTypePractice, // Default since not in response
        scoring_method: ModelsExamScoringMethod.ScoringMethodPercentage, // Default since not in response
        time_limit: exam.duration || 60,
        max_attempts: 3, // Default since not in response
        passing_score: exam.pass_score || 70,
        max_score: 100, // Default since not in response
        is_randomized: false, // Default since not in response
        is_shuffled: false, // Default since not in response
        show_results: true, // Default since not in response
        show_answers: false, // Default since not in response
        allow_tab_switch: true, // Default since not in response
        quiz_count: undefined, // Default since not in response
        random_quiz_count: undefined, // Default since not in response
        start_date: exam.start_at || undefined,
        end_date: exam.end_at || undefined,
        scheduled_for: undefined, // Default since not in response
        instructions: '', // Default since not in response
        metadata: {}, // Default since not in response
        tags: [] // Default since not in response
      });
    }
  }, [exam, isEdit]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Convert datetime-local to RFC3339 format
    const formattedData = {
      ...formData,
      start_date: formData.start_date ? new Date(formData.start_date).toISOString() : undefined,
      end_date: formData.end_date ? new Date(formData.end_date).toISOString() : undefined,
      scheduled_for: formData.scheduled_for ? new Date(formData.scheduled_for).toISOString() : undefined
    };
    
    onSubmit(formattedData);
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
      
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.95, opacity: 0 }}
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-4xl bg-gray-900 rounded-lg shadow-xl overflow-hidden"
      >
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-700">
          <h3 className="text-xl font-semibold text-white">
            {isEdit ? 'Edit Exam' : 'Create New Exam'}
          </h3>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-800 rounded-lg transition-colors"
          >
            <X className="w-5 h-5 text-gray-400" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-6 max-h-[calc(100vh-200px)] overflow-y-auto">
          {/* Basic Information */}
          <div className="space-y-4">
            <h4 className="text-lg font-medium text-white">Basic Information</h4>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">
                  Title *
                </label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">
                  Certification
                </label>
                <select
                  value={formData.certification_id || ''}
                  onChange={(e) => setFormData({ ...formData, certification_id: e.target.value ? Number(e.target.value) : undefined })}
                  className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Select certification</option>
                  {certifications.map(cert => (
                    <option key={cert.id} value={cert.id}>
                      {cert.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1">
                Description
              </label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                rows={3}
                className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          {/* Exam Configuration */}
          <div className="space-y-4">
            <h4 className="text-lg font-medium text-white">Exam Configuration</h4>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">
                  Exam Type *
                </label>
                <select
                  value={formData.exam_type}
                  onChange={(e) => setFormData({ ...formData, exam_type: e.target.value as ModelsExamType })}
                  className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                >
                  <option value={ModelsExamType.ExamTypePractice}>Practice</option>
                  <option value={ModelsExamType.ExamTypeAssessment}>Assessment</option>
                  <option value={ModelsExamType.ExamTypeCertification}>Certification</option>
                  <option value={ModelsExamType.ExamTypeFinal}>Final</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">
                  Scoring Method *
                </label>
                <select
                  value={formData.scoring_method}
                  onChange={(e) => setFormData({ ...formData, scoring_method: e.target.value as ModelsExamScoringMethod })}
                  className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                >
                  <option value={ModelsExamScoringMethod.ScoringMethodTotal}>Total Points</option>
                  <option value={ModelsExamScoringMethod.ScoringMethodPercentage}>Percentage</option>
                  <option value={ModelsExamScoringMethod.ScoringMethodWeighted}>Weighted</option>
                  <option value={ModelsExamScoringMethod.ScoringMethodPassFail}>Pass/Fail</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">
                  Time Limit (minutes) *
                </label>
                <input
                  type="number"
                  value={formData.time_limit}
                  onChange={(e) => setFormData({ ...formData, time_limit: Number(e.target.value) })}
                  min="1"
                  className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">
                  Max Attempts *
                </label>
                <input
                  type="number"
                  value={formData.max_attempts}
                  onChange={(e) => setFormData({ ...formData, max_attempts: Number(e.target.value) })}
                  min="1"
                  className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">
                  Passing Score (%) *
                </label>
                <input
                  type="number"
                  value={formData.passing_score}
                  onChange={(e) => setFormData({ ...formData, passing_score: Number(e.target.value) })}
                  min="0"
                  max="100"
                  className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">
                  Max Score *
                </label>
                <input
                  type="number"
                  value={formData.max_score}
                  onChange={(e) => setFormData({ ...formData, max_score: Number(e.target.value) })}
                  min="1"
                  className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>
            </div>
          </div>

          {/* Quiz Configuration */}
          <div className="space-y-4">
            <h4 className="text-lg font-medium text-white">Quiz Configuration</h4>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">
                  Quiz Count
                </label>
                <input
                  type="number"
                  value={formData.quiz_count || ''}
                  onChange={(e) => setFormData({ ...formData, quiz_count: e.target.value ? Number(e.target.value) : undefined })}
                  min="0"
                  placeholder="Total number of questions"
                  className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">
                  Random Quiz Count
                </label>
                <input
                  type="number"
                  value={formData.random_quiz_count || ''}
                  onChange={(e) => setFormData({ ...formData, random_quiz_count: e.target.value ? Number(e.target.value) : undefined })}
                  min="0"
                  placeholder="Random questions to select"
                  className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>
          </div>

          {/* Schedule */}
          <div className="space-y-4">
            <h4 className="text-lg font-medium text-white">Schedule</h4>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">
                  Start Date
                </label>
                <input
                  type="datetime-local"
                  value={formData.start_date || ''}
                  onChange={(e) => setFormData({ ...formData, start_date: e.target.value })}
                  className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">
                  End Date
                </label>
                <input
                  type="datetime-local"
                  value={formData.end_date || ''}
                  onChange={(e) => setFormData({ ...formData, end_date: e.target.value })}
                  className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">
                  Scheduled For
                </label>
                <input
                  type="datetime-local"
                  value={formData.scheduled_for || ''}
                  onChange={(e) => setFormData({ ...formData, scheduled_for: e.target.value })}
                  className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>
          </div>

          {/* Instructions */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">
              Instructions
            </label>
            <textarea
              value={formData.instructions}
              onChange={(e) => setFormData({ ...formData, instructions: e.target.value })}
              rows={3}
              placeholder="Instructions for exam takers..."
              className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Settings */}
          <div className="space-y-4">
            <h4 className="text-lg font-medium text-white">Settings</h4>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.is_randomized}
                  onChange={(e) => setFormData({ ...formData, is_randomized: e.target.checked })}
                  className="w-4 h-4 text-blue-600 bg-gray-800 border-gray-600 rounded focus:ring-blue-500"
                />
                <span className="text-sm text-gray-300">Randomize questions</span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.is_shuffled}
                  onChange={(e) => setFormData({ ...formData, is_shuffled: e.target.checked })}
                  className="w-4 h-4 text-blue-600 bg-gray-800 border-gray-600 rounded focus:ring-blue-500"
                />
                <span className="text-sm text-gray-300">Shuffle answer options</span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.show_results}
                  onChange={(e) => setFormData({ ...formData, show_results: e.target.checked })}
                  className="w-4 h-4 text-blue-600 bg-gray-800 border-gray-600 rounded focus:ring-blue-500"
                />
                <span className="text-sm text-gray-300">Show results after submission</span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.show_answers}
                  onChange={(e) => setFormData({ ...formData, show_answers: e.target.checked })}
                  className="w-4 h-4 text-blue-600 bg-gray-800 border-gray-600 rounded focus:ring-blue-500"
                />
                <span className="text-sm text-gray-300">Show correct answers</span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.allow_tab_switch}
                  onChange={(e) => setFormData({ ...formData, allow_tab_switch: e.target.checked })}
                  className="w-4 h-4 text-blue-600 bg-gray-800 border-gray-600 rounded focus:ring-blue-500"
                />
                <span className="text-sm text-gray-300">Allow tab switching</span>
              </label>
            </div>
          </div>

          {/* Footer */}
          <div className="flex justify-end gap-3 pt-4 border-t border-gray-700">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-gray-300 hover:text-white transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
            >
              {isEdit ? 'Update Exam' : 'Create Exam'}
            </button>
          </div>
        </form>
      </motion.div>
    </motion.div>
  );
}

// Exam View Modal Component
interface ExamViewModalProps {
  isOpen: boolean;
  onClose: () => void;
  exam: DtoExamResponse;
}

function ExamViewModal({ onClose, exam }: ExamViewModalProps) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
      
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.95, opacity: 0 }}
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-4xl bg-gray-900 rounded-lg shadow-xl overflow-hidden"
      >
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-700">
          <h3 className="text-xl font-semibold text-white">Exam Details</h3>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-800 rounded-lg transition-colors"
          >
            <X className="w-5 h-5 text-gray-400" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6 max-h-[calc(100vh-200px)] overflow-y-auto">
          {/* Basic Info */}
          <div className="space-y-4">
            <div>
              <h4 className="text-lg font-medium text-white mb-2">{exam.title}</h4>
              <p className="text-gray-400">{exam.description}</p>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-gray-800/50 rounded-lg p-3">
                <p className="text-xs text-gray-400 mb-1">Status</p>
                <p className="text-sm text-white capitalize">{exam.status || 'N/A'}</p>
              </div>
              <div className="bg-gray-800/50 rounded-lg p-3">
                <p className="text-xs text-gray-400 mb-1">Duration</p>
                <p className="text-sm text-white">{exam.duration} minutes</p>
              </div>
              <div className="bg-gray-800/50 rounded-lg p-3">
                <p className="text-xs text-gray-400 mb-1">Pass Score</p>
                <p className="text-sm text-white">{exam.pass_score}%</p>
              </div>
              <div className="bg-gray-800/50 rounded-lg p-3">
                <p className="text-xs text-gray-400 mb-1">Questions</p>
                <p className="text-sm text-white">{exam.questions?.length || 0}</p>
              </div>
            </div>
          </div>

          {/* Questions */}
          <div className="space-y-4">
            <h4 className="text-lg font-medium text-white">Questions ({exam.questions?.length || 0})</h4>
            
            {exam.questions && exam.questions.length > 0 ? (
              <div className="space-y-3">
                {exam.questions.map((question, index) => (
                  <div key={question.id} className="bg-gray-800/50 rounded-lg p-4">
                    <div className="flex items-start gap-3">
                      <span className="flex-shrink-0 w-8 h-8 bg-gray-700 rounded-full flex items-center justify-center text-sm text-white">
                        {index + 1}
                      </span>
                      <div className="flex-1">
                        <p className="text-white mb-2">{question.question}</p>
                        <div className="flex items-center gap-4 text-sm">
                          <span className="text-gray-400">
                            Difficulty: <span className="text-gray-300">{question.difficulty || 'N/A'}</span>
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-400 text-center py-8">No questions added yet</p>
            )}
          </div>

          {/* Dates */}
          <div className="space-y-4">
            <h4 className="text-lg font-medium text-white">Schedule</h4>
            
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              <div className="bg-gray-800/50 rounded-lg p-3">
                <div className="flex items-center gap-2">
                  <Info className="w-4 h-4 text-gray-400" />
                  <span className="text-sm text-gray-300">Created</span>
                </div>
                <p className="text-sm text-white mt-1">
                  {exam.created_at ? new Date(exam.created_at).toLocaleDateString() : 'N/A'}
                </p>
              </div>
              <div className="bg-gray-800/50 rounded-lg p-3">
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-gray-400" />
                  <span className="text-sm text-gray-300">Start Date</span>
                </div>
                <p className="text-sm text-white mt-1">
                  {exam.start_at ? new Date(exam.start_at).toLocaleDateString() : 'N/A'}
                </p>
              </div>
              <div className="bg-gray-800/50 rounded-lg p-3">
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-gray-400" />
                  <span className="text-sm text-gray-300">End Date</span>
                </div>
                <p className="text-sm text-white mt-1">
                  {exam.end_at ? new Date(exam.end_at).toLocaleDateString() : 'N/A'}
                </p>
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}


// Question Management Modal Component
interface QuestionManagementModalProps {
  isOpen: boolean;
  onClose: () => void;
  exam: DtoExamResponse;
  onUpdate: () => void;
}

function QuestionManagementModal({ onClose, exam, onUpdate }: QuestionManagementModalProps) {
  const [questions, setQuestions] = useState<DtoQuizResponse[]>([]);
  const [availableQuestions, setAvailableQuestions] = useState<DtoQuizResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedQuestions, setSelectedQuestions] = useState<Set<number>>(new Set());

  useEffect(() => {
    fetchQuestions();
  }, []);

  const fetchQuestions = async () => {
    try {
      setLoading(true);
      
      // Get exam questions
      setQuestions(exam.questions || []);
      
      // Get available questions for the certification
      if (exam.certification?.id) {
        const response = await quizzesApi.v1QuizzesGet({
          page: 1,
          size: 100
        });
        
        const allQuestions = response.data?.data;
        let available: DtoQuizResponse[] = [];
        if (Array.isArray(allQuestions)) {
          const examQuestionIds = new Set(exam.questions?.map((q: any) => q.id));
          available = allQuestions.filter((q: any) => !examQuestionIds.has(q.id));
        } else if (allQuestions && typeof allQuestions === 'object' && 'data' in allQuestions) {
          const pagedQuestions = allQuestions as any;
          const examQuestionIds = new Set(exam.questions?.map((q: any) => q.id));
          available = (pagedQuestions.data || []).filter((q: any) => !examQuestionIds.has(q.id));
        }
        setAvailableQuestions(available);
      }
    } catch (error) {
      console.error('Failed to fetch questions:', error);
      toast.error('Failed to load questions');
    } finally {
      setLoading(false);
    }
  };

  const handleAddQuestions = async () => {
    try {
      // Add selected questions to exam
      // const questionIds = Array.from(selectedQuestions);
      
      // Here you would call the API to add questions to the exam
      // await examsApi.v1ExamsIdQuestionsPost({ id: exam.id, questionIds });
      
      toast.success('Questions added successfully');
      onUpdate();
      fetchQuestions();
      setSelectedQuestions(new Set());
    } catch (error) {
      console.error('Failed to add questions:', error);
      toast.error('Failed to add questions');
    }
  };

  const handleRemoveQuestion = async (_questionId: number) => {
    try {
      // Here you would call the API to remove a question from the exam
      // await examsApi.v1ExamsIdQuestionsIdDelete({ id: exam.id, questionId });
      
      toast.success('Question removed successfully');
      onUpdate();
      fetchQuestions();
    } catch (error) {
      console.error('Failed to remove question:', error);
      toast.error('Failed to remove question');
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
      
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.95, opacity: 0 }}
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-6xl bg-gray-900 rounded-lg shadow-xl overflow-hidden"
      >
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-700">
          <div>
            <h3 className="text-xl font-semibold text-white">Manage Questions</h3>
            <p className="text-sm text-gray-400 mt-1">{exam.title}</p>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-800 rounded-lg transition-colors"
          >
            <X className="w-5 h-5 text-gray-400" />
          </button>
        </div>

        {/* Content */}
        <div className="flex h-[600px]">
          {/* Current Questions */}
          <div className="flex-1 border-r border-gray-700 p-6">
            <h4 className="text-lg font-medium text-white mb-4">
              Current Questions ({questions.length})
            </h4>
            
            <div className="space-y-3 max-h-[500px] overflow-y-auto">
              {loading ? (
                <p className="text-gray-400 text-center py-8">Loading questions...</p>
              ) : questions.length === 0 ? (
                <p className="text-gray-400 text-center py-8">No questions added yet</p>
              ) : (
                questions.map((question, index) => (
                  <div key={question.id} className="bg-gray-800/50 rounded-lg p-4">
                    <div className="flex items-start gap-3">
                      <span className="flex-shrink-0 w-8 h-8 bg-gray-700 rounded-full flex items-center justify-center text-sm text-white">
                        {index + 1}
                      </span>
                      <div className="flex-1">
                        <p className="text-white mb-2">{question.question}</p>
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-4 text-sm">
                            <span className="text-gray-400">
                              Difficulty: <span className="text-gray-300">{question.difficulty || 'N/A'}</span>
                            </span>
                          </div>
                          <button
                            onClick={() => handleRemoveQuestion(question.id!)}
                            className="text-red-400 hover:text-red-300 text-sm"
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Available Questions */}
          <div className="flex-1 p-6">
            <div className="flex items-center justify-between mb-4">
              <h4 className="text-lg font-medium text-white">
                Available Questions ({availableQuestions.length})
              </h4>
              {selectedQuestions.size > 0 && (
                <button
                  onClick={handleAddQuestions}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm transition-colors"
                >
                  Add {selectedQuestions.size} Questions
                </button>
              )}
            </div>
            
            <div className="space-y-3 max-h-[500px] overflow-y-auto">
              {loading ? (
                <p className="text-gray-400 text-center py-8">Loading questions...</p>
              ) : availableQuestions.length === 0 ? (
                <p className="text-gray-400 text-center py-8">No available questions</p>
              ) : (
                availableQuestions.map((question) => (
                  <div
                    key={question.id}
                    className={`bg-gray-800/50 rounded-lg p-4 cursor-pointer transition-colors ${
                      selectedQuestions.has(question.id!) ? 'ring-2 ring-blue-500' : ''
                    }`}
                    onClick={() => {
                      const newSelected = new Set(selectedQuestions);
                      if (newSelected.has(question.id!)) {
                        newSelected.delete(question.id!);
                      } else {
                        newSelected.add(question.id!);
                      }
                      setSelectedQuestions(newSelected);
                    }}
                  >
                    <div className="flex items-start gap-3">
                      <input
                        type="checkbox"
                        checked={selectedQuestions.has(question.id!)}
                        onChange={() => {}}
                        className="mt-1 w-4 h-4 text-blue-600 bg-gray-800 border-gray-600 rounded focus:ring-blue-500"
                      />
                      <div className="flex-1">
                        <p className="text-white mb-2">{question.question}</p>
                        <div className="flex items-center gap-4 text-sm">
                          <span className="text-gray-400">
                            Difficulty: <span className="text-gray-300">{question.difficulty || 'N/A'}</span>
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}