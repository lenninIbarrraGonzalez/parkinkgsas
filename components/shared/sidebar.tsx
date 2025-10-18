'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import { useTenant } from '@/hooks/useTenant';
import { ThemeToggle } from '@/components/ui/theme-toggle';
import {
  LayoutDashboard,
  Building2,
  FileText,
  Car,
  Users,
  CreditCard,
  Clock,
  Settings,
  LogIn,
  LogOut,
  ChevronLeft,
  ChevronRight,
  Menu,
  X
} from 'lucide-react';
import type { Rol } from '@/lib/types';

interface MenuItem {
  label: string;
  href: string;
  icon: React.ReactNode;
  roles: Rol[];
}

export function Sidebar() {
  const pathname = usePathname();
  const { user, logout: handleLogout } = useAuth();
  const { parqueadero } = useTenant();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  if (!user) return null;

  const menuItems: MenuItem[] = [
    // Super-admin menu
    {
      label: 'Dashboard',
      href: '/superadmin',
      icon: <LayoutDashboard size={20} />,
      roles: ['superadmin'],
    },
    {
      label: 'Parqueaderos',
      href: '/superadmin/parqueaderos',
      icon: <Building2 size={20} />,
      roles: ['superadmin'],
    },
    {
      label: 'Reportes',
      href: '/superadmin/reportes',
      icon: <FileText size={20} />,
      roles: ['superadmin'],
    },

    // Admin menu
    {
      label: 'Dashboard',
      href: '/admin',
      icon: <LayoutDashboard size={20} />,
      roles: ['admin'],
    },
    {
      label: 'Vehículos',
      href: '/admin/vehiculos',
      icon: <Car size={20} />,
      roles: ['admin'],
    },
    {
      label: 'Empleados',
      href: '/admin/empleados',
      icon: <Users size={20} />,
      roles: ['admin'],
    },
    {
      label: 'Mensualidades',
      href: '/admin/mensualidades',
      icon: <CreditCard size={20} />,
      roles: ['admin'],
    },
    {
      label: 'Turnos',
      href: '/admin/turnos',
      icon: <Clock size={20} />,
      roles: ['admin'],
    },
    {
      label: 'Reportes',
      href: '/admin/reportes',
      icon: <FileText size={20} />,
      roles: ['admin'],
    },
    {
      label: 'Configuración',
      href: '/admin/configuracion',
      icon: <Settings size={20} />,
      roles: ['admin'],
    },

    // Portero menu
    {
      label: 'Dashboard',
      href: '/portero',
      icon: <LayoutDashboard size={20} />,
      roles: ['portero'],
    },
    {
      label: 'Entrada',
      href: '/portero/entrada',
      icon: <LogIn size={20} />,
      roles: ['portero'],
    },
    {
      label: 'Salida',
      href: '/portero/salida',
      icon: <LogOut size={20} />,
      roles: ['portero'],
    },
    {
      label: 'Mensualidades',
      href: '/portero/mensualidades',
      icon: <CreditCard size={20} />,
      roles: ['portero'],
    },
    {
      label: 'Mi Turno',
      href: '/portero/turno',
      icon: <Clock size={20} />,
      roles: ['portero'],
    },
  ];

  const filteredMenuItems = menuItems.filter((item) =>
    item.roles.includes(user.rol)
  );

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      {/* Logo y nombre */}
      <div className="p-6 border-b border-[#e5e5e5] dark:border-[#333333]">
        <div className="flex items-center justify-between">
          <div className={collapsed ? 'hidden' : 'block'}>
            <h1 className="text-xl font-bold bg-gradient-to-r from-[#33d9ff] to-[#a855f7] bg-clip-text text-transparent">
              ParkingSaaS
            </h1>
            {parqueadero && (
              <p className="text-xs text-[#666666] dark:text-[#808080] mt-1">
                {parqueadero.nombre}
              </p>
            )}
          </div>
          {!collapsed && (
            <button
              onClick={() => setCollapsed(true)}
              className="lg:block hidden p-1 hover:bg-[#f5f5f5] dark:hover:bg-[#212121] rounded transition-colors"
            >
              <ChevronLeft size={20} />
            </button>
          )}
        </div>
        {collapsed && (
          <button
            onClick={() => setCollapsed(false)}
            className="w-full flex justify-center p-1 hover:bg-[#f5f5f5] dark:hover:bg-[#212121] rounded transition-colors"
          >
            <ChevronRight size={20} />
          </button>
        )}
      </div>

      {/* Menu items */}
      <nav className="flex-1 overflow-y-auto p-4">
        <ul className="space-y-2">
          {filteredMenuItems.map((item) => {
            const isActive = pathname === item.href;
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={`
                    flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200
                    ${
                      isActive
                        ? 'bg-gradient-to-r from-[#33d9ff]/10 to-[#a855f7]/10 text-[#33d9ff] border-l-4 border-[#33d9ff]'
                        : 'text-[#666666] dark:text-[#b3b3b3] hover:bg-[#f5f5f5] dark:hover:bg-[#212121] hover:text-[#1a1a1a] dark:hover:text-white'
                    }
                    ${collapsed ? 'justify-center' : ''}
                  `}
                >
                  <span className={isActive ? 'text-[#33d9ff]' : ''}>
                    {item.icon}
                  </span>
                  {!collapsed && <span>{item.label}</span>}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Usuario y logout */}
      <div className="p-4 border-t border-[#e5e5e5] dark:border-[#333333] space-y-4">
        {!collapsed && (
          <div className="px-4 py-3 bg-[#f5f5f5] dark:bg-[#212121] rounded-lg">
            <p className="text-sm font-medium text-[#1a1a1a] dark:text-white">
              {user.nombre}
            </p>
            <p className="text-xs text-[#666666] dark:text-[#808080]">
              {user.email}
            </p>
            <p className="text-xs text-[#999999] dark:text-[#666666] mt-1 capitalize">
              {user.rol}
            </p>
          </div>
        )}

        <div className={`flex ${collapsed ? 'flex-col' : 'flex-row'} gap-2`}>
          <ThemeToggle />
          <button
            onClick={handleLogout}
            className="flex items-center justify-center gap-2 px-4 py-2 bg-[#ef4444]/10 dark:bg-[#ef4444]/20 text-[#ef4444] dark:text-[#f87171] border border-[#ef4444]/20 dark:border-[#ef4444]/30 rounded-lg hover:bg-[#ef4444]/20 dark:hover:bg-[#ef4444]/30 transition-all duration-200 flex-1"
          >
            <LogOut size={16} />
            {!collapsed && <span className="text-sm">Salir</span>}
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop sidebar */}
      <aside
        className={`
          hidden lg:flex flex-col
          bg-white/80 dark:bg-[#1a1a1a]/80 backdrop-blur-xl
          border-r border-[#e5e5e5] dark:border-[#333333]
          shadow-lg dark:shadow-[0_0_40px_rgba(0,0,0,0.5)]
          transition-all duration-300
          ${collapsed ? 'w-20' : 'w-72'}
        `}
      >
        <SidebarContent />
      </aside>

      {/* Mobile menu button */}
      <button
        onClick={() => setMobileOpen(!mobileOpen)}
        className="lg:hidden fixed bottom-4 right-4 z-50 p-4 bg-gradient-to-r from-[#33d9ff] to-[#a855f7] text-white rounded-full shadow-lg hover:shadow-[0_0_20px_rgba(51,217,255,0.4)] transition-all"
      >
        {mobileOpen ? <X size={24} /> : <Menu size={24} />}
      </button>

      {/* Mobile sidebar overlay */}
      {mobileOpen && (
        <div
          className="lg:hidden fixed inset-0 bg-black/50 z-40"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Mobile sidebar */}
      <aside
        className={`
          lg:hidden fixed left-0 top-0 bottom-0 z-40 w-72
          bg-white dark:bg-[#1a1a1a]
          border-r border-[#e5e5e5] dark:border-[#333333]
          shadow-lg dark:shadow-[0_0_40px_rgba(0,0,0,0.5)]
          transform transition-transform duration-300
          ${mobileOpen ? 'translate-x-0' : '-translate-x-full'}
        `}
      >
        <SidebarContent />
      </aside>
    </>
  );
}
