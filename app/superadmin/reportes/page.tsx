'use client';

import { useState, useMemo } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { SuperAdminNav } from '@/components/superadmin/superadmin-nav';
import { Breadcrumbs } from '@/components/admin/breadcrumbs';
import { BarChart3, DollarSign, TrendingUp, Building2, Award } from 'lucide-react';
import {
  getParqueaderos,
  getTransaccionesByParqueadero,
  getVehiculosByParqueadero,
  getUsuariosByParqueadero,
} from '@/lib/storage';
import { formatCurrency } from '@/lib/utils';

export default function ReportesConsolidados() {
  const { user } = useAuth();

  const [rangoFechas, setRangoFechas] = useState<'hoy' | 'semana' | 'mes' | 'todo'>('mes');

  // Obtener parqueaderos
  const parqueaderos = getParqueaderos();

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

  // Calcular estadísticas por parqueadero
  const estadisticasPorParqueadero = useMemo(() => {
    return parqueaderos.map(p => {
      const transacciones = getTransaccionesByParqueadero(p.id);
      const transaccionesFiltradas = transacciones.filter((t) => {
        const fecha = new Date(t.fecha);
        return fecha >= fechaInicio;
      });

      const vehiculos = getVehiculosByParqueadero(p.id);
      const vehiculosFiltrados = vehiculos.filter((v) => {
        const fecha = new Date(v.horaEntrada);
        return fecha >= fechaInicio;
      });

      const usuarios = getUsuariosByParqueadero(p.id);

      const ingresos = transaccionesFiltradas.reduce((sum, t) => sum + t.monto, 0);

      return {
        parqueadero: p,
        ingresos,
        transacciones: transaccionesFiltradas.length,
        vehiculos: vehiculosFiltrados.length,
        usuarios: usuarios.length,
        promedioTransaccion: transaccionesFiltradas.length > 0 ? ingresos / transaccionesFiltradas.length : 0,
      };
    });
  }, [parqueaderos, fechaInicio]);

  // Ordenar por ingresos (ranking)
  const rankingPorIngresos = [...estadisticasPorParqueadero].sort((a, b) => b.ingresos - a.ingresos);

  // Estadísticas consolidadas
  const totalIngresos = estadisticasPorParqueadero.reduce((sum, e) => sum + e.ingresos, 0);
  const totalTransacciones = estadisticasPorParqueadero.reduce((sum, e) => sum + e.transacciones, 0);
  const promedioGlobal = totalTransacciones > 0 ? totalIngresos / totalTransacciones : 0;

  // Calcular máximo para gráfica
  const maxIngresos = Math.max(...estadisticasPorParqueadero.map(e => e.ingresos), 1);

  if (!user || user.rol !== 'superadmin') return null;

  return (
    <>
      <SuperAdminNav />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <Breadcrumbs items={[{ label: 'Reportes' }]} />

        <div className="mb-6">
          <h1 className="text-3xl font-bold bg-gradient-to-r from-[#33d9ff] to-[#a855f7] bg-clip-text text-transparent mb-2">
            Reportes Consolidados
          </h1>
          <p className="text-[#666666] dark:text-[#b3b3b3]">
            Estadísticas globales de todos los parqueaderos
          </p>
        </div>

        {/* Selector de Rango */}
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

        {/* Métricas Globales */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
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
                  <TrendingUp className="w-6 h-6 text-[#a855f7]" />
                </div>
                <div>
                  <p className="text-sm text-[#666666] dark:text-[#b3b3b3]">Promedio/Transacción</p>
                  <p className="text-2xl font-bold text-[#1a1a1a] dark:text-white">
                    {formatCurrency(promedioGlobal)}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card variant="gradient">
            <CardContent className="p-6">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-gradient-to-br from-[#f59e0b]/20 to-[#fbbf24]/30 rounded-xl flex items-center justify-center">
                  <Building2 className="w-6 h-6 text-[#f59e0b] dark:text-[#fbbf24]" />
                </div>
                <div>
                  <p className="text-sm text-[#666666] dark:text-[#b3b3b3]">Parqueaderos Activos</p>
                  <p className="text-2xl font-bold text-[#1a1a1a] dark:text-white">
                    {parqueaderos.filter(p => p.activo).length}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Ranking de Parqueaderos */}
        <Card variant="glow" className="mb-6">
          <CardContent className="p-6">
            <h2 className="text-xl font-bold text-[#1a1a1a] dark:text-white mb-6 flex items-center gap-2">
              <Award className="w-5 h-5 text-[#a855f7]" />
              Ranking por Ingresos
            </h2>

            {rankingPorIngresos.length > 0 ? (
              <div className="space-y-3">
                {rankingPorIngresos.map((stat, index) => (
                  <div
                    key={stat.parqueadero.id}
                    className="flex items-center justify-between p-4 bg-gradient-to-br from-[#fafafa] to-white dark:from-[#212121] dark:to-[#1a1a1a] border border-[#e5e5e5] dark:border-[#333333] rounded-lg hover:shadow-lg transition-shadow"
                  >
                    <div className="flex items-center gap-4 flex-1">
                      <div className={`w-12 h-12 rounded-full flex items-center justify-center font-bold text-white ${
                        index === 0 ? 'bg-gradient-to-br from-[#f59e0b] to-[#d97706]' :
                        index === 1 ? 'bg-gradient-to-br from-[#9ca3af] to-[#6b7280]' :
                        index === 2 ? 'bg-gradient-to-br from-[#f97316] to-[#ea580c]' :
                        'bg-gradient-to-br from-[#a855f7] to-[#33d9ff]'
                      }`}>
                        #{index + 1}
                      </div>
                      <div className="flex-1">
                        <p className="font-medium text-[#1a1a1a] dark:text-white">{stat.parqueadero.nombre}</p>
                        <p className="text-sm text-[#666666] dark:text-[#b3b3b3]">
                          {stat.transacciones} transacciones • {stat.vehiculos} vehículos
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-xl font-bold text-[#16a34a] dark:text-[#4ade80]">
                        {formatCurrency(stat.ingresos)}
                      </p>
                      <p className="text-xs text-[#666666] dark:text-[#b3b3b3]">
                        Prom: {formatCurrency(stat.promedioTransaccion)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <Building2 className="w-16 h-16 mx-auto text-[#666666] dark:text-[#808080] mb-4 opacity-50" />
                <p className="text-[#666666] dark:text-[#b3b3b3]">
                  No hay datos disponibles para el rango seleccionado
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Gráfica Comparativa */}
        <Card variant="glow">
          <CardContent className="p-6">
            <h2 className="text-xl font-bold text-[#1a1a1a] dark:text-white mb-6 flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-[#a855f7]" />
              Comparativa de Ingresos por Parqueadero
            </h2>

            {estadisticasPorParqueadero.length > 0 ? (
              <div className="space-y-4">
                {estadisticasPorParqueadero.map((stat) => {
                  const porcentaje = maxIngresos > 0 ? (stat.ingresos / maxIngresos) * 100 : 0;

                  return (
                    <div key={stat.parqueadero.id}>
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <Building2 className="w-4 h-4 text-[#666666] dark:text-[#b3b3b3]" />
                          <span className="text-sm font-medium text-[#1a1a1a] dark:text-white">
                            {stat.parqueadero.nombre}
                          </span>
                          {!stat.parqueadero.activo && (
                            <Badge variant="error" glow>Inactivo</Badge>
                          )}
                        </div>
                        <div className="text-right">
                          <span className="text-sm font-bold text-[#16a34a] dark:text-[#4ade80]">
                            {formatCurrency(stat.ingresos)}
                          </span>
                          <p className="text-xs text-[#666666] dark:text-[#b3b3b3]">
                            {stat.transacciones} tx
                          </p>
                        </div>
                      </div>
                      <div className="w-full h-3 bg-[#e5e5e5] dark:bg-[#333333] rounded-full overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-[#a855f7] to-[#33d9ff] rounded-full transition-all duration-500"
                          style={{ width: `${Math.max(porcentaje, 2)}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="text-center py-12">
                <BarChart3 className="w-16 h-16 mx-auto text-[#666666] dark:text-[#808080] mb-4 opacity-50" />
                <p className="text-[#666666] dark:text-[#b3b3b3]">
                  No hay parqueaderos registrados
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </>
  );
}
