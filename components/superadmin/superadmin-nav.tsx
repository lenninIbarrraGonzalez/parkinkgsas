'use client';

import { usePathname, useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/hooks/useAuth';
import {
  Home,
  Building2,
  Users,
  BarChart3,
  Settings,
  User,
  ChevronDown,
  LogOut,
  Zap,
} from 'lucide-react';
import { useState } from 'react';

interface NavLink {
  href: string;
  label: string;
  icon: React.ElementType;
}

export function SuperAdminNav() {
  const { user, logout } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const [showUserMenu, setShowUserMenu] = useState(false);

  if (!user) return null;

  const navLinks: NavLink[] = [
    { href: '/superadmin', label: 'Dashboard', icon: Home },
    { href: '/superadmin/parqueaderos', label: 'Parqueaderos', icon: Building2 },
    { href: '/superadmin/usuarios', label: 'Usuarios', icon: Users },
    { href: '/superadmin/reportes', label: 'Reportes', icon: BarChart3 },
    { href: '/superadmin/configuracion', label: 'Configuración', icon: Settings },
  ];

  const handleLogout = () => {
    logout();
    router.push('/login');
  };

  return (
    <nav className="bg-white dark:bg-[#1a1a1a] border-b-2 border-[#e5e5e5] dark:border-[#333333] sticky top-0 z-50 shadow-lg dark:shadow-[0_4px_20px_rgba(0,0,0,0.3)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo y Nombre de la Plataforma */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-[#a855f7] via-[#9333ea] to-[#33d9ff] rounded-xl flex items-center justify-center shadow-lg shadow-[#a855f7]/30 animate-pulse">
              <Zap className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-lg font-bold bg-gradient-to-r from-[#a855f7] to-[#33d9ff] bg-clip-text text-transparent">
                Parking SaaS
              </h1>
              <p className="text-xs text-[#666666] dark:text-[#808080]">Super Administrador</p>
            </div>
          </div>

          {/* Menú de Navegación */}
          <div className="hidden md:flex items-center gap-1">
            {navLinks.map((link) => {
              const isActive = pathname === link.href;
              const Icon = link.icon;

              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`
                    relative px-4 py-2 rounded-lg transition-all duration-300 flex items-center gap-2
                    ${
                      isActive
                        ? 'text-[#a855f7] dark:text-[#a855f7] bg-[#a855f7]/10 dark:bg-[#a855f7]/20'
                        : 'text-[#666666] dark:text-[#b3b3b3] hover:text-[#a855f7] dark:hover:text-[#a855f7] hover:bg-[#a855f7]/5'
                    }
                  `}
                >
                  <Icon className="w-4 h-4" />
                  <span className="text-sm font-medium">{link.label}</span>
                  {isActive && (
                    <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-[#a855f7] to-[#33d9ff] shadow-[0_0_10px_rgba(168,85,247,0.5)]" />
                  )}
                </Link>
              );
            })}
          </div>

          {/* Menú de Usuario */}
          <div className="relative">
            <button
              onClick={() => setShowUserMenu(!showUserMenu)}
              className="flex items-center gap-2 px-4 py-2 rounded-lg hover:bg-[#fafafa] dark:hover:bg-[#212121] transition-colors"
            >
              <div className="w-8 h-8 bg-gradient-to-br from-[#a855f7] to-[#33d9ff] rounded-full flex items-center justify-center">
                <User className="w-5 h-5 text-white" />
              </div>
              <div className="hidden md:block text-left">
                <p className="text-sm font-medium text-[#1a1a1a] dark:text-white">
                  {user.nombre}
                </p>
                <p className="text-xs text-[#666666] dark:text-[#808080] capitalize">
                  {user.rol}
                </p>
              </div>
              <ChevronDown className="w-4 h-4 text-[#666666] dark:text-[#808080]" />
            </button>

            {showUserMenu && (
              <>
                <div
                  className="fixed inset-0 z-40"
                  onClick={() => setShowUserMenu(false)}
                />
                <div className="absolute right-0 mt-2 w-56 bg-white dark:bg-[#1a1a1a] border-2 border-[#e5e5e5] dark:border-[#333333] rounded-xl shadow-2xl z-50 overflow-hidden">
                  <div className="p-4 border-b border-[#e5e5e5] dark:border-[#333333]">
                    <p className="text-sm font-bold text-[#1a1a1a] dark:text-white">
                      {user.nombre}
                    </p>
                    <p className="text-xs text-[#666666] dark:text-[#808080]">
                      {user.email}
                    </p>
                    <div className="mt-2 inline-block px-2 py-1 bg-gradient-to-r from-[#a855f7]/20 to-[#33d9ff]/20 border border-[#a855f7]/30 rounded text-xs font-bold text-[#a855f7]">
                      Super Admin
                    </div>
                  </div>
                  <button
                    onClick={handleLogout}
                    className="w-full px-4 py-3 text-left flex items-center gap-2 text-[#ef4444] dark:text-[#f87171] hover:bg-[#ef4444]/10 dark:hover:bg-[#ef4444]/20 transition-colors"
                  >
                    <LogOut className="w-4 h-4" />
                    <span className="text-sm font-medium">Cerrar Sesión</span>
                  </button>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Menú Móvil */}
        <div className="md:hidden pb-4">
          <div className="grid grid-cols-2 gap-2">
            {navLinks.map((link) => {
              const isActive = pathname === link.href;
              const Icon = link.icon;

              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`
                    px-3 py-2 rounded-lg transition-all duration-300 flex items-center gap-2
                    ${
                      isActive
                        ? 'text-[#a855f7] dark:text-[#a855f7] bg-[#a855f7]/10 dark:bg-[#a855f7]/20'
                        : 'text-[#666666] dark:text-[#b3b3b3] hover:text-[#a855f7] dark:hover:text-[#a855f7] hover:bg-[#a855f7]/5'
                    }
                  `}
                >
                  <Icon className="w-4 h-4" />
                  <span className="text-sm font-medium">{link.label}</span>
                </Link>
              );
            })}
          </div>
        </div>
      </div>
    </nav>
  );
}
