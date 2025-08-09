'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useAuth } from '@/src/presentation/hooks/auth/useAuth';
import { getCertificationsApi, getExamsApi } from '@/src/infrastructure/api/mockClient';
import { 
  DtoCertificationResponse, 
  DtoExamResponse,
  DtoCertificationBriefResponse 
} from '@/src/infrastructure/api/generated/models';
import CertificationCard from './CertificationCard';
import CertificationDetailModal from './CertificationDetailModal';
import ExamStartDialog from './ExamStartDialog';
import ExamProgress from './ExamProgress';
import ExamResult from './ExamResult';
import { Award, BookOpen, Clock, TrendingUp, Filter, Search } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';

interface CertificationWithStatus extends DtoCertificationResponse {
  userStatus?: {
    isCompleted: boolean;
    completedAt?: string;
    currentExamId?: number;
    progress?: number;
  };
}

export default function CertificationDashboard() {
  const { data: session } = useSession();
  const router = useRouter();
  const [certifications, setCertifications] = useState<CertificationWithStatus[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedCertification, setSelectedCertification] = useState<CertificationWithStatus | null>(null);
  const [showCertDetail, setShowCertDetail] = useState(false);
  const [selectedExam, setSelectedExam] = useState<DtoExamResponse | null>(null);
  const [showStartDialog, setShowStartDialog] = useState(false);
  const [startingExam, setStartingExam] = useState(false);
  const [examInstance, setExamInstance] = useState<any>(null);
  const [currentQuiz, setCurrentQuiz] = useState<any>(null);
  const [examResult, setExamResult] = useState<any>(null);
  const [filterCategory, setFilterCategory] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState<string>('');

  useEffect(() => {
    loadCertifications();
  }, []);

  const loadCertifications = async () => {
    try {
      setLoading(true);
      setError(null);
      
      // Get the appropriate API (mock or real)
      const certificationsApi = getCertificationsApi();
      
      // Fetch certifications from API
      const response = await certificationsApi.v1CertificationsGet({
        page: 1,
        size: 50, // Get all certifications
      });
      
      if (response.data?.data?.items) {
        // Handle paginated response
        const certificationsWithStatus: CertificationWithStatus[] = response.data.data.items.map(cert => ({
          ...cert,
          userStatus: {
            isCompleted: false,
            progress: Math.floor(Math.random() * 100), // Mock progress
          }
        }));
        
        setCertifications(certificationsWithStatus);
      } else if (response.data?.data) {
        // Handle non-paginated response (backward compatibility)
        const items = Array.isArray(response.data.data) ? response.data.data : [response.data.data];
        const certificationsWithStatus: CertificationWithStatus[] = items.map(cert => ({
          ...cert,
          userStatus: {
            isCompleted: false,
            progress: Math.floor(Math.random() * 100), // Mock progress
          }
        }));
        
        setCertifications(certificationsWithStatus);
      }
    } catch (error: any) {
      console.error('Failed to load certifications:', error);
      setError(error?.response?.data?.message || 'Failed to load certifications');
    } finally {
      setLoading(false);
    }
  };

  const handleCertificationClick = (certification: CertificationWithStatus) => {
    setSelectedCertification(certification);
    setShowCertDetail(true);
  };

  const handleStartExam = async (exam: DtoExamResponse) => {
    setSelectedExam(exam);
    setShowStartDialog(true);
  };

  const handleConfirmStartExam = async () => {
    if (!selectedExam) return;
    
    // For mock mode, skip authentication check
    const USE_MOCK_API = process.env.NEXT_PUBLIC_USE_MOCK_API === 'true';
    
    if (!USE_MOCK_API && !session) {
      router.push('/login');
      return;
    }
    
    setStartingExam(true);
    try {
      // Start exam via API
      const examsApi = getExamsApi();
      const response = await examsApi.v1ExamsIdStartPost({
        id: selectedExam.id!
      });
      
      if (response.data?.data) {
        setExamInstance(response.data.data);
        setShowStartDialog(false);
        // Redirect to exam page or show exam component
        router.push(`/certificates/exam/${selectedExam.id}`);
      }
    } catch (error: any) {
      console.error('Failed to start exam:', error);
      // Show error message
    } finally {
      setStartingExam(false);
    }
  };

  const filteredCertifications = certifications.filter(cert => {
    const matchesSearch = !searchTerm || 
      cert.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      cert.description?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesCategory = filterCategory === 'all' || cert.level === filterCategory;
    
    return matchesSearch && matchesCategory;
  });

  const stats = {
    totalCertifications: certifications.length,
    completedCertifications: certifications.filter(c => c.userStatus?.isCompleted).length,
    inProgressCertifications: certifications.filter(c => 
      !c.userStatus?.isCompleted && (c.userStatus?.progress || 0) > 0
    ).length,
    totalExams: certifications.reduce((sum, c) => sum + (c.examCount || 0), 0),
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-12">
        <p className="text-red-500 mb-4">{error}</p>
        <button 
          onClick={loadCertifications}
          className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600"
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 pb-20">
      {/* Stats Section */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-gradient-to-br from-blue-500/10 to-purple-500/10 backdrop-blur-lg rounded-2xl p-6 border border-white/10"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm">Total Certifications</p>
              <p className="text-3xl font-bold text-white mt-2">{stats.totalCertifications}</p>
            </div>
            <Award className="w-8 h-8 text-blue-400" />
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-gradient-to-br from-green-500/10 to-teal-500/10 backdrop-blur-lg rounded-2xl p-6 border border-white/10"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm">Completed</p>
              <p className="text-3xl font-bold text-white mt-2">{stats.completedCertifications}</p>
            </div>
            <BookOpen className="w-8 h-8 text-green-400" />
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-gradient-to-br from-orange-500/10 to-red-500/10 backdrop-blur-lg rounded-2xl p-6 border border-white/10"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm">In Progress</p>
              <p className="text-3xl font-bold text-white mt-2">{stats.inProgressCertifications}</p>
            </div>
            <Clock className="w-8 h-8 text-orange-400" />
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="bg-gradient-to-br from-purple-500/10 to-pink-500/10 backdrop-blur-lg rounded-2xl p-6 border border-white/10"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm">Total Exams</p>
              <p className="text-3xl font-bold text-white mt-2">{stats.totalExams}</p>
            </div>
            <TrendingUp className="w-8 h-8 text-purple-400" />
          </div>
        </motion.div>
      </div>

      {/* Filters and Search */}
      <div className="flex flex-col md:flex-row gap-4 mb-8">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="text"
            placeholder="Search certifications..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-3 bg-gray-800/50 backdrop-blur-lg border border-gray-700 rounded-xl text-white placeholder:text-gray-400 focus:outline-none focus:border-blue-500 transition-colors"
          />
        </div>

        <div className="flex gap-2">
          {['all', 'beginner', 'intermediate', 'advanced', 'expert'].map((level) => (
            <button
              key={level}
              onClick={() => setFilterCategory(level)}
              className={`px-4 py-2 rounded-lg font-medium transition-all ${
                filterCategory === level
                  ? 'bg-blue-500 text-white'
                  : 'bg-gray-800/50 text-gray-300 hover:bg-gray-700/50'
              }`}
            >
              {level.charAt(0).toUpperCase() + level.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {/* Certifications Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredCertifications.map((certification, index) => (
          <motion.div
            key={certification.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
          >
            <CertificationCard
              certification={certification}
              onClick={() => handleCertificationClick(certification)}
              userStatus={certification.userStatus}
            />
          </motion.div>
        ))}
      </div>

      {/* Empty State */}
      {filteredCertifications.length === 0 && (
        <div className="text-center py-12">
          <p className="text-gray-400">No certifications found matching your criteria.</p>
        </div>
      )}

      {/* Certification Detail Modal */}
      {selectedCertification && (
        <CertificationDetailModal
          isOpen={showCertDetail}
          onClose={() => setShowCertDetail(false)}
          certification={selectedCertification}
          onSelectExam={handleStartExam}
        />
      )}

      {/* Exam Start Dialog */}
      {selectedExam && (
        <ExamStartDialog
          isOpen={showStartDialog}
          onClose={() => setShowStartDialog(false)}
          onStart={handleConfirmStartExam}
          exam={selectedExam}
          loading={startingExam}
        />
      )}

      {/* Exam Progress (if needed) */}
      {examInstance && currentQuiz && (
        <ExamProgress
          examInstance={examInstance}
          currentQuiz={currentQuiz}
          onComplete={(result) => {
            setExamResult(result);
            setExamInstance(null);
            setCurrentQuiz(null);
          }}
        />
      )}

      {/* Exam Result (if needed) */}
      {examResult && (
        <ExamResult
          result={examResult}
          onClose={() => {
            setExamResult(null);
            loadCertifications(); // Refresh to show updated status
          }}
        />
      )}
    </div>
  );
}