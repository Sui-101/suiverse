/**
 * Input Component (Refactored)
 * 
 * Single Responsibility: Provide text input functionality with validation
 * Open/Closed: Extensible through variants and composition
 * Interface Segregation: Clean props interface with optional features
 * Dependency Inversion: Uses validation abstractions
 */

import React, { forwardRef, useState, useCallback, useEffect } from 'react';
import { motion, MotionProps } from 'framer-motion';
import { Eye, EyeOff, AlertCircle, Check, Search, X } from 'lucide-react';
import { 
  FormFieldProps, 
  FormValidation, 
  SizeVariant, 
  ColorVariant 
} from '../../core/types';
import { useComponentAnalytics } from '../../core/BaseComponent';

// Extended input props
interface EnhancedInputProps extends FormFieldProps {
  type?: 'text' | 'email' | 'password' | 'number' | 'tel' | 'url' | 'search';
  size?: SizeVariant;
  variant?: ColorVariant;
  value?: string;
  defaultValue?: string;
  onChange?: (value: string, event: React.ChangeEvent<HTMLInputElement>) => void;
  onBlur?: (event: React.FocusEvent<HTMLInputElement>) => void;
  onFocus?: (event: React.FocusEvent<HTMLInputElement>) => void;
  onEnter?: (value: string) => void;
  validation?: FormValidation;
  validateOnBlur?: boolean;
  validateOnChange?: boolean;
  clearable?: boolean;
  searchable?: boolean;
  loading?: boolean;
  success?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  prefix?: string;
  suffix?: string;
  maxLength?: number;
  autoComplete?: string;
  autoFocus?: boolean;
  readOnly?: boolean;
  motion?: boolean;
  motionProps?: MotionProps;
  debounceMs?: number;
  mask?: string;
  formatValue?: (value: string) => string;
  parseValue?: (value: string) => string;
}

// Input style configuration
const inputStyles = {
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
  } as Record<ColorVariant, string>
};

// Validation hook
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

// Debounce hook
function useDebounce(callback: (value: string) => void, delay: number) {
  const [debounceTimer, setDebounceTimer] = useState<NodeJS.Timeout | null>(null);
  
  return useCallback((value: string) => {
    if (debounceTimer) {
      clearTimeout(debounceTimer);
    }
    
    const timer = setTimeout(() => callback(value), delay);
    setDebounceTimer(timer);
  }, [callback, delay, debounceTimer]);
}

// Input Label Component
const InputLabel = forwardRef<HTMLLabelElement, {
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

// Input Helper Text Component
const InputHelperText = forwardRef<HTMLParagraphElement, {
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

// Main Input Component
export const Input = forwardRef<HTMLInputElement, EnhancedInputProps>(
  ({
    type = 'text',
    size = 'md',
    variant = 'primary',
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
    onEnter,
    validation,
    validateOnBlur = true,
    validateOnChange = false,
    clearable = false,
    searchable = false,
    loading = false,
    success = false,
    leftIcon,
    rightIcon,
    prefix,
    suffix,
    maxLength,
    autoComplete,
    autoFocus = false,
    readOnly = false,
    motion = false,
    motionProps,
    debounceMs = 0,
    mask,
    formatValue,
    parseValue,
    className = '',
    testId,
    ...props
  }, ref) => {
    const { trackEvent } = useComponentAnalytics('Input');
    const [internalValue, setInternalValue] = useState(defaultValue || '');
    const [showPassword, setShowPassword] = useState(false);
    const [isFocused, setIsFocused] = useState(false);
    
    const currentValue = value !== undefined ? value : internalValue;
    const { errors, isValid, validate } = useValidation(
      currentValue, 
      validation, 
      validateOnChange, 
      validateOnBlur
    );
    
    // Determine current state
    const hasError = externalError || errors.length > 0;
    const currentVariant = hasError ? 'error' : success ? 'success' : variant;
    
    // Debounced change handler
    const debouncedOnChange = useDebounce((val: string) => {
      if (onChange) {
        const event = new Event('change') as any;
        onChange(val, event);
      }
    }, debounceMs);
    
    // Handle input change
    const handleChange = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
      let newValue = event.target.value;
      
      // Apply mask if provided
      if (mask) {
        // Simple mask implementation - can be extended
        newValue = newValue.replace(/[^0-9]/g, '');
      }
      
      // Apply parser
      if (parseValue) {
        newValue = parseValue(newValue);
      }
      
      // Apply formatter
      if (formatValue) {
        newValue = formatValue(newValue);
      }
      
      // Apply max length
      if (maxLength && newValue.length > maxLength) {
        newValue = newValue.slice(0, maxLength);
      }
      
      if (value === undefined) {
        setInternalValue(newValue);
      }
      
      trackEvent('input_change', {
        type,
        hasValue: !!newValue,
        valueLength: newValue.length
      });
      
      if (debounceMs > 0) {
        debouncedOnChange(newValue);
      } else if (onChange) {
        onChange(newValue, event);
      }
    }, [value, mask, parseValue, formatValue, maxLength, onChange, debouncedOnChange, debounceMs, trackEvent, type]);
    
    // Handle input blur
    const handleBlur = useCallback((event: React.FocusEvent<HTMLInputElement>) => {
      setIsFocused(false);
      validate();
      onBlur?.(event);
      
      trackEvent('input_blur', {
        type,
        hasValue: !!currentValue,
        isValid
      });
    }, [validate, onBlur, trackEvent, type, currentValue, isValid]);
    
    // Handle input focus
    const handleFocus = useCallback((event: React.FocusEvent<HTMLInputElement>) => {
      setIsFocused(true);
      onFocus?.(event);
      
      trackEvent('input_focus', { type });
    }, [onFocus, trackEvent, type]);
    
    // Handle key down
    const handleKeyDown = useCallback((event: React.KeyboardEvent<HTMLInputElement>) => {
      if (event.key === 'Enter' && onEnter) {
        onEnter(currentValue);
        trackEvent('input_enter', { type, value: currentValue });
      }
    }, [onEnter, currentValue, trackEvent, type]);
    
    // Handle clear
    const handleClear = useCallback(() => {
      const newValue = '';
      if (value === undefined) {
        setInternalValue(newValue);
      }
      
      if (onChange) {
        const event = new Event('change') as any;
        onChange(newValue, event);
      }
      
      trackEvent('input_clear', { type });
    }, [value, onChange, trackEvent, type]);
    
    // Handle password visibility toggle
    const togglePasswordVisibility = useCallback(() => {
      setShowPassword(prev => !prev);
      trackEvent('password_toggle', { visible: !showPassword });
    }, [showPassword, trackEvent]);
    
    // Compute input type
    const inputType = type === 'password' && showPassword ? 'text' : type;
    
    // Compute classes
    const inputClasses = React.useMemo(() => {
      const classes = [
        inputStyles.base,
        inputStyles.sizes[size],
        inputStyles.variants[currentVariant]
      ];
      
      if (leftIcon || prefix) classes.push('pl-10');
      if (rightIcon || suffix || clearable || type === 'password' || loading) classes.push('pr-10');
      if (className) classes.push(className);
      
      return classes.join(' ');
    }, [size, currentVariant, leftIcon, rightIcon, prefix, suffix, clearable, type, loading, className]);
    
    // Error message
    const errorMessage = externalError || errors[0];
    
    // Helper text to display
    const displayHelperText = errorMessage || helperText;
    
    // Input props
    const inputProps = {
      ref,
      type: inputType,
      name,
      value: currentValue,
      placeholder,
      required,
      disabled,
      readOnly,
      maxLength,
      autoComplete,
      autoFocus,
      className: inputClasses,
      onChange: handleChange,
      onBlur: handleBlur,
      onFocus: handleFocus,
      onKeyDown: handleKeyDown,
      'data-testid': testId,
      'aria-invalid': hasError,
      'aria-describedby': displayHelperText ? `${testId}-helper` : undefined,
      ...props
    };
    
    // Render input with container
    const inputElement = (
      <div className="relative">
        {/* Left icon/prefix */}
        {(leftIcon || prefix) && (
          <div className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400">
            {leftIcon || <span className="text-sm">{prefix}</span>}
          </div>
        )}
        
        {/* Input */}
        <input {...inputProps} />
        
        {/* Right icons/suffix */}
        <div className="absolute right-3 top-1/2 transform -translate-y-1/2 flex items-center gap-1">
          {loading && (
            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
          )}
          
          {success && !loading && !hasError && (
            <Check className="w-4 h-4 text-green-500" />
          )}
          
          {hasError && !loading && (
            <AlertCircle className="w-4 h-4 text-red-500" />
          )}
          
          {clearable && currentValue && !loading && (
            <button
              type="button"
              onClick={handleClear}
              className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
              tabIndex={-1}
            >
              <X className="w-4 h-4" />
            </button>
          )}
          
          {type === 'password' && (
            <button
              type="button"
              onClick={togglePasswordVisibility}
              className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
              tabIndex={-1}
            >
              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          )}
          
          {searchable && (
            <Search className="w-4 h-4 text-gray-400" />
          )}
          
          {rightIcon && <span className="text-gray-400">{rightIcon}</span>}
          {suffix && <span className="text-sm text-gray-400">{suffix}</span>}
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
        {inputElement}
      </motion.div>
    ) : inputElement;
    
    return (
      <div className="w-full">
        {label && (
          <InputLabel htmlFor={name} required={required}>
            {label}
          </InputLabel>
        )}
        
        {finalElement}
        
        {displayHelperText && (
          <InputHelperText 
            error={!!errorMessage}
            id={testId ? `${testId}-helper` : undefined}
          >
            {displayHelperText}
          </InputHelperText>
        )}
      </div>
    );
  }
);

Input.displayName = 'Input';
InputLabel.displayName = 'Input.Label';
InputHelperText.displayName = 'Input.HelperText';

// Compound component pattern
export const InputCompound = Object.assign(Input, {
  Label: InputLabel,
  HelperText: InputHelperText
});

// Specialized input variants
export const SearchInput = forwardRef<HTMLInputElement, 
  Omit<EnhancedInputProps, 'type' | 'leftIcon'>
>((props, ref) => (
  <Input 
    {...props} 
    type="search" 
    leftIcon={<Search className="w-4 h-4" />}
    clearable
    ref={ref} 
  />
));

export const PasswordInput = forwardRef<HTMLInputElement,
  Omit<EnhancedInputProps, 'type'>
>((props, ref) => (
  <Input {...props} type="password" ref={ref} />
));

export const EmailInput = forwardRef<HTMLInputElement,
  Omit<EnhancedInputProps, 'type' | 'validation'>
>(({ validation, ...props }, ref) => (
  <Input 
    {...props} 
    type="email" 
    validation={{
      pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
      ...validation
    }}
    ref={ref} 
  />
));

export const NumberInput = forwardRef<HTMLInputElement,
  Omit<EnhancedInputProps, 'type'> & {
    min?: number;
    max?: number;
    step?: number;
  }
>(({ min, max, step, ...props }, ref) => (
  <Input 
    {...props} 
    type="number" 
    {...(min !== undefined && { min })}
    {...(max !== undefined && { max })}
    {...(step !== undefined && { step })}
    ref={ref} 
  />
));

SearchInput.displayName = 'SearchInput';
PasswordInput.displayName = 'PasswordInput';
EmailInput.displayName = 'EmailInput';
NumberInput.displayName = 'NumberInput';