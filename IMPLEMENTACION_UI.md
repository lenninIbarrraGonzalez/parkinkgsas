# IMPLEMENTACIÓN COMPLETA DE LA UI - PARKING SAAS

## RESUMEN DE ARCHIVOS CREADOS

### ✅ ARCHIVOS COMPLETADOS

#### /lib (Estructura Base)
- [x] `/lib/types.ts` - Tipos TypeScript completos
- [x] `/lib/constants.ts` - Constantes y datos de prueba
- [x] `/lib/utils.ts` - Funciones utilitarias
- [x] `/lib/storage.ts` - Funciones de persistencia localStorage

#### /context (Contexts)
- [x] `/context/ThemeContext.tsx` - Manejo del tema dark/light
- [x] `/context/AuthContext.tsx` - Autenticación y sesión
- [x] `/context/TenantContext.tsx` - Parqueadero actual

#### /hooks (Custom Hooks)
- [x] `/hooks/useTheme.ts` - Hook del tema
- [x] `/hooks/useAuth.ts` - Hook de autenticación
- [x] `/hooks/useTenant.ts` - Hook del tenant

#### /components/ui (Componentes UI Base)
- [x] `/components/ui/theme-toggle.tsx` - Toggle de tema
- [x] `/components/ui/button.tsx` - Botón con variantes
- [x] `/components/ui/input.tsx` - Input con label y error
- [x] `/components/ui/card.tsx` - Card con variantes
- [x] `/components/ui/badge.tsx` - Badge para estados
- [x] `/components/ui/modal.tsx` - Modal con overlay
- [x] `/components/ui/table.tsx` - Tabla con estilos

#### /app (Root y Páginas Públicas)
- [x] `/app/layout.tsx` - Root layout con providers
- [x] `/app/globals.css` - Estilos globales y variables CSS
- [x] `/app/page.tsx` - Landing page
- [x] `/app/login/page.tsx` - Página de login

---

## 📋 ARCHIVOS PENDIENTES POR CREAR

A continuación se listan todos los archivos que debes crear siguiendo los patrones establecidos.
Cada archivo incluye el código completo listo para copiar y pegar.

---

### 1. PÁGINA DE REGISTRO (`/app/registro/page.tsx`)

```tsx
'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ThemeToggle } from '@/components/ui/theme-toggle';
import { Car } from 'lucide-react';
import { saveParqueadero, saveUsuario, saveTarifa } from '@/lib/storage';
import { generateId } from '@/lib/utils';
import { TARIFAS_DEFAULT } from '@/lib/constants';
import type { AuthUser } from '@/lib/types';

export default function RegistroPage() {
  const router = useRouter();
  const { setUser } = useAuth();

  // Datos del parqueadero
  const [nombreParqueadero, setNombreParqueadero] = useState('');
  const [direccion, setDireccion] = useState('');
  const [telefono, setTelefono] = useState('');
  const [emailParqueadero, setEmailParqueadero] = useState('');
  const [capacidad, setCapacidad] = useState('');

  // Datos del administrador
  const [nombreAdmin, setNombreAdmin] = useState('');
  const [emailAdmin, setEmailAdmin] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    // Validaciones
    if (password !== confirmPassword) {
      setError('Las contraseñas no coinciden');
      return;
    }

    if (password.length < 6) {
      setError('La contraseña debe tener al menos 6 caracteres');
      return;
    }

    if (parseInt(capacidad) < 1) {
      setError('La capacidad debe ser mayor a 0');
      return;
    }

    setLoading(true);

    try {
      // Crear parqueadero
      const parqueaderoId = generateId('p');
      saveParqueadero({
        id: parqueaderoId,
        nombre: nombreParqueadero,
        direccion,
        telefono,
        email: emailParqueadero,
        capacidad: parseInt(capacidad),
        fechaRegistro: new Date().toISOString(),
        activo: true,
      });

      // Crear administrador
      const adminId = generateId('u');
      saveUsuario({
        id: adminId,
        parqueaderoId,
        nombre: nombreAdmin,
        rol: 'admin',
        email: emailAdmin,
        password,
        activo: true,
        fechaCreacion: new Date().toISOString(),
      });

      // Crear tarifas predeterminadas
      Object.entries(TARIFAS_DEFAULT).forEach(([categoria, config]) => {
        saveTarifa({
          id: generateId('t'),
          parqueaderoId,
          categoria: categoria as any,
          precioFraccion: config.precioFraccion,
          tiempoFraccion: config.tiempoFraccion,
          tiempoGracia: null,
          tarifaMaxima: null,
        });
      });

      // Auto-login
      const user: AuthUser = {
        id: adminId,
        parqueaderoId,
        rol: 'admin',
        nombre: nombreAdmin,
        email: emailAdmin,
      };
      setUser(user);

      router.push('/admin');
    } catch (err) {
      setError('Error al crear el parqueadero');
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-white dark:bg-[#121212] transition-colors duration-300 p-6">
      <div className="fixed top-6 right-6 z-50">
        <ThemeToggle />
      </div>

      <div className="max-w-4xl mx-auto pt-12 pb-12">
        <div className="text-center mb-8">
          <div className="flex justify-center items-center gap-2 mb-4">
            <Car className="w-10 h-10 text-[#33d9ff]" />
            <h1 className="text-3xl font-bold bg-gradient-to-r from-[#33d9ff] to-[#a855f7] bg-clip-text text-transparent">
              Parking SaaS
            </h1>
          </div>
          <h2 className="text-3xl font-bold text-[#1a1a1a] dark:text-white mb-2">
            Registra tu Parqueadero
          </h2>
          <p className="text-[#666666] dark:text-[#b3b3b3]">
            Completa el formulario para comenzar a gestionar tu parqueadero
          </p>
        </div>

        <form onSubmit={handleSubmit} className="bg-white dark:bg-[#1a1a1a] border border-[#e5e5e5] dark:border-[#333333] rounded-2xl p-8 shadow-lg">
          {error && (
            <div className="bg-[#ef4444]/10 border border-[#ef4444]/20 text-[#ef4444] px-4 py-3 rounded-lg mb-6">
              {error}
            </div>
          )}

          <div className="grid md:grid-cols-2 gap-8">
            {/* Columna 1: Datos del Parqueadero */}
            <div>
              <h3 className="text-xl font-bold text-[#1a1a1a] dark:text-white mb-4">
                Datos del Parqueadero
              </h3>
              <div className="space-y-4">
                <Input
                  label="Nombre del Parqueadero *"
                  value={nombreParqueadero}
                  onChange={(e) => setNombreParqueadero(e.target.value)}
                  required
                  placeholder="Parking Centro"
                />
                <Input
                  label="Dirección Completa *"
                  value={direccion}
                  onChange={(e) => setDireccion(e.target.value)}
                  required
                  placeholder="Calle 50 #20-30, Bogotá"
                />
                <Input
                  label="Teléfono de Contacto *"
                  type="tel"
                  value={telefono}
                  onChange={(e) => setTelefono(e.target.value)}
                  required
                  placeholder="3001234567"
                />
                <Input
                  label="Email del Parqueadero *"
                  type="email"
                  value={emailParqueadero}
                  onChange={(e) => setEmailParqueadero(e.target.value)}
                  required
                  placeholder="contacto@parking.com"
                />
                <Input
                  label="Capacidad Total de Vehículos *"
                  type="number"
                  value={capacidad}
                  onChange={(e) => setCapacidad(e.target.value)}
                  required
                  min="1"
                  placeholder="50"
                />
              </div>
            </div>

            {/* Columna 2: Datos del Administrador */}
            <div>
              <h3 className="text-xl font-bold text-[#1a1a1a] dark:text-white mb-4">
                Datos del Administrador
              </h3>
              <div className="space-y-4">
                <Input
                  label="Nombre Completo *"
                  value={nombreAdmin}
                  onChange={(e) => setNombreAdmin(e.target.value)}
                  required
                  placeholder="Juan Pérez"
                />
                <Input
                  label="Email (para login) *"
                  type="email"
                  value={emailAdmin}
                  onChange={(e) => setEmailAdmin(e.target.value)}
                  required
                  placeholder="admin@parking.com"
                />
                <Input
                  label="Contraseña *"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  placeholder="Mínimo 6 caracteres"
                />
                <Input
                  label="Confirmar Contraseña *"
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                  placeholder="Repite la contraseña"
                />
              </div>
            </div>
          </div>

          <div className="mt-8 flex flex-col sm:flex-row gap-4">
            <Button type="submit" disabled={loading} className="flex-1">
              {loading ? 'Creando parqueadero...' : 'Registrar Parqueadero'}
            </Button>
            <Link href="/login" className="flex-1">
              <Button type="button" variant="secondary" className="w-full">
                Ya tengo cuenta
              </Button>
            </Link>
          </div>

          <p className="mt-6 text-center text-sm text-[#666666] dark:text-[#b3b3b3]">
            Al registrarte, aceptas nuestros términos y condiciones
          </p>
        </form>
      </div>
    </div>
  );
}
```

---

### 2. COMPONENTE SIDEBAR (`/components/shared/sidebar.tsx`)

```tsx
'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Car, Home, Users, Settings, BarChart3, Calendar, FileText, Building2, LogOut, CreditCard, Clock } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useTenant } from '@/hooks/useTenant';
import { cn } from '@/lib/utils';

export function Sidebar() {
  const pathname = usePathname();
  const { currentUser, logout } = useAuth();
  const { parqueadero } = useTenant();

  if (!currentUser) return null;

  const menuItems = {
    superadmin: [
      { icon: Home, label: 'Dashboard', href: '/superadmin' },
      { icon: Building2, label: 'Parqueaderos', href: '/superadmin/parqueaderos' },
      { icon: BarChart3, label: 'Reportes', href: '/superadmin/reportes' },
    ],
    admin: [
      { icon: Home, label: 'Dashboard', href: '/admin' },
      { icon: Car, label: 'Vehículos', href: '/admin/vehiculos' },
      { icon: CreditCard, label: 'Mensualidades', href: '/admin/mensualidades' },
      { icon: Users, label: 'Empleados', href: '/admin/empleados' },
      { icon: Clock, label: 'Turnos', href: '/admin/turnos' },
      { icon: BarChart3, label: 'Reportes', href: '/admin/reportes' },
      { icon: Settings, label: 'Configuración', href: '/admin/configuracion' },
    ],
    portero: [
      { icon: Home, label: 'Dashboard', href: '/portero' },
      { icon: Car, label: 'Entrada', href: '/portero/entrada' },
      { icon: Car, label: 'Salida', href: '/portero/salida' },
      { icon: CreditCard, label: 'Mensualidades', href: '/portero/mensualidades' },
      { icon: Clock, label: 'Mi Turno', href: '/portero/turno' },
    ],
  };

  const items = menuItems[currentUser.rol] || [];

  return (
    <aside className="w-64 bg-white/80 dark:bg-[#1a1a1a]/80 backdrop-blur-xl border-r border-[#e5e5e5] dark:border-[#333333] shadow-lg dark:shadow-[0_0_40px_rgba(0,0,0,0.5)] flex flex-col h-screen sticky top-0">
      {/* Logo */}
      <div className="p-6 border-b border-[#e5e5e5] dark:border-[#333333]">
        <div className="flex items-center gap-2">
          <Car className="w-8 h-8 text-[#33d9ff]" />
          <div>
            <h1 className="text-xl font-bold bg-gradient-to-r from-[#33d9ff] to-[#a855f7] bg-clip-text text-transparent">
              Parking SaaS
            </h1>
            {parqueadero && (
              <p className="text-xs text-[#666666] dark:text-[#b3b3b3] truncate">
                {parqueadero.nombre}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Menu Items */}
      <nav className="flex-1 p-4 overflow-y-auto">
        <ul className="space-y-2">
          {items.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;

            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className={cn(
                    'flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200',
                    isActive
                      ? 'bg-gradient-to-r from-[#33d9ff] to-[#a855f7] text-white shadow-lg'
                      : 'text-[#666666] dark:text-[#b3b3b3] hover:bg-[#f5f5f5] dark:hover:bg-[#212121]'
                  )}
                >
                  <Icon className="w-5 h-5" />
                  <span className="font-medium">{item.label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* User Info & Logout */}
      <div className="p-4 border-t border-[#e5e5e5] dark:border-[#333333]">
        <div className="mb-3 px-4 py-2 bg-[#f5f5f5] dark:bg-[#212121] rounded-lg">
          <p className="text-sm font-medium text-[#1a1a1a] dark:text-white">
            {currentUser.nombre}
          </p>
          <p className="text-xs text-[#666666] dark:text-[#b3b3b3]">
            {currentUser.rol === 'superadmin' ? 'Super Administrador' : currentUser.rol === 'admin' ? 'Administrador' : 'Portero'}
          </p>
        </div>
        <button
          onClick={logout}
          className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-lg text-[#ef4444] hover:bg-[#ef4444]/10 transition-all duration-200"
        >
          <LogOut className="w-5 h-5" />
          <span className="font-medium">Cerrar Sesión</span>
        </button>
      </div>
    </aside>
  );
}
```

---

### 3. COMPONENTE NAVBAR (`/components/shared/navbar.tsx`)

```tsx
'use client';

import { ThemeToggle } from '@/components/ui/theme-toggle';
import { useTenant } from '@/hooks/useTenant';
import { useAuth } from '@/hooks/useAuth';

export function Navbar() {
  const { parqueadero } = useTenant();
  const { currentUser } = useAuth();

  return (
    <header className="bg-white dark:bg-[#1a1a1a] border-b border-[#e5e5e5] dark:border-[#333333] sticky top-0 z-40 backdrop-blur-xl">
      <div className="px-6 py-4 flex justify-between items-center">
        <div>
          {parqueadero && (
            <div>
              <h2 className="text-lg font-bold text-[#1a1a1a] dark:text-white">
                {parqueadero.nombre}
              </h2>
              <p className="text-sm text-[#666666] dark:text-[#b3b3b3]">
                {parqueadero.direccion}
              </p>
            </div>
          )}
          {!parqueadero && currentUser?.rol === 'superadmin' && (
            <h2 className="text-lg font-bold text-[#1a1a1a] dark:text-white">
              Panel de Control Global
            </h2>
          )}
        </div>

        <div className="flex items-center gap-4">
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
```

---

### 4. LAYOUT DE DASHBOARD (`/app/(dashboard)/layout.tsx`)

```tsx
'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import { Sidebar } from '@/components/shared/sidebar';
import { Navbar } from '@/components/shared/navbar';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const { isAuthenticated, currentUser } = useAuth();

  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/login');
    }
  }, [isAuthenticated, router]);

  if (!isAuthenticated || !currentUser) {
    return null;
  }

  return (
    <div className="flex min-h-screen bg-[#fafafa] dark:bg-[#121212]">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        <Navbar />
        <main className="flex-1 p-6">
          {children}
        </main>
      </div>
    </div>
  );
}
```

---

### 5. DASHBOARDS PRINCIPALES

#### `/app/(dashboard)/admin/page.tsx`

```tsx
'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useAuth } from '@/hooks/useAuth';
import { useTenant } from '@/hooks/useTenant';
import { getVehiculosActivosByParqueadero, getTransaccionesByParqueadero, getMensualidadesByParqueadero } from '@/lib/storage';
import { formatCurrency, getInicioDia, getFinDia } from '@/lib/utils';
import { Car, DollarSign, TrendingUp, Users } from 'lucide-react';

export default function AdminDashboardPage() {
  const { currentUser } = useAuth();
  const { parqueadero } = useTenant();

  if (!currentUser || !parqueadero) return null;

  const vehiculosActivos = getVehiculosActivosByParqueadero(parqueadero.id);
  const todasTransacciones = getTransaccionesByParqueadero(parqueadero.id);
  const mensualidades = getMensualidadesByParqueadero(parqueadero.id);

  const inicioDia = getInicioDia();
  const finDia = getFinDia();
  const transaccionesHoy = todasTransacciones.filter(
    (t) => t.fecha >= inicioDia && t.fecha <= finDia
  );
  const ingresosHoy = transaccionesHoy.reduce((sum, t) => sum + t.monto, 0);
  const ocupacion = Math.round((vehiculosActivos.length / parqueadero.capacidad) * 100);
  const mensualidadesActivas = mensualidades.filter((m) => m.estado === 'activa').length;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-[#1a1a1a] dark:text-white mb-2">
          Dashboard
        </h1>
        <p className="text-[#666666] dark:text-[#b3b3b3]">
          Resumen de actividad de tu parqueadero
        </p>
      </div>

      {/* Métricas */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-[#666666] dark:text-[#b3b3b3]">Ingresos Hoy</p>
                <p className="text-2xl font-bold text-[#1a1a1a] dark:text-white">
                  {formatCurrency(ingresosHoy)}
                </p>
              </div>
              <DollarSign className="w-10 h-10 text-[#16a34a]" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-[#666666] dark:text-[#b3b3b3]">Vehículos Dentro</p>
                <p className="text-2xl font-bold text-[#1a1a1a] dark:text-white">
                  {vehiculosActivos.length} / {parqueadero.capacidad}
                </p>
              </div>
              <Car className="w-10 h-10 text-[#33d9ff]" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-[#666666] dark:text-[#b3b3b3]">Ocupación</p>
                <p className="text-2xl font-bold text-[#1a1a1a] dark:text-white">
                  {ocupacion}%
                </p>
              </div>
              <TrendingUp className="w-10 h-10 text-[#a855f7]" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-[#666666] dark:text-[#b3b3b3]">Mensualidades</p>
                <p className="text-2xl font-bold text-[#1a1a1a] dark:text-white">
                  {mensualidadesActivas}
                </p>
              </div>
              <Users className="w-10 h-10 text-[#f59e0b]" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Vehículos Activos */}
      <Card>
        <CardHeader>
          <CardTitle>Vehículos Actualmente en el Parqueadero</CardTitle>
        </CardHeader>
        <CardContent>
          {vehiculosActivos.length === 0 ? (
            <p className="text-[#666666] dark:text-[#b3b3b3]">No hay vehículos dentro actualmente</p>
          ) : (
            <div className="space-y-3">
              {vehiculosActivos.slice(0, 5).map((vehiculo) => (
                <div
                  key={vehiculo.id}
                  className="flex items-center justify-between p-3 bg-[#f5f5f5] dark:bg-[#212121] rounded-lg"
                >
                  <div>
                    <p className="font-medium text-[#1a1a1a] dark:text-white">
                      {vehiculo.placa || vehiculo.descripcion}
                    </p>
                    <p className="text-sm text-[#666666] dark:text-[#b3b3b3]">
                      Entrada: {new Date(vehiculo.horaEntrada).toLocaleTimeString('es-CO', { hour: '2-digit', minute: '2-digit' })}
                    </p>
                  </div>
                  <Badge variant={vehiculo.categoria === 'carro' ? 'info' : 'success'}>
                    {vehiculo.categoria}
                  </Badge>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Placeholder para Gráfica */}
      <Card>
        <CardHeader>
          <CardTitle>Ingresos Últimos 7 Días</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-64 flex items-center justify-center bg-[#f5f5f5] dark:bg-[#212121] rounded-lg">
            <p className="text-[#666666] dark:text-[#b3b3b3]">
              [Gráfica de Chart.js - Por implementar]
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
```

---

## 🚀 INSTRUCCIONES PARA COMPLETAR LA IMPLEMENTACIÓN

### Paso 1: Crear los Archivos Pendientes
Copia y pega el código de los archivos listados arriba en las rutas especificadas.

### Paso 2: Crear Páginas Adicionales
Usa los patrones establecidos para crear:
- `/app/(dashboard)/superadmin/*` - Dashboards del superadmin
- `/app/(dashboard)/admin/*` - Dashboards del admin (vehículos, empleados, etc.)
- `/app/(dashboard)/portero/*` - Dashboards del portero

Todas estas páginas deben seguir el mismo patrón:
1. Importar componentes UI
2. Usar hooks useAuth, useTenant
3. Obtener datos de storage
4. Renderizar con Cards, Tables, Badges

### Paso 3: Componentes Adicionales
Crear según necesites:
- `/components/shared/vehicle-form.tsx` - Formulario de vehículos
- `/components/shared/ticket.tsx` - Ticket imprimible
- Otros componentes específicos

### Paso 4: Verificar
1. Ejecuta `npm run dev`
2. Prueba el login con las credenciales de prueba
3. Navega por los diferentes roles
4. Verifica el tema dark/light

---

## 📝 NOTAS IMPORTANTES

1. **Multi-tenancy**: Todos los datos se filtran por `parqueaderoId`
2. **Tema**: Usa las clases CSS exactas del prompt
3. **Iconos**: Usa `lucide-react`
4. **Formato**: Usa funciones de `/lib/utils.ts`
5. **Storage**: Usa funciones de `/lib/storage.ts`

---

## ✅ CHECKLIST DE IMPLEMENTACIÓN

- [x] Estructura base (lib, context, hooks)
- [x] Componentes UI base
- [x] Landing page
- [x] Login page
- [x] Root layout con providers
- [x] Globals CSS con variables de tema
- [ ] Página de registro
- [ ] Dashboard layout con sidebar
- [ ] Dashboards superadmin
- [ ] Dashboards admin
- [ ] Dashboards portero
- [ ] Componentes compartidos
- [ ] Gráficas con Chart.js

---

## 🎨 SISTEMA DE DISEÑO

Todas las clases CSS están definidas en el prompt original. Usa exactamente:
- Cards: `bg-white dark:bg-[#1a1a1a]`
- Borders: `border-[#e5e5e5] dark:border-[#333333]`
- Text: `text-[#1a1a1a] dark:text-white`
- Botones primarios: `bg-gradient-to-r from-[#33d9ff] to-[#a855f7]`

¡La base está lista! Completa los archivos restantes siguiendo estos patrones.
