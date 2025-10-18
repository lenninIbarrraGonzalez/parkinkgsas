'use client';

import React from 'react';
import { cn } from '@/lib/utils';

interface CardProps {
  children: React.ReactNode;
  className?: string;
  hover?: boolean;
  variant?: 'default' | 'gradient' | 'glow';
}

export function Card({ children, className, hover = true, variant = 'default' }: CardProps) {
  const variantClasses = {
    default: 'bg-white dark:bg-[#1a1a1a] border border-[#e5e5e5] dark:border-[#333333]',
    gradient: 'bg-gradient-to-br from-white to-[#f5f5f5] dark:from-[#1a1a1a] dark:to-[#212121] border border-[#e5e5e5] dark:border-[#333333]',
    glow: 'bg-white dark:bg-gradient-to-br dark:from-[#1a1a1a] dark:to-[#1f1f2e] border border-[#e5e5e5] dark:border-[#a855f7]/30 dark:shadow-[0_0_30px_rgba(168,85,247,0.15)]',
  };

  const hoverClasses = hover
    ? 'hover:border-[#cccccc] dark:hover:border-[#a855f7]/50 hover:shadow-lg dark:hover:shadow-[0_0_40px_rgba(168,85,247,0.25)] hover:scale-[1.02]'
    : '';

  return (
    <div
      className={cn(
        'rounded-xl p-6 transition-all duration-300',
        variantClasses[variant],
        hoverClasses,
        className
      )}
    >
      {children}
    </div>
  );
}

interface CardHeaderProps {
  children: React.ReactNode;
  className?: string;
}

export function CardHeader({ children, className }: CardHeaderProps) {
  return (
    <div className={cn('mb-4', className)}>
      {children}
    </div>
  );
}

interface CardTitleProps {
  children: React.ReactNode;
  className?: string;
}

export function CardTitle({ children, className }: CardTitleProps) {
  return (
    <h3 className={cn('text-[#1a1a1a] dark:text-white font-bold text-xl', className)}>
      {children}
    </h3>
  );
}

interface CardContentProps {
  children: React.ReactNode;
  className?: string;
}

export function CardContent({ children, className }: CardContentProps) {
  return (
    <div className={cn('', className)}>
      {children}
    </div>
  );
}
