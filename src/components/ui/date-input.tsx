'use client';

import { useRef, forwardRef, useImperativeHandle } from 'react';
import { cn } from '@/lib/utils';

interface DateInputProps {
  value: string; // YYYY-MM-DD format
  onChange: (value: string) => void;
  className?: string;
  required?: boolean;
  disabled?: boolean;
  id?: string;
}

export const DateInput = forwardRef<HTMLInputElement, DateInputProps>(
  ({ value, onChange, className, required, disabled, id }, ref) => {
    const yearRef = useRef<HTMLInputElement>(null);
    const monthRef = useRef<HTMLInputElement>(null);
    const dayRef = useRef<HTMLInputElement>(null);

    // Expose the year input ref to parent component for focus management
    useImperativeHandle(ref, () => yearRef.current as HTMLInputElement);

    // Parse the date value (YYYY-MM-DD)
    const [year = '', month = '', day = ''] = value ? value.split('-') : ['', '', ''];

    // Update the complete date when any part changes
    const updateDate = (y: string, m: string, d: string) => {
      if (y && m && d) {
        // Only update if all parts are present
        onChange(`${y}-${m.padStart(2, '0')}-${d.padStart(2, '0')}`);
      } else if (y || m || d) {
        // Partial date - still update parent
        const formattedMonth = m ? m.padStart(2, '0') : '';
        const formattedDay = d ? d.padStart(2, '0') : '';
        const dateStr = [y, formattedMonth, formattedDay].filter(Boolean).join('-');
        onChange(dateStr);
      } else {
        // All empty
        onChange('');
      }
    };

    // Handle year input
    const handleYearChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const input = e.target.value.replace(/\D/g, ''); // Only allow digits
      
      if (input.length <= 4) {
        updateDate(input, month, day);
        
        // Auto-focus to month when year is complete (4 digits)
        if (input.length === 4) {
          monthRef.current?.focus();
          monthRef.current?.select();
        }
      }
    };

    // Handle month input
    const handleMonthChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const input = e.target.value.replace(/\D/g, ''); // Only allow digits
      
      if (input.length <= 2) {
        let validMonth = input;
        
        // Validate month range (01-12)
        if (input.length === 2) {
          const monthNum = parseInt(input, 10);
          if (monthNum > 12) {
            validMonth = '12';
          } else if (monthNum < 1) {
            validMonth = '01';
          }
        }
        
        updateDate(year, validMonth, day);
        
        // Auto-focus to day when month is complete (2 digits)
        if (validMonth.length === 2) {
          dayRef.current?.focus();
          dayRef.current?.select();
        }
      }
    };

    // Handle day input
    const handleDayChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const input = e.target.value.replace(/\D/g, ''); // Only allow digits
      
      if (input.length <= 2) {
        let validDay = input;
        
        // Validate day range (01-31) - basic validation
        if (input.length === 2) {
          const dayNum = parseInt(input, 10);
          const monthNum = parseInt(month, 10);
          
          // Get max days for the month
          let maxDays = 31;
          if (monthNum === 2) {
            // February - check leap year
            const yearNum = parseInt(year, 10);
            const isLeapYear = (yearNum % 4 === 0 && yearNum % 100 !== 0) || (yearNum % 400 === 0);
            maxDays = isLeapYear ? 29 : 28;
          } else if ([4, 6, 9, 11].includes(monthNum)) {
            maxDays = 30;
          }
          
          if (dayNum > maxDays) {
            validDay = maxDays.toString().padStart(2, '0');
          } else if (dayNum < 1) {
            validDay = '01';
          }
        }
        
        updateDate(year, month, validDay);
      }
    };

    // Handle backspace navigation
    const handleKeyDown = (
      e: React.KeyboardEvent<HTMLInputElement>,
      prevRef?: React.RefObject<HTMLInputElement>,
      nextRef?: React.RefObject<HTMLInputElement>
    ) => {
      const input = e.currentTarget;
      
      if (e.key === 'Backspace' && input.value === '' && prevRef?.current) {
        e.preventDefault();
        prevRef.current.focus();
        prevRef.current.setSelectionRange(prevRef.current.value.length, prevRef.current.value.length);
      } else if (e.key === 'ArrowLeft' && input.selectionStart === 0 && prevRef?.current) {
        e.preventDefault();
        prevRef.current.focus();
        prevRef.current.setSelectionRange(prevRef.current.value.length, prevRef.current.value.length);
      } else if (e.key === 'ArrowRight' && input.selectionStart === input.value.length && nextRef?.current) {
        e.preventDefault();
        nextRef.current.focus();
        nextRef.current.setSelectionRange(0, 0);
      }
    };

    // Handle paste event
    const handlePaste = (e: React.ClipboardEvent) => {
      e.preventDefault();
      const pastedText = e.clipboardData.getData('text');
      
      // Try to parse various date formats
      const datePattern = /(\d{4})[-\/]?(\d{1,2})[-\/]?(\d{1,2})/;
      const match = pastedText.match(datePattern);
      
      if (match) {
        const [, y, m, d] = match;
        updateDate(y, m.padStart(2, '0'), d.padStart(2, '0'));
        
        // Focus the last field
        dayRef.current?.focus();
        dayRef.current?.select();
      }
    };

    return (
      <div className={cn("flex items-center gap-1", className)}>
        <input
          ref={yearRef}
          id={id}
          type="text"
          inputMode="numeric"
          placeholder="YYYY"
          value={year}
          onChange={handleYearChange}
          onKeyDown={(e) => handleKeyDown(e, undefined, monthRef)}
          onPaste={handlePaste}
          disabled={disabled}
          required={required}
          maxLength={4}
          className={cn(
            "w-[4.5rem] px-2 py-1.5 text-center rounded-md border border-input bg-background",
            "focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2",
            "disabled:cursor-not-allowed disabled:opacity-50",
            "[appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
          )}
        />
        <span className="text-muted-foreground select-none">-</span>
        <input
          ref={monthRef}
          type="text"
          inputMode="numeric"
          placeholder="MM"
          value={month}
          onChange={handleMonthChange}
          onKeyDown={(e) => handleKeyDown(e, yearRef, dayRef)}
          onPaste={handlePaste}
          disabled={disabled}
          maxLength={2}
          className={cn(
            "w-[3rem] px-2 py-1.5 text-center rounded-md border border-input bg-background",
            "focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2",
            "disabled:cursor-not-allowed disabled:opacity-50",
            "[appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
          )}
        />
        <span className="text-muted-foreground select-none">-</span>
        <input
          ref={dayRef}
          type="text"
          inputMode="numeric"
          placeholder="DD"
          value={day}
          onChange={handleDayChange}
          onKeyDown={(e) => handleKeyDown(e, monthRef, undefined)}
          onPaste={handlePaste}
          disabled={disabled}
          maxLength={2}
          className={cn(
            "w-[3rem] px-2 py-1.5 text-center rounded-md border border-input bg-background",
            "focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2",
            "disabled:cursor-not-allowed disabled:opacity-50",
            "[appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
          )}
        />
      </div>
    );
  }
);

DateInput.displayName = 'DateInput';
