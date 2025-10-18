'use client';

import Link from 'next/link';
import { ChevronRight, Home } from 'lucide-react';

interface BreadcrumbsProps {
  items: Array<{
    label: string;
    href?: string;
  }>;
}

export function Breadcrumbs({ items }: BreadcrumbsProps) {
  return (
    <nav className="flex items-center gap-2 text-sm mb-6" aria-label="Breadcrumb">
      <Link
        href="/admin"
        className="flex items-center gap-1.5 text-[#666666] dark:text-[#b3b3b3] hover:text-[#a855f7] dark:hover:text-[#a855f7] transition-colors group"
      >
        <Home className="w-4 h-4 group-hover:scale-110 transition-transform" />
        <span className="font-medium">Dashboard</span>
      </Link>

      {items.map((item, index) => (
        <div key={index} className="flex items-center gap-2">
          <ChevronRight className="w-4 h-4 text-[#999999] dark:text-[#666666]" />
          {item.href ? (
            <Link
              href={item.href}
              className="text-[#666666] dark:text-[#b3b3b3] hover:text-[#a855f7] dark:hover:text-[#a855f7] transition-colors font-medium"
            >
              {item.label}
            </Link>
          ) : (
            <span className="font-bold bg-gradient-to-r from-[#a855f7] to-[#33d9ff] bg-clip-text text-transparent">
              {item.label}
            </span>
          )}
        </div>
      ))}
    </nav>
  );
}
