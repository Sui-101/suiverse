/**
 * TextArea Component (Refactored)
 * 
 * Single Responsibility: Provide multi-line text input functionality
 * Open/Closed: Extensible through composition and variants
 * Interface Segregation: Clean props interface with specific textarea features
 * Dependency Inversion: Uses validation abstractions
 */

import React, { forwardRef, useState, useCallback, useEffect, useRef } from 'react';
import { motion, MotionProps } from 'framer-motion';
import { AlertCircle, Check } from 'lucide-react';
import { 
  FormFieldProps, 
  FormValidation, 
  SizeVariant, 
  ColorVariant 
} from '../../core/types';
import { useComponentAnalytics } from '../../core/BaseComponent';

// Extended textarea props
interface EnhancedTextAreaProps extends FormFieldProps {
  value?: string;
  defaultValue?: string;
  onChange?: (value: string, event: React.ChangeEvent<HTMLTextAreaElement>) => void;
  onBlur?: (event: React.FocusEvent<HTMLTextAreaElement>) => void;
  onFocus?: (event: React.FocusEvent<HTMLTextAreaElement>) => void;
  validation?: FormValidation;
  validateOnBlur?: boolean;
  validateOnChange?: boolean;
  rows?: number;
  cols?: number;
  size?: SizeVariant;
  variant?: ColorVariant;
  resize?: 'none' | 'vertical' | 'horizontal' | 'both';
  autoResize?: boolean;
  maxLength?: number;
  showCharacterCount?: boolean;
  loading?: boolean;
  success?: boolean;
  autoComplete?: string;
  autoFocus?: boolean;
  readOnly?: boolean;
  motion?: boolean;
  motionProps?: MotionProps;
  spellCheck?: boolean;
  wrap?: 'soft' | 'hard' | 'off';
  minHeight?: number;
  maxHeight?: number;
}

// TextArea style configuration
const textAreaStyles = {
  base: [
    'w-full transition-all duration-200',
    'border rounded-lg',
    'focus:outline-none focus:ring-2 focus:ring-offset-0',
    'disabled:opacity-50 disabled:cursor-not-allowed',
    'placeholder:text-gray-400 dark:placeholder:text-gray-500'
  ].join(' '),
  
  sizes: {
    xs: 'px-2 py-1 text-xs',
    sm: 'px-3 py-1.5 text-sm',
    md: 'px-3 py-2 text-sm',
    lg: 'px-4 py-3 text-base',
    xl: 'px-5 py-4 text-lg'
  } as Record<SizeVariant, string>,
  
  variants: {
    primary: [
      'bg-white dark:bg-gray-800',
      'border-gray-300 dark:border-gray-600',
      'text-gray-900 dark:text-gray-100',
      'focus:border-blue-500 focus:ring-blue-500/20'
    ].join(' '),
    
    secondary: [
      'bg-gray-50 dark:bg-gray-700',
      'border-gray-200 dark:border-gray-600',
      'text-gray-900 dark:text-gray-100',
      'focus:border-gray-400 focus:ring-gray-400/20'
    ].join(' '),
    
    success: [
      'bg-white dark:bg-gray-800',
      'border-green-300 dark:border-green-600',
      'text-gray-900 dark:text-gray-100',
      'focus:border-green-500 focus:ring-green-500/20'
    ].join(' '),
    
    warning: [
      'bg-white dark:bg-gray-800',
      'border-yellow-300 dark:border-yellow-600',
      'text-gray-900 dark:text-gray-100',
      'focus:border-yellow-500 focus:ring-yellow-500/20'
    ].join(' '),
    
    error: [
      'bg-white dark:bg-gray-800',
      'border-red-300 dark:border-red-600',
      'text-gray-900 dark:text-gray-100',
      'focus:border-red-500 focus:ring-red-500/20'
    ].join(' '),
    
    info: [
      'bg-white dark:bg-gray-800',
      'border-cyan-300 dark:border-cyan-600',
      'text-gray-900 dark:text-gray-100',
      'focus:border-cyan-500 focus:ring-cyan-500/20'
    ].join(' ')
  } as Record<ColorVariant, string>,
  
  resize: {
    none: 'resize-none',
    vertical: 'resize-y',
    horizontal: 'resize-x',
    both: 'resize'
  }
};

// Validation hook (reused from Input)
function useValidation(
  value: string,
  validation?: FormValidation,
  validateOnChange?: boolean,
  validateOnBlur?: boolean
) {
  const [errors, setErrors] = useState<string[]>([]);
  const [isValid, setIsValid] = useState(true);
  
  const validate = useCallback((val: string) => {
    if (!validation) {
      setErrors([]);
      setIsValid(true);
      return;
    }
    
    const newErrors: string[] = [];
    
    if (validation.required && !val.trim()) {
      newErrors.push('This field is required');
    }
    
    if (val && validation.minLength && val.length < validation.minLength) {
      newErrors.push(`Minimum length is ${validation.minLength} characters`);
    }
    
    if (val && validation.maxLength && val.length > validation.maxLength) {
      newErrors.push(`Maximum length is ${validation.maxLength} characters`);
    }
    
    if (val && validation.pattern && !validation.pattern.test(val)) {
      newErrors.push('Invalid format');
    }
    
    if (val && validation.custom) {
      const customError = validation.custom(val);
      if (customError) {
        newErrors.push(customError);
      }
    }
    
    setErrors(newErrors);
    setIsValid(newErrors.length === 0);
  }, [validation]);
  
  useEffect(() => {
    if (validateOnChange) {
      validate(value);
    }
  }, [value, validate, validateOnChange]);
  
  const validateOnBlurHandler = useCallback(() => {
    if (validateOnBlur) {
      validate(value);
    }
  }, [value, validate, validateOnBlur]);
  
  return { errors, isValid, validate: validateOnBlurHandler };
}

// Auto-resize hook
function useAutoResize(
  textAreaRef: React.RefObject<HTMLTextAreaElement>,
  value: string,
  autoResize: boolean,
  minHeight?: number,
  maxHeight?: number
) {
  useEffect(() => {
    const textArea = textAreaRef.current;
    if (!textArea || !autoResize) return;
    
    const resize = () => {
      textArea.style.height = 'auto';
      const scrollHeight = textArea.scrollHeight;
      
      let newHeight = scrollHeight;
      
      if (minHeight && newHeight < minHeight) {
        newHeight = minHeight;
      }
      
      if (maxHeight && newHeight > maxHeight) {
        newHeight = maxHeight;
      }
      
      textArea.style.height = `${newHeight}px`;
    };
    
    resize();
  }, [value, autoResize, minHeight, maxHeight, textAreaRef]);
}

// TextArea Label Component
const TextAreaLabel = forwardRef<HTMLLabelElement, {
  children: React.ReactNode;
  required?: boolean;
  htmlFor?: string;
  className?: string;
}>(({ children, required, htmlFor, className = '' }, ref) => (
  <label 
    ref={ref}
    htmlFor={htmlFor}
    className={`block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1 ${className}`}
  >
    {children}
    {required && <span className="text-red-500 ml-1">*</span>}
  </label>
));

// Character Count Component
const CharacterCount = forwardRef<HTMLDivElement, {
  current: number;
  max?: number;
  className?: string;
}>(({ current, max, className = '' }, ref) => {
  const isNearLimit = max && current > max * 0.8;
  const isOverLimit = max && current > max;
  
  return (
    <div 
      ref={ref}
      className={`text-xs text-right mt-1 ${
        isOverLimit 
          ? 'text-red-600 dark:text-red-400' 
          : isNearLimit 
            ? 'text-yellow-600 dark:text-yellow-400'
            : 'text-gray-500 dark:text-gray-400'
      } ${className}`}
    >
      {current}{max && ` / ${max}`}
    </div>
  );
});

// Helper Text Component
const TextAreaHelperText = forwardRef<HTMLParagraphElement, {
  children: React.ReactNode;
  error?: boolean;
  className?: string;
}>(({ children, error, className = '' }, ref) => (
  <p 
    ref={ref}
    className={`text-xs mt-1 ${
      error 
        ? 'text-red-600 dark:text-red-400' 
        : 'text-gray-500 dark:text-gray-400'
    } ${className}`}
  >
    {children}
  </p>
));

// Main TextArea Component
export const TextArea = forwardRef<HTMLTextAreaElement, EnhancedTextAreaProps>(
  ({
    name,
    label,
    placeholder,
    required = false,
    disabled = false,
    error: externalError,
    helperText,
    value,
    defaultValue,
    onChange,
    onBlur,
    onFocus,
    validation,
    validateOnBlur = true,
    validateOnChange = false,
    rows = 3,
    cols,
    size = 'md',
    variant = 'primary',
    resize = 'vertical',
    autoResize = false,
    maxLength,
    showCharacterCount = false,
    loading = false,
    success = false,
    autoComplete,
    autoFocus = false,
    readOnly = false,
    motion = false,
    motionProps,
    spellCheck = true,
    wrap = 'soft',
    minHeight,
    maxHeight,
    className = '',
    testId,
    ...props
  }, ref) => {
    const { trackEvent } = useComponentAnalytics('TextArea');
    const [internalValue, setInternalValue] = useState(defaultValue || '');
    const internalRef = useRef<HTMLTextAreaElement>(null);
    const textAreaRef = ref || internalRef;
    
    const currentValue = value !== undefined ? value : internalValue;
    const { errors, isValid, validate } = useValidation(
      currentValue, 
      validation, 
      validateOnChange, 
      validateOnBlur
    );
    
    // Auto-resize functionality
    useAutoResize(
      textAreaRef as React.RefObject<HTMLTextAreaElement>, 
      currentValue, 
      autoResize, 
      minHeight, 
      maxHeight
    );
    
    // Determine current state
    const hasError = externalError || errors.length > 0;
    const currentVariant = hasError ? 'error' : success ? 'success' : variant;
    
    // Handle textarea change
    const handleChange = useCallback((event: React.ChangeEvent<HTMLTextAreaElement>) => {
      let newValue = event.target.value;
      
      // Apply max length
      if (maxLength && newValue.length > maxLength) {
        newValue = newValue.slice(0, maxLength);
      }
      
      if (value === undefined) {
        setInternalValue(newValue);
      }
      
      trackEvent('textarea_change', {
        hasValue: !!newValue,
        valueLength: newValue.length,
        lines: newValue.split('\n').length
      });
      
      if (onChange) {
        onChange(newValue, event);
      }
    }, [value, maxLength, onChange, trackEvent]);
    
    // Handle textarea blur
    const handleBlur = useCallback((event: React.FocusEvent<HTMLTextAreaElement>) => {
      validate();
      onBlur?.(event);
      
      trackEvent('textarea_blur', {
        hasValue: !!currentValue,
        isValid,
        characterCount: currentValue.length
      });
    }, [validate, onBlur, trackEvent, currentValue, isValid]);
    
    // Handle textarea focus
    const handleFocus = useCallback((event: React.FocusEvent<HTMLTextAreaElement>) => {
      onFocus?.(event);
      trackEvent('textarea_focus');
    }, [onFocus, trackEvent]);
    
    // Compute classes
    const textAreaClasses = React.useMemo(() => {
      const classes = [
        textAreaStyles.base,
        textAreaStyles.sizes[size],
        textAreaStyles.variants[currentVariant],
        textAreaStyles.resize[resize]
      ];
      
      if (className) classes.push(className);
      
      return classes.join(' ');
    }, [size, currentVariant, resize, className]);
    
    // Error message
    const errorMessage = externalError || errors[0];
    
    // Helper text to display
    const displayHelperText = errorMessage || helperText;
    
    // Character count
    const characterCount = currentValue.length;
    
    // TextArea props
    const textAreaProps = {
      ref: textAreaRef,
      name,
      value: currentValue,
      placeholder,
      required,
      disabled,
      readOnly,
      rows: autoResize ? 1 : rows,
      cols,
      maxLength,
      autoComplete,
      autoFocus,
      spellCheck,
      wrap,
      className: textAreaClasses,
      onChange: handleChange,
      onBlur: handleBlur,
      onFocus: handleFocus,
      'data-testid': testId,
      'aria-invalid': hasError,
      'aria-describedby': displayHelperText ? `${testId}-helper` : undefined,
      style: {
        minHeight: minHeight ? `${minHeight}px` : undefined,
        maxHeight: maxHeight ? `${maxHeight}px` : undefined,
        ...((props as any).style || {})
      },
      ...props
    };
    
    // Render textarea with container
    const textAreaElement = (
      <div className="relative">
        <textarea {...textAreaProps} />
        
        {/* Loading/Success/Error indicators */}
        <div className="absolute top-3 right-3 flex items-center gap-1">
          {loading && (
            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
          )}
          
          {success && !loading && !hasError && (
            <Check className="w-4 h-4 text-green-500" />
          )}
          
          {hasError && !loading && (
            <AlertCircle className="w-4 h-4 text-red-500" />
          )}
        </div>
      </div>
    );
    
    // Wrap with motion if enabled
    const finalElement = motion ? (
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2 }}
        {...motionProps}
      >
        {textAreaElement}
      </motion.div>
    ) : textAreaElement;
    
    return (
      <div className="w-full">
        {label && (
          <TextAreaLabel htmlFor={name} required={required}>
            {label}
          </TextAreaLabel>
        )}
        
        {finalElement}
        
        <div className="flex justify-between items-start mt-1">
          <div className="flex-1">
            {displayHelperText && (
              <TextAreaHelperText 
                error={!!errorMessage}
                id={testId ? `${testId}-helper` : undefined}
              >
                {displayHelperText}
              </TextAreaHelperText>
            )}
          </div>
          
          {(showCharacterCount || maxLength) && (
            <CharacterCount current={characterCount} max={maxLength} />
          )}
        </div>
      </div>
    );
  }
);

TextArea.displayName = 'TextArea';
TextAreaLabel.displayName = 'TextArea.Label';
TextAreaHelperText.displayName = 'TextArea.HelperText';
CharacterCount.displayName = 'TextArea.CharacterCount';

// Compound component pattern
export const TextAreaCompound = Object.assign(TextArea, {
  Label: TextAreaLabel,
  HelperText: TextAreaHelperText,
  CharacterCount
});

// Specialized textarea variants
export const AutoResizeTextArea = forwardRef<HTMLTextAreaElement,
  Omit<EnhancedTextAreaProps, 'autoResize' | 'resize'>
>((props, ref) => (
  <TextArea {...props} autoResize resize="none" ref={ref} />
));

export const CodeTextArea = forwardRef<HTMLTextAreaElement,
  Omit<EnhancedTextAreaProps, 'spellCheck' | 'wrap'>
>((props, ref) => (
  <TextArea 
    {...props} 
    spellCheck={false} 
    wrap="off"
    className={`font-mono ${props.className || ''}`}
    ref={ref} 
  />
));

export const CommentTextArea = forwardRef<HTMLTextAreaElement,
  Omit<EnhancedTextAreaProps, 'autoResize' | 'showCharacterCount'>
>((props, ref) => (
  <TextArea 
    {...props} 
    autoResize 
    showCharacterCount 
    placeholder="Write your comment..."
    ref={ref} 
  />
));

AutoResizeTextArea.displayName = 'AutoResizeTextArea';
CodeTextArea.displayName = 'CodeTextArea';
CommentTextArea.displayName = 'CommentTextArea';