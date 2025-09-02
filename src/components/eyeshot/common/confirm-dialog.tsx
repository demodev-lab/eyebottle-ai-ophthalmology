'use client';

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { AlertTriangle, Trash2, CheckCircle, Info } from 'lucide-react';
import { cn } from '@/lib/utils';

type DialogType = 'danger' | 'warning' | 'info' | 'success';

interface ConfirmDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  type?: DialogType;
  title: string;
  description: string;
  confirmText?: string;
  cancelText?: string;
  onConfirm: () => void | Promise<void>;
  destructive?: boolean;
  isLoading?: boolean;
}

const typeConfig = {
  danger: {
    icon: Trash2,
    iconColor: 'text-red-600',
    confirmVariant: 'destructive' as const
  },
  warning: {
    icon: AlertTriangle,
    iconColor: 'text-yellow-600',
    confirmVariant: 'destructive' as const
  },
  info: {
    icon: Info,
    iconColor: 'text-blue-600',
    confirmVariant: 'default' as const
  },
  success: {
    icon: CheckCircle,
    iconColor: 'text-emerald-600',
    confirmVariant: 'default' as const
  }
};

export function ConfirmDialog({
  open,
  onOpenChange,
  type = 'danger',
  title,
  description,
  confirmText = '확인',
  cancelText = '취소',
  onConfirm,
  destructive = false,
  isLoading = false
}: ConfirmDialogProps) {
  const config = typeConfig[type];
  const Icon = config.icon;

  const handleConfirm = async () => {
    await onConfirm();
    onOpenChange(false);
  };

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent className="sm:max-w-md">
        <AlertDialogHeader>
          <div className="flex items-center gap-3">
            <div className={cn(
              'flex h-10 w-10 items-center justify-center rounded-full',
              type === 'danger' && 'bg-red-100',
              type === 'warning' && 'bg-yellow-100',
              type === 'info' && 'bg-blue-100',
              type === 'success' && 'bg-emerald-100'
            )}>
              <Icon className={cn('h-5 w-5', config.iconColor)} />
            </div>
            <AlertDialogTitle className="text-left">{title}</AlertDialogTitle>
          </div>
        </AlertDialogHeader>
        
        <AlertDialogDescription className="text-left text-slate-600 leading-relaxed">
          {description}
        </AlertDialogDescription>
        
        <AlertDialogFooter className="gap-2 sm:gap-2">
          <AlertDialogCancel 
            disabled={isLoading}
            className="mt-0"
          >
            {cancelText}
          </AlertDialogCancel>
          <AlertDialogAction
            onClick={(e) => {
              e.preventDefault();
              handleConfirm();
            }}
            disabled={isLoading}
            className={cn(
              destructive || config.confirmVariant === 'destructive'
                ? 'bg-red-600 text-white hover:bg-red-700 focus:ring-red-500'
                : 'bg-emerald-600 text-white hover:bg-emerald-700 focus:ring-emerald-500'
            )}
          >
            {isLoading ? '처리 중...' : confirmText}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

// Predefined dialog variants for common use cases
interface DeleteConfirmDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  itemName: string;
  onConfirm: () => void | Promise<void>;
  isLoading?: boolean;
}

export function DeleteConfirmDialog({
  open,
  onOpenChange,
  itemName,
  onConfirm,
  isLoading = false
}: DeleteConfirmDialogProps) {
  return (
    <ConfirmDialog
      open={open}
      onOpenChange={onOpenChange}
      type="danger"
      title="삭제 확인"
      description={`정말로 "${itemName}"을(를) 삭제하시겠습니까? 이 작업은 되돌릴 수 없습니다.`}
      confirmText="삭제"
      cancelText="취소"
      onConfirm={onConfirm}
      destructive
      isLoading={isLoading}
    />
  );
}

interface SaveConfirmDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title?: string;
  description?: string;
  onConfirm: () => void | Promise<void>;
  isLoading?: boolean;
}

export function SaveConfirmDialog({
  open,
  onOpenChange,
  title = "변경사항 저장",
  description = "변경된 내용을 저장하시겠습니까?",
  onConfirm,
  isLoading = false
}: SaveConfirmDialogProps) {
  return (
    <ConfirmDialog
      open={open}
      onOpenChange={onOpenChange}
      type="success"
      title={title}
      description={description}
      confirmText="저장"
      cancelText="취소"
      onConfirm={onConfirm}
      isLoading={isLoading}
    />
  );
}

interface WarningConfirmDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description: string;
  onConfirm: () => void | Promise<void>;
  confirmText?: string;
  isLoading?: boolean;
}

export function WarningConfirmDialog({
  open,
  onOpenChange,
  title,
  description,
  onConfirm,
  confirmText = "계속",
  isLoading = false
}: WarningConfirmDialogProps) {
  return (
    <ConfirmDialog
      open={open}
      onOpenChange={onOpenChange}
      type="warning"
      title={title}
      description={description}
      confirmText={confirmText}
      cancelText="취소"
      onConfirm={onConfirm}
      isLoading={isLoading}
    />
  );
}