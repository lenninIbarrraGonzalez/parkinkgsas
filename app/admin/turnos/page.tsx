'use client';

import { useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useTenant } from '@/hooks/useTenant';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { AdminNav } from '@/components/admin/admin-nav';
import { Breadcrumbs } from '@/components/admin/breadcrumbs';
import { Clock, DollarSign, Car, User, Calendar, ChevronDown, ChevronUp } from 'lucide-react';
import { getTurnosByParqueadero, getTransaccionesByParqueadero } from '@/lib/storage';
import { formatCurrency, formatDateTime, calcularTiempoEstadia } from '@/lib/utils';
import type { Turno } from '@/lib/types';

export default function TurnosAdmin() {
  const { user } = useAuth();
  const { parqueadero } = useTenant();

  const [filtroEstado, setFiltroEstado] = useState<'todos' | 'abiertos' | 'cerrados'>('todos');
  const [turnoExpandido, setTurnoExpandido] = useState<string | null>(null);

  if (!user || !parqueadero) return null;

  const todosTurnos = getTurnosByParqueadero(parqueadero.id).sort(
    (a, b) => new Date(b.fechaInicio).getTime() - new Date(a.fechaInicio).getTime()
  );

  const todasTransacciones = getTransaccionesByParqueadero(parqueadero.id);

  // Filtrar turnos
  let turnosFiltrados = todosTurnos;
  if (filtroEstado === 'abiertos') {
    turnosFiltrados = todosTurnos.filter((t) => t.abierto);
  } else if (filtroEstado === 'cerrados') {
    turnosFiltrados = todosTurnos.filter((t) => !t.abierto);
  }

  const turnosAbiertos = todosTurnos.filter((t) => t.abierto).length;
  const turnosCerrados = todosTurnos.filter((t) => !t.abierto).length;
  const totalRecaudado = todosTurnos.reduce((sum, t) => sum + t.ingresos, 0);

  const getTransaccionesTurno = (turno: Turno) => {
    return todasTransacciones.filter((t) => {
      const fechaTransaccion = new Date(t.fecha);
      const inicioTurno = new Date(turno.fechaInicio);
      const finTurno = turno.fechaCierre ? new Date(turno.fechaCierre) : new Date();

      return (
        t.empleadoId === turno.empleadoId &&
        fechaTransaccion >= inicioTurno &&
        fechaTransaccion <= finTurno
      );
    });
  };

  return (
    <>
      <AdminNav />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <Breadcrumbs items={[{ label: 'Turnos' }]} />

        <div className="mb-6">
          <h1 className="text-3xl font-bold bg-gradient-to-r from-[#33d9ff] to-[#a855f7] bg-clip-text text-transparent mb-2">
            Historial de Turnos
          </h1>
          <p className="text-[#666666] dark:text-[#b3b3b3]">
            Revisa la actividad de todos los empleados
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
          <Card variant="gradient">
            <CardContent className="p-6">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-gradient-to-br from-[#16a34a]/20 to-[#4ade80]/30 rounded-xl flex items-center justify-center">
                  <Clock className="w-6 h-6 text-[#16a34a] dark:text-[#4ade80]" />
                </div>
                <div>
                  <p className="text-sm text-[#666666] dark:text-[#b3b3b3]">Turnos Abiertos</p>
                  <p className="text-2xl font-bold text-[#1a1a1a] dark:text-white">
                    {turnosAbiertos}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card variant="gradient">
            <CardContent className="p-6">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-gradient-to-br from-[#a855f7]/20 to-[#a855f7]/30 rounded-xl flex items-center justify-center">
                  <Calendar className="w-6 h-6 text-[#9333ea] dark:text-[#a855f7]" />
                </div>
                <div>
                  <p className="text-sm text-[#666666] dark:text-[#b3b3b3]">Turnos Cerrados</p>
                  <p className="text-2xl font-bold text-[#1a1a1a] dark:text-white">
                    {turnosCerrados}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card variant="gradient">
            <CardContent className="p-6">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-gradient-to-br from-[#33d9ff]/20 to-[#33d9ff]/30 rounded-xl flex items-center justify-center">
                  <DollarSign className="w-6 h-6 text-[#33d9ff]" />
                </div>
                <div>
                  <p className="text-sm text-[#666666] dark:text-[#b3b3b3]">Total Recaudado</p>
                  <p className="text-2xl font-bold text-[#1a1a1a] dark:text-white">
                    {formatCurrency(totalRecaudado)}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <Card variant="glow" className="mb-6">
          <CardContent className="p-6">
            <div className="flex gap-2">
              <Button
                onClick={() => setFiltroEstado('todos')}
                variant={filtroEstado === 'todos' ? 'primary' : 'secondary'}
                size="sm"
              >
                Todos
              </Button>
              <Button
                onClick={() => setFiltroEstado('abiertos')}
                variant={filtroEstado === 'abiertos' ? 'primary' : 'secondary'}
                size="sm"
              >
                Abiertos
              </Button>
              <Button
                onClick={() => setFiltroEstado('cerrados')}
                variant={filtroEstado === 'cerrados' ? 'primary' : 'secondary'}
                size="sm"
              >
                Cerrados
              </Button>
            </div>
          </CardContent>
        </Card>

        <div className="space-y-4">
          {turnosFiltrados.length > 0 ? (
            turnosFiltrados.map((turno) => {
              const isExpanded = turnoExpandido === turno.id;
              const transaccionesTurno = getTransaccionesTurno(turno);

              return (
                <Card key={turno.id} variant="glow">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-gradient-to-br from-[#a855f7] to-[#33d9ff] rounded-full flex items-center justify-center">
                          <User className="w-6 h-6 text-white" />
                        </div>
                        <div>
                          <h3 className="text-lg font-bold text-[#1a1a1a] dark:text-white">
                            {turno.empleadoNombre}
                          </h3>
                          <p className="text-sm text-[#666666] dark:text-[#b3b3b3]">
                            {formatDateTime(turno.fechaInicio)}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        {turno.abierto ? (
                          <Badge variant="success" glow>Abierto</Badge>
                        ) : (
                          <Badge variant="info" glow>Cerrado</Badge>
                        )}
                        <Button
                          onClick={() => setTurnoExpandido(isExpanded ? null : turno.id)}
                          variant="secondary"
                          size="sm"
                        >
                          {isExpanded ? (
                            <ChevronUp className="w-4 h-4" />
                          ) : (
                            <ChevronDown className="w-4 h-4" />
                          )}
                        </Button>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      <div className="bg-gradient-to-br from-[#fafafa] to-white dark:from-[#212121] dark:to-[#1a1a1a] border border-[#e5e5e5] dark:border-[#333333] rounded-lg p-3">
                        <div className="flex items-center gap-2 text-[#666666] dark:text-[#b3b3b3] mb-1">
                          <Clock className="w-4 h-4" />
                          <span className="text-xs">Duración</span>
                        </div>
                        <p className="font-bold text-[#1a1a1a] dark:text-white">
                          {calcularTiempoEstadia(turno.fechaInicio, turno.fechaCierre)}
                        </p>
                      </div>

                      <div className="bg-gradient-to-br from-[#fafafa] to-white dark:from-[#212121] dark:to-[#1a1a1a] border border-[#e5e5e5] dark:border-[#333333] rounded-lg p-3">
                        <div className="flex items-center gap-2 text-[#666666] dark:text-[#b3b3b3] mb-1">
                          <Car className="w-4 h-4" />
                          <span className="text-xs">Entradas</span>
                        </div>
                        <p className="font-bold text-[#1a1a1a] dark:text-white">
                          {turno.vehiculosEntrada}
                        </p>
                      </div>

                      <div className="bg-gradient-to-br from-[#fafafa] to-white dark:from-[#212121] dark:to-[#1a1a1a] border border-[#e5e5e5] dark:border-[#333333] rounded-lg p-3">
                        <div className="flex items-center gap-2 text-[#666666] dark:text-[#b3b3b3] mb-1">
                          <Car className="w-4 h-4" />
                          <span className="text-xs">Salidas</span>
                        </div>
                        <p className="font-bold text-[#1a1a1a] dark:text-white">
                          {turno.vehiculosSalida}
                        </p>
                      </div>

                      <div className="bg-gradient-to-br from-[#16a34a]/10 to-[#4ade80]/10 border border-[#16a34a]/30 rounded-lg p-3">
                        <div className="flex items-center gap-2 text-[#666666] dark:text-[#b3b3b3] mb-1">
                          <DollarSign className="w-4 h-4" />
                          <span className="text-xs">Recaudado</span>
                        </div>
                        <p className="font-bold text-[#16a34a] dark:text-[#4ade80]">
                          {formatCurrency(turno.ingresos)}
                        </p>
                      </div>
                    </div>

                    {isExpanded && (
                      <div className="mt-6 pt-6 border-t border-[#e5e5e5] dark:border-[#333333]">
                        <h4 className="text-md font-bold text-[#1a1a1a] dark:text-white mb-4">
                          Transacciones del Turno ({transaccionesTurno.length})
                        </h4>

                        {transaccionesTurno.length > 0 ? (
                          <div className="overflow-x-auto">
                            <table className="w-full">
                              <thead>
                                <tr className="border-b border-[#e5e5e5] dark:border-[#333333]">
                                  <th className="text-left py-2 px-3 text-xs font-semibold text-[#666666] dark:text-[#a855f7]">
                                    Fecha/Hora
                                  </th>
                                  <th className="text-left py-2 px-3 text-xs font-semibold text-[#666666] dark:text-[#a855f7]">
                                    Placa
                                  </th>
                                  <th className="text-left py-2 px-3 text-xs font-semibold text-[#666666] dark:text-[#a855f7]">
                                    Tipo
                                  </th>
                                  <th className="text-left py-2 px-3 text-xs font-semibold text-[#666666] dark:text-[#a855f7]">
                                    Monto
                                  </th>
                                </tr>
                              </thead>
                              <tbody>
                                {transaccionesTurno.map((transaccion) => (
                                  <tr
                                    key={transaccion.id}
                                    className="border-b border-[#e5e5e5]/50 dark:border-[#333333]/50"
                                  >
                                    <td className="py-2 px-3 text-xs text-[#666666] dark:text-[#b3b3b3]">
                                      {formatDateTime(transaccion.fecha)}
                                    </td>
                                    <td className="py-2 px-3 text-xs text-[#666666] dark:text-[#b3b3b3] font-mono">
                                      {transaccion.vehiculoPlaca || 'N/A'}
                                    </td>
                                    <td className="py-2 px-3">
                                      <Badge variant={transaccion.tipo === 'salida' ? 'success' : 'info'} className="text-xs capitalize">
                                        {transaccion.tipo}
                                      </Badge>
                                    </td>
                                    <td className="py-2 px-3 text-sm font-bold text-[#16a34a] dark:text-[#4ade80]">
                                      {formatCurrency(transaccion.monto)}
                                    </td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        ) : (
                          <p className="text-sm text-[#666666] dark:text-[#b3b3b3] text-center py-4">
                            No hay transacciones registradas en este turno
                          </p>
                        )}
                      </div>
                    )}
                  </CardContent>
                </Card>
              );
            })
          ) : (
            <Card variant="glow">
              <CardContent className="p-12 text-center">
                <Clock className="w-16 h-16 mx-auto text-[#666666] dark:text-[#808080] mb-4 opacity-50" />
                <p className="text-[#666666] dark:text-[#b3b3b3]">
                  No hay turnos registrados
                </p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </>
  );
}
