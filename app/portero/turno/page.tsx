'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import { useTenant } from '@/hooks/useTenant';
import { Card, CardContent } from '@/components/ui/card';
import { StatCard } from '@/components/ui/stat-card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { PorteroNav } from '@/components/portero/portero-nav';
import { Breadcrumbs } from '@/components/portero/breadcrumbs';
import { Clock, DollarSign, Car, LogOut, AlertCircle, CheckCircle } from 'lucide-react';
import {
  getTurnoActivoByEmpleado,
  getVehiculosActivosByParqueadero,
  getTransaccionesByParqueadero,
  cerrarTurno,
} from '@/lib/storage';
import { formatCurrency, formatDateTime, calcularTiempoEstadia } from '@/lib/utils';

export default function MiTurno() {
  const { user } = useAuth();
  const { parqueadero } = useTenant();
  const router = useRouter();

  const [mostrarConfirmacion, setMostrarConfirmacion] = useState(false);
  const [loading, setLoading] = useState(false);

  if (!user || !parqueadero) return null;

  const turnoActivo = getTurnoActivoByEmpleado(user.id, parqueadero.id);
  const vehiculosActivos = getVehiculosActivosByParqueadero(parqueadero.id);
  const todasTransacciones = getTransaccionesByParqueadero(parqueadero.id);

  if (!turnoActivo) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Card variant="glow" className="max-w-md">
          <CardContent className="p-8 text-center">
            <AlertCircle className="w-16 h-16 mx-auto text-[#ef4444] dark:text-[#f87171] mb-4" />
            <h2 className="text-2xl font-bold text-[#1a1a1a] dark:text-white mb-2">
              No tienes turno activo
            </h2>
            <p className="text-[#666666] dark:text-[#b3b3b3] mb-6">
              Abre un turno desde el dashboard para empezar a trabajar
            </p>
            <Button onClick={() => router.push('/portero')}>
              Ir al Dashboard
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Filtrar transacciones del turno actual (por fecha y empleado)
  const transaccionesTurno = todasTransacciones.filter((t) => {
    const fechaTransaccion = new Date(t.fecha);
    const inicioTurno = new Date(turnoActivo.fechaInicio);
    const finTurno = turnoActivo.fechaCierre ? new Date(turnoActivo.fechaCierre) : new Date();

    return (
      t.empleadoId === turnoActivo.empleadoId &&
      fechaTransaccion >= inicioTurno &&
      fechaTransaccion <= finTurno
    );
  });

  const handleCerrarTurno = () => {
    setMostrarConfirmacion(true);
  };

  const confirmarCierreTurno = () => {
    setLoading(true);

    try {
      cerrarTurno(turnoActivo.id);

      // Redirigir con mensaje de exito
      router.push('/portero?turno_cerrado=true');
    } catch {
      alert('Error al cerrar el turno');
      setLoading(false);
    }
  };

  if (mostrarConfirmacion) {
    return (
      <>
        <PorteroNav />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <Breadcrumbs items={[{ label: 'Mi Turno' }]} />
          <div className="max-w-2xl mx-auto">
            <Card variant="glow">
              <CardContent className="p-8">
                <div className="text-center mb-6">
                  <CheckCircle className="w-20 h-20 mx-auto text-[#f59e0b] mb-4" />
                  <h2 className="text-3xl font-bold text-[#1a1a1a] dark:text-white mb-2">
                    Confirmar Cierre de Turno
                  </h2>
                  <p className="text-[#666666] dark:text-[#b3b3b3]">
                    Verifica que toda la informacion sea correcta
                  </p>
                </div>

            <div className="bg-gradient-to-br from-[#fafafa] to-white dark:from-[#212121] dark:to-[#1a1a1a] border-2 border-[#a855f7]/30 rounded-2xl p-8 mb-6">
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <p className="text-sm text-[#666666] dark:text-[#808080] mb-1">Inicio del Turno</p>
                  <p className="font-bold text-[#1a1a1a] dark:text-white">
                    {formatDateTime(turnoActivo.fechaInicio)}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-[#666666] dark:text-[#808080] mb-1">Duracion</p>
                  <p className="font-bold text-[#1a1a1a] dark:text-white">
                    {calcularTiempoEstadia(turnoActivo.fechaInicio, null)}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-[#666666] dark:text-[#808080] mb-1">Vehiculos Entrada</p>
                  <p className="font-bold text-[#1a1a1a] dark:text-white">
                    {turnoActivo.vehiculosEntrada}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-[#666666] dark:text-[#808080] mb-1">Vehiculos Salida</p>
                  <p className="font-bold text-[#1a1a1a] dark:text-white">
                    {turnoActivo.vehiculosSalida}
                  </p>
                </div>
                <div className="col-span-2">
                  <p className="text-sm text-[#666666] dark:text-[#808080] mb-1">Total Recaudado</p>
                  <p className="text-3xl font-bold bg-gradient-to-r from-[#16a34a] to-[#4ade80] bg-clip-text text-transparent">
                    {formatCurrency(turnoActivo.ingresos)}
                  </p>
                </div>
              </div>
            </div>

            {vehiculosActivos.length > 0 && (
              <div className="mb-6 p-6 bg-[#33d9ff]/10 dark:bg-[#33d9ff]/20 border-2 border-[#33d9ff]/30 rounded-xl">
                <h3 className="text-lg font-bold text-[#1a1a1a] dark:text-white mb-3 flex items-center gap-2">
                  <AlertCircle className="w-5 h-5 text-[#33d9ff]" />
                  Vehiculos que quedan dentro ({vehiculosActivos.length})
                </h3>
                <p className="text-sm text-[#666666] dark:text-[#b3b3b3] mb-4">
                  Estos vehiculos quedaran a cargo del siguiente turno:
                </p>
                <div className="space-y-2 max-h-40 overflow-y-auto">
                  {vehiculosActivos.map((vehiculo) => (
                    <div
                      key={vehiculo.id}
                      className="flex items-center justify-between p-3 bg-white dark:bg-[#1a1a1a] rounded-lg"
                    >
                      <div>
                        <p className="font-medium text-[#1a1a1a] dark:text-white font-mono">
                          {vehiculo.placa || vehiculo.descripcion}
                        </p>
                        <p className="text-xs text-[#666666] dark:text-[#b3b3b3]">
                          Ticket: {vehiculo.ticketId} - {vehiculo.categoria}
                        </p>
                      </div>
                      <p className="text-sm text-[#666666] dark:text-[#b3b3b3]">
                        {calcularTiempoEstadia(vehiculo.horaEntrada, null)}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="flex gap-4">
              <Button
                onClick={() => setMostrarConfirmacion(false)}
                variant="secondary"
                className="flex-1"
              >
                Cancelar
              </Button>
              <Button
                onClick={confirmarCierreTurno}
                disabled={loading}
                variant="danger"
                className="flex-1"
              >
                {loading ? 'Cerrando...' : 'Confirmar Cierre'}
              </Button>
            </div>
          </CardContent>
        </Card>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <PorteroNav />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <Breadcrumbs items={[{ label: 'Mi Turno' }]} />
        <div className="max-w-6xl mx-auto">
          <div className="mb-6 flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold bg-gradient-to-r from-[#33d9ff] to-[#a855f7] bg-clip-text text-transparent mb-2">
                Mi Turno
              </h1>
              <p className="text-[#666666] dark:text-[#b3b3b3]">
                Detalles de tu turno actual
              </p>
            </div>
        <Button
          onClick={handleCerrarTurno}
          variant="danger"
        >
          <LogOut className="w-5 h-5 mr-2" />
          Cerrar Turno
        </Button>
      </div>

      {vehiculosActivos.length > 0 && (
        <div className="mb-6 p-4 bg-[#33d9ff]/10 dark:bg-[#33d9ff]/20 border border-[#33d9ff]/30 rounded-lg">
          <p className="text-[#33d9ff] dark:text-[#33d9ff] text-sm">
            <AlertCircle className="inline w-4 h-4 mr-2" />
            Hay {vehiculosActivos.length} vehiculo(s) dentro del parqueadero que quedaran a cargo del siguiente turno
          </p>
        </div>
      )}

      <Card variant="glow" className="mb-6">
        <CardContent className="p-6">
          <h3 className="text-xl font-bold text-[#1a1a1a] dark:text-white mb-4">
            Informacion del Turno
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-[#666666] dark:text-[#b3b3b3] mb-2">
                <Clock className="inline w-4 h-4 mr-1" />
                Inicio del Turno
              </p>
              <p className="text-lg font-bold text-[#1a1a1a] dark:text-white">
                {formatDateTime(turnoActivo.fechaInicio)}
              </p>
            </div>
            <div>
              <p className="text-sm text-[#666666] dark:text-[#b3b3b3] mb-2">
                <Clock className="inline w-4 h-4 mr-1" />
                Duracion
              </p>
              <p className="text-lg font-bold text-[#1a1a1a] dark:text-white">
                {calcularTiempoEstadia(turnoActivo.fechaInicio, null)}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
        <StatCard
          title="Vehiculos Entrada"
          value={turnoActivo.vehiculosEntrada}
          subtitle="Total ingresados"
          icon={Car}
          variant="cyan"
        />

        <StatCard
          title="Vehiculos Salida"
          value={turnoActivo.vehiculosSalida}
          subtitle="Total egresados"
          icon={Car}
          variant="purple"
        />

        <StatCard
          title="Total Recaudado"
          value={formatCurrency(turnoActivo.ingresos)}
          subtitle={`${transaccionesTurno.length} transacciones`}
          icon={DollarSign}
          variant="green"
        />
      </div>

      <Card variant="glow">
        <CardContent className="p-6">
          <h2 className="text-xl font-bold text-[#1a1a1a] dark:text-white mb-4">
            Transacciones del Turno
          </h2>

          {transaccionesTurno.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b-2 border-[#e5e5e5] dark:border-[#a855f7]/30 bg-gradient-to-r from-transparent via-[#a855f7]/5 to-transparent">
                    <th className="text-left py-4 px-4 text-sm font-semibold text-[#666666] dark:text-[#a855f7]">
                      Fecha/Hora
                    </th>
                    <th className="text-left py-4 px-4 text-sm font-semibold text-[#666666] dark:text-[#a855f7]">
                      Placa
                    </th>
                    <th className="text-left py-4 px-4 text-sm font-semibold text-[#666666] dark:text-[#a855f7]">
                      Tipo
                    </th>
                    <th className="text-left py-4 px-4 text-sm font-semibold text-[#666666] dark:text-[#a855f7]">
                      Monto
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {transaccionesTurno.map((transaccion) => (
                    <tr
                      key={transaccion.id}
                      className="border-b border-[#e5e5e5]/50 dark:border-[#333333]/50 hover:bg-gradient-to-r hover:from-[#a855f7]/5 hover:via-[#a855f7]/10 hover:to-[#a855f7]/5 transition-all duration-300"
                    >
                      <td className="py-4 px-4 text-sm text-[#666666] dark:text-[#b3b3b3]">
                        {formatDateTime(transaccion.fecha)}
                      </td>
                      <td className="py-4 px-4 text-sm text-[#666666] dark:text-[#b3b3b3] font-mono">
                        {transaccion.vehiculoPlaca || 'N/A'}
                      </td>
                      <td className="py-4 px-4">
                        <Badge variant={transaccion.tipo === 'salida' ? 'success' : 'info'} className="capitalize">
                          {transaccion.tipo}
                        </Badge>
                      </td>
                      <td className="py-4 px-4 font-bold text-[#16a34a] dark:text-[#4ade80]">
                        {formatCurrency(transaccion.monto)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="text-center py-12">
              <DollarSign className="w-16 h-16 mx-auto text-[#666666] dark:text-[#808080] mb-4 opacity-50" />
              <p className="text-[#666666] dark:text-[#b3b3b3]">
                No hay transacciones registradas en este turno
              </p>
            </div>
          )}
        </CardContent>
      </Card>
        </div>
      </div>
    </>
  );
}
