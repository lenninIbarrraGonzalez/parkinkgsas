'use client';

import { useAuth } from '@/hooks/useAuth';
import { useTenant } from '@/hooks/useTenant';
import { ThemeToggle } from '@/components/ui/theme-toggle';
import { LogOut } from 'lucide-react';

export function Navbar() {
  const { user, logout: handleLogout } = useAuth();
  const { parqueadero } = useTenant();

  if (!user) return null;

  return (
    <header className="bg-white/80 dark:bg-[#1a1a1a]/80 backdrop-blur-xl border-b border-[#e5e5e5] dark:border-[#333333] shadow-sm dark:shadow-[0_0_20px_rgba(0,0,0,0.3)]">
      <div className="px-6 py-4">
        <div className="flex items-center justify-between">
          {/* Logo y nombre del parqueadero */}
          <div>
            <h1 className="text-xl font-bold bg-gradient-to-r from-[#33d9ff] to-[#a855f7] bg-clip-text text-transparent">
              {parqueadero ? parqueadero.nombre : 'ParkingSaaS'}
            </h1>
            {parqueadero && (
              <p className="text-xs text-[#666666] dark:text-[#808080]">
                {parqueadero.direccion}
              </p>
            )}
          </div>

          {/* Usuario y acciones */}
          <div className="flex items-center gap-4">
            {/* Info del usuario */}
            <div className="hidden sm:block text-right">
              <p className="text-sm font-medium text-[#1a1a1a] dark:text-white">
                {user.nombre}
              </p>
              <p className="text-xs text-[#666666] dark:text-[#808080] capitalize">
                {user.rol}
              </p>
            </div>

            {/* Theme toggle */}
            <div className="hidden sm:block">
              <ThemeToggle />
            </div>

            {/* Logout button */}
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 px-4 py-2 bg-[#ef4444]/10 dark:bg-[#ef4444]/20 text-[#ef4444] dark:text-[#f87171] border border-[#ef4444]/20 dark:border-[#ef4444]/30 rounded-lg hover:bg-[#ef4444]/20 dark:hover:bg-[#ef4444]/30 transition-all duration-200"
            >
              <LogOut size={16} />
              <span className="hidden sm:inline text-sm">Salir</span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
