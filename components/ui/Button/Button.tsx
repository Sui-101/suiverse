/**
 * Button Component (Refactored)
 * 
 * Single Responsibility: Render button with consistent styling
 * Open/Closed: Extensible through variants and composition
 * Liskov Substitution: Can be used anywhere a button is expected
 * Interface Segregation: Clean, focused props interface
 * Dependency Inversion: Uses design system tokens
 */

import React, { forwardRef } from 'react';
import { motion, MotionProps } from 'framer-motion';
import { 
  ButtonProps, 
  SizeVariant, 
  ColorVariant,
  BaseComponentProps 
} from '../../core/types';
import { useComponentAnalytics } from '../../core/BaseComponent';

// Extended button props with motion support
interface EnhancedButtonProps extends ButtonProps {
  motion?: boolean;
  motionProps?: MotionProps;
  fullWidth?: boolean;
  rounded?: boolean;
  shadow?: boolean;
}

// Button style configuration following Open/Closed principle
const buttonStyles = {
  base: [
    'inline-flex items-center justify-center',
    'font-medium transition-all duration-200',
    'focus:outline-none focus:ring-2 focus:ring-offset-2',
    'disabled:opacity-50 disabled:cursor-not-allowed',
    'relative overflow-hidden'
  ].join(' '),
  
  variants: {
    primary: [
      'bg-blue-600 hover:bg-blue-700 text-white',
      'focus:ring-blue-500 active:bg-blue-800'
    ].join(' '),
    
    secondary: [
      'bg-gray-200 hover:bg-gray-300 text-gray-900',
      'focus:ring-gray-500 active:bg-gray-400'
    ].join(' '),
    
    success: [
      'bg-green-600 hover:bg-green-700 text-white',
      'focus:ring-green-500 active:bg-green-800'
    ].join(' '),
    
    warning: [
      'bg-yellow-600 hover:bg-yellow-700 text-white',
      'focus:ring-yellow-500 active:bg-yellow-800'
    ].join(' '),
    
    error: [
      'bg-red-600 hover:bg-red-700 text-white',
      'focus:ring-red-500 active:bg-red-800'
    ].join(' '),
    
    info: [
      'bg-cyan-600 hover:bg-cyan-700 text-white',
      'focus:ring-cyan-500 active:bg-cyan-800'
    ].join(' ')
  } as Record<ColorVariant, string>,
  
  sizes: {
    xs: 'px-2 py-1 text-xs rounded',
    sm: 'px-3 py-1.5 text-sm rounded-md',
    md: 'px-4 py-2 text-sm rounded-md',
    lg: 'px-6 py-3 text-base rounded-lg',
    xl: 'px-8 py-4 text-lg rounded-lg'
  } as Record<SizeVariant, string>
};

// Button component with composition pattern
export const Button = forwardRef<HTMLButtonElement, EnhancedButtonProps>(
  ({
    children,
    variant = 'primary',
    size = 'md',
    disabled = false,
    loading = false,
    type = 'button',
    startIcon,
    endIcon,
    motion = false,
    motionProps,
    fullWidth = false,
    rounded = false,
    shadow = false,
    className = '',
    onClick,
    testId,
    ...props
  }, ref) => {
    const { trackEvent } = useComponentAnalytics('Button');

    // Handle click with analytics
    const handleClick = React.useCallback(() => {
      if (disabled || loading) return;
      
      trackEvent('button_click', {
        variant,
        size,
        hasStartIcon: !!startIcon,
        hasEndIcon: !!endIcon
      });
      
      onClick?.();
    }, [disabled, loading, onClick, trackEvent, variant, size, startIcon, endIcon]);

    // Compute classes using composition
    const computedClassName = React.useMemo(() => {
      const classes = [
        buttonStyles.base,
        buttonStyles.variants[variant],
        buttonStyles.sizes[size]
      ];

      if (fullWidth) classes.push('w-full');
      if (rounded) classes.push('rounded-full');
      if (shadow) classes.push('shadow-lg hover:shadow-xl');
      if (className) classes.push(className);

      return classes.join(' ');
    }, [variant, size, fullWidth, rounded, shadow, className]);

    // Button content with loading state
    const buttonContent = React.useMemo(() => {
      if (loading) {
        return (
          <>
            <svg 
              className="animate-spin -ml-1 mr-2 h-4 w-4 text-current" 
              fill="none" 
              viewBox="0 0 24 24"
            >
              <circle 
                className="opacity-25" 
                cx="12" 
                cy="12" 
                r="10" 
                stroke="currentColor" 
                strokeWidth="4"
              />
              <path 
                className="opacity-75" 
                fill="currentColor" 
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
              />
            </svg>
            Loading...
          </>
        );
      }

      return (
        <>
          {startIcon && (
            <span className="mr-2 flex-shrink-0">{startIcon}</span>
          )}
          {children}
          {endIcon && (
            <span className="ml-2 flex-shrink-0">{endIcon}</span>
          )}
        </>
      );
    }, [loading, startIcon, children, endIcon]);

    // Common button props
    const buttonProps = {
      ref,
      type,
      className: computedClassName,
      disabled: disabled || loading,
      onClick: handleClick,
      'data-testid': testId,
      'aria-disabled': disabled || loading,
      ...props
    };

    // Render with or without motion
    if (motion) {
      const defaultMotionProps: MotionProps = {
        whileHover: { scale: disabled || loading ? 1 : 1.02 },
        whileTap: { scale: disabled || loading ? 1 : 0.98 },
        transition: { duration: 0.15 }
      };

      return (
        <motion.button
          {...buttonProps}
          {...defaultMotionProps}
          {...motionProps}
        >
          {buttonContent}
        </motion.button>
      );
    }

    return (
      <button {...buttonProps}>
        {buttonContent}
      </button>
    );
  }
);

Button.displayName = 'Button';

// Specialized button variants using composition
export const PrimaryButton = forwardRef<HTMLButtonElement, Omit<EnhancedButtonProps, 'variant'>>(
  (props, ref) => <Button {...props} variant="primary" ref={ref} />
);

export const SecondaryButton = forwardRef<HTMLButtonElement, Omit<EnhancedButtonProps, 'variant'>>(
  (props, ref) => <Button {...props} variant="secondary" ref={ref} />
);

export const DangerButton = forwardRef<HTMLButtonElement, Omit<EnhancedButtonProps, 'variant'>>(
  (props, ref) => <Button {...props} variant="error" ref={ref} />
);

export const SuccessButton = forwardRef<HTMLButtonElement, Omit<EnhancedButtonProps, 'variant'>>(
  (props, ref) => <Button {...props} variant="success" ref={ref} />
);

// Icon button variant
export const IconButton = forwardRef<HTMLButtonElement, 
  Omit<EnhancedButtonProps, 'children'> & { icon: React.ReactNode; 'aria-label': string }
>(({ icon, ...props }, ref) => (
  <Button {...props} ref={ref} className="p-2">
    {icon}
  </Button>
));

// Floating action button
export const FloatingActionButton = forwardRef<HTMLButtonElement, EnhancedButtonProps>(
  (props, ref) => (
    <Button
      {...props}
      ref={ref}
      rounded
      shadow
      motion
      className="fixed bottom-6 right-6 z-50"
      size="lg"
    />
  )
);

PrimaryButton.displayName = 'PrimaryButton';
SecondaryButton.displayName = 'SecondaryButton';
DangerButton.displayName = 'DangerButton';
SuccessButton.displayName = 'SuccessButton';
IconButton.displayName = 'IconButton';
FloatingActionButton.displayName = 'FloatingActionButton';