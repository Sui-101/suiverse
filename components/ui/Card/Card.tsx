/**
 * Card Component (Refactored)
 * 
 * Single Responsibility: Display content in a card layout
 * Open/Closed: Extensible through composition and slots
 * Interface Segregation: Clean props interface
 * Dependency Inversion: Uses theme system
 */

import React, { forwardRef } from 'react';
import { motion, MotionProps } from 'framer-motion';
import { CardProps, ColorVariant, SizeVariant } from '../../core/types';
import { useComponentAnalytics } from '../../core/BaseComponent';

// Extended card props
interface EnhancedCardProps extends CardProps {
  size?: SizeVariant;
  elevation?: 'none' | 'sm' | 'md' | 'lg' | 'xl';
  interactive?: boolean;
  loading?: boolean;
  error?: string;
  motion?: boolean;
  motionProps?: MotionProps;
  header?: React.ReactNode;
  footer?: React.ReactNode;
}

// Card style configuration
const cardStyles = {
  base: [
    'bg-white dark:bg-gray-800',
    'border border-gray-200 dark:border-gray-700',
    'transition-all duration-200',
    'overflow-hidden'
  ].join(' '),
  
  sizes: {
    xs: 'p-2 rounded',
    sm: 'p-3 rounded-md',
    md: 'p-4 rounded-lg',
    lg: 'p-6 rounded-lg',
    xl: 'p-8 rounded-xl'
  } as Record<SizeVariant, string>,
  
  elevations: {
    none: '',
    sm: 'shadow-sm',
    md: 'shadow-md',
    lg: 'shadow-lg',
    xl: 'shadow-xl'
  },
  
  variants: {
    primary: 'border-blue-200 dark:border-blue-800',
    secondary: 'border-gray-200 dark:border-gray-700',
    success: 'border-green-200 dark:border-green-800',
    warning: 'border-yellow-200 dark:border-yellow-800',
    error: 'border-red-200 dark:border-red-800',
    info: 'border-cyan-200 dark:border-cyan-800'
  } as Record<ColorVariant, string>,
  
  interactive: [
    'hover:shadow-lg hover:scale-[1.02]',
    'cursor-pointer focus:outline-none',
    'focus:ring-2 focus:ring-blue-500 focus:ring-offset-2'
  ].join(' ')
};

// Card Header Component
const CardHeader = forwardRef<HTMLDivElement, {
  children: React.ReactNode;
  className?: string;
}>(({ children, className = '' }, ref) => (
  <div 
    ref={ref}
    className={`border-b border-gray-200 dark:border-gray-700 pb-3 mb-4 ${className}`}
  >
    {children}
  </div>
));

// Card Title Component
const CardTitle = forwardRef<HTMLHeadingElement, {
  children: React.ReactNode;
  level?: 1 | 2 | 3 | 4 | 5 | 6;
  className?: string;
}>(({ children, level = 3, className = '' }, ref) => {
  const Component = `h${level}` as keyof JSX.IntrinsicElements;
  const sizeClasses = {
    1: 'text-2xl',
    2: 'text-xl',
    3: 'text-lg',
    4: 'text-base',
    5: 'text-sm',
    6: 'text-xs'
  };
  
  return React.createElement(
    Component,
    {
      ref,
      className: `font-semibold text-gray-900 dark:text-gray-100 ${sizeClasses[level]} ${className}`
    },
    children
  );
});

// Card Subtitle Component
const CardSubtitle = forwardRef<HTMLParagraphElement, {
  children: React.ReactNode;
  className?: string;
}>(({ children, className = '' }, ref) => (
  <p 
    ref={ref}
    className={`text-sm text-gray-600 dark:text-gray-400 mt-1 ${className}`}
  >
    {children}
  </p>
));

// Card Content Component
const CardContent = forwardRef<HTMLDivElement, {
  children: React.ReactNode;
  className?: string;
}>(({ children, className = '' }, ref) => (
  <div ref={ref} className={`flex-1 ${className}`}>
    {children}
  </div>
));

// Card Footer Component
const CardFooter = forwardRef<HTMLDivElement, {
  children: React.ReactNode;
  className?: string;
}>(({ children, className = '' }, ref) => (
  <div 
    ref={ref}
    className={`border-t border-gray-200 dark:border-gray-700 pt-3 mt-4 ${className}`}
  >
    {children}
  </div>
));

// Card Actions Component
const CardActions = forwardRef<HTMLDivElement, {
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
      className={`flex items-center gap-2 ${alignClasses[align]} ${className}`}
    >
      {children}
    </div>
  );
});

// Main Card Component
export const Card = forwardRef<HTMLDivElement, EnhancedCardProps>(
  ({
    children,
    title,
    subtitle,
    actions,
    variant = 'secondary',
    size = 'md',
    elevation = 'sm',
    clickable = false,
    interactive = false,
    loading = false,
    error,
    motion = false,
    motionProps,
    header,
    footer,
    className = '',
    onClick,
    testId,
    ...props
  }, ref) => {
    const { trackEvent } = useComponentAnalytics('Card');
    
    // Handle card click
    const handleClick = React.useCallback((e: React.MouseEvent<HTMLDivElement>) => {
      if (!clickable && !interactive) return;
      
      trackEvent('card_click', {
        variant,
        size,
        hasTitle: !!title,
        hasActions: !!actions
      });
      
      onClick?.(e);
    }, [clickable, interactive, onClick, trackEvent, variant, size, title, actions]);

    // Compute classes
    const computedClassName = React.useMemo(() => {
      const classes = [
        cardStyles.base,
        cardStyles.sizes[size],
        cardStyles.elevations[elevation],
        cardStyles.variants[variant]
      ];

      if (clickable || interactive) {
        classes.push(cardStyles.interactive);
      }
      
      if (className) classes.push(className);

      return classes.join(' ');
    }, [variant, size, elevation, clickable, interactive, className]);

    // Loading overlay
    const loadingOverlay = loading && (
      <div className="absolute inset-0 bg-white/50 dark:bg-gray-800/50 flex items-center justify-center z-10">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );

    // Error state
    const errorContent = error && (
      <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded p-3 mb-4">
        <p className="text-sm text-red-800 dark:text-red-200">{error}</p>
      </div>
    );

    // Card header content
    const headerContent = (title || subtitle || header) && (
      <CardHeader>
        {header || (
          <>
            {title && <CardTitle>{title}</CardTitle>}
            {subtitle && <CardSubtitle>{subtitle}</CardSubtitle>}
          </>
        )}
      </CardHeader>
    );

    // Card footer content
    const footerContent = (actions || footer) && (
      <CardFooter>
        {footer || (actions && <CardActions>{actions}</CardActions>)}
      </CardFooter>
    );

    // Filter out non-DOM props
    const {
      onTagClick,
      onStateChange,
      onView,
      onLike,
      ...domProps
    } = props as any;
    
    // Common card props
    const cardProps = {
      ref,
      className: computedClassName,
      onClick: (clickable || interactive) ? handleClick : undefined,
      role: (clickable || interactive) ? 'button' : undefined,
      tabIndex: (clickable || interactive) ? 0 : undefined,
      'data-testid': testId,
      ...domProps
    };

    // Card content
    const cardContent = (
      <div className="relative">
        {loadingOverlay}
        {headerContent}
        {errorContent}
        <CardContent>
          {children}
        </CardContent>
        {footerContent}
      </div>
    );

    // Render with or without motion
    if (motion) {
      const defaultMotionProps: MotionProps = {
        initial: { opacity: 0, y: 20 },
        animate: { opacity: 1, y: 0 },
        transition: { duration: 0.3 }
      };

      return (
        <motion.div
          {...cardProps}
          {...defaultMotionProps}
          {...motionProps}
        >
          {cardContent}
        </motion.div>
      );
    }

    return (
      <div {...cardProps}>
        {cardContent}
      </div>
    );
  }
);

// Export sub-components for composition
Card.displayName = 'Card';
CardHeader.displayName = 'Card.Header';
CardTitle.displayName = 'Card.Title';
CardSubtitle.displayName = 'Card.Subtitle';
CardContent.displayName = 'Card.Content';
CardFooter.displayName = 'Card.Footer';
CardActions.displayName = 'Card.Actions';

// Compound component pattern
export const CardCompound = Object.assign(Card, {
  Header: CardHeader,
  Title: CardTitle,
  Subtitle: CardSubtitle,
  Content: CardContent,
  Footer: CardFooter,
  Actions: CardActions
});

// Specialized card variants
export const LoadingCard = forwardRef<HTMLDivElement, Omit<EnhancedCardProps, 'loading'>>(
  (props, ref) => <Card {...props} loading ref={ref} />
);

export const InteractiveCard = forwardRef<HTMLDivElement, Omit<EnhancedCardProps, 'interactive'>>(
  (props, ref) => <Card {...props} interactive motion ref={ref} />
);

export const ErrorCard = forwardRef<HTMLDivElement, Omit<EnhancedCardProps, 'variant'>>(
  ({ error = 'An error occurred', ...props }, ref) => (
    <Card {...props} variant="error" error={error} ref={ref} />
  )
);

LoadingCard.displayName = 'LoadingCard';
InteractiveCard.displayName = 'InteractiveCard';
ErrorCard.displayName = 'ErrorCard';