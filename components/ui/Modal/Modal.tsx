/**
 * Modal Component (Refactored)
 * 
 * Single Responsibility: Display modal dialogs with consistent behavior
 * Open/Closed: Extensible through composition and variants
 * Interface Segregation: Clean props interface with optional features
 * Dependency Inversion: Uses portal abstraction and theme system
 */

import React, { forwardRef, useEffect, useCallback } from 'react';
import { motion, AnimatePresence, MotionProps } from 'framer-motion';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import { ModalProps, SizeVariant } from '../../core/types';
import { useComponentAnalytics } from '../../core/BaseComponent';

// Extended modal props
interface EnhancedModalProps extends ModalProps {
  backdrop?: 'blur' | 'dark' | 'none';
  backdropClosable?: boolean;
  escapeClosable?: boolean;
  showCloseButton?: boolean;
  position?: 'center' | 'top' | 'bottom';
  animation?: 'fade' | 'slide' | 'zoom' | 'none';
  overflow?: 'auto' | 'hidden' | 'visible';
  fullScreen?: boolean;
  motionProps?: MotionProps;
  onOpen?: () => void;
  onClosed?: () => void;
  portal?: boolean;
  portalTarget?: Element | null;
}

// Modal style configuration
const modalStyles = {
  backdrop: {
    blur: 'backdrop-blur-sm bg-black/50',
    dark: 'bg-black/70',
    none: 'bg-transparent'
  },
  
  positions: {
    center: 'items-center justify-center',
    top: 'items-start justify-center pt-20',
    bottom: 'items-end justify-center pb-20'
  },
  
  sizes: {
    xs: 'max-w-xs',
    sm: 'max-w-sm', 
    md: 'max-w-md',
    lg: 'max-w-lg',
    xl: 'max-w-xl'
  } as Record<SizeVariant, string>,
  
  container: [
    'bg-white dark:bg-gray-800',
    'border border-gray-200 dark:border-gray-700',
    'rounded-xl shadow-xl',
    'max-h-[90vh] overflow-hidden',
    'flex flex-col'
  ].join(' ')
};

// Animation variants
const animationVariants = {
  fade: {
    initial: { opacity: 0 },
    animate: { opacity: 1 },
    exit: { opacity: 0 }
  },
  slide: {
    initial: { opacity: 0, y: 50 },
    animate: { opacity: 1, y: 0 },
    exit: { opacity: 0, y: 50 }
  },
  zoom: {
    initial: { opacity: 0, scale: 0.9 },
    animate: { opacity: 1, scale: 1 },
    exit: { opacity: 0, scale: 0.9 }
  },
  none: {
    initial: {},
    animate: {},
    exit: {}
  }
};

// Modal Header Component
const ModalHeader = forwardRef<HTMLDivElement, {
  children: React.ReactNode;
  onClose?: () => void;
  showCloseButton?: boolean;
  className?: string;
}>(({ children, onClose, showCloseButton = true, className = '' }, ref) => (
  <div 
    ref={ref}
    className={`flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700 ${className}`}
  >
    <div className="flex-1">
      {children}
    </div>
    {showCloseButton && onClose && (
      <button
        onClick={onClose}
        className="ml-4 p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 
                   hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
        aria-label="Close modal"
      >
        <X className="w-5 h-5" />
      </button>
    )}
  </div>
));

// Modal Title Component
const ModalTitle = forwardRef<HTMLHeadingElement, {
  children: React.ReactNode;
  level?: 1 | 2 | 3 | 4 | 5 | 6;
  className?: string;
}>(({ children, level = 2, className = '' }, ref) => {
  const Component = `h${level}` as keyof JSX.IntrinsicElements;
  
  return React.createElement(
    Component,
    {
      ref,
      className: `text-lg font-semibold text-gray-900 dark:text-gray-100 ${className}`
    },
    children
  );
});

// Modal Content Component
const ModalContent = forwardRef<HTMLDivElement, {
  children: React.ReactNode;
  className?: string;
  overflow?: 'auto' | 'hidden' | 'visible';
}>(({ children, className = '', overflow = 'auto' }, ref) => {
  const overflowClasses = {
    auto: 'overflow-auto',
    hidden: 'overflow-hidden',
    visible: 'overflow-visible'
  };

  return (
    <div 
      ref={ref}
      className={`flex-1 p-6 ${overflowClasses[overflow]} ${className}`}
    >
      {children}
    </div>
  );
});

// Modal Footer Component
const ModalFooter = forwardRef<HTMLDivElement, {
  children: React.ReactNode;
  align?: 'left' | 'center' | 'right' | 'between';
  className?: string;
}>(({ children, align = 'right', className = '' }, ref) => {
  const alignClasses = {
    left: 'justify-start',
    center: 'justify-center', 
    right: 'justify-end',
    between: 'justify-between'
  };

  return (
    <div 
      ref={ref}
      className={`flex items-center gap-3 p-6 border-t border-gray-200 dark:border-gray-700 
                  ${alignClasses[align]} ${className}`}
    >
      {children}
    </div>
  );
});

// Hook for body scroll lock
function useBodyScrollLock(isLocked: boolean) {
  useEffect(() => {
    if (isLocked) {
      const originalStyle = window.getComputedStyle(document.body).overflow;
      document.body.style.overflow = 'hidden';
      
      return () => {
        document.body.style.overflow = originalStyle;
      };
    }
  }, [isLocked]);
}

// Hook for escape key handling
function useEscapeKey(callback: () => void, enabled: boolean) {
  useEffect(() => {
    if (!enabled) return;
    
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        callback();
      }
    };
    
    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [callback, enabled]);
}

// Main Modal Component
export const Modal = forwardRef<HTMLDivElement, EnhancedModalProps>(
  ({
    children,
    title,
    open = false,
    onClose,
    size = 'md',
    closable = true,
    backdrop = 'blur',
    backdropClosable = true,
    escapeClosable = true,
    showCloseButton = true,
    position = 'center',
    animation = 'zoom',
    overflow = 'auto',
    fullScreen = false,
    motionProps,
    onOpen,
    onClosed,
    portal = true,
    portalTarget,
    className = '',
    testId,
    ...props
  }, ref) => {
    const { trackEvent } = useComponentAnalytics('Modal');
    
    // Handle modal open/close events
    useEffect(() => {
      if (open) {
        onOpen?.();
        trackEvent('modal_open', { size, animation, position });
      } else {
        onClosed?.();
      }
    }, [open, onOpen, onClosed, trackEvent, size, animation, position]);

    // Body scroll lock
    useBodyScrollLock(open);
    
    // Escape key handling
    const handleEscapeClose = useCallback(() => {
      if (closable) {
        trackEvent('modal_close', { trigger: 'escape' });
        onClose();
      }
    }, [closable, onClose, trackEvent]);
    
    useEscapeKey(handleEscapeClose, open && escapeClosable);
    
    // Backdrop click handler
    const handleBackdropClick = useCallback(() => {
      if (closable && backdropClosable) {
        trackEvent('modal_close', { trigger: 'backdrop' });
        onClose();
      }
    }, [closable, backdropClosable, onClose, trackEvent]);

    // Close button handler
    const handleCloseClick = useCallback(() => {
      if (closable) {
        trackEvent('modal_close', { trigger: 'button' });
        onClose();
      }
    }, [closable, onClose, trackEvent]);

    // Animation configuration
    const variants = animationVariants[animation];
    const defaultMotionProps: MotionProps = {
      initial: variants.initial,
      animate: variants.animate,
      exit: variants.exit,
      transition: { duration: 0.2, ease: 'easeOut' }
    };

    // Modal content
    const modalContent = (
      <AnimatePresence onExitComplete={onClosed}>
        {open && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={handleBackdropClick}
              className={`fixed inset-0 z-50 ${modalStyles.backdrop[backdrop]}`}
              data-testid={testId ? `${testId}-backdrop` : undefined}
            />
            
            {/* Modal Container */}
            <motion.div
              {...defaultMotionProps}
              {...motionProps}
              className={`fixed inset-0 z-50 flex p-4 ${modalStyles.positions[position]}`}
              data-testid={testId ? `${testId}-container` : undefined}
            >
              <div 
                ref={ref}
                className={`
                  ${modalStyles.container}
                  ${fullScreen ? 'w-full h-full max-w-none max-h-none rounded-none' : `w-full ${modalStyles.sizes[size]}`}
                  ${className}
                `}
                onClick={(e) => e.stopPropagation()}
                role="dialog"
                aria-modal="true"
                aria-labelledby={title ? `${testId}-title` : undefined}
                data-testid={testId}
                {...props}
              >
                {title && (
                  <ModalHeader 
                    onClose={closable ? handleCloseClick : undefined}
                    showCloseButton={showCloseButton}
                  >
                    <ModalTitle id={testId ? `${testId}-title` : undefined}>
                      {title}
                    </ModalTitle>
                  </ModalHeader>
                )}
                
                <ModalContent overflow={overflow}>
                  {children}
                </ModalContent>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    );

    // Render with or without portal
    if (portal && typeof window !== 'undefined') {
      const target = portalTarget || document.body;
      return createPortal(modalContent, target);
    }

    return modalContent;
  }
);

// Export sub-components for composition
Modal.displayName = 'Modal';
ModalHeader.displayName = 'Modal.Header';
ModalTitle.displayName = 'Modal.Title';
ModalContent.displayName = 'Modal.Content';
ModalFooter.displayName = 'Modal.Footer';

// Compound component pattern
export const ModalCompound = Object.assign(Modal, {
  Header: ModalHeader,
  Title: ModalTitle,
  Content: ModalContent,
  Footer: ModalFooter
});

// Specialized modal variants
export const AlertModal = forwardRef<HTMLDivElement, 
  Omit<EnhancedModalProps, 'size' | 'animation'> & { 
    type?: 'info' | 'warning' | 'error' | 'success';
    message: string;
    confirmText?: string;
    onConfirm?: () => void;
  }
>(({ type = 'info', message, confirmText = 'OK', onConfirm, onClose, ...props }, ref) => {
  const typeIcons = {
    info: '💡',
    warning: '⚠️', 
    error: '❌',
    success: '✅'
  };

  return (
    <Modal {...props} size="sm" animation="zoom" onClose={onClose} ref={ref}>
      <div className="text-center">
        <div className="text-4xl mb-4">{typeIcons[type]}</div>
        <p className="text-gray-600 dark:text-gray-400 mb-6">{message}</p>
        <div className="flex gap-3 justify-center">
          <button
            onClick={() => {
              onConfirm?.();
              onClose();
            }}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            {confirmText}
          </button>
        </div>
      </div>
    </Modal>
  );
});

export const ConfirmModal = forwardRef<HTMLDivElement,
  Omit<EnhancedModalProps, 'size'> & {
    message: string;
    confirmText?: string;
    cancelText?: string;
    onConfirm: () => void;
    danger?: boolean;
  }
>(({ 
  message, 
  confirmText = 'Confirm', 
  cancelText = 'Cancel',
  onConfirm, 
  onClose, 
  danger = false,
  ...props 
}, ref) => (
  <Modal {...props} size="sm" onClose={onClose} ref={ref}>
    <div className="text-center">
      <div className="text-4xl mb-4">{danger ? '⚠️' : '❓'}</div>
      <p className="text-gray-600 dark:text-gray-400 mb-6">{message}</p>
      <div className="flex gap-3 justify-center">
        <button
          onClick={onClose}
          className="px-4 py-2 bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-gray-200 
                     rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
        >
          {cancelText}
        </button>
        <button
          onClick={() => {
            onConfirm();
            onClose();
          }}
          className={`px-4 py-2 rounded-lg transition-colors text-white ${
            danger 
              ? 'bg-red-600 hover:bg-red-700' 
              : 'bg-blue-600 hover:bg-blue-700'
          }`}
        >
          {confirmText}
        </button>
      </div>
    </div>
  </Modal>
));

AlertModal.displayName = 'AlertModal';
ConfirmModal.displayName = 'ConfirmModal';