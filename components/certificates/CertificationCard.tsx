'use client';

import { motion } from 'framer-motion';
import { Award, Clock, BookOpen, Lock, CheckCircle, ArrowRight, Trophy, Target, Timer } from 'lucide-react';
import { DtoCertificationResponse } from '@/src/infrastructure/api/generated/models';

interface CertificationCardProps {
  certification: DtoCertificationResponse;
  userStatus?: any; // TODO: Define proper user status type from API
  isLocked?: boolean;
  onClick?: () => void;
}

export default function CertificationCard({ 
  certification, 
  userStatus,
  isLocked = false,
  onClick 
}: CertificationCardProps) {
  const getStatusIcon = () => {
    if (isLocked) return <Lock className="w-5 h-5 text-gray-400" />;
    if (userStatus?.status === 'completed') return <CheckCircle className="w-5 h-5 text-green-400" />;
    if (userStatus?.status === 'in-progress') return <Clock className="w-5 h-5 text-yellow-400" />;
    return <Award className="w-5 h-5 text-blue-400" />;
  };

  const getStatusText = () => {
    if (isLocked) return 'Complete prerequisites first';
    if (userStatus?.status === 'completed') return 'Certification earned';
    if (userStatus?.status === 'in-progress') {
      // TODO: Get actual exam count from API
      return 'In progress';
    }
    return 'Not started';
  };

  const getLevelColor = () => {
    switch (certification.level?.toLowerCase()) {
      case 'beginner': return 'from-blue-500 to-blue-700';
      case 'intermediate': return 'from-purple-500 to-purple-700';
      case 'advanced': return 'from-orange-500 to-orange-700';
      case 'expert': return 'from-red-500 to-red-700';
      default: return 'from-gray-500 to-gray-700';
    }
  };

  const getCategoryColor = () => {
    switch (certification.category?.toLowerCase()) {
      case 'developer': return 'bg-blue-500/20 text-blue-400';
      case 'architect': return 'bg-green-500/20 text-green-400';
      case 'operations': return 'bg-orange-500/20 text-orange-400';
      case 'security': return 'bg-red-500/20 text-red-400';
      default: return 'bg-gray-500/20 text-gray-400';
    }
  };

  // Generate a gradient background for the logo area
  const logoGradient = `bg-gradient-to-br ${getLevelColor()}`;

  return (
    <motion.div
      whileHover={!isLocked ? { scale: 1.02 } : {}}
      whileTap={!isLocked ? { scale: 0.98 } : {}}
      onClick={!isLocked && onClick ? onClick : undefined}
      className={`
        relative overflow-hidden rounded-xl border transition-all
        ${isLocked 
          ? 'border-gray-700 bg-gray-800/30 cursor-not-allowed opacity-60' 
          : 'border-gray-700 bg-gray-800/50 hover:border-gray-600 cursor-pointer'
        }
      `}
    >
      {/* Card Header with Logo */}
      <div className="p-6 pb-0">
        <div className="flex items-start gap-4">
          {/* Logo/Badge Area */}
          <div className={`w-20 h-20 rounded-xl ${logoGradient} flex items-center justify-center shadow-lg`}>
            <span className="text-2xl font-bold text-white">
              {certification.name?.substring(0, 2).toUpperCase() || 'CE'}
            </span>
          </div>
          
          {/* Title and Status */}
          <div className="flex-1">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-xl font-semibold text-white mb-1">
                  {certification.name}
                </h3>
                <div className="flex items-center gap-2 mb-2">
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${getCategoryColor()}`}>
                    {certification.category}
                  </span>
                  <span className="text-xs text-gray-400 capitalize">
                    {certification.level} Level
                  </span>
                </div>
              </div>
              {getStatusIcon()}
            </div>
            
            <p className="text-sm text-gray-400 mt-2">
              {certification.description}
            </p>
          </div>
        </div>
      </div>

      {/* Exam Information */}
      <div className="px-6 py-4">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-4 text-sm text-gray-500">
            <div className="flex items-center gap-1">
              <BookOpen className="w-4 h-4" />
              <span>Multiple exams</span>
            </div>
            <div className="flex items-center gap-1">
              <Clock className="w-4 h-4" />
              <span>{certification.validity_duration || 24} months validity</span>
            </div>
          </div>
          
          <span className="text-sm font-medium text-gray-400">
            {getStatusText()}
          </span>
        </div>

        {/* Progress Bar for In-Progress Certifications */}
        {userStatus?.status === 'in-progress' && (
          <div className="mb-3">
            <div className="w-full bg-gray-700 rounded-full h-2">
              <div 
                className={`h-2 rounded-full bg-gradient-to-r ${getLevelColor()} transition-all`}
                style={{ 
                  width: `${userStatus.progress || 0}%` 
                }}
              />
            </div>
          </div>
        )}

        {/* Tags */}
        {/* TODO: Get tags from API when available */}
        {false && (
          <div className="flex flex-wrap gap-2">
            {[].slice(0, 4).map((tag: any, index: number) => (
              <span
                key={index}
                className="px-2 py-1 bg-gray-700/50 rounded-full text-xs text-gray-300"
              >
                {tag}
              </span>
            ))}
            {false && (
              <span className="px-2 py-1 text-xs text-gray-500">
                +{certification.tags.length - 4} more
              </span>
            )}
          </div>
        )}
      </div>

      {/* Action Button */}
      {!isLocked && (
        <div className="px-6 pb-4">
          <div className="flex items-center justify-between p-3 bg-gradient-to-r from-blue-600/20 to-cyan-600/20 rounded-lg border border-blue-500/30">
            <div className="flex items-center gap-3">
              <Target className="w-4 h-4 text-blue-400" />
              <span className="text-sm font-medium text-white">View Details & Take Exam</span>
            </div>
            <ArrowRight className="w-5 h-5 text-blue-400" />
          </div>
        </div>
      )}

      {/* Status Bar */}
      {userStatus?.status === 'completed' && (
        <div className="h-1 bg-gradient-to-r from-green-500 to-green-700" />
      )}
      {userStatus?.status === 'in-progress' && (
        <div className="h-1 bg-gradient-to-r from-yellow-500 to-yellow-700" />
      )}
    </motion.div>
  );
}