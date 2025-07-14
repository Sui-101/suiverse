'use client';

import { motion, useMotionValue, useTransform, animate } from 'framer-motion';
import { useEffect, useState, useRef } from 'react';
import { api } from '@/lib/api/client';
import { Users, FileText, Award, Rocket, TrendingUp } from 'lucide-react';
import { useInView } from 'framer-motion';

function Counter({ value, duration = 2 }: { value: number; duration?: number }) {
  const [displayValue, setDisplayValue] = useState(0);
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true });

  useEffect(() => {
    if (isInView) {
      const controls = animate(0, value, {
        duration,
        onUpdate: (latest) => setDisplayValue(Math.floor(latest)),
      });
      return controls.stop;
    }
  }, [value, duration, isInView]);

  return <span ref={ref}>{displayValue.toLocaleString()}</span>;
}

export default function StatsSection() {
  const [stats, setStats] = useState({
    articles: 0,
    users: 0,
    certifications: 0,
    projects: 0,
  });

  useEffect(() => {
    const fetchStats = async () => {
      try {
        // Simulated stats - replace with actual API calls
        setStats({
          articles: 1234,
          users: 5678,
          certifications: 56,
          projects: 89,
        });
      } catch (error) {
        console.error('Failed to fetch stats:', error);
      }
    };

    fetchStats();
  }, []);

  const statItems = [
    { 
      label: 'Articles', 
      value: stats.articles, 
      icon: FileText, 
      color: 'from-blue-400 to-cyan-400',
      bgGradient: 'from-blue-500/20 to-cyan-500/20',
      description: 'Knowledge shared'
    },
    { 
      label: 'Community', 
      value: stats.users, 
      icon: Users, 
      color: 'from-green-400 to-emerald-400',
      bgGradient: 'from-green-500/20 to-emerald-500/20',
      description: 'Active members'
    },
    { 
      label: 'Certifications', 
      value: stats.certifications, 
      icon: Award, 
      color: 'from-purple-400 to-pink-400',
      bgGradient: 'from-purple-500/20 to-pink-500/20',
      description: 'Skills validated'
    },
    { 
      label: 'Projects', 
      value: stats.projects, 
      icon: Rocket, 
      color: 'from-orange-400 to-red-400',
      bgGradient: 'from-orange-500/20 to-red-500/20',
      description: 'Built on Sui'
    },
  ];

  return (
    <section className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
      {/* Background decoration */}
      <div className="absolute inset-0 -z-10">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-blue-500/5 rounded-full filter blur-3xl" />
      </div>

      {/* Section header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        viewport={{ once: true }}
        className="text-center mb-16"
      >
        <div className="inline-flex items-center gap-2 px-4 py-2 bg-green-500/10 backdrop-blur-sm border border-green-500/20 rounded-full mb-6">
          <TrendingUp className="w-5 h-5 text-green-400" />
          <span className="text-sm font-medium text-green-300">Growing Ecosystem</span>
        </div>
        
        <h2 className="text-5xl md:text-6xl font-bold text-white mb-6">
          Join the{' '}
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-green-400 to-blue-400">
            Movement
          </span>
        </h2>
        <p className="text-xl text-gray-300 max-w-2xl mx-auto">
          Be part of a thriving community pushing the boundaries of blockchain technology
        </p>
      </motion.div>

      {/* Stats grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
        {statItems.map((item, index) => (
          <motion.div
            key={item.label}
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, delay: index * 0.1 }}
            viewport={{ once: true }}
            className="group relative"
          >
            <div className={`relative overflow-hidden rounded-2xl bg-gradient-to-br ${item.bgGradient} backdrop-blur-sm border border-gray-700/50 p-6 hover:border-gray-600/50 transition-all duration-300`}>
              {/* Icon background */}
              <div className={`absolute top-0 right-0 w-32 h-32 bg-gradient-to-br ${item.color} opacity-10 rounded-full filter blur-3xl transform translate-x-8 -translate-y-8`} />
              
              {/* Icon */}
              <div className={`relative inline-flex p-3 rounded-xl bg-gradient-to-br ${item.color} mb-4`}>
                <item.icon className="w-6 h-6 text-white" />
              </div>
              
              {/* Counter */}
              <div className="relative">
                <div className="text-4xl font-bold text-white mb-1">
                  <Counter value={item.value} />
                  {item.value >= 1000 && '+'}
                </div>
                <div className="text-lg font-semibold text-gray-300 mb-1">
                  {item.label}
                </div>
                <div className="text-sm text-gray-500">
                  {item.description}
                </div>
              </div>
              
              {/* Hover effect */}
              <div className="absolute inset-0 bg-gradient-to-br from-white/0 to-white/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
            </div>
          </motion.div>
        ))}
      </div>

      {/* Growth indicator */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.4 }}
        viewport={{ once: true }}
        className="text-center mt-12"
      >
        <p className="text-gray-400">
          <span className="text-green-400 font-semibold">+42%</span> growth in the last month
        </p>
      </motion.div>
    </section>
  );
}