'use client';

import React, { forwardRef, useCallback } from 'react';
import { IMaskInput } from 'react-imask';
import IMask from 'imask';
import { cn } from '@/lib/utils';

export interface DateInputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'onChange' | 'value'> {
  value?: string;
  onChange?: (value: string) => void;
  className?: string;
  error?: boolean;
}

// IMask 날짜 설정
const dateBlocks = {
  Y: {
    mask: IMask.MaskedRange,
    from: 1900,
    to: 2099,
    maxLength: 4
  },
  M: {
    mask: IMask.MaskedRange,
    from: 1,
    to: 12,
    maxLength: 2
  },
  D: {
    mask: IMask.MaskedRange,
    from: 1,
    to: 31,
    maxLength: 2
  }
};

const dateOptions = {
  mask: Date,
  pattern: 'Y-M-D',
  blocks: dateBlocks,
  format: (date: Date) => {
    if (!date || isNaN(date.getTime())) return '';
    
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  },
  parse: (str: string) => {
    if (!str) return new Date('');
    
    const parts = str.split('-');
    if (parts.length !== 3) return new Date('');
    
    const year = parseInt(parts[0], 10);
    const month = parseInt(parts[1], 10) - 1; // 0-based
    const day = parseInt(parts[2], 10);
    
    // 유효성 검사
    if (year < 1900 || year > 2099) return new Date('');
    if (month < 0 || month > 11) return new Date('');
    if (day < 1 || day > 31) return new Date('');
    
    return new Date(year, month, day);
  },
  min: new Date(1900, 0, 1),
  max: new Date(2099, 11, 31),
  autofix: true,
  lazy: false
};

export const DateInput = forwardRef<HTMLInputElement, DateInputProps>(
  ({ className, error, value = '', onChange, ...props }, ref) => {
    const handleAccept = useCallback((value: string) => {
      onChange?.(value);
    }, [onChange]);

    return (
      <IMaskInput
        {...props}
        {...dateOptions}
        value={value}
        onAccept={handleAccept}
        ref={ref}
        className={cn(
          "flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50",
          error && "border-red-500 focus-visible:ring-red-500",
          className
        )}
        placeholder="YYYY-MM-DD"
      />
    );
  }
);

DateInput.displayName = 'DateInput';
