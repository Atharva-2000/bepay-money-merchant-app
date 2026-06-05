import React from 'react';
import { Loader2 } from 'lucide-react';
import { TransactionStatus, PaymentLinkStatus } from '../../types';

// --- Badge ---
interface BadgeProps {
  status: TransactionStatus | PaymentLinkStatus;
}

const statusStyles: Record<string, string> = {
  Confirmed: 'bg-green-700 text-white',
  Pending: 'bg-yellow-500 text-white',
  Failed: 'bg-red-600 text-white',
  Expired: 'bg-gray-500 text-white',
  active: 'bg-blue-500 text-white',
  paid: 'bg-green-700 text-white',
  expired: 'bg-gray-500 text-white',
};


export const Badge: React.FC<BadgeProps> = ({ status }) => (
  <span
    className={`inline-flex items-center px-2 py-1 rounded-2xl text-sm font-normal uppercase ${statusStyles[status] ?? ''}`}
  >
    {status}
  </span>
);

// --- Button ---
interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
  icon?: React.ReactNode;
}

const variantClasses = {
  primary:
    'bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white border border-transparent',
  secondary:
    'bg-[var(--bg-card)] hover:bg-[var(--bg-card-hover)] text-[var(--text-primary)] border border-[var(--border)]',
  ghost:
    'bg-transparent hover:bg-[var(--bg-card)] text-[var(--text-secondary)] border border-transparent hover:text-[var(--text-primary)]',
  danger:
    'bg-red-500/15 hover:bg-red-500/25 text-red-400 border border-red-500/25',
};

const sizeClasses = {
  sm: 'px-3 py-1.5 text-xs',
  md: 'px-4 py-2 text-sm',
  lg: 'px-6 py-3 text-base',
};

export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'md',
  loading = false,
  icon,
  children,
  className = '',
  disabled,
  ...props
}) => (
  <button
    className={`inline-flex items-center justify-center gap-2 rounded-lg font-medium transition-all duration-150 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${variantClasses[variant]} ${sizeClasses[size]} ${className}`}
    disabled={disabled || loading}
    {...props}
  >
    {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : icon}
    {children}
  </button>
);

// --- Input ---
interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  hint?: string;
}

export const Input: React.FC<InputProps> = ({
  label,
  error,
  leftIcon,
  rightIcon,
  hint,
  className = '',
  ...props
}) => (
  <div className="flex flex-col gap-1">
    {label && (
      <label className="text-xs font-medium text-[var(--text-secondary)] uppercase tracking-wider">
        {label}
      </label>
    )}
    <div className="relative">
      {leftIcon && (
        <div className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]">
          {leftIcon}
        </div>
      )}
      <input
        className={`w-full bg-[var(--bg-card)] border ${
          error ? 'border-red-500/50' : 'border-[var(--border)]'
        } rounded-lg text-sm text-[var(--text-primary)] placeholder-[var(--text-muted)] transition-all duration-150 focus:outline-none focus:ring-1 focus:ring-[var(--accent)] focus:border-[var(--accent)] ${
          leftIcon ? 'pl-9' : 'pl-3'
        } ${rightIcon ? 'pr-9' : 'pr-3'} py-2.5 ${className}`}
        {...props}
      />
      {rightIcon && (
        <div className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]">
          {rightIcon}
        </div>
      )}
    </div>
    {hint && !error && <p className="text-xs text-[var(--text-muted)]">{hint}</p>}
    {error && <p className="text-xs text-red-400">{error}</p>}
  </div>
);

// --- Select ---
interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
  options: { value: string; label: string }[];
}

export const Select: React.FC<SelectProps> = ({
  label,
  error,
  options,
  className = '',
  ...props
}) => (
  <div className="flex flex-col gap-1">
    {label && (
      <label className="text-xs font-medium text-[var(--text-secondary)] uppercase tracking-wider">
        {label}
      </label>
    )}
    <select
      className={`w-full bg-[var(--bg-card)] border ${
        error ? 'border-red-500/50' : 'border-[var(--border)]'
      } rounded-lg text-sm text-[var(--text-primary)] px-3 py-2.5 transition-all duration-150 focus:outline-none focus:ring-1 focus:ring-[var(--accent)] focus:border-[var(--accent)] cursor-pointer ${className}`}
      {...props}
    >
      {options.map((o) => (
        <option key={o.value} value={o.value}>
          {o.label}
        </option>
      ))}
    </select>
    {error && <p className="text-xs text-red-400">{error}</p>}
  </div>
);

// --- Textarea ---
interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
}

export const Textarea: React.FC<TextareaProps> = ({
  label,
  error,
  className = '',
  ...props
}) => (
  <div className="flex flex-col gap-1">
    {label && (
      <label className="text-xs font-medium text-[var(--text-secondary)] uppercase tracking-wider">
        {label}
      </label>
    )}
    <textarea
      className={`w-full bg-[var(--bg-card)] border ${
        error ? 'border-red-500/50' : 'border-[var(--border)]'
      } rounded-lg text-sm text-[var(--text-primary)] placeholder-[var(--text-muted)] px-3 py-2.5 transition-all duration-150 focus:outline-none focus:ring-1 focus:ring-[var(--accent)] focus:border-[var(--accent)] resize-none ${className}`}
      {...props}
    />
    {error && <p className="text-xs text-red-400">{error}</p>}
  </div>
);

// --- Card ---
interface CardProps {
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
}

export const Card: React.FC<CardProps> = ({ children, className = '', onClick }) => (
  <div
    className={`bg-[var(--bg-card)] rounded-2xl p-6 ${
      onClick ? 'cursor-pointer hover:bg-[var(--bg-card-hover)] transition-colors duration-150' : ''
    } ${className}`}
    onClick={onClick}
  >
    {children}
  </div>
);

// --- Spinner ---
export const Spinner: React.FC<{ size?: number }> = ({ size = 20 }) => (
  <Loader2 className="animate-spin text-[var(--accent)]" style={{ width: size, height: size }} />
);

// --- Loading State ---
export const LoadingState: React.FC<{ message?: string }> = ({
  message = 'Loading...',
}) => (
  <div className="flex flex-col items-center justify-center py-16 gap-3">
    <Spinner size={28} />
    <p className="text-sm text-[var(--text-muted)]">{message}</p>
  </div>
);

// --- Empty State ---
interface EmptyStateProps {
  icon: React.ReactNode;
  title: string;
  description?: string;
  action?: React.ReactNode;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  icon,
  title,
  description,
  action,
}) => (
  <div className="flex flex-col items-center justify-center py-16 gap-3">
    <div className="text-[var(--text-muted)] mb-1">{icon}</div>
    <h3 className="text-base font-semibold text-[var(--text-primary)]">{title}</h3>
    {description && (
      <p className="text-sm text-[var(--text-muted)] text-center max-w-xs">{description}</p>
    )}
    {action && <div className="mt-2">{action}</div>}
  </div>
);

// --- Error State ---
export const ErrorState: React.FC<{ message?: string; onRetry?: () => void }> = ({
  message = 'Something went wrong.',
  onRetry,
}) => (
  <div className="flex flex-col items-center justify-center py-16 gap-3">
    <div className="w-10 h-10 rounded-full bg-red-500/15 flex items-center justify-center">
      <span className="text-red-400 text-lg">!</span>
    </div>
    <p className="text-sm text-[var(--text-secondary)]">{message}</p>
    {onRetry && (
      <Button variant="secondary" size="sm" onClick={onRetry}>
        Retry
      </Button>
    )}
  </div>
);

// --- Modal ---
interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  children: React.ReactNode;
  maxWidth?: string;
}

export const Modal: React.FC<ModalProps> = ({
  isOpen,
  onClose,
  title,
  children,
  maxWidth = 'max-w-lg',
}) => {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(4px)' }}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        className={`bg-[var(--bg-secondary)] border border-[var(--border)] rounded-2xl w-full ${maxWidth} max-h-[90vh] overflow-y-auto`}
      >
        {title && (
          <div className="flex items-center justify-between px-6 py-4 border-b border-[var(--border-subtle)]">
            <h2 className="text-base font-semibold text-[var(--text-primary)]">{title}</h2>
            <button
              onClick={onClose}
              className="text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors"
            >
              ✕
            </button>
          </div>
        )}
        <div className="p-6">{children}</div>
      </div>
    </div>
  );
};

// --- Tooltip ---
export const CopyButton: React.FC<{ text: string; label?: string }> = ({
  text,
  label = 'Copy',
}) => {
  const [copied, setCopied] = React.useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // fallback
    }
  };

  return (
    <Button variant="ghost" size="sm" onClick={handleCopy} className="gap-1.5">
      {copied ? (
        <span className="text-green-400 text-xs">✓ Copied!</span>
      ) : (
        <span className="text-xs">{label}</span>
      )}
    </Button>
  );
};

// --- Pagination ---
interface PaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  total: number;
  limit: number;
}

export const Pagination: React.FC<PaginationProps> = ({
  currentPage,
  totalPages,
  onPageChange,
  total,
  limit,
}) => {
  if (totalPages <= 1) return null;

  const start = (currentPage - 1) * limit + 1;
  const end = Math.min(currentPage * limit, total);

  return (
    <div className="flex items-center justify-between mt-4 pt-2">
      <span className="text-xs text-[var(--text-muted)]">
        Showing {start}–{end} of {total}
      </span>
      <div className="flex items-center gap-1">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => onPageChange(currentPage - 1)}
          disabled={currentPage === 1}
        >
          ←
        </Button>
        {Array.from({ length: totalPages }, (_, i) => i + 1)
          .filter((p) => Math.abs(p - currentPage) <= 2)
          .map((p) => (
            <Button
              key={p}
              variant={p === currentPage ? 'primary' : 'ghost'}
              size="sm"
              onClick={() => onPageChange(p)}
              className="w-8 h-8 p-0"
            >
              {p}
            </Button>
          ))}
        <Button
          variant="ghost"
          size="sm"
          onClick={() => onPageChange(currentPage + 1)}
          disabled={currentPage === totalPages}
        >
          →
        </Button>
      </div>
    </div>
  );
};
