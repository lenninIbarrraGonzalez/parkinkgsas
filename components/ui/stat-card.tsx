'use client';

import React from 'react';
import { cn } from '@/lib/utils';
import { LucideIcon } from 'lucide-react';

interface StatCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: LucideIcon;
  variant?: 'cyan' | 'purple' | 'green' | 'blue' | 'magenta';
  trend?: {
    value: string;
    isPositive: boolean;
  };
}

export function StatCard({
  title,
  value,
  subtitle,
  icon: Icon,
  variant = 'purple',
  trend,
}: StatCardProps) {
  const variantStyles = {
    cyan: {
      iconBg: 'bg-gradient-to-br from-[#0891b2]/10 to-[#33d9ff]/20 dark:from-[#0891b2]/20 dark:to-[#33d9ff]/30',
      iconColor: 'text-[#0891b2] dark:text-[#33d9ff]',
      glow: 'dark:shadow-[0_0_30px_rgba(51,217,255,0.2)]',
      border: 'dark:border-[#33d9ff]/20',
    },
    purple: {
      iconBg: 'bg-gradient-to-br from-[#9333ea]/10 to-[#a855f7]/20 dark:from-[#9333ea]/20 dark:to-[#a855f7]/30',
      iconColor: 'text-[#9333ea] dark:text-[#a855f7]',
      glow: 'dark:shadow-[0_0_30px_rgba(168,85,247,0.2)]',
      border: 'dark:border-[#a855f7]/20',
    },
    green: {
      iconBg: 'bg-gradient-to-br from-[#16a34a]/10 to-[#4ade80]/20 dark:from-[#16a34a]/20 dark:to-[#4ade80]/30',
      iconColor: 'text-[#16a34a] dark:text-[#4ade80]',
      glow: 'dark:shadow-[0_0_30px_rgba(74,222,128,0.2)]',
      border: 'dark:border-[#4ade80]/20',
    },
    blue: {
      iconBg: 'bg-gradient-to-br from-[#2563eb]/10 to-[#3b82f6]/20 dark:from-[#2563eb]/20 dark:to-[#3b82f6]/30',
      iconColor: 'text-[#2563eb] dark:text-[#3b82f6]',
      glow: 'dark:shadow-[0_0_30px_rgba(59,130,246,0.2)]',
      border: 'dark:border-[#3b82f6]/20',
    },
    magenta: {
      iconBg: 'bg-gradient-to-br from-[#db2777]/10 to-[#f72585]/20 dark:from-[#db2777]/20 dark:to-[#f72585]/30',
      iconColor: 'text-[#db2777] dark:text-[#f72585]',
      glow: 'dark:shadow-[0_0_30px_rgba(247,37,133,0.2)]',
      border: 'dark:border-[#f72585]/20',
    },
  };

  const styles = variantStyles[variant];

  return (
    <div
      className={cn(
        'group relative overflow-hidden',
        'bg-white dark:bg-gradient-to-br dark:from-[#1a1a1a] dark:to-[#1f1f2e]',
        'border border-[#e5e5e5]',
        styles.border,
        styles.glow,
        'rounded-xl p-6',
        'transition-all duration-300',
        'hover:scale-105 hover:shadow-xl',
        'dark:hover:shadow-[0_0_40px_rgba(168,85,247,0.3)]'
      )}
    >
      {/* Gradient overlay on hover */}
      <div className="absolute inset-0 bg-gradient-to-br from-transparent via-transparent to-[#a855f7]/5 dark:to-[#a855f7]/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

      <div className="relative flex items-center justify-between">
        <div className="flex-1">
          <p className="text-sm text-[#666666] dark:text-[#b3b3b3] mb-2">
            {title}
          </p>
          <p className="text-3xl font-bold text-[#1a1a1a] dark:text-white mb-1">
            {value}
          </p>
          {subtitle && (
            <p className="text-xs text-[#999999] dark:text-[#808080] mt-1">
              {subtitle}
            </p>
          )}
          {trend && (
            <div className={cn(
              'text-xs mt-2 font-medium',
              trend.isPositive ? 'text-[#16a34a] dark:text-[#4ade80]' : 'text-[#ef4444] dark:text-[#f87171]'
            )}>
              {trend.isPositive ? '↑' : '↓'} {trend.value}
            </div>
          )}
        </div>
        <div className={cn(
          'w-14 h-14 rounded-xl flex items-center justify-center',
          'transition-all duration-300 group-hover:scale-110',
          styles.iconBg
        )}>
          <Icon className={cn('w-7 h-7', styles.iconColor)} />
        </div>
      </div>
    </div>
  );
}
