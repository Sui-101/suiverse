'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';
import { Award, CheckCircle, Clock, Star, TrendingUp, Lock } from 'lucide-react';

export default function CertificationPreview() {
  const certifications = [
    {
      id: 1,
      title: 'Sui Fundamentals',
      description: 'Master the basics of Sui blockchain, Move programming, and object model',
      difficulty: 'Beginner',
      duration: '4 weeks',
      modules: 8,
      enrolled: 1234,
      rating: 4.8,
      color: 'from-green-500 to-emerald-500',
      bgColor: 'from-green-500/10 to-emerald-500/10',
      locked: false,
    },
    {
      id: 2,
      title: 'Move Developer',
      description: 'Deep dive into Move programming language and smart contract development',
      difficulty: 'Intermediate',
      duration: '6 weeks',
      modules: 12,
      enrolled: 856,
      rating: 4.9,
      color: 'from-blue-500 to-cyan-500',
      bgColor: 'from-blue-500/10 to-cyan-500/10',
      locked: false,
    },
    {
      id: 3,
      title: 'DeFi Architect',
      description: 'Build advanced DeFi protocols and applications on Sui',
      difficulty: 'Advanced',
      duration: '8 weeks',
      modules: 16,
      enrolled: 342,
      rating: 5.0,
      color: 'from-purple-500 to-pink-500',
      bgColor: 'from-purple-500/10 to-pink-500/10',
      locked: true,
    },
  ];

  return (
    <section className="relative w-full py-24">
      {/* Background pattern - 전체 너비 */}
      <div className="absolute inset-0 -z-10">
        <div className="absolute inset-0 bg-gradient-to-br from-blue-900/20 via-purple-900/20 to-pink-900/20" />
        <motion.div
          animate={{
            backgroundPosition: ['0% 0%', '100% 100%'],
          }}
          transition={{
            duration: 20,
            repeat: Infinity,
            repeatType: 'reverse',
          }}
          className="absolute inset-0 opacity-30"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%234338ca' fill-opacity='0.1'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
          }}
        />
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">{/* Section header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        viewport={{ once: true }}
        className="text-center mb-16"
      >
        <div className="inline-flex items-center gap-2 px-4 py-2 bg-purple-500/10 backdrop-blur-sm border border-purple-500/20 rounded-full mb-6">
          <Award className="w-5 h-5 text-purple-400" />
          <span className="text-sm font-medium text-purple-300">Learn & Earn</span>
        </div>
        
        <h2 className="text-5xl md:text-6xl font-bold text-white mb-6">
          Get{' '}
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-400">
            Certified
          </span>
        </h2>
        <p className="text-xl text-gray-300 max-w-2xl mx-auto">
          Prove your expertise with industry-recognized certifications and unlock new opportunities
        </p>
      </motion.div>

      {/* Certifications grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
        {certifications.map((cert, index) => (
          <motion.div
            key={cert.id}
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: index * 0.1 }}
            viewport={{ once: true }}
            className="group relative"
          >
            <div className={`relative overflow-hidden rounded-2xl bg-gradient-to-br ${cert.bgColor} backdrop-blur-sm border border-gray-700/50 hover:border-purple-500/50 transition-all duration-300 ${cert.locked ? 'opacity-75' : ''}`}>
              {/* Certificate badge */}
              <div className="absolute top-4 right-4 z-10">
                <div className={`w-16 h-16 rounded-full bg-gradient-to-br ${cert.color} flex items-center justify-center shadow-lg`}>
                  {cert.locked ? (
                    <Lock className="w-8 h-8 text-white" />
                  ) : (
                    <Award className="w-8 h-8 text-white" />
                  )}
                </div>
              </div>

              {/* Content */}
              <div className="relative p-8">
                {/* Difficulty badge */}
                <span className={`inline-flex items-center gap-1 px-3 py-1 text-xs font-medium rounded-full mb-4
                  ${cert.difficulty === 'Beginner' ? 'text-green-300 bg-green-500/20 border border-green-500/30' :
                    cert.difficulty === 'Intermediate' ? 'text-blue-300 bg-blue-500/20 border border-blue-500/30' :
                    'text-purple-300 bg-purple-500/20 border border-purple-500/30'}`}>
                  <TrendingUp className="w-3 h-3" />
                  {cert.difficulty}
                </span>

                {/* Title */}
                <h3 className="text-2xl font-bold text-white mb-3 pr-20">
                  {cert.title}
                </h3>

                {/* Description */}
                <p className="text-gray-300 mb-6">
                  {cert.description}
                </p>

                {/* Stats */}
                <div className="space-y-3 mb-6">
                  <div className="flex items-center justify-between text-sm">
                    <span className="flex items-center gap-2 text-gray-400">
                      <Clock className="w-4 h-4" />
                      Duration
                    </span>
                    <span className="text-white font-medium">{cert.duration}</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="flex items-center gap-2 text-gray-400">
                      <CheckCircle className="w-4 h-4" />
                      Modules
                    </span>
                    <span className="text-white font-medium">{cert.modules}</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="flex items-center gap-2 text-gray-400">
                      <Star className="w-4 h-4" />
                      Rating
                    </span>
                    <span className="text-white font-medium">{cert.rating}/5.0</span>
                  </div>
                </div>

                {/* Enrolled count */}
                <div className="text-center text-sm text-gray-400 mb-6">
                  <span className="font-medium text-white">{cert.enrolled.toLocaleString()}</span> students enrolled
                </div>

                {/* CTA Button */}
                {cert.locked ? (
                  <div className="text-center text-gray-500 font-medium">
                    Complete prerequisites to unlock
                  </div>
                ) : (
                  <Link
                    href={`/certificates/${cert.id}`}
                    className={`block w-full text-center px-6 py-3 rounded-full font-semibold text-white bg-gradient-to-r ${cert.color} hover:shadow-lg transition-all duration-300 transform hover:scale-105`}
                  >
                    Start Learning
                  </Link>
                )}
              </div>

              {/* Hover glow effect */}
              <div className={`absolute -inset-0.5 bg-gradient-to-r ${cert.color} rounded-2xl opacity-0 group-hover:opacity-20 blur transition-opacity duration-500`} />
            </div>
          </motion.div>
        ))}
      </div>

      {/* CTA */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.3 }}
        viewport={{ once: true }}
        className="text-center"
      >
        <Link
          href="/certificates"
          className="inline-flex items-center gap-3 px-8 py-4 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-full font-semibold hover:shadow-2xl hover:shadow-purple-500/25 transition-all duration-300 transform hover:scale-105"
        >
          <Award className="w-5 h-5" />
          <span>Explore All Certifications</span>
        </Link>
      </motion.div>
      </div>
    </section>
  );
}