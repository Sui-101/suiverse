/**
 * Core Component Types and Interfaces
 * 
 * Following SOLID principles and clean architecture for component design
 */

import React, { ReactNode, ComponentProps } from 'react';

// Base component props interface
export interface BaseComponentProps {
  className?: string;
  children?: ReactNode;
  testId?: string;
}

// Component state interface
export interface ComponentState<T = any> {
  loading: boolean;
  error: Error | null;
  data: T | null;
}

// Event handler types
export interface EventHandlers {
  onClick?: () => void;
  onError?: (error: Error) => void;
  onSuccess?: () => void;
  onCancel?: () => void;
}

// Size variants
export type SizeVariant = 'xs' | 'sm' | 'md' | 'lg' | 'xl';

// Color variants
export type ColorVariant = 'primary' | 'secondary' | 'success' | 'warning' | 'error' | 'info';

// Theme interface
export interface Theme {
  colors: {
    primary: string;
    secondary: string;
    success: string;
    warning: string;
    error: string;
    info: string;
  };
  spacing: {
    xs: string;
    sm: string;
    md: string;
    lg: string;
    xl: string;
  };
  typography: {
    fontSizes: Record<SizeVariant, string>;
    fontWeights: {
      normal: number;
      medium: number;
      semibold: number;
      bold: number;
    };
  };
}

// Component configuration interface
export interface ComponentConfig {
  theme?: Partial<Theme>;
  defaultProps?: Record<string, any>;
  displayName?: string;
}

// Validation interface for components
export interface ComponentValidator<T> {
  validate(props: T): { isValid: boolean; errors: string[] };
}

// Analytics interface for component tracking
export interface ComponentAnalytics {
  trackEvent(eventName: string, properties?: Record<string, any>): void;
  trackView(componentName: string, properties?: Record<string, any>): void;
}

// Accessibility interface
export interface AccessibilityProps {
  'aria-label'?: string;
  'aria-labelledby'?: string;
  'aria-describedby'?: string;
  'aria-expanded'?: boolean;
  'aria-hidden'?: boolean;
  role?: string;
  tabIndex?: number;
}

// Loading state interface
export interface LoadingState {
  isLoading: boolean;
  loadingText?: string;
  progress?: number;
}

// Error state interface
export interface ErrorState {
  error: Error | null;
  onRetry?: () => void;
  onDismiss?: () => void;
}

// Data fetching interface for components
export interface DataFetchingProps<T> {
  data?: T;
  loading?: boolean;
  error?: Error;
  onRefresh?: () => void;
}

// Form component interfaces
export interface FormFieldProps extends BaseComponentProps {
  name: string;
  label?: string;
  placeholder?: string;
  required?: boolean;
  disabled?: boolean;
  error?: string;
  helperText?: string;
}

export interface FormValidation {
  required?: boolean;
  minLength?: number;
  maxLength?: number;
  pattern?: RegExp;
  custom?: (value: any) => string | null;
}

// Modal/Dialog interfaces
export interface ModalProps extends BaseComponentProps {
  open: boolean;
  onClose: () => void;
  title?: string;
  size?: SizeVariant;
  closable?: boolean;
}

// List component interfaces
export interface ListItemProps<T = any> extends BaseComponentProps {
  item: T;
  index: number;
  selected?: boolean;
  onSelect?: (item: T) => void;
}

export interface ListProps<T = any> extends BaseComponentProps {
  items: T[];
  loading?: boolean;
  error?: Error;
  emptyMessage?: string;
  renderItem: (props: ListItemProps<T>) => ReactNode;
  onRefresh?: () => void;
}

// Card component interface
export interface CardProps extends BaseComponentProps {
  title?: string;
  subtitle?: string;
  actions?: ReactNode;
  variant?: ColorVariant;
  clickable?: boolean;
  onClick?: (e?: React.MouseEvent<HTMLDivElement>) => void;
}

// Button component interface
export interface ButtonProps extends BaseComponentProps, EventHandlers {
  variant?: ColorVariant;
  size?: SizeVariant;
  disabled?: boolean;
  loading?: boolean;
  type?: 'button' | 'submit' | 'reset';
  startIcon?: ReactNode;
  endIcon?: ReactNode;
}

// Navigation interfaces
export interface NavigationItem {
  href: string;
  label: string;
  icon?: ReactNode;
  active?: boolean;
  external?: boolean;
}

export interface NavigationProps extends BaseComponentProps {
  items: NavigationItem[];
  orientation?: 'horizontal' | 'vertical';
  variant?: 'tabs' | 'pills' | 'underline';
}

// Layout interfaces
export interface LayoutProps extends BaseComponentProps {
  header?: ReactNode;
  sidebar?: ReactNode;
  footer?: ReactNode;
  maxWidth?: string;
}

// Content interfaces
export interface ContentProps<T = any> extends BaseComponentProps {
  data: T;
  loading?: boolean;
  error?: Error;
  onEdit?: (data: T) => void;
  onDelete?: (id: string | number) => void;
}

// Pagination interface
export interface PaginationProps extends BaseComponentProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  showFirstLast?: boolean;
  showPrevNext?: boolean;
  siblingCount?: number;
}

// Search interface
export interface SearchProps extends BaseComponentProps {
  value: string;
  onChange: (value: string) => void;
  onSearch?: (value: string) => void;
  placeholder?: string;
  loading?: boolean;
  debounceMs?: number;
}

// Filter interface
export interface FilterOption {
  label: string;
  value: string | number;
  count?: number;
}

export interface FilterProps extends BaseComponentProps {
  options: FilterOption[];
  selected: (string | number)[];
  onChange: (selected: (string | number)[]) => void;
  multiple?: boolean;
  searchable?: boolean;
}