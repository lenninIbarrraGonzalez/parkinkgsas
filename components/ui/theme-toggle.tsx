'use client';

import { Moon, Sun } from 'lucide-react';
import { useTheme } from '@/hooks/useTheme';

export function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();

  return (
    <button
      onClick={toggleTheme}
      className="p-2 rounded-lg bg-white dark:bg-[#212121] border border-[#e5e5e5] dark:border-[#333333] hover:border-[#cccccc] dark:hover:border-[#4d4d4d] transition-all duration-300 hover:shadow-lg dark:hover:shadow-[0_0_20px_rgba(51,217,255,0.1)]"
      aria-label={theme === 'dark' ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
      title={theme === 'dark' ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
    >
      {theme === 'dark' ? (
        <Sun className="w-5 h-5 text-[#33d9ff] transition-transform duration-300 hover:rotate-180" />
      ) : (
        <Moon className="w-5 h-5 text-[#9333ea] transition-transform duration-300 hover:rotate-12" />
      )}
    </button>
  );
}
