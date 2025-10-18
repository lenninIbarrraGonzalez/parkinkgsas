'use client';

import { usePathname, useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/hooks/useAuth';
import { useTenant } from '@/hooks/useTenant';
import { getTurnoActivoByEmpleado } from '@/lib/storage';
import { formatCurrency, calcularTiempoEstadia } from '@/lib/utils';
import { Home, LogIn, LogOut, Calendar, Clock, DollarSign, User, ChevronDown } from 'lucide-react';
import { useState } from 'react';

interface NavLink {
  href: string;
  label: string;
  icon: React.ElementType;
}

export function PorteroNav() {
  const { user, logout } = useAuth();
  const { parqueadero } = useTenant();
  const pathname = usePathname();
  const router = useRouter();
  const [showUserMenu, setShowUserMenu] = useState(false);

  if (!user || !parqueadero) return null;

  const turnoActivo = getTurnoActivoByEmpleado(user.id, parqueadero.id);

  const navLinks: NavLink[] = [
    { href: '/portero', label: 'Dashboard', icon: Home },
    { href: '/portero/entrada', label: 'Entrada', icon: LogIn },
    { href: '/portero/salida', label: 'Salida', icon: LogOut },
    { href: '/portero/mensualidades', label: 'Mensualidades', icon: Calendar },
    { href: '/portero/turno', label: 'Mi Turno', icon: Clock },
  ];

  const isActive = (href: string) => {
    if (href === '/portero') {
      return pathname === '/portero';
    }
    return pathname?.startsWith(href);
  };

  const handleLogout = () => {
    logout();
    router.push('/login');
  };

  return (
    <nav className="bg-white dark:bg-gradient-to-r dark:from-[#1a1a1a] dark:to-[#1f1f2e] border-b-2 border-[#e5e5e5] dark:border-[#a855f7]/30 shadow-sm dark:shadow-[0_4px_20px_rgba(168,85,247,0.15)] sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo y nombre del parqueadero */}
          <div className="flex-shrink-0">
            <Link href="/portero">
              <div className="flex items-center gap-3 cursor-pointer group">
                <div className="w-10 h-10 bg-gradient-to-br from-[#33d9ff] to-[#a855f7] rounded-lg flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                  <span className="text-white font-bold text-xl">P</span>
                </div>
                <div>
                  <p className="font-bold text-[#1a1a1a] dark:text-white text-sm">{parqueadero.nombre}</p>
                  <p className="text-xs text-[#666666] dark:text-[#b3b3b3]">Sistema de Portero</p>
                </div>
              </div>
            </Link>
          </div>

          {/* Navegación principal */}
          <div className="hidden md:flex items-center space-x-1">
            {navLinks.map((link) => {
              const Icon = link.icon;
              const active = isActive(link.href);

              return (
                <Link key={link.href} href={link.href}>
                  <div
                    className={`px-4 py-2 rounded-lg flex items-center gap-2 transition-all duration-300 relative ${
                      active
                        ? 'text-[#a855f7] dark:text-[#a855f7] font-semibold'
                        : 'text-[#666666] dark:text-[#b3b3b3] hover:text-[#a855f7] dark:hover:text-[#a855f7]'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span className="text-sm">{link.label}</span>
                    {active && (
                      <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-[#33d9ff] via-[#a855f7] to-[#a855f7] rounded-full shadow-[0_0_10px_rgba(168,85,247,0.5)]" />
                    )}
                  </div>
                </Link>
              );
            })}
          </div>

          {/* Info del turno y usuario */}
          <div className="flex items-center gap-4">
            {/* Turno activo (compacto) */}
            {turnoActivo && (
              <div className="hidden lg:flex items-center gap-4 text-xs bg-[#fafafa] dark:bg-[#212121] px-4 py-2 rounded-lg border border-[#e5e5e5] dark:border-[#333333]">
                <div className="flex items-center gap-1.5 text-[#666666] dark:text-[#b3b3b3]">
                  <Clock className="w-3.5 h-3.5 text-[#a855f7]" />
                  <span className="font-medium text-[#1a1a1a] dark:text-white">
                    {calcularTiempoEstadia(turnoActivo.fechaInicio, null)}
                  </span>
                </div>
                <div className="w-px h-4 bg-[#e5e5e5] dark:bg-[#333333]" />
                <div className="flex items-center gap-1.5 text-[#666666] dark:text-[#b3b3b3]">
                  <DollarSign className="w-3.5 h-3.5 text-[#4ade80]" />
                  <span className="font-medium text-[#16a34a] dark:text-[#4ade80]">
                    {formatCurrency(turnoActivo.ingresos)}
                  </span>
                </div>
              </div>
            )}

            {/* Usuario dropdown */}
            <div className="relative">
              <button
                onClick={() => setShowUserMenu(!showUserMenu)}
                className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-[#fafafa] dark:hover:bg-[#212121] transition-colors"
              >
                <div className="w-8 h-8 bg-gradient-to-br from-[#33d9ff] to-[#a855f7] rounded-full flex items-center justify-center">
                  <User className="w-4 h-4 text-white" />
                </div>
                <span className="hidden sm:block text-sm font-medium text-[#1a1a1a] dark:text-white">
                  {user.nombre.split(' ')[0]}
                </span>
                <ChevronDown className="w-4 h-4 text-[#666666] dark:text-[#b3b3b3]" />
              </button>

              {showUserMenu && (
                <>
                  <div
                    className="fixed inset-0 z-40"
                    onClick={() => setShowUserMenu(false)}
                  />
                  <div className="absolute right-0 mt-2 w-56 bg-white dark:bg-[#1a1a1a] border-2 border-[#e5e5e5] dark:border-[#a855f7]/30 rounded-lg shadow-lg dark:shadow-[0_0_20px_rgba(168,85,247,0.2)] z-50">
                    <div className="p-3 border-b border-[#e5e5e5] dark:border-[#333333]">
                      <p className="text-sm font-semibold text-[#1a1a1a] dark:text-white">{user.nombre}</p>
                      <p className="text-xs text-[#666666] dark:text-[#b3b3b3]">{user.email}</p>
                      <p className="text-xs text-[#a855f7] mt-1 capitalize">{user.rol}</p>
                    </div>
                    <button
                      onClick={handleLogout}
                      className="w-full text-left px-3 py-2 text-sm text-[#ef4444] dark:text-[#f87171] hover:bg-[#ef4444]/10 dark:hover:bg-[#ef4444]/20 transition-colors rounded-b-lg"
                    >
                      Cerrar Sesion
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Navegación móvil */}
      <div className="md:hidden border-t border-[#e5e5e5] dark:border-[#333333]/50">
        <div className="flex overflow-x-auto">
          {navLinks.map((link) => {
            const Icon = link.icon;
            const active = isActive(link.href);

            return (
              <Link key={link.href} href={link.href}>
                <div
                  className={`flex-shrink-0 px-4 py-3 flex flex-col items-center gap-1 min-w-[80px] relative ${
                    active
                      ? 'text-[#a855f7] dark:text-[#a855f7]'
                      : 'text-[#666666] dark:text-[#b3b3b3]'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  <span className="text-xs font-medium">{link.label}</span>
                  {active && (
                    <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-[#33d9ff] to-[#a855f7]" />
                  )}
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
