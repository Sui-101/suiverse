'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useAuth } from '@/providers/AuthProvider';
import { api } from '@/lib/api/client';
import { ExamResponse } from '@/types/exam';
import CertificationPathway from './CertificationPathway';
import ExamCard from './ExamCard';
import { Award, BookOpen, Clock, TrendingUp } from 'lucide-react';

export default function CertificationDashboard() {
  const { user } = useAuth();
  const [exams, setExams] = useState<ExamResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedPath, setSelectedPath] = useState<string | null>(null);

  useEffect(() => {
    loadExams();
  }, []);

  const loadExams = async () => {
    try {
      const response = await api.exam.list({ idx: 1, size: 20 });
      setExams(response.items);
    } catch (error) {
      console.error('Failed to load exams:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* Hero Section */}
      <div className="text-center mb-16">
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-5xl font-bold text-white mb-6"
        >
          Proof Your Knowledge
        </motion.h1>
        
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="text-xl text-gray-300 max-w-3xl mx-auto mb-8"
        >
          Demonstrate your expertise in Sui blockchain technology with our comprehensive 
          certification program. Stand out in the industry with verified credentials.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="flex justify-center gap-8 text-sm"
        >
          <div className="flex items-center gap-2 text-gray-400">
            <Award className="w-5 h-5 text-blue-400" />
            <span>Industry Recognized</span>
          </div>
          <div className="flex items-center gap-2 text-gray-400">
            <Clock className="w-5 h-5 text-green-400" />
            <span>Self-Paced Learning</span>
          </div>
          <div className="flex items-center gap-2 text-gray-400">
            <TrendingUp className="w-5 h-5 text-purple-400" />
            <span>Career Advancement</span>
          </div>
        </motion.div>
      </div>

      {/* Certification Pathway */}
      <CertificationPathway 
        selectedPath={selectedPath}
        onSelectPath={setSelectedPath}
      />

      {/* Exam List */}
      <div className="mt-16">
        <h2 className="text-3xl font-bold text-white mb-8">Available Examinations</h2>
        
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => (
              <div key={i} className="animate-pulse">
                <div className="h-64 bg-gray-800 rounded-lg" />
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {exams.map((exam) => (
              <ExamCard key={exam.exam_id} exam={exam} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
