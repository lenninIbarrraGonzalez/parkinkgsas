'use client';

import React from 'react';
import { cn } from '@/lib/utils';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'danger' | 'success' | 'purple' | 'cyan';
  children: React.ReactNode;
  size?: 'sm' | 'md' | 'lg';
}

export function Button({
  variant = 'primary',
  size = 'md',
  children,
  className,
  ...props
}: ButtonProps) {
  const sizeClasses = {
    sm: 'px-4 py-2 text-sm',
    md: 'px-6 py-3',
    lg: 'px-8 py-4 text-lg',
  };

  const baseClasses = cn(
    'font-medium rounded-lg transition-all duration-300',
    'disabled:opacity-50 disabled:cursor-not-allowed',
    'active:scale-95',
    sizeClasses[size]
  );

  const variantClasses = {
    primary: cn(
      'bg-gradient-to-r from-[#33d9ff] via-[#7c3aed] to-[#a855f7] text-white',
      'hover:shadow-[0_0_30px_rgba(168,85,247,0.5)]',
      'hover:scale-105',
      'relative overflow-hidden',
      'before:absolute before:inset-0',
      'before:bg-gradient-to-r before:from-transparent before:via-white/20 before:to-transparent',
      'before:translate-x-[-100%] hover:before:translate-x-[100%]',
      'before:transition-transform before:duration-700'
    ),
    purple: cn(
      'bg-gradient-to-r from-[#9333ea] to-[#a855f7] text-white',
      'hover:shadow-[0_0_30px_rgba(168,85,247,0.6)]',
      'hover:scale-105'
    ),
    cyan: cn(
      'bg-gradient-to-r from-[#0891b2] to-[#33d9ff] text-white',
      'hover:shadow-[0_0_30px_rgba(51,217,255,0.6)]',
      'hover:scale-105'
    ),
    secondary: cn(
      'bg-white dark:bg-[#212121]',
      'text-[#1a1a1a] dark:text-white',
      'border-2 border-[#e5e5e5] dark:border-[#a855f7]/30',
      'hover:border-[#a855f7] dark:hover:border-[#a855f7]',
      'hover:shadow-[0_0_20px_rgba(168,85,247,0.2)]',
      'hover:scale-105'
    ),
    danger: cn(
      'bg-gradient-to-r from-[#dc2626] to-[#ef4444] text-white',
      'hover:shadow-[0_0_30px_rgba(239,68,68,0.5)]',
      'hover:scale-105'
    ),
    success: cn(
      'bg-gradient-to-r from-[#15803d] to-[#16a34a] text-white',
      'hover:shadow-[0_0_30px_rgba(22,163,74,0.5)]',
      'hover:scale-105'
    ),
  };

  return (
    <button
      className={cn(baseClasses, variantClasses[variant], className)}
      {...props}
    >
      {children}
    </button>
  );
}
