'use client';

import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import { api } from '@/lib/api/client';
import { Users, FileText, Award, Rocket } from 'lucide-react';

export default function StatsSection() {
  const [stats, setStats] = useState({
    articles: 0,
    users: 0,
    certifications: 0,
    projects: 0,
  });

  useEffect(() => {
    // Fetch stats from API
    const fetchStats = async () => {
      try {
        const articleStats = await api.article.stats();
        // Fetch other stats...
        
        setStats({
          articles: articleStats.total_articles,
          users: 1234, // Replace with actual API call
          certifications: 56, // Replace with actual API call
          projects: 89, // Replace with actual API call
        });
      } catch (error) {
        console.error('Failed to fetch stats:', error);
      }
    };

    fetchStats();
  }, []);

  const statItems = [
    { label: 'Articles', value: stats.articles, icon: FileText, color: 'text-blue-400' },
    { label: 'Community Members', value: stats.users, icon: Users, color: 'text-green-400' },
    { label: 'Certifications', value: stats.certifications, icon: Award, color: 'text-purple-400' },
    { label: 'Projects', value: stats.projects, icon: Rocket, color: 'text-pink-400' },
  ];

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
        {statItems.map((item, index) => (
          <motion.div
            key={item.label}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: index * 0.1 }}
            viewport={{ once: true }}
            className="text-center"
          >
            <item.icon className={`w-12 h-12 mx-auto mb-4 ${item.color}`} />
            <div className="text-3xl font-bold text-white mb-2">
              {item.value.toLocaleString()}
            </div>
            <div className="text-gray-400">
              {item.label}
            </div>
          </motion.div>
        ))}
      </div>
    </section>
  );
}