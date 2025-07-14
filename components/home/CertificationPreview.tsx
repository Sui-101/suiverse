'use client';

import { motion } from 'framer-motion';
import { Award, Clock, Trophy } from 'lucide-react';
import Link from 'next/link';

const certifications = [
  {
    id: 1,
    title: 'Sui Fundamentals',
    description: 'Master the basics of Sui blockchain and Move programming',
    duration: '2-3 hours',
    difficulty: 'Beginner',
    icon: Award,
    color: 'from-green-400 to-green-600',
  },
  {
    id: 2,
    title: 'Advanced Move Development',
    description: 'Deep dive into Move smart contract development',
    duration: '4-5 hours',
    difficulty: 'Advanced',
    icon: Trophy,
    color: 'from-purple-400 to-purple-600',
  },
  {
    id: 3,
    title: 'Sui DeFi Expert',
    description: 'Become an expert in Sui DeFi protocols and applications',
    duration: '3-4 hours',
    difficulty: 'Intermediate',
    icon: Clock,
    color: 'from-blue-400 to-blue-600',
  },
];

export default function CertificationPreview() {
  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="text-center mb-12">
        <h2 className="text-4xl font-bold text-white mb-4">
          Prove Your Knowledge
        </h2>
        <p className="text-xl text-gray-300">
          Earn industry-recognized certifications and advance your career
        </p>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {certifications.map((cert, index) => (
          <motion.div
            key={cert.id}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: index * 0.1 }}
            viewport={{ once: true }}
            className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-6 border border-gray-700 hover:border-gray-600 transition-colors"
          >
            <div className={`w-16 h-16 rounded-lg bg-gradient-to-br ${cert.color} flex items-center justify-center mb-4`}>
              <cert.icon className="w-8 h-8 text-white" />
            </div>
            
            <h3 className="text-xl font-semibold text-white mb-2">
              {cert.title}
            </h3>
            
            <p className="text-gray-400 mb-4">
              {cert.description}
            </p>
            
            <div className="flex items-center justify-between text-sm">
              <span className="text-gray-500">
                {cert.duration}
              </span>
              <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                cert.difficulty === 'Beginner' ? 'bg-green-900/50 text-green-400' :
                cert.difficulty === 'Intermediate' ? 'bg-yellow-900/50 text-yellow-400' :
                'bg-red-900/50 text-red-400'
              }`}>
                {cert.difficulty}
              </span>
            </div>
          </motion.div>
        ))}
      </div>
      
      <div className="text-center mt-12">
        <Link
          href="/certificates"
          className="inline-flex items-center gap-2 px-8 py-4 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-lg font-semibold hover:from-purple-700 hover:to-blue-700 transition-all"
        >
          Start Your Certification Journey
        </Link>
      </div>
    </section>
  );
}