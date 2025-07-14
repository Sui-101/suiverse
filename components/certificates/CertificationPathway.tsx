'use client';

import { motion } from 'framer-motion';

const pathways = [
  {
    id: 'developer',
    title: 'Developer Path',
    description: 'Master Move programming and smart contract development',
    color: 'from-blue-500 to-blue-700',
    certifications: [
      { level: 1, name: 'Move Fundamentals', required: true },
      { level: 2, name: 'Advanced Move Patterns', required: true },
      { level: 3, name: 'DeFi Development', required: false },
      { level: 4, name: 'Security Best Practices', required: true },
    ],
  },
  {
    id: 'architect',
    title: 'Solutions Architect',
    description: 'Design and deploy enterprise-grade Sui applications',
    color: 'from-purple-500 to-purple-700',
    certifications: [
      { level: 1, name: 'Sui Architecture', required: true },
      { level: 2, name: 'System Design', required: true },
      { level: 3, name: 'Performance Optimization', required: false },
      { level: 4, name: 'Enterprise Integration', required: true },
    ],
  },
  {
    id: 'operations',
    title: 'DevOps Engineer',
    description: 'Manage and operate Sui infrastructure at scale',
    color: 'from-green-500 to-green-700',
    certifications: [
      { level: 1, name: 'Node Operations', required: true },
      { level: 2, name: 'Network Security', required: true },
      { level: 3, name: 'Monitoring & Analytics', required: true },
      { level: 4, name: 'Disaster Recovery', required: false },
    ],
  },
];

export default function CertificationPathway({ 
  selectedPath, 
  onSelectPath 
}: {
  selectedPath: string | null;
  onSelectPath: (path: string | null) => void;
}) {
  return (
    <div className="mb-16">
      <h2 className="text-3xl font-bold text-white mb-8 text-center">
        Choose Your Certification Path
      </h2>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {pathways.map((pathway) => (
          <motion.div
            key={pathway.id}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => onSelectPath(selectedPath === pathway.id ? null : pathway.id)}
            className={`
              relative overflow-hidden rounded-xl cursor-pointer transition-all
              ${selectedPath === pathway.id ? 'ring-2 ring-blue-500' : ''}
            `}
          >
            <div className={`absolute inset-0 bg-gradient-to-br ${pathway.color} opacity-10`} />
            
            <div className="relative p-6 bg-gray-800/80 backdrop-blur-sm">
              <h3 className="text-xl font-bold text-white mb-2">
                {pathway.title}
              </h3>
              <p className="text-gray-400 text-sm mb-4">
                {pathway.description}
              </p>
              
              {selectedPath === pathway.id && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  className="mt-4 space-y-2"
                >
                  {pathway.certifications.map((cert, index) => (
                    <div
                      key={index}
                      className="flex items-center gap-3 text-sm"
                    >
                      <div className={`
                        w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold
                        ${cert.required 
                          ? 'bg-blue-500 text-white' 
                          : 'bg-gray-700 text-gray-400'
                        }
                      `}>
                        {cert.level}
                      </div>
                      <span className="text-gray-300">{cert.name}</span>
                      {cert.required && (
                        <span className="text-xs text-blue-400 ml-auto">Required</span>
                      )}
                    </div>
                  ))}
                </motion.div>
              )}
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}