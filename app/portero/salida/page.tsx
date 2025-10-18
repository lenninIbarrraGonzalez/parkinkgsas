'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import { useTenant } from '@/hooks/useTenant';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { PorteroNav } from '@/components/portero/portero-nav';
import { Breadcrumbs } from '@/components/portero/breadcrumbs';
import { Search, CheckCircle, AlertCircle, DollarSign, Clock } from 'lucide-react';
import {
  getVehiculoByTicket,
  getVehiculoByPlaca,
  getTarifaByCategoria,
  getMensualidadActivaByPlaca,
  registrarSalidaVehiculo,
  addTransaccion,
  getTurnoActivoByEmpleado,
  updateTurno,
} from '@/lib/storage';
import { formatCurrency, formatDateTime, calcularTiempoEstadia, calculateTarifa, normalizarPlaca } from '@/lib/utils';
import type { Vehiculo, Tarifa } from '@/lib/types';

export default function RegistrarSalida() {
  const { user } = useAuth();
  const { parqueadero } = useTenant();
  const router = useRouter();

  const [busqueda, setBusqueda] = useState('');
  const [vehiculo, setVehiculo] = useState<Vehiculo | null>(null);
  const [tarifa, setTarifa] = useState<Tarifa | null>(null);
  const [montoTotal, setMontoTotal] = useState(0);
  const [esMensualidad, setEsMensualidad] = useState(false);
  const [transaccionCompletada, setTransaccionCompletada] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (!user || !parqueadero) return null;

  const turnoActivo = getTurnoActivoByEmpleado(user.id, parqueadero.id);

  if (!turnoActivo) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Card variant="glow" className="max-w-md">
          <CardContent className="p-8 text-center">
            <AlertCircle className="w-16 h-16 mx-auto text-[#ef4444] dark:text-[#f87171] mb-4" />
            <h2 className="text-2xl font-bold text-[#1a1a1a] dark:text-white mb-2">
              No hay turno activo
            </h2>
            <p className="text-[#666666] dark:text-[#b3b3b3] mb-6">
              Debes abrir un turno antes de registrar salidas
            </p>
            <Button onClick={() => router.push('/portero')}>
              Ir al Dashboard
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const handleBuscar = () => {
    setError('');
    setVehiculo(null);
    setTarifa(null);
    setMontoTotal(0);
    setEsMensualidad(false);

    if (!busqueda.trim()) {
      setError('Ingresa un numero de ticket o placa');
      return;
    }

    const busquedaNormalizada = normalizarPlaca(busqueda);

    // Buscar por ticket primero
    let vehiculoEncontrado = getVehiculoByTicket(busquedaNormalizada, parqueadero.id);

    // Si no se encuentra, buscar por placa
    if (!vehiculoEncontrado) {
      vehiculoEncontrado = getVehiculoByPlaca(busquedaNormalizada, parqueadero.id, 'dentro');
    }

    if (!vehiculoEncontrado) {
      setError('No se encontro ningun vehiculo con ese ticket o placa');
      return;
    }

    setVehiculo(vehiculoEncontrado);

    // Verificar si tiene mensualidad
    if (vehiculoEncontrado.placa) {
      const mensualidad = getMensualidadActivaByPlaca(vehiculoEncontrado.placa, parqueadero.id);
      if (mensualidad) {
        setEsMensualidad(true);
        setMontoTotal(0);
        return;
      }
    }

    // Obtener tarifa
    const tarifaVehiculo = getTarifaByCategoria(parqueadero.id, vehiculoEncontrado.categoria);

    if (!tarifaVehiculo) {
      setError('No se encontro tarifa configurada para esta categoria');
      return;
    }

    setTarifa(tarifaVehiculo);

    // Calcular monto
    const monto = calculateTarifa(vehiculoEncontrado, tarifaVehiculo);
    setMontoTotal(monto);
  };

  const handleConfirmarSalida = () => {
    if (!vehiculo) return;

    setLoading(true);

    try {
      // Registrar salida del vehiculo
      registrarSalidaVehiculo(vehiculo.id);

      // Si no es mensualidad, crear transaccion
      if (!esMensualidad && montoTotal > 0) {
        addTransaccion({
          parqueaderoId: parqueadero.id,
          vehiculoId: vehiculo.id,
          vehiculoPlaca: vehiculo.placa,
          empleadoId: user.id,
          empleadoNombre: user.nombre,
          tipo: 'salida',
          monto: montoTotal,
        });

        // Actualizar ingresos del turno
        updateTurno(turnoActivo.id, {
          ingresos: turnoActivo.ingresos + montoTotal,
          vehiculosSalida: turnoActivo.vehiculosSalida + 1,
        });
      } else {
        // Solo actualizar contador de salidas
        updateTurno(turnoActivo.id, {
          vehiculosSalida: turnoActivo.vehiculosSalida + 1,
        });
      }

      setTransaccionCompletada(true);
    } catch {
      setError('Error al registrar la salida');
    } finally {
      setLoading(false);
    }
  };

  const handleNuevaBusqueda = () => {
    setBusqueda('');
    setVehiculo(null);
    setTarifa(null);
    setMontoTotal(0);
    setEsMensualidad(false);
    setTransaccionCompletada(false);
    setError('');
  };

  if (transaccionCompletada && vehiculo) {
    return (
      <>
        <PorteroNav />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <Breadcrumbs items={[{ label: 'Registrar Salida' }]} />
          <div className="max-w-2xl mx-auto">
            <Card variant="glow">
              <CardContent className="p-8">
                <div className="text-center mb-6">
                  <CheckCircle className="w-20 h-20 mx-auto text-[#16a34a] dark:text-[#4ade80] mb-4" />
                  <h2 className="text-3xl font-bold bg-gradient-to-r from-[#16a34a] to-[#4ade80] bg-clip-text text-transparent mb-2">
                    Salida Registrada
                  </h2>
                  <p className="text-[#666666] dark:text-[#b3b3b3]">
                    {esMensualidad ? 'Cliente con mensualidad activa' : 'Pago recibido correctamente'}
                  </p>
                </div>

            <div className="bg-gradient-to-br from-[#fafafa] to-white dark:from-[#212121] dark:to-[#1a1a1a] border-2 border-[#a855f7]/30 rounded-2xl p-8 mb-6">
              <div className="grid grid-cols-2 gap-6 text-sm">
                <div>
                  <p className="text-[#666666] dark:text-[#808080] mb-1">Placa/Descripcion</p>
                  <p className="font-bold text-[#1a1a1a] dark:text-white text-lg">
                    {vehiculo.placa || vehiculo.descripcion}
                  </p>
                </div>
                <div>
                  <p className="text-[#666666] dark:text-[#808080] mb-1">Ticket</p>
                  <p className="font-bold text-[#1a1a1a] dark:text-white text-lg font-mono">
                    {vehiculo.ticketId}
                  </p>
                </div>
                <div>
                  <p className="text-[#666666] dark:text-[#808080] mb-1">Tiempo Total</p>
                  <p className="font-bold text-[#1a1a1a] dark:text-white text-lg">
                    {calcularTiempoEstadia(vehiculo.horaEntrada, vehiculo.horaSalida)}
                  </p>
                </div>
                <div>
                  <p className="text-[#666666] dark:text-[#808080] mb-1">Monto Cobrado</p>
                  <p className="font-bold text-[#16a34a] dark:text-[#4ade80] text-2xl">
                    {esMensualidad ? 'MENSUALIDAD' : formatCurrency(montoTotal)}
                  </p>
                </div>
              </div>
            </div>

            <div className="flex gap-4">
              <Button onClick={handleNuevaBusqueda} variant="primary" className="flex-1">
                Registrar Otra Salida
              </Button>
              <Button onClick={() => router.push('/portero')} variant="secondary" className="flex-1">
                Ir al Dashboard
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
        <Breadcrumbs items={[{ label: 'Registrar Salida' }]} />
        <div className="max-w-2xl mx-auto">
          <div className="mb-6">
            <h1 className="text-3xl font-bold bg-gradient-to-r from-[#33d9ff] to-[#a855f7] bg-clip-text text-transparent mb-2">
              Registrar Salida
            </h1>
            <p className="text-[#666666] dark:text-[#b3b3b3]">
              Busca el vehiculo por ticket o placa
            </p>
          </div>

      <Card variant="glow" className="mb-6">
        <CardContent className="p-6">
          <div className="flex gap-4">
            <input
              type="text"
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value.toUpperCase())}
              onKeyDown={(e) => e.key === 'Enter' && handleBuscar()}
              placeholder="Ticket o Placa (ABC123)"
              className="flex-1 px-4 py-3 bg-white dark:bg-[#212121] border-2 border-[#e5e5e5] dark:border-[#333333] rounded-lg focus:border-[#a855f7] dark:focus:border-[#a855f7] focus:ring-0 text-[#1a1a1a] dark:text-white placeholder-[#999999] dark:placeholder-[#666666] transition-colors uppercase"
            />
            <Button onClick={handleBuscar} variant="primary">
              <Search className="w-5 h-5 mr-2" />
              Buscar
            </Button>
          </div>

          {error && (
            <div className="mt-4 p-4 bg-[#ef4444]/10 dark:bg-[#ef4444]/20 border border-[#ef4444]/30 rounded-lg">
              <p className="text-[#ef4444] dark:text-[#f87171] text-sm">{error}</p>
            </div>
          )}
        </CardContent>
      </Card>

      {vehiculo && (
        <Card variant="glow">
          <CardContent className="p-8">
            <h3 className="text-xl font-bold text-[#1a1a1a] dark:text-white mb-6">
              Resumen de Salida
            </h3>

            {esMensualidad && (
              <div className="mb-6 p-4 bg-[#16a34a]/10 dark:bg-[#16a34a]/20 border border-[#16a34a]/30 rounded-lg">
                <p className="text-[#16a34a] dark:text-[#4ade80] text-sm font-medium">
                  ✓ Este vehiculo tiene mensualidad activa - Salida gratuita
                </p>
              </div>
            )}

            <div className="space-y-6 mb-8">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-[#666666] dark:text-[#b3b3b3] mb-2">Placa/Descripcion</p>
                  <p className="text-lg font-bold text-[#1a1a1a] dark:text-white">
                    {vehiculo.placa || vehiculo.descripcion}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-[#666666] dark:text-[#b3b3b3] mb-2">Categoria</p>
                  <Badge variant="cyan" className="capitalize">{vehiculo.categoria}</Badge>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-[#666666] dark:text-[#b3b3b3] mb-2">
                    <Clock className="inline w-4 h-4 mr-1" />
                    Hora de Entrada
                  </p>
                  <p className="font-medium text-[#1a1a1a] dark:text-white">
                    {formatDateTime(vehiculo.horaEntrada)}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-[#666666] dark:text-[#b3b3b3] mb-2">
                    <Clock className="inline w-4 h-4 mr-1" />
                    Tiempo de Estadia
                  </p>
                  <p className="font-medium text-[#1a1a1a] dark:text-white">
                    {calcularTiempoEstadia(vehiculo.horaEntrada, null)}
                  </p>
                </div>
              </div>

              {!esMensualidad && tarifa && (
                <div className="bg-gradient-to-br from-[#fafafa] to-white dark:from-[#212121] dark:to-[#1a1a1a] border-2 border-[#a855f7]/20 rounded-xl p-6">
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-[#666666] dark:text-[#b3b3b3]">Tarifa Aplicada</span>
                    <span className="font-medium text-[#1a1a1a] dark:text-white">
                      {formatCurrency(tarifa.precioFraccion)} por {tarifa.tiempoFraccion} minutos
                    </span>
                  </div>
                  <div className="flex items-center justify-between pt-4 border-t-2 border-[#e5e5e5] dark:border-[#333333]">
                    <span className="text-lg font-bold text-[#1a1a1a] dark:text-white">
                      <DollarSign className="inline w-6 h-6" />
                      Total a Cobrar
                    </span>
                    <span className="text-3xl font-bold bg-gradient-to-r from-[#16a34a] to-[#4ade80] bg-clip-text text-transparent">
                      {formatCurrency(montoTotal)}
                    </span>
                  </div>
                </div>
              )}
            </div>

            <Button
              onClick={handleConfirmarSalida}
              disabled={loading}
              variant="success"
              className="w-full"
              size="lg"
            >
              {loading ? 'Procesando...' : `Confirmar Salida${!esMensualidad && montoTotal > 0 ? ` - ${formatCurrency(montoTotal)}` : ''}`}
            </Button>
          </CardContent>
        </Card>
      )}
        </div>
      </div>
    </>
  );
}
