import { AlertTriangle, XCircle, Info, CheckCircle, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';

type ErrorType = 'error' | 'warning' | 'info' | 'success';

interface ErrorMessageProps {
  type?: ErrorType;
  title?: string;
  message: string;
  details?: string;
  className?: string;
  dismissible?: boolean;
  onDismiss?: () => void;
  action?: {
    label: string;
    onClick: () => void;
  };
}

const typeConfig = {
  error: {
    icon: XCircle,
    bgColor: 'bg-red-50 border-red-200',
    textColor: 'text-red-800',
    iconColor: 'text-red-600',
    titleColor: 'text-red-900'
  },
  warning: {
    icon: AlertTriangle,
    bgColor: 'bg-yellow-50 border-yellow-200',
    textColor: 'text-yellow-800',
    iconColor: 'text-yellow-600',
    titleColor: 'text-yellow-900'
  },
  info: {
    icon: Info,
    bgColor: 'bg-blue-50 border-blue-200',
    textColor: 'text-blue-800',
    iconColor: 'text-blue-600',
    titleColor: 'text-blue-900'
  },
  success: {
    icon: CheckCircle,
    bgColor: 'bg-emerald-50 border-emerald-200',
    textColor: 'text-emerald-800',
    iconColor: 'text-emerald-600',
    titleColor: 'text-emerald-900'
  }
};

export function ErrorMessage({
  type = 'error',
  title,
  message,
  details,
  className,
  dismissible = false,
  onDismiss,
  action
}: ErrorMessageProps) {
  const config = typeConfig[type];
  const Icon = config.icon;

  return (
    <div className={cn(
      'relative rounded-lg border p-4',
      config.bgColor,
      className
    )}>
      <div className="flex">
        <div className="flex-shrink-0">
          <Icon className={cn('h-5 w-5', config.iconColor)} />
        </div>
        
        <div className="ml-3 flex-1">
          {title && (
            <h3 className={cn('text-sm font-medium', config.titleColor)}>
              {title}
            </h3>
          )}
          
          <div className={cn('text-sm', config.textColor, title ? 'mt-1' : '')}>
            <p>{message}</p>
            {details && (
              <p className="mt-2 text-xs opacity-80">{details}</p>
            )}
          </div>
          
          {action && (
            <div className="mt-3">
              <Button
                variant="outline"
                size="sm"
                onClick={action.onClick}
                className={cn(
                  'text-xs',
                  type === 'error' && 'border-red-300 text-red-700 hover:bg-red-100',
                  type === 'warning' && 'border-yellow-300 text-yellow-700 hover:bg-yellow-100',
                  type === 'info' && 'border-blue-300 text-blue-700 hover:bg-blue-100',
                  type === 'success' && 'border-emerald-300 text-emerald-700 hover:bg-emerald-100'
                )}
              >
                {action.label}
              </Button>
            </div>
          )}
        </div>
        
        {dismissible && (
          <div className="ml-auto pl-3">
            <div className="-mx-1.5 -my-1.5">
              <Button
                variant="ghost"
                size="icon"
                className={cn(
                  'h-8 w-8 rounded-md',
                  config.textColor,
                  'hover:bg-white/50'
                )}
                onClick={onDismiss}
              >
                <span className="sr-only">닫기</span>
                <X className="h-4 w-4" />
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// Simple inline error for forms
export function InlineError({ 
  message, 
  className 
}: { 
  message: string; 
  className?: string; 
}) {
  if (!message) return null;
  
  return (
    <p className={cn('text-sm text-red-600 flex items-center gap-1', className)}>
      <XCircle className="h-4 w-4" />
      {message}
    </p>
  );
}

// Toast-style error for notifications
export function ErrorToast({ 
  title = '오류 발생',
  message,
  onClose
}: {
  title?: string;
  message: string;
  onClose?: () => void;
}) {
  return (
    <div className="fixed top-4 right-4 z-50 max-w-md">
      <ErrorMessage
        type="error"
        title={title}
        message={message}
        dismissible={!!onClose}
        onDismiss={onClose}
        className="shadow-lg"
      />
    </div>
  );
}