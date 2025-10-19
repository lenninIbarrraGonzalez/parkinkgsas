'use client';

import { useEffect, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import { useTenant } from '@/hooks/useTenant';
import { Card, CardContent } from '@/components/ui/card';
import { StatCard } from '@/components/ui/stat-card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { AdminNav } from '@/components/admin/admin-nav';
import { Car, DollarSign, Users, TrendingUp, UserPlus, Calendar, BarChart3 } from 'lucide-react';
import {
  getVehiculosActivosByParqueadero,
  getTransaccionesByParqueadero,
  getUsuariosByParqueadero,
} from '@/lib/storage';
import { formatCurrency, calcularCapacidad } from '@/lib/utils';

export default function AdminDashboard() {
  const { user } = useAuth();
  const { parqueadero } = useTenant();
  const router = useRouter();

  useEffect(() => {
    if (!user) {
      router.push('/');
      return;
    }
    if (user.rol !== 'admin') {
      if (user.rol === 'superadmin') router.push('/superadmin');
      else if (user.rol === 'portero') router.push('/portero');
    }
  }, [user, router]);

  // Obtener datos (antes del early return para evitar errores de hooks)
  const vehiculosActivos = parqueadero ? getVehiculosActivosByParqueadero(parqueadero.id) : [];
  const transacciones = parqueadero ? getTransaccionesByParqueadero(parqueadero.id) : [];
  const empleados = parqueadero
    ? getUsuariosByParqueadero(parqueadero.id).filter(u => u.rol === 'portero')
    : [];

  const hoy = new Date();
  hoy.setHours(0, 0, 0, 0);
  const transaccionesHoy = transacciones.filter((t) => {
    const fechaTransaccion = new Date(t.fecha);
    fechaTransaccion.setHours(0, 0, 0, 0);
    return fechaTransaccion.getTime() === hoy.getTime();
  });
  const ingresosHoy = transaccionesHoy.reduce((sum, t) => sum + t.monto, 0);

  const capacidadInfo = parqueadero
    ? calcularCapacidad(parqueadero.capacidad, vehiculosActivos.length)
    : { porcentajeOcupacion: 0, disponibles: 0, ocupados: 0, capacidadMaxima: 0, hayEspacio: true };

  // Datos para la gráfica de ingresos por hora
  const datosGrafica = useMemo(() => {
    const ingresosPorHora = new Array(24).fill(0);
    const contadoresPorHora = new Array(24).fill(0);

    transaccionesHoy.forEach((t) => {
      const fecha = new Date(t.fecha);
      const hora = fecha.getHours();
      ingresosPorHora[hora] += t.monto;
      contadoresPorHora[hora]++;
    });

    return ingresosPorHora.map((ingresos, hora) => ({
      label: `${hora}:00`,
      ingresos,
      transacciones: contadoresPorHora[hora],
    }));
  }, [transaccionesHoy]);

  const maxIngresos = Math.max(...datosGrafica.map((d) => d.ingresos), 1);

  if (!user || user.rol !== 'admin' || !parqueadero) {
    return null;
  }

  return (
    <>
      <AdminNav />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="mb-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold bg-gradient-to-r from-[#33d9ff] to-[#a855f7] bg-clip-text text-transparent mb-2">
              Dashboard Administrativo
            </h1>
            <p className="text-[#666666] dark:text-[#b3b3b3]">
              Vista general de tu parqueadero
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <Button onClick={() => router.push('/admin/empleados')} variant="primary" size="sm">
              <UserPlus className="w-4 h-4 mr-2" />
              Nuevo Empleado
            </Button>
            <Button onClick={() => router.push('/admin/mensualidades')} variant="secondary" size="sm">
              <Calendar className="w-4 h-4 mr-2" />
              Mensualidad
            </Button>
            <Button onClick={() => router.push('/admin/reportes')} variant="secondary" size="sm">
              <BarChart3 className="w-4 h-4 mr-2" />
              Reportes
            </Button>
          </div>
        </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Ingresos Hoy"
          value={formatCurrency(ingresosHoy)}
          subtitle={`${transaccionesHoy.length} transacciones`}
          icon={DollarSign}
          variant="green"
        />

        <StatCard
          title="Vehiculos Activos"
          value={vehiculosActivos.length}
          subtitle="En el parqueadero"
          icon={Car}
          variant="cyan"
        />

        <StatCard
          title="Ocupacion"
          value={`${capacidadInfo.porcentajeOcupacion}%`}
          subtitle={`${capacidadInfo.disponibles} disponibles`}
          icon={TrendingUp}
          variant="purple"
        />

        <StatCard
          title="Empleados"
          value={empleados.length}
          subtitle="Porteros activos"
          icon={Users}
          variant="blue"
        />
      </div>

      <Card variant="glow">
        <CardContent className="p-6">
          <h2 className="text-2xl font-bold bg-gradient-to-r from-[#33d9ff] to-[#a855f7] bg-clip-text text-transparent mb-6">
            Vehiculos en el Parqueadero
          </h2>
          {vehiculosActivos.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b-2 border-[#e5e5e5] dark:border-[#a855f7]/30 bg-gradient-to-r from-transparent via-[#a855f7]/5 to-transparent">
                    <th className="text-left py-4 px-4 text-sm font-semibold text-[#666666] dark:text-[#a855f7]">
                      Placa/Descripcion
                    </th>
                    <th className="text-left py-4 px-4 text-sm font-semibold text-[#666666] dark:text-[#a855f7]">
                      Categoria
                    </th>
                    <th className="text-left py-4 px-4 text-sm font-semibold text-[#666666] dark:text-[#a855f7]">
                      Hora Entrada
                    </th>
                    <th className="text-left py-4 px-4 text-sm font-semibold text-[#666666] dark:text-[#a855f7]">
                      Ticket
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {vehiculosActivos.map((vehiculo) => (
                    <tr
                      key={vehiculo.id}
                      className="border-b border-[#e5e5e5]/50 dark:border-[#333333]/50 hover:bg-gradient-to-r hover:from-[#a855f7]/5 hover:via-[#a855f7]/10 hover:to-[#a855f7]/5 dark:hover:shadow-[0_0_20px_rgba(168,85,247,0.1)] transition-all duration-300 group"
                    >
                      <td className="py-4 px-4 text-sm text-[#1a1a1a] dark:text-white font-medium group-hover:text-[#a855f7] dark:group-hover:text-[#33d9ff] transition-colors">
                        {vehiculo.placa || vehiculo.descripcion}
                      </td>
                      <td className="py-4 px-4">
                        <Badge variant="cyan" glow className="capitalize">
                          {vehiculo.categoria}
                        </Badge>
                      </td>
                      <td className="py-4 px-4 text-sm text-[#666666] dark:text-[#b3b3b3]">
                        {new Date(vehiculo.horaEntrada).toLocaleTimeString('es-CO', {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </td>
                      <td className="py-4 px-4 text-sm text-[#666666] dark:text-[#b3b3b3] font-mono">
                        {vehiculo.ticketId}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="text-center py-12">
              <Car className="w-16 h-16 mx-auto text-[#666666] dark:text-[#808080] mb-4 opacity-50" />
              <p className="text-[#666666] dark:text-[#b3b3b3]">
                No hay vehiculos en el parqueadero actualmente
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      <Card variant="glow">
        <CardContent className="p-6">
          <h2 className="text-2xl font-bold bg-gradient-to-r from-[#33d9ff] to-[#a855f7] bg-clip-text text-transparent mb-6">
            Ingresos de Hoy por Hora
          </h2>

          {datosGrafica.some(d => d.ingresos > 0) ? (
            <div className="space-y-3">
              <div className="flex items-end justify-between gap-1 h-64">
                {datosGrafica.map((dato, index) => {
                  const altura = (dato.ingresos / maxIngresos) * 100;
                  const tieneData = dato.ingresos > 0;

                  return (
                    <div key={index} className="flex-1 flex flex-col items-center gap-2 group">
                      <div className="relative w-full flex items-end justify-center" style={{ height: '100%' }}>
                        {tieneData && (
                          <div className="absolute -top-8 bg-[#1a1a1a] dark:bg-white text-white dark:text-[#1a1a1a] px-2 py-1 rounded text-xs font-bold opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-10">
                            {formatCurrency(dato.ingresos)}
                            <br />
                            {dato.transacciones} tx
                          </div>
                        )}
                        <div
                          className={`w-full rounded-t-lg transition-all duration-500 ${
                            tieneData
                              ? 'bg-gradient-to-t from-[#a855f7] to-[#33d9ff] hover:from-[#9333ea] hover:to-[#22c7f0] shadow-lg hover:shadow-[0_0_20px_rgba(168,85,247,0.5)]'
                              : 'bg-[#e5e5e5] dark:bg-[#333333]'
                          }`}
                          style={{
                            height: tieneData ? `${Math.max(altura, 5)}%` : '2%',
                          }}
                        />
                      </div>
                      <span className="text-xs text-[#666666] dark:text-[#b3b3b3] font-medium transform -rotate-45 origin-top-left mt-2">
                        {dato.label}
                      </span>
                    </div>
                  );
                })}
              </div>

              <div className="pt-4 border-t border-[#e5e5e5] dark:border-[#333333]">
                <p className="text-sm text-[#666666] dark:text-[#b3b3b3] text-center">
                  Pasa el cursor sobre las barras para ver los detalles de cada hora
                </p>
              </div>
            </div>
          ) : (
            <div className="h-64 flex items-center justify-center">
              <div className="text-center">
                <BarChart3 className="w-16 h-16 mx-auto text-[#666666] dark:text-[#808080] mb-4 opacity-50" />
                <p className="text-[#666666] dark:text-[#b3b3b3] mb-2">
                  No hay transacciones registradas hoy
                </p>
                <p className="text-sm text-[#666666] dark:text-[#b3b3b3]">
                  Los ingresos aparecerán aquí cuando se realicen cobros
                </p>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
      </div>
    </>
  );
}
