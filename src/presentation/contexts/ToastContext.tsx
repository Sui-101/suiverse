'use client';

import React, { createContext, useContext, useState, useCallback } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X, AlertCircle, CheckCircle, AlertTriangle, Info } from 'lucide-react';

export type ToastType = 'success' | 'error' | 'warning' | 'info';

export interface Toast {
  id: string;
  message: string;
  detail?: string;
  type: ToastType;
  duration?: number;
}

interface ToastContextType {
  showToast: (message: string, type?: ToastType, duration?: number, detail?: string) => void;
  showError: (message: string, detail?: string | number, duration?: number) => void;
  showSuccess: (message: string, duration?: number) => void;
  showWarning: (message: string, duration?: number) => void;
  showInfo: (message: string, duration?: number) => void;
  hideToast: (id: string) => void;
}

const ToastContext = createContext<ToastContextType | undefined>(undefined);

export const useToast = () => {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return context;
};

interface ToastProviderProps {
  children: React.ReactNode;
  defaultDuration?: number;
}

export function ToastProvider({ children, defaultDuration = 5000 }: ToastProviderProps) {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const showToast = useCallback((message: string, type: ToastType = 'info', duration?: number, detail?: string) => {
    const id = Math.random().toString(36).substring(7);
    const toast: Toast = { id, message, detail, type, duration: duration || defaultDuration };
    
    setToasts((prev) => [...prev, toast]);

    // Auto remove toast after duration
    if (toast.duration && toast.duration > 0) {
      setTimeout(() => {
        hideToast(id);
      }, toast.duration);
    }
  }, [defaultDuration]);

  const hideToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((toast) => toast.id !== id));
  }, []);

  const showError = useCallback((message: string, detailOrDuration?: string | number, duration?: number) => {
    // Handle overloaded parameters
    if (typeof detailOrDuration === 'number') {
      // Called with (message, duration)
      showToast(message, 'error', detailOrDuration);
    } else {
      // Called with (message, detail, duration)
      showToast(message, 'error', duration, detailOrDuration);
    }
  }, [showToast]);

  const showSuccess = useCallback((message: string, duration?: number) => {
    showToast(message, 'success', duration);
  }, [showToast]);

  const showWarning = useCallback((message: string, duration?: number) => {
    showToast(message, 'warning', duration);
  }, [showToast]);

  const showInfo = useCallback((message: string, duration?: number) => {
    showToast(message, 'info', duration);
  }, [showToast]);

  const getToastIcon = (type: ToastType) => {
    switch (type) {
      case 'success':
        return <CheckCircle className="w-5 h-5 text-green-400" />;
      case 'error':
        return <AlertCircle className="w-5 h-5 text-red-400" />;
      case 'warning':
        return <AlertTriangle className="w-5 h-5 text-yellow-400" />;
      case 'info':
        return <Info className="w-5 h-5 text-blue-400" />;
    }
  };

  const getToastStyles = (type: ToastType) => {
    switch (type) {
      case 'success':
        return 'bg-green-900/90 border-green-600/50 text-green-100';
      case 'error':
        return 'bg-red-900/90 border-red-600/50 text-red-100';
      case 'warning':
        return 'bg-yellow-900/90 border-yellow-600/50 text-yellow-100';
      case 'info':
        return 'bg-blue-900/90 border-blue-600/50 text-blue-100';
    }
  };

  return (
    <ToastContext.Provider value={{ showToast, showError, showSuccess, showWarning, showInfo, hideToast }}>
      {children}
      
      {/* Toast Container */}
      <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 pointer-events-none">
        <AnimatePresence>
          {toasts.map((toast) => (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, x: 100, scale: 0.8 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: 100, scale: 0.8 }}
              transition={{ 
                type: 'spring', 
                stiffness: 500, 
                damping: 30,
                mass: 1
              }}
              className={`
                pointer-events-auto flex items-center gap-3 px-4 py-3 rounded-lg border backdrop-blur-sm
                shadow-lg min-w-[300px] max-w-[500px]
                ${getToastStyles(toast.type)}
              `}
            >
              {getToastIcon(toast.type)}
              <div className="flex-1">
                <p className="text-sm font-medium">{toast.message}</p>
                {toast.detail && (
                  <p className="text-xs mt-1 opacity-90">{toast.detail}</p>
                )}
              </div>
              <button
                onClick={() => hideToast(toast.id)}
                className="p-1 rounded hover:bg-white/10 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
}