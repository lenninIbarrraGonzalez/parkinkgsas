'use client';

import React from 'react';
import { cn } from '@/lib/utils';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
}

export function Input({ label, error, className, ...props }: InputProps) {
  return (
    <div className="w-full">
      {label && (
        <label className="block text-sm font-medium text-[#666666] dark:text-[#b3b3b3] mb-2">
          {label}
        </label>
      )}
      <input
        className={cn(
          'bg-white dark:bg-[#212121] border border-[#e5e5e5] dark:border-[#333333] text-[#1a1a1a] dark:text-white rounded-lg px-4 py-3 w-full focus:border-[#33d9ff] focus:ring-2 focus:ring-[#33d9ff]/20 transition-all duration-200 placeholder:text-[#999999] dark:placeholder:text-[#666666] outline-none',
          error && 'border-[#ef4444] focus:border-[#ef4444] focus:ring-[#ef4444]/20',
          className
        )}
        {...props}
      />
      {error && (
        <p className="text-sm text-[#ef4444] mt-1">{error}</p>
      )}
    </div>
  );
}
