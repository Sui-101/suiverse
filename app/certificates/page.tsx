'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Trophy, 
  Award, 
  GraduationCap, 
  Target, 
  Zap, 
  Shield, 
  BookOpen, 
  CheckCircle2, 
  Lock, 
  Unlock, 
  Star, 
  ArrowRight, 
  Clock, 
  Users, 
  TrendingUp,
  Rocket,
  Brain,
  Gamepad2,
  GitBranch,
  ChevronRight,
  CheckCircle,
  Circle,
  Timer,
  Medal,
  Sparkles,
  Crown,
  Gem,
  ChevronDown,
  Plus,
  Calendar,
  BarChart3,
  Code2,
  FileCode2,
  Network,
  Loader2
} from 'lucide-react';
import { mockCertifications, mockExams } from '@/app/api/mock/data/examData';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import CertificationList from '@/components/certificates/CertificationList';

// Define certification categories with roadmaps (structure only, stats will come from API)
const certificationCategories = [
  {
    id: 'mysticeti',
    name: 'Mysticeti Consensus',
    icon: Network,
    color: 'from-blue-500 to-cyan-500',
    bgColor: 'from-blue-900/20 to-cyan-900/20',
    description: 'Master Sui\'s revolutionary consensus protocol',
    roadmap: [
      { level: 'Fundamentals', exams: [1], duration: '1 week', points: 100 },
      { level: 'Advanced', exams: [2], duration: '2 weeks', points: 200 },
      { level: 'Expert', exams: [3], duration: '3 weeks', points: 500 }
    ]
  },
  {
    id: 'suiplay',
    name: 'SuiPlay Gaming',
    icon: Gamepad2,
    color: 'from-purple-500 to-pink-500',
    bgColor: 'from-purple-900/20 to-pink-900/20',
    description: 'Build the future of Web3 gaming on SuiPlay0X1',
    roadmap: [
      { level: 'Basics', exams: [4], duration: '1 week', points: 100 },
      { level: 'Developer', exams: [5], duration: '2 weeks', points: 200 },
      { level: 'Expert', exams: [6], duration: '2 weeks', points: 500 }
    ]
  },
  {
    id: 'sip',
    name: 'SIP Governance',
    icon: GitBranch,
    color: 'from-green-500 to-emerald-500',
    bgColor: 'from-green-900/20 to-emerald-900/20',
    description: 'Shape the future of Sui through improvement proposals',
    roadmap: [
      { level: 'Fundamentals', exams: [7], duration: '1 week', points: 100 },
      { level: 'Contributor', exams: [8], duration: '2 weeks', points: 200 },
      { level: 'Expert', exams: [9], duration: '3 weeks', points: 500 }
    ]
  }
];

// Master certification
const masterCertification = {
  id: 'master',
  name: 'Sui Ecosystem Master',
  icon: Crown,
  color: 'from-yellow-500 to-orange-500',
  bgColor: 'from-yellow-900/20 to-orange-900/20',
  description: 'The ultimate certification for Sui blockchain mastery',
  requirements: 'Complete all three certification paths',
  exam: 10,
  points: 1000
};

// Types for API response
interface StatsData {
  overall: {
    activeLearners: number;
    totalCertifications: number;
    avgCompletionTime: string;
    successRate: number;
  };
  categories: {
    [key: string]: {
      learners: number;
      completions: number;
      avgTime: string;
      difficulty: string;
      activeNow: number;
      successRate: number;
    };
  };
}

export default function CertificatesPage() {
  const router = useRouter();
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [userProgress, setUserProgress] = useState<Record<number, boolean>>({});
  const [expandedRoadmap, setExpandedRoadmap] = useState<string | null>(null);
  const [statsData, setStatsData] = useState<StatsData | null>(null);
  const [isLoadingStats, setIsLoadingStats] = useState(true);

  // Fetch statistics from API
  useEffect(() => {
    const fetchStats = async () => {
      try {
        setIsLoadingStats(true);
        const response = await fetch('/api/certifications/stats');
        const result = await response.json();
        if (result.success) {
          setStatsData(result.data);
        }
      } catch (error) {
        console.error('Failed to fetch certification stats:', error);
      } finally {
        setIsLoadingStats(false);
      }
    };

    fetchStats();
  }, []);

  // Calculate category progress
  const getCategoryProgress = (category: typeof certificationCategories[0]) => {
    const totalExams = category.roadmap.reduce((acc, level) => acc + level.exams.length, 0);
    const completedExams = category.roadmap.reduce((acc, level) => 
      acc + level.exams.filter(examId => userProgress[examId]).length, 0
    );
    return Math.round((completedExams / totalExams) * 100);
  };

  // Check if user can take master exam
  const canTakeMasterExam = () => {
    return false; // Disabled until user completes all paths
  };

  // Get stats for a specific category
  const getCategoryStats = (categoryId: string) => {
    return statsData?.categories?.[categoryId] || {
      learners: 0,
      avgTime: 'N/A',
      difficulty: 'N/A'
    };
  };

  return (
    <main className="min-h-screen bg-transparent">
      {/* Enhanced Hero Section */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0">
          <div className="absolute inset-0 bg-gradient-to-br from-blue-600/10 via-purple-600/5 to-cyan-600/10 animate-gradient" />
          <div className="absolute top-0 right-0 w-96 h-96 bg-purple-500 rounded-full mix-blend-multiply filter blur-3xl opacity-10 animate-blob" />
          <div className="absolute bottom-0 left-0 w-96 h-96 bg-cyan-500 rounded-full mix-blend-multiply filter blur-3xl opacity-10 animate-blob animation-delay-2000" />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 py-20">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-center"
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-500/20 to-cyan-500/20 backdrop-blur-md border border-blue-400/30 rounded-full mb-8 shadow-lg shadow-blue-500/10"
            >
              <Trophy className="w-5 h-5 text-blue-400" />
              <span className="text-sm text-blue-300 font-semibold tracking-wide uppercase">Certification Center</span>
            </motion.div>

            <motion.h1
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="text-5xl md:text-6xl lg:text-7xl font-black mb-6"
            >
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-purple-400 to-cyan-400">
                Master Sui Blockchain
              </span>
              <br />
              <span className="text-3xl md:text-4xl font-bold text-white/90">
                Earn Industry-Recognized Certifications
              </span>
            </motion.h1>

            <motion.p
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.5, delay: 0.3 }}
              className="text-lg md:text-xl text-gray-300 max-w-3xl mx-auto mb-12"
            >
              Follow structured learning paths, take comprehensive exams, and earn verifiable certifications 
              that showcase your expertise in Sui's cutting-edge technology
            </motion.p>

            {/* Quick Stats from API */}
            <motion.div
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.5, delay: 0.4 }}
              className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-4xl mx-auto"
            >
              {isLoadingStats ? (
                // Loading skeleton
                [...Array(4)].map((_, i) => (
                  <div key={i} className="bg-gray-800/40 backdrop-blur-sm border border-gray-700/50 rounded-2xl p-4">
                    <div className="w-5 h-5 bg-gray-700 rounded mb-2 mx-auto animate-pulse" />
                    <div className="h-8 bg-gray-700 rounded mb-2 animate-pulse" />
                    <div className="h-4 bg-gray-700 rounded w-2/3 mx-auto animate-pulse" />
                  </div>
                ))
              ) : (
                [
                  { label: 'Active Learners', value: statsData?.overall?.activeLearners || 0, icon: Users },
                  { label: 'Certifications', value: statsData?.overall?.totalCertifications || 0, icon: Award },
                  { label: 'Avg. Completion', value: statsData?.overall?.avgCompletionTime || 'N/A', icon: Clock },
                  { label: 'Success Rate', value: `${statsData?.overall?.successRate || 0}%`, icon: TrendingUp }
                ].map((stat, index) => (
                  <motion.div
                    key={stat.label}
                    initial={{ scale: 0.9, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ duration: 0.3, delay: 0.5 + index * 0.1 }}
                    className="bg-gray-800/40 backdrop-blur-sm border border-gray-700/50 rounded-2xl p-4"
                  >
                    <stat.icon className="w-5 h-5 text-blue-400 mb-2 mx-auto" />
                    <div className="text-2xl font-bold text-white">{stat.value}</div>
                    <div className="text-xs text-gray-400">{stat.label}</div>
                  </motion.div>
                ))
              )}
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Certification Paths Section */}
      <section className="max-w-7xl mx-auto px-4 py-16">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mb-12"
        >
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
            Choose Your Learning Path
          </h2>
          <p className="text-gray-400 text-lg">
            Select a certification track and follow the structured roadmap to mastery
          </p>
        </motion.div>

        {/* Category Cards with Roadmaps */}
        <div className="grid gap-8 mb-12">
          {certificationCategories.map((category, index) => {
            const progress = getCategoryProgress(category);
            const isExpanded = expandedRoadmap === category.id;
            const Icon = category.icon;
            const stats = getCategoryStats(category.id);

            return (
              <motion.div
                key={category.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                className="relative"
              >
                {/* Category Card */}
                <div className={`relative overflow-hidden rounded-3xl bg-gradient-to-br ${category.bgColor} backdrop-blur-xl border border-gray-700/50 shadow-2xl`}>
                  <div className="absolute inset-0 bg-gradient-to-r from-black/20 to-transparent" />
                  
                  <div className="relative p-8">
                    <div className="flex items-start justify-between mb-6">
                      <div className="flex items-center gap-4">
                        <div className={`p-4 bg-gradient-to-br ${category.color} rounded-2xl shadow-lg`}>
                          <Icon className="w-8 h-8 text-white" />
                        </div>
                        <div>
                          <h3 className="text-2xl font-bold text-white mb-1">{category.name}</h3>
                          <p className="text-gray-300">{category.description}</p>
                        </div>
                      </div>
                      <button
                        onClick={() => setExpandedRoadmap(isExpanded ? null : category.id)}
                        className="p-2 hover:bg-white/10 rounded-lg transition-colors"
                      >
                        <ChevronDown className={`w-6 h-6 text-gray-400 transition-transform ${isExpanded ? 'rotate-180' : ''}`} />
                      </button>
                    </div>

                    {/* Stats from API */}
                    <div className="grid grid-cols-3 gap-4 mb-6">
                      <div className="bg-black/20 rounded-xl p-3">
                        <div className="text-xs text-gray-400 mb-1">Learners</div>
                        <div className="text-lg font-bold text-white">
                          {isLoadingStats ? (
                            <div className="h-6 bg-gray-700 rounded animate-pulse" />
                          ) : (
                            stats.learners
                          )}
                        </div>
                      </div>
                      <div className="bg-black/20 rounded-xl p-3">
                        <div className="text-xs text-gray-400 mb-1">Duration</div>
                        <div className="text-lg font-bold text-white">
                          {isLoadingStats ? (
                            <div className="h-6 bg-gray-700 rounded animate-pulse" />
                          ) : (
                            stats.avgTime
                          )}
                        </div>
                      </div>
                      <div className="bg-black/20 rounded-xl p-3">
                        <div className="text-xs text-gray-400 mb-1">Difficulty</div>
                        <div className="text-lg font-bold text-white">
                          {isLoadingStats ? (
                            <div className="h-6 bg-gray-700 rounded animate-pulse" />
                          ) : (
                            stats.difficulty
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Progress Bar */}
                    <div className="mb-6">
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-sm text-gray-400">Your Progress</span>
                        <span className="text-sm font-bold text-white">{progress}%</span>
                      </div>
                      <div className="h-3 bg-black/30 rounded-full overflow-hidden">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${progress}%` }}
                          transition={{ duration: 1, delay: 0.5 }}
                          className={`h-full bg-gradient-to-r ${category.color} shadow-lg`}
                        />
                      </div>
                    </div>

                    {/* Roadmap Preview */}
                    <div className="flex items-center gap-2">
                      {category.roadmap.map((level, levelIndex) => {
                        const isCompleted = level.exams.every(examId => userProgress[examId]);
                        const isLocked = levelIndex > 0 && !category.roadmap[levelIndex - 1].exams.every(examId => userProgress[examId]);
                        
                        return (
                          <React.Fragment key={level.level}>
                            <div className="flex-1">
                              <div className={`
                                p-3 rounded-xl border transition-all cursor-pointer
                                ${isCompleted 
                                  ? 'bg-green-500/20 border-green-500/50' 
                                  : isLocked 
                                    ? 'bg-gray-800/50 border-gray-700/50 opacity-50' 
                                    : 'bg-gray-800/50 border-gray-600/50 hover:border-blue-500/50'}
                              `}>
                                <div className="flex items-center justify-between">
                                  <span className="text-sm font-semibold text-white">{level.level}</span>
                                  {isCompleted ? (
                                    <CheckCircle className="w-4 h-4 text-green-400" />
                                  ) : isLocked ? (
                                    <Lock className="w-4 h-4 text-gray-500" />
                                  ) : (
                                    <Circle className="w-4 h-4 text-gray-400" />
                                  )}
                                </div>
                              </div>
                            </div>
                            {levelIndex < category.roadmap.length - 1 && (
                              <ChevronRight className="w-4 h-4 text-gray-600" />
                            )}
                          </React.Fragment>
                        );
                      })}
                    </div>

                    {/* Active learners indicator */}
                    {stats.activeNow > 0 && (
                      <div className="mt-4 flex items-center gap-2">
                        <div className="flex items-center gap-1">
                          <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
                          <span className="text-xs text-gray-400">
                            {stats.activeNow} {stats.activeNow === 1 ? 'learner' : 'learners'} active now
                          </span>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Expanded Roadmap Details */}
                <AnimatePresence>
                  {isExpanded && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.3 }}
                      className="mt-4 overflow-hidden"
                    >
                      <div className="bg-gray-800/40 backdrop-blur-sm rounded-2xl border border-gray-700/50 p-6">
                        <h4 className="text-xl font-bold text-white mb-6">Learning Roadmap</h4>
                        
                        <div className="space-y-4">
                          {category.roadmap.map((level, levelIndex) => {
                            const exam = mockExams.find(e => e.id === level.exams[0]);
                            const cert = mockCertifications.find(c => c.exam_ids?.includes(level.exams[0]));
                            const isCompleted = level.exams.every(examId => userProgress[examId]);
                            const isLocked = levelIndex > 0 && !category.roadmap[levelIndex - 1].exams.every(examId => userProgress[examId]);
                            
                            return (
                              <motion.div
                                key={level.level}
                                initial={{ opacity: 0, x: -20 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: levelIndex * 0.1 }}
                                className={`
                                  relative p-6 rounded-xl border transition-all
                                  ${isCompleted 
                                    ? 'bg-green-500/10 border-green-500/30' 
                                    : isLocked 
                                      ? 'bg-gray-800/30 border-gray-700/30 opacity-60' 
                                      : 'bg-gray-800/50 border-gray-700/50 hover:border-blue-500/50'}
                                `}
                              >
                                {/* Level Badge */}
                                <div className="absolute -top-3 left-6">
                                  <span className={`
                                    px-3 py-1 text-xs font-bold rounded-full
                                    ${isCompleted 
                                      ? 'bg-green-500 text-white' 
                                      : 'bg-gray-700 text-gray-300'}
                                  `}>
                                    Level {levelIndex + 1}
                                  </span>
                                </div>

                                <div className="flex items-start justify-between">
                                  <div className="flex-1">
                                    <div className="flex items-center gap-3 mb-3">
                                      {isCompleted ? (
                                        <CheckCircle2 className="w-6 h-6 text-green-400" />
                                      ) : isLocked ? (
                                        <Lock className="w-6 h-6 text-gray-500" />
                                      ) : (
                                        <Circle className="w-6 h-6 text-blue-400" />
                                      )}
                                      <h5 className="text-lg font-bold text-white">{cert?.name}</h5>
                                    </div>
                                    
                                    <p className="text-gray-300 mb-4">{exam?.description}</p>
                                    
                                    <div className="flex flex-wrap gap-4 text-sm">
                                      <div className="flex items-center gap-2">
                                        <Timer className="w-4 h-4 text-gray-400" />
                                        <span className="text-gray-300">Duration: {level.duration}</span>
                                      </div>
                                      <div className="flex items-center gap-2">
                                        <Target className="w-4 h-4 text-gray-400" />
                                        <span className="text-gray-300">Pass: {exam?.pass_score}%</span>
                                      </div>
                                      <div className="flex items-center gap-2">
                                        <Gem className="w-4 h-4 text-gray-400" />
                                        <span className="text-gray-300">{level.points} points</span>
                                      </div>
                                    </div>
                                  </div>

                                  <div className="ml-6">
                                    {isCompleted ? (
                                      <div className="text-center">
                                        <Trophy className="w-12 h-12 text-yellow-400 mb-2" />
                                        <span className="text-xs text-green-400 font-semibold">Completed</span>
                                      </div>
                                    ) : (
                                      <Link
                                        href={`/certificates/exam/${level.exams[0]}`}
                                        className="inline-block px-6 py-3 bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 text-white font-bold rounded-xl transition-all shadow-lg hover:shadow-xl"
                                      >
                                        Take Exam
                                      </Link>
                                    )}
                                  </div>
                                </div>
                              </motion.div>
                            );
                          })}
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            );
          })}
        </div>

        {/* Master Certification Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.4 }}
          className={`
            relative overflow-hidden rounded-3xl 
            bg-gradient-to-br ${masterCertification.bgColor} 
            backdrop-blur-xl border-2 
            ${canTakeMasterExam() ? 'border-yellow-500/50' : 'border-gray-700/50'} 
            shadow-2xl
          `}
        >
          <div className="absolute inset-0 bg-gradient-to-r from-black/30 to-transparent" />
          
          {/* Animated background effect for unlocked state */}
          {canTakeMasterExam() && (
            <div className="absolute inset-0">
              <div className="absolute inset-0 bg-gradient-to-r from-yellow-400/10 via-orange-400/10 to-red-400/10 animate-pulse" />
            </div>
          )}
          
          <div className="relative p-8 md:p-12">
            <div className="flex flex-col md:flex-row items-center justify-between gap-8">
              <div className="flex-1">
                <div className="flex items-center gap-4 mb-6">
                  <div className={`
                    p-4 rounded-2xl shadow-lg
                    ${canTakeMasterExam() 
                      ? 'bg-gradient-to-br from-yellow-500 to-orange-500' 
                      : 'bg-gray-700'}
                  `}>
                    <Crown className="w-10 h-10 text-white" />
                  </div>
                  <div>
                    <h3 className="text-3xl font-bold text-white mb-1">
                      {masterCertification.name}
                    </h3>
                    <p className="text-gray-300">
                      {masterCertification.description}
                    </p>
                  </div>
                </div>

                <div className="mb-6">
                  <h4 className="text-sm font-semibold text-gray-400 mb-3">Requirements</h4>
                  <div className="space-y-2">
                    {certificationCategories.map(cat => {
                      const progress = getCategoryProgress(cat);
                      const isComplete = progress === 100;
                      
                      return (
                        <div key={cat.id} className="flex items-center gap-3">
                          {isComplete ? (
                            <CheckCircle className="w-5 h-5 text-green-400" />
                          ) : (
                            <Circle className="w-5 h-5 text-gray-500" />
                          )}
                          <span className={`text-sm ${isComplete ? 'text-green-400' : 'text-gray-400'}`}>
                            Complete {cat.name} certification path
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="flex items-center gap-6">
                  <div className="flex items-center gap-2">
                    <Gem className="w-5 h-5 text-yellow-400" />
                    <span className="text-white font-bold">{masterCertification.points} points</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Timer className="w-5 h-5 text-gray-400" />
                    <span className="text-gray-300">30 minutes</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Target className="w-5 h-5 text-gray-400" />
                    <span className="text-gray-300">85% to pass</span>
                  </div>
                </div>
              </div>

              <div className="text-center">
                {canTakeMasterExam() ? (
                  <motion.div
                    initial={{ scale: 0.9 }}
                    animate={{ scale: 1 }}
                    transition={{ 
                      repeat: Infinity, 
                      repeatType: "reverse", 
                      duration: 2 
                    }}
                  >
                    <Link
                      href={`/certificates/exam/${masterCertification.exam}`}
                      className="inline-flex items-center gap-3 px-8 py-4 bg-gradient-to-r from-yellow-500 to-orange-500 hover:from-yellow-600 hover:to-orange-600 text-white font-bold text-lg rounded-xl transition-all shadow-lg hover:shadow-xl group"
                    >
                      <Sparkles className="w-6 h-6" />
                      Take Master Exam
                      <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                    </Link>
                  </motion.div>
                ) : (
                  <div className="text-center">
                    <Lock className="w-16 h-16 text-gray-500 mb-3 mx-auto" />
                    <p className="text-gray-400 text-sm">
                      Complete all certification paths to unlock
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </motion.div>
      </section>

      {/* All Certifications Section */}
      <section className="max-w-7xl mx-auto px-4 py-16">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mb-12"
        >
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
            All Certifications
          </h2>
          <p className="text-gray-400 text-lg">
            Browse and start your certification journey
          </p>
        </motion.div>
        
        <CertificationList />
      </section>

      {/* Benefits Section */}
      <section className="max-w-7xl mx-auto px-4 py-16">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="text-center mb-12"
        >
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
            Why Get Certified?
          </h2>
          <p className="text-gray-400 text-lg max-w-2xl mx-auto">
            Join a small group of dedicated developers advancing their expertise with Sui certifications
          </p>
        </motion.div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            {
              icon: Medal,
              title: 'Industry Recognition',
              description: 'Verifiable credentials recognized by leading Web3 companies'
            },
            {
              icon: Rocket,
              title: 'Career Growth',
              description: 'Stand out in the job market with proven expertise'
            },
            {
              icon: Brain,
              title: 'Deep Knowledge',
              description: 'Master complex concepts through structured learning'
            },
            {
              icon: Users,
              title: 'Exclusive Community',
              description: 'Join a select network of certified professionals'
            }
          ].map((benefit, index) => (
            <motion.div
              key={benefit.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              className="bg-gray-800/40 backdrop-blur-sm border border-gray-700/50 rounded-2xl p-6 hover:border-blue-500/50 transition-all"
            >
              <benefit.icon className="w-10 h-10 text-blue-400 mb-4" />
              <h3 className="text-lg font-bold text-white mb-2">{benefit.title}</h3>
              <p className="text-gray-400 text-sm">{benefit.description}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* CSS for animations */}
      <style jsx>{`
        @keyframes gradient {
          0% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
          100% { background-position: 0% 50%; }
        }
        .animate-gradient {
          background-size: 200% 200%;
          animation: gradient 15s ease infinite;
        }
        @keyframes blob {
          0% { transform: translate(0px, 0px) scale(1); }
          33% { transform: translate(30px, -50px) scale(1.1); }
          66% { transform: translate(-20px, 20px) scale(0.9); }
          100% { transform: translate(0px, 0px) scale(1); }
        }
        .animate-blob {
          animation: blob 7s infinite;
        }
        .animation-delay-2000 {
          animation-delay: 2s;
        }
      `}</style>
    </main>
  );
}