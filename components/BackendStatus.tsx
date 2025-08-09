'use client';

import { useEffect, useState } from 'react';
import { CheckCircle, XCircle, AlertCircle, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { healthApi } from '@/src/infrastructure/api';

export function BackendStatus() {
  const [status, setStatus] = useState<'checking' | 'online' | 'offline' | 'error'>('checking');
  const [message, setMessage] = useState('');
  const [showStatus, setShowStatus] = useState(false);

  useEffect(() => {
    checkBackendStatus();
    // Check every 30 seconds
    const interval = setInterval(checkBackendStatus, 30000);
    return () => clearInterval(interval);
  }, []);

  const checkBackendStatus = async () => {
    try {
      const response = await healthApi.healthReadyGet();
      
      if (response.data) {
        setStatus('online');
        setMessage('Backend server is online');
        setShowStatus(false); // Hide when online
      } else {
        setStatus('error');
        setMessage('Backend returned unexpected response');
        setShowStatus(true);
      }
    } catch (error: any) {
      if (error.response?.status === 503) {
        setStatus('error');
        setMessage('Backend is not ready yet');
      } else {
        setStatus('offline');
        setMessage('Backend server is offline or unreachable');
      }
      setShowStatus(true);
    }
  };

  if (!showStatus && status !== 'checking') return null;

  return (
    <AnimatePresence>
      {(showStatus || status === 'checking') && (
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          className="fixed top-20 right-4 z-50 max-w-sm"
        >
          <div className={`flex items-center gap-3 px-4 py-3 rounded-lg shadow-lg backdrop-blur-sm border ${
            status === 'online' ? 'bg-green-900/90 border-green-700 text-green-100' :
            status === 'offline' ? 'bg-red-900/90 border-red-700 text-red-100' :
            status === 'error' ? 'bg-yellow-900/90 border-yellow-700 text-yellow-100' :
            'bg-gray-900/90 border-gray-700 text-gray-100'
          }`}>
            {status === 'checking' ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : status === 'online' ? (
              <CheckCircle className="w-5 h-5" />
            ) : status === 'offline' ? (
              <XCircle className="w-5 h-5" />
            ) : (
              <AlertCircle className="w-5 h-5" />
            )}
            <div>
              <p className="font-medium text-sm">Backend Status</p>
              <p className="text-xs opacity-80">{message}</p>
              {status !== 'online' && (
                <p className="text-xs opacity-60 mt-1">
                  Some features may be unavailable
                </p>
              )}
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}