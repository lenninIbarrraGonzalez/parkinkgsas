'use client';

import { useState, useMemo } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useTenant } from '@/hooks/useTenant';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { AdminNav } from '@/components/admin/admin-nav';
import { Breadcrumbs } from '@/components/admin/breadcrumbs';
import {
  BarChart3,
  DollarSign,
  TrendingUp,
  Users,
  Car,
  Calendar,
  Download
} from 'lucide-react';
import {
  getTransaccionesByParqueadero,
  getVehiculosByParqueadero,
} from '@/lib/storage';
import { formatCurrency } from '@/lib/utils';
import type { CategoriaVehiculo } from '@/lib/types';

export default function Reportes() {
  const { user } = useAuth();
  const { parqueadero } = useTenant();

  const [rangoFechas, setRangoFechas] = useState<'hoy' | 'semana' | 'mes' | 'todo'>('hoy');

  // Calcular rango de fechas
  const getFechaInicio = () => {
    const now = new Date();
    switch (rangoFechas) {
      case 'hoy':
        const hoy = new Date();
        hoy.setHours(0, 0, 0, 0);
        return hoy;
      case 'semana':
        const semana = new Date();
        semana.setDate(now.getDate() - 7);
        return semana;
      case 'mes':
        const mes = new Date();
        mes.setDate(now.getDate() - 30);
        return mes;
      default:
        return new Date(0); // Todo el tiempo
    }
  };

  const fechaInicio = getFechaInicio();

  // Get data (will be empty arrays if parqueadero is null)
  const todasTransacciones = parqueadero ? getTransaccionesByParqueadero(parqueadero.id) : [];

  // Filtrar transacciones por rango
  const transaccionesFiltradas = todasTransacciones.filter((t) => {
    const fecha = new Date(t.fecha);
    return fecha >= fechaInicio;
  });

  // Métricas generales
  const totalIngresos = transaccionesFiltradas.reduce((sum, t) => sum + t.monto, 0);
  const totalTransacciones = transaccionesFiltradas.length;
  const promedioTransaccion = totalTransacciones > 0 ? totalIngresos / totalTransacciones : 0;

  // Vehículos por categoría
  const vehiculosPorCategoria = useMemo(() => {
    const categorias: Record<CategoriaVehiculo, number> = {
      carro: 0,
      moto: 0,
      bicicleta: 0,
      otros: 0,
    };

    if (!parqueadero) return categorias;

    const todosVehiculos = getVehiculosByParqueadero(parqueadero.id);
    const vehiculosFiltrados = todosVehiculos.filter((v) => {
      const fecha = new Date(v.horaEntrada);
      return fecha >= fechaInicio;
    });

    vehiculosFiltrados.forEach((v) => {
      categorias[v.categoria]++;
    });

    return categorias;
  }, [parqueadero, fechaInicio]);

  const totalVehiculos = Object.values(vehiculosPorCategoria).reduce((sum, count) => sum + count, 0);

  // Ingresos por empleado
  const ingresosPorEmpleado = useMemo(() => {
    const ingresos: Record<string, { nombre: string; total: number; transacciones: number }> = {};

    transaccionesFiltradas.forEach((t) => {
      if (!ingresos[t.empleadoId]) {
        ingresos[t.empleadoId] = {
          nombre: t.empleadoNombre,
          total: 0,
          transacciones: 0,
        };
      }
      ingresos[t.empleadoId].total += t.monto;
      ingresos[t.empleadoId].transacciones++;
    });

    return Object.entries(ingresos)
      .map(([id, data]) => ({ id, ...data }))
      .sort((a, b) => b.total - a.total);
  }, [transaccionesFiltradas]);

  // Ingresos por día de la semana
  const ingresosPorDiaSemana = useMemo(() => {
    const dias = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
    const ingresos = new Array(7).fill(0);
    const contadores = new Array(7).fill(0);

    transaccionesFiltradas.forEach((t) => {
      const fecha = new Date(t.fecha);
      const dia = fecha.getDay();
      ingresos[dia] += t.monto;
      contadores[dia]++;
    });

    return dias.map((nombre, index) => ({
      dia: nombre,
      ingresos: ingresos[index],
      transacciones: contadores[index],
      promedio: contadores[index] > 0 ? ingresos[index] / contadores[index] : 0,
    }));
  }, [transaccionesFiltradas]);

  const diaMasRentable = ingresosPorDiaSemana.reduce((max, dia) =>
    dia.ingresos > max.ingresos ? dia : max
  , ingresosPorDiaSemana[0]);

  // Datos para la gráfica según el rango seleccionado
  const datosGrafica = useMemo(() => {
    if (rangoFechas === 'hoy') {
      // Ingresos por hora del día
      const ingresosPorHora = new Array(24).fill(0);
      const contadoresPorHora = new Array(24).fill(0);

      transaccionesFiltradas.forEach((t) => {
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
    } else {
      // Ingresos por día para semana/mes/todo
      const dias: Record<string, { ingresos: number; transacciones: number }> = {};

      transaccionesFiltradas.forEach((t) => {
        const fecha = new Date(t.fecha);
        const diaKey = fecha.toISOString().split('T')[0]; // YYYY-MM-DD

        if (!dias[diaKey]) {
          dias[diaKey] = { ingresos: 0, transacciones: 0 };
        }
        dias[diaKey].ingresos += t.monto;
        dias[diaKey].transacciones++;
      });

      return Object.entries(dias)
        .map(([fecha, data]) => ({
          label: new Date(fecha).toLocaleDateString('es-CO', { day: '2-digit', month: '2-digit' }),
          ingresos: data.ingresos,
          transacciones: data.transacciones,
        }))
        .sort((a, b) => a.label.localeCompare(b.label))
        .slice(-30); // Mostrar máximo últimos 30 días
    }
  }, [transaccionesFiltradas, rangoFechas]);

  const maxIngresos = Math.max(...datosGrafica.map((d) => d.ingresos), 1);

  if (!user || !parqueadero) return null;

  return (
    <>
      <AdminNav />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <Breadcrumbs items={[{ label: 'Reportes' }]} />

        <div className="mb-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold bg-gradient-to-r from-[#33d9ff] to-[#a855f7] bg-clip-text text-transparent mb-2">
              Reportes y Estadísticas
            </h1>
            <p className="text-[#666666] dark:text-[#b3b3b3]">
              Analiza el rendimiento de tu parqueadero
            </p>
          </div>

          <Button variant="secondary">
            <Download className="w-5 h-5 mr-2" />
            Exportar (Próximamente)
          </Button>
        </div>

        <Card variant="glow" className="mb-6">
          <CardContent className="p-6">
            <div className="flex flex-wrap gap-2">
              <Button
                onClick={() => setRangoFechas('hoy')}
                variant={rangoFechas === 'hoy' ? 'primary' : 'secondary'}
                size="sm"
              >
                Hoy
              </Button>
              <Button
                onClick={() => setRangoFechas('semana')}
                variant={rangoFechas === 'semana' ? 'primary' : 'secondary'}
                size="sm"
              >
                Última Semana
              </Button>
              <Button
                onClick={() => setRangoFechas('mes')}
                variant={rangoFechas === 'mes' ? 'primary' : 'secondary'}
                size="sm"
              >
                Último Mes
              </Button>
              <Button
                onClick={() => setRangoFechas('todo')}
                variant={rangoFechas === 'todo' ? 'primary' : 'secondary'}
                size="sm"
              >
                Todo el Tiempo
              </Button>
            </div>
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
          <Card variant="gradient">
            <CardContent className="p-6">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-gradient-to-br from-[#16a34a]/20 to-[#4ade80]/30 rounded-xl flex items-center justify-center">
                  <DollarSign className="w-6 h-6 text-[#16a34a] dark:text-[#4ade80]" />
                </div>
                <div>
                  <p className="text-sm text-[#666666] dark:text-[#b3b3b3]">Ingresos Totales</p>
                  <p className="text-2xl font-bold text-[#1a1a1a] dark:text-white">
                    {formatCurrency(totalIngresos)}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card variant="gradient">
            <CardContent className="p-6">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-gradient-to-br from-[#33d9ff]/20 to-[#33d9ff]/30 rounded-xl flex items-center justify-center">
                  <BarChart3 className="w-6 h-6 text-[#33d9ff]" />
                </div>
                <div>
                  <p className="text-sm text-[#666666] dark:text-[#b3b3b3]">Transacciones</p>
                  <p className="text-2xl font-bold text-[#1a1a1a] dark:text-white">
                    {totalTransacciones}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card variant="gradient">
            <CardContent className="p-6">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-gradient-to-br from-[#a855f7]/20 to-[#a855f7]/30 rounded-xl flex items-center justify-center">
                  <TrendingUp className="w-6 h-6 text-[#9333ea] dark:text-[#a855f7]" />
                </div>
                <div>
                  <p className="text-sm text-[#666666] dark:text-[#b3b3b3]">Promedio/Transacción</p>
                  <p className="text-2xl font-bold text-[#1a1a1a] dark:text-white">
                    {formatCurrency(promedioTransaccion)}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          <Card variant="glow">
            <CardContent className="p-6">
              <h2 className="text-xl font-bold text-[#1a1a1a] dark:text-white mb-6 flex items-center gap-2">
                <Car className="w-5 h-5 text-[#a855f7]" />
                Vehículos por Categoría
              </h2>

              <div className="space-y-4">
                {Object.entries(vehiculosPorCategoria).map(([categoria, cantidad]) => {
                  const porcentaje = totalVehiculos > 0 ? (cantidad / totalVehiculos) * 100 : 0;

                  return (
                    <div key={categoria}>
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <Badge variant="cyan" className="capitalize">{categoria}</Badge>
                          <span className="text-sm text-[#666666] dark:text-[#b3b3b3]">
                            {cantidad} vehículos
                          </span>
                        </div>
                        <span className="text-sm font-bold text-[#1a1a1a] dark:text-white">
                          {porcentaje.toFixed(1)}%
                        </span>
                      </div>
                      <div className="w-full h-2 bg-[#e5e5e5] dark:bg-[#333333] rounded-full overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-[#33d9ff] to-[#a855f7] rounded-full transition-all duration-500"
                          style={{ width: `${porcentaje}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>

          <Card variant="glow">
            <CardContent className="p-6">
              <h2 className="text-xl font-bold text-[#1a1a1a] dark:text-white mb-6 flex items-center gap-2">
                <Users className="w-5 h-5 text-[#a855f7]" />
                Top Empleados
              </h2>

              <div className="space-y-3">
                {ingresosPorEmpleado.slice(0, 5).map((emp, index) => (
                  <div
                    key={emp.id}
                    className="flex items-center justify-between p-3 bg-gradient-to-br from-[#fafafa] to-white dark:from-[#212121] dark:to-[#1a1a1a] border border-[#e5e5e5] dark:border-[#333333] rounded-lg"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-gradient-to-br from-[#a855f7] to-[#33d9ff] rounded-full flex items-center justify-center">
                        <span className="text-white text-sm font-bold">
                          {index + 1}
                        </span>
                      </div>
                      <div>
                        <p className="font-medium text-[#1a1a1a] dark:text-white">
                          {emp.nombre}
                        </p>
                        <p className="text-xs text-[#666666] dark:text-[#b3b3b3]">
                          {emp.transacciones} transacciones
                        </p>
                      </div>
                    </div>
                    <p className="font-bold text-[#16a34a] dark:text-[#4ade80]">
                      {formatCurrency(emp.total)}
                    </p>
                  </div>
                ))}

                {ingresosPorEmpleado.length === 0 && (
                  <div className="text-center py-8">
                    <p className="text-[#666666] dark:text-[#b3b3b3]">
                      No hay datos de empleados disponibles
                    </p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        <Card variant="glow" className="mb-6">
          <CardContent className="p-6">
            <h2 className="text-xl font-bold text-[#1a1a1a] dark:text-white mb-6 flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-[#a855f7]" />
              {rangoFechas === 'hoy' ? 'Ingresos por Hora del Día' : 'Ingresos por Día'}
            </h2>

            {datosGrafica.length > 0 ? (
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
                    {rangoFechas === 'hoy'
                      ? 'Pasa el cursor sobre las barras para ver los detalles de cada hora'
                      : 'Pasa el cursor sobre las barras para ver los detalles de cada día'}
                  </p>
                </div>
              </div>
            ) : (
              <div className="text-center py-12">
                <BarChart3 className="w-16 h-16 mx-auto text-[#666666] dark:text-[#808080] mb-4 opacity-50" />
                <p className="text-[#666666] dark:text-[#b3b3b3]">
                  No hay datos disponibles para el rango seleccionado
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        <Card variant="glow">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-[#1a1a1a] dark:text-white flex items-center gap-2">
                <Calendar className="w-5 h-5 text-[#a855f7]" />
                Rendimiento por Día de la Semana
              </h2>
              {diaMasRentable && (
                <Badge variant="success" glow>
                  Mejor día: {diaMasRentable.dia}
                </Badge>
              )}
            </div>

            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b-2 border-[#e5e5e5] dark:border-[#a855f7]/30 bg-gradient-to-r from-transparent via-[#a855f7]/5 to-transparent">
                    <th className="text-left py-4 px-4 text-sm font-semibold text-[#666666] dark:text-[#a855f7]">
                      Día
                    </th>
                    <th className="text-left py-4 px-4 text-sm font-semibold text-[#666666] dark:text-[#a855f7]">
                      Transacciones
                    </th>
                    <th className="text-left py-4 px-4 text-sm font-semibold text-[#666666] dark:text-[#a855f7]">
                      Ingresos Totales
                    </th>
                    <th className="text-left py-4 px-4 text-sm font-semibold text-[#666666] dark:text-[#a855f7]">
                      Promedio
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {ingresosPorDiaSemana.map((dia) => (
                    <tr
                      key={dia.dia}
                      className="border-b border-[#e5e5e5]/50 dark:border-[#333333]/50 hover:bg-gradient-to-r hover:from-[#a855f7]/5 hover:via-[#a855f7]/10 hover:to-[#a855f7]/5 transition-all duration-300"
                    >
                      <td className="py-4 px-4 font-medium text-[#1a1a1a] dark:text-white">
                        {dia.dia}
                      </td>
                      <td className="py-4 px-4 text-[#666666] dark:text-[#b3b3b3]">
                        {dia.transacciones}
                      </td>
                      <td className="py-4 px-4 font-bold text-[#16a34a] dark:text-[#4ade80]">
                        {formatCurrency(dia.ingresos)}
                      </td>
                      <td className="py-4 px-4 text-[#666666] dark:text-[#b3b3b3]">
                        {formatCurrency(dia.promedio)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </div>
    </>
  );
}
