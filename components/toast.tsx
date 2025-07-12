'use client';

import { useEffect, useState } from 'react';
import { X, CheckCircle, AlertCircle, Info, AlertTriangle } from 'lucide-react';

export type ToastType = 'success' | 'error' | 'warning' | 'info';

export interface Toast {
  id: string;
  type: ToastType;
  title: string;
  message?: string;
  duration?: number;
  action?: {
    label: string;
    onClick: () => void;
  };
}

interface ToastProps {
  toast: Toast;
  onDismiss: (id: string) => void;
}

const toastStyles = {
  success: {
    bg: 'bg-green-50 border-green-200',
    icon: CheckCircle,
    iconColor: 'text-green-600',
    textColor: 'text-green-800',
    actionColor: 'text-green-700 hover:text-green-800'
  },
  error: {
    bg: 'bg-red-50 border-red-200',
    icon: AlertCircle,
    iconColor: 'text-red-600',
    textColor: 'text-red-800',
    actionColor: 'text-red-700 hover:text-red-800'
  },
  warning: {
    bg: 'bg-yellow-50 border-yellow-200',
    icon: AlertTriangle,
    iconColor: 'text-yellow-600',
    textColor: 'text-yellow-800',
    actionColor: 'text-yellow-700 hover:text-yellow-800'
  },
  info: {
    bg: 'bg-blue-50 border-blue-200',
    icon: Info,
    iconColor: 'text-blue-600',
    textColor: 'text-blue-800',
    actionColor: 'text-blue-700 hover:text-blue-800'
  }
};

function ToastItem({ toast, onDismiss }: ToastProps) {
  const [isExiting, setIsExiting] = useState(false);
  const style = toastStyles[toast.type];
  const Icon = style.icon;

  useEffect(() => {
    if (toast.duration && toast.duration > 0) {
      const timer = setTimeout(() => {
        handleDismiss();
      }, toast.duration);
      return () => clearTimeout(timer);
    }
  }, [toast]);

  const handleDismiss = () => {
    setIsExiting(true);
    setTimeout(() => onDismiss(toast.id), 300);
  };

  return (
    <div
      className={`
        flex items-start gap-3 w-full max-w-md p-4 rounded-xl border shadow-lg
        ${style.bg}
        transform transition-all duration-300 ease-in-out
        ${isExiting 
          ? 'translate-x-full opacity-0' 
          : 'translate-x-0 opacity-100 animate-slide-in'
        }
      `}
      role="alert"
    >
      <Icon className={`h-5 w-5 flex-shrink-0 mt-0.5 ${style.iconColor}`} />
      
      <div className="flex-1 min-w-0">
        <h3 className={`text-sm font-semibold ${style.textColor}`}>
          {toast.title}
        </h3>
        {toast.message && (
          <p className={`text-sm mt-1 ${style.textColor} opacity-90`}>
            {toast.message}
          </p>
        )}
        {toast.action && (
          <button
            onClick={toast.action.onClick}
            className={`text-sm font-medium mt-2 ${style.actionColor} transition-colors`}
          >
            {toast.action.label}
          </button>
        )}
      </div>

      <button
        onClick={handleDismiss}
        className={`
          p-1 rounded-lg transition-all
          ${style.textColor} opacity-60 hover:opacity-100
          hover:bg-white/50
        `}
        aria-label="Dismiss"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}

export function ToastContainer() {
  const [toasts, setToasts] = useState<Toast[]>([]);

  useEffect(() => {
    const handleToast = (event: CustomEvent<Toast>) => {
      setToasts(prev => [...prev, event.detail]);
    };

    window.addEventListener('showToast' as any, handleToast);
    return () => window.removeEventListener('showToast' as any, handleToast);
  }, []);

  const dismissToast = (id: string) => {
    setToasts(prev => prev.filter(toast => toast.id !== id));
  };

  if (toasts.length === 0) return null;

  return (
    <div className="fixed top-4 right-4 z-[9999] space-y-2">
      {toasts.map(toast => (
        <ToastItem key={toast.id} toast={toast} onDismiss={dismissToast} />
      ))}
    </div>
  );
}

// Utility function to show toast
export function showToast(options: Omit<Toast, 'id'>) {
  const toast: Toast = {
    ...options,
    id: Date.now().toString(),
    duration: options.duration ?? 5000
  };

  window.dispatchEvent(new CustomEvent('showToast', { detail: toast }));
}

// Convenience functions
export const toast = {
  success: (title: string, message?: string, duration?: number) => 
    showToast({ type: 'success', title, message, duration }),
  
  error: (title: string, message?: string, duration?: number) => 
    showToast({ type: 'error', title, message, duration }),
  
  warning: (title: string, message?: string, duration?: number) => 
    showToast({ type: 'warning', title, message, duration }),
  
  info: (title: string, message?: string, duration?: number) => 
    showToast({ type: 'info', title, message, duration }),

  custom: (options: Omit<Toast, 'id'>) => showToast(options)
};

// CSS for animations
const styles = `
  @keyframes slide-in {
    from {
      transform: translateX(100%);
      opacity: 0;
    }
    to {
      transform: translateX(0);
      opacity: 1;
    }
  }
  
  .animate-slide-in {
    animation: slide-in 0.3s ease-out;
  }
`;

if (typeof document !== 'undefined') {
  const styleSheet = document.createElement('style');
  styleSheet.textContent = styles;
  document.head.appendChild(styleSheet);
}