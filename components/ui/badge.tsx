'use client';

import React from 'react';
import { cn } from '@/lib/utils';

interface BadgeProps {
  children: React.ReactNode;
  variant?: 'success' | 'info' | 'warning' | 'error' | 'purple' | 'cyan';
  className?: string;
  glow?: boolean;
}

export function Badge({ children, variant = 'info', className, glow = false }: BadgeProps) {
  const variantClasses = {
    success: cn(
      'bg-gradient-to-r from-[#16a34a]/20 to-[#4ade80]/20',
      'dark:from-[#16a34a]/30 dark:to-[#4ade80]/30',
      'text-[#16a34a] dark:text-[#4ade80]',
      'border border-[#16a34a]/30 dark:border-[#4ade80]/40',
      glow && 'dark:shadow-[0_0_15px_rgba(74,222,128,0.3)]'
    ),
    info: cn(
      'bg-gradient-to-r from-[#0891b2]/20 to-[#33d9ff]/20',
      'dark:from-[#0891b2]/30 dark:to-[#33d9ff]/30',
      'text-[#0891b2] dark:text-[#33d9ff]',
      'border border-[#33d9ff]/30 dark:border-[#33d9ff]/40',
      glow && 'dark:shadow-[0_0_15px_rgba(51,217,255,0.3)]'
    ),
    cyan: cn(
      'bg-gradient-to-r from-[#0891b2]/20 to-[#33d9ff]/20',
      'dark:from-[#0891b2]/30 dark:to-[#33d9ff]/30',
      'text-[#0891b2] dark:text-[#33d9ff]',
      'border border-[#33d9ff]/30 dark:border-[#33d9ff]/40',
      glow && 'dark:shadow-[0_0_15px_rgba(51,217,255,0.3)]'
    ),
    purple: cn(
      'bg-gradient-to-r from-[#9333ea]/20 to-[#a855f7]/20',
      'dark:from-[#9333ea]/30 dark:to-[#a855f7]/30',
      'text-[#9333ea] dark:text-[#a855f7]',
      'border border-[#a855f7]/30 dark:border-[#a855f7]/40',
      glow && 'dark:shadow-[0_0_15px_rgba(168,85,247,0.3)]'
    ),
    warning: cn(
      'bg-gradient-to-r from-[#f59e0b]/20 to-[#fbbf24]/20',
      'dark:from-[#f59e0b]/30 dark:to-[#fbbf24]/30',
      'text-[#f59e0b] dark:text-[#fbbf24]',
      'border border-[#f59e0b]/30 dark:border-[#fbbf24]/40',
      glow && 'dark:shadow-[0_0_15px_rgba(251,191,36,0.3)]'
    ),
    error: cn(
      'bg-gradient-to-r from-[#ef4444]/20 to-[#f87171]/20',
      'dark:from-[#ef4444]/30 dark:to-[#f87171]/30',
      'text-[#ef4444] dark:text-[#f87171]',
      'border border-[#ef4444]/30 dark:border-[#f87171]/40',
      glow && 'dark:shadow-[0_0_15px_rgba(248,113,113,0.3)]'
    ),
  };

  return (
    <span
      className={cn(
        'px-3 py-1 rounded-full text-sm font-medium inline-block',
        'transition-all duration-300',
        variantClasses[variant],
        className
      )}
    >
      {children}
    </span>
  );
}
