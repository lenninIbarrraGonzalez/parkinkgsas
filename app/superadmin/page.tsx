'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import { Card, CardContent } from '@/components/ui/card';
import { StatCard } from '@/components/ui/stat-card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { SuperAdminNav } from '@/components/superadmin/superadmin-nav';
import { Breadcrumbs } from '@/components/admin/breadcrumbs';
import { Building2, Users, DollarSign, Car, Plus, Eye, TrendingUp } from 'lucide-react';
import {
  getParqueaderos,
  getTransaccionesByParqueadero,
  getUsuariosByParqueadero,
  getVehiculosActivosByParqueadero,
} from '@/lib/storage';
import { formatCurrency } from '@/lib/utils';

export default function SuperAdminDashboard() {
  const { user } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (user && user.rol !== 'superadmin') {
      if (user.rol === 'admin') router.push('/admin');
      else if (user.rol === 'portero') router.push('/portero');
    }
  }, [user, router]);

  if (!user || user.rol !== 'superadmin') {
    return null;
  }

  const parqueaderos = getParqueaderos();

  // Calcular estadisticas globales
  const parqueaderosActivos = parqueaderos.filter(p => p.activo).length;

  // Obtener todos los usuarios de todos los parqueaderos
  const todosUsuarios = parqueaderos.flatMap(p => getUsuariosByParqueadero(p.id));
  const totalUsuarios = todosUsuarios.length;

  // Obtener todas las transacciones de todos los parqueaderos
  const todasTransacciones = parqueaderos.flatMap(p => getTransaccionesByParqueadero(p.id));
  const totalTransacciones = todasTransacciones.length;
  const ingresosTotal = todasTransacciones.reduce((sum, t) => sum + t.monto, 0);

  // Calcular total de vehículos activos en todos los parqueaderos
  const totalVehiculosActivos = parqueaderos.reduce((sum, p) => {
    return sum + getVehiculosActivosByParqueadero(p.id).length;
  }, 0);

  return (
    <>
      <SuperAdminNav />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <Breadcrumbs items={[]} />

        <div className="mb-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold bg-gradient-to-r from-[#33d9ff] to-[#a855f7] bg-clip-text text-transparent mb-2">
              Dashboard Global
            </h1>
            <p className="text-[#666666] dark:text-[#b3b3b3]">
              Vista general de la plataforma SaaS
            </p>
          </div>

          <Button onClick={() => router.push('/superadmin/parqueaderos')} variant="primary">
            <Plus className="w-5 h-5 mr-2" />
            Nuevo Parqueadero
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
          <StatCard
            title="Parqueaderos"
            value={parqueaderos.length}
            subtitle={`${parqueaderosActivos} activos`}
            icon={Building2}
            variant="cyan"
          />

          <StatCard
            title="Usuarios"
            value={totalUsuarios}
            subtitle="En la plataforma"
            icon={Users}
            variant="purple"
          />

          <StatCard
            title="Transacciones"
            value={totalTransacciones}
            subtitle="Totales"
            icon={Car}
            variant="blue"
          />

          <StatCard
            title="Ingresos Totales"
            value={formatCurrency(ingresosTotal)}
            subtitle="Procesados"
            icon={DollarSign}
            variant="green"
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
          <Card variant="gradient">
            <CardContent className="p-6">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-gradient-to-br from-[#a855f7]/20 to-[#a855f7]/30 rounded-xl flex items-center justify-center">
                  <Car className="w-6 h-6 text-[#a855f7]" />
                </div>
                <div>
                  <p className="text-sm text-[#666666] dark:text-[#b3b3b3]">Vehículos Activos</p>
                  <p className="text-2xl font-bold text-[#1a1a1a] dark:text-white">
                    {totalVehiculosActivos}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card variant="gradient">
            <CardContent className="p-6">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-gradient-to-br from-[#33d9ff]/20 to-[#33d9ff]/30 rounded-xl flex items-center justify-center">
                  <Users className="w-6 h-6 text-[#33d9ff]" />
                </div>
                <div>
                  <p className="text-sm text-[#666666] dark:text-[#b3b3b3]">Admins</p>
                  <p className="text-2xl font-bold text-[#1a1a1a] dark:text-white">
                    {todosUsuarios.filter(u => u.rol === 'admin').length}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card variant="gradient">
            <CardContent className="p-6">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-gradient-to-br from-[#16a34a]/20 to-[#4ade80]/30 rounded-xl flex items-center justify-center">
                  <TrendingUp className="w-6 h-6 text-[#16a34a] dark:text-[#4ade80]" />
                </div>
                <div>
                  <p className="text-sm text-[#666666] dark:text-[#b3b3b3]">Porteros</p>
                  <p className="text-2xl font-bold text-[#1a1a1a] dark:text-white">
                    {todosUsuarios.filter(u => u.rol === 'portero').length}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <Card variant="glow">
          <CardContent className="p-6">
            <h2 className="text-2xl font-bold bg-gradient-to-r from-[#33d9ff] to-[#a855f7] bg-clip-text text-transparent mb-6">
              Parqueaderos Registrados
            </h2>
            {parqueaderos.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b-2 border-[#e5e5e5] dark:border-[#a855f7]/30 bg-gradient-to-r from-transparent via-[#a855f7]/5 to-transparent">
                      <th className="text-left py-4 px-4 text-sm font-semibold text-[#666666] dark:text-[#a855f7]">
                        Nombre
                      </th>
                      <th className="text-left py-4 px-4 text-sm font-semibold text-[#666666] dark:text-[#a855f7]">
                        Dirección
                      </th>
                      <th className="text-left py-4 px-4 text-sm font-semibold text-[#666666] dark:text-[#a855f7]">
                        Contacto
                      </th>
                      <th className="text-left py-4 px-4 text-sm font-semibold text-[#666666] dark:text-[#a855f7]">
                        Capacidad
                      </th>
                      <th className="text-left py-4 px-4 text-sm font-semibold text-[#666666] dark:text-[#a855f7]">
                        Estado
                      </th>
                      <th className="text-left py-4 px-4 text-sm font-semibold text-[#666666] dark:text-[#a855f7]">
                        Acciones
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {parqueaderos.map((parqueadero) => {
                      const vehiculosActivos = getVehiculosActivosByParqueadero(parqueadero.id).length;
                      const ocupacion = Math.round((vehiculosActivos / parqueadero.capacidad) * 100);

                      return (
                        <tr
                          key={parqueadero.id}
                          className="border-b border-[#e5e5e5]/50 dark:border-[#333333]/50 hover:bg-gradient-to-r hover:from-[#a855f7]/5 hover:via-[#a855f7]/10 hover:to-[#a855f7]/5 dark:hover:shadow-[0_0_20px_rgba(168,85,247,0.1)] transition-all duration-300 group"
                        >
                          <td className="py-4 px-4">
                            <div>
                              <p className="text-sm text-[#1a1a1a] dark:text-white font-medium group-hover:text-[#a855f7] dark:group-hover:text-[#33d9ff] transition-colors">
                                {parqueadero.nombre}
                              </p>
                              <p className="text-xs text-[#666666] dark:text-[#b3b3b3]">
                                ID: {parqueadero.id}
                              </p>
                            </div>
                          </td>
                          <td className="py-4 px-4 text-sm text-[#666666] dark:text-[#b3b3b3]">
                            {parqueadero.direccion}
                          </td>
                          <td className="py-4 px-4">
                            <p className="text-sm text-[#666666] dark:text-[#b3b3b3]">
                              {parqueadero.telefono}
                            </p>
                            <p className="text-xs text-[#666666] dark:text-[#b3b3b3]">
                              {parqueadero.email}
                            </p>
                          </td>
                          <td className="py-4 px-4">
                            <div>
                              <p className="text-sm text-[#666666] dark:text-[#b3b3b3]">
                                {vehiculosActivos}/{parqueadero.capacidad}
                              </p>
                              <p className="text-xs text-[#666666] dark:text-[#b3b3b3]">
                                {ocupacion}% ocupado
                              </p>
                            </div>
                          </td>
                          <td className="py-4 px-4">
                            {parqueadero.activo ? (
                              <Badge variant="success" glow>Activo</Badge>
                            ) : (
                              <Badge variant="error" glow>Inactivo</Badge>
                            )}
                          </td>
                          <td className="py-4 px-4">
                            <Button
                              onClick={() => router.push(`/superadmin/parqueaderos`)}
                              variant="secondary"
                              size="sm"
                            >
                              <Eye className="w-4 h-4" />
                            </Button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="text-center py-12">
                <Building2 className="w-16 h-16 mx-auto text-[#666666] dark:text-[#808080] mb-4 opacity-50" />
                <p className="text-[#666666] dark:text-[#b3b3b3] mb-4">
                  No hay parqueaderos registrados en la plataforma
                </p>
                <Button onClick={() => router.push('/superadmin/parqueaderos')} variant="primary">
                  <Plus className="w-5 h-5 mr-2" />
                  Crear Primer Parqueadero
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </>
  );
}
