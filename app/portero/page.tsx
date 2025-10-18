'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/hooks/useAuth';
import { useTenant } from '@/hooks/useTenant';
import { Card, CardContent } from '@/components/ui/card';
import { StatCard } from '@/components/ui/stat-card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { PorteroNav } from '@/components/portero/portero-nav';
import { LogIn, LogOut, Clock, DollarSign, Car, AlertCircle, Search, X, Eye, Filter } from 'lucide-react';
import {
  getVehiculosActivosByParqueadero,
  getVehiculosByParqueadero,
  getTurnoActivoByEmpleado,
  addTurno,
  getMensualidadActivaByPlaca,
  getTarifaByCategoria,
  registrarSalidaVehiculo,
  addTransaccion,
  updateTurno,
} from '@/lib/storage';
import { formatCurrency, formatDateTime, calcularTiempoEstadia, calculateTarifa } from '@/lib/utils';
import type { Vehiculo, CategoriaVehiculo } from '@/lib/types';

export default function PorteroDashboard() {
  const { user } = useAuth();
  const { parqueadero } = useTenant();
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  // Estados para búsqueda y filtros
  const [busqueda, setBusqueda] = useState('');
  const [categoriaFiltro, setCategoriaFiltro] = useState<CategoriaVehiculo | 'todas'>('todas');

  // Estados para modales
  const [vehiculoDetalles, setVehiculoDetalles] = useState<Vehiculo | null>(null);
  const [vehiculoSalidaRapida, setVehiculoSalidaRapida] = useState<Vehiculo | null>(null);
  const [procesandoSalida, setProcesandoSalida] = useState(false);

  useEffect(() => {
    if (user && user.rol !== 'portero') {
      if (user.rol === 'superadmin') router.push('/superadmin');
      else if (user.rol === 'admin') router.push('/admin');
    }
  }, [user, router]);

  if (!user || user.rol !== 'portero' || !parqueadero) {
    return null;
  }

  const vehiculosActivos = getVehiculosActivosByParqueadero(parqueadero.id);
  const turnoActivo = getTurnoActivoByEmpleado(user.id, parqueadero.id);

  const handleAbrirTurno = () => {
    setLoading(true);
    try {
      addTurno({
        parqueaderoId: parqueadero.id,
        empleadoId: user.id,
        empleadoNombre: user.nombre,
      });

      // Recargar la pagina para mostrar el turno activo
      window.location.reload();
    } catch {
      alert('Error al abrir el turno');
      setLoading(false);
    }
  };

  // Obtener vehículos que salieron hoy (desde las 00:00)
  const getVehiculosSalidaHoy = () => {
    const todosVehiculos = getVehiculosByParqueadero(parqueadero.id);
    const hoy = new Date();
    hoy.setHours(0, 0, 0, 0);

    return todosVehiculos
      .filter((v) => {
        if (v.estado !== 'salida' || !v.horaSalida) return false;
        const fechaSalida = new Date(v.horaSalida);
        return fechaSalida >= hoy;
      })
      .sort((a, b) => {
        const fechaA = new Date(a.horaSalida!);
        const fechaB = new Date(b.horaSalida!);
        return fechaB.getTime() - fechaA.getTime();
      })
      .slice(0, 30); // Últimos 30
  };

  // Calcular tarifa estimada si saliera ahora
  const calcularTarifaEstimada = (vehiculo: Vehiculo): number => {
    // Verificar mensualidad
    if (vehiculo.placa) {
      const mensualidad = getMensualidadActivaByPlaca(vehiculo.placa, parqueadero.id);
      if (mensualidad) return 0;
    }

    const tarifa = getTarifaByCategoria(parqueadero.id, vehiculo.categoria);
    if (!tarifa) return 0;

    return calculateTarifa(vehiculo, tarifa);
  };

  // Filtrar vehículos según búsqueda y categoría
  const filtrarVehiculos = (vehiculos: Vehiculo[]) => {
    let filtrados = vehiculos;

    // Filtrar por categoría
    if (categoriaFiltro !== 'todas') {
      filtrados = filtrados.filter((v) => v.categoria === categoriaFiltro);
    }

    // Filtrar por búsqueda (placa, ticket, descripción)
    if (busqueda.trim()) {
      const termino = busqueda.toLowerCase();
      filtrados = filtrados.filter((v) => {
        const placa = (v.placa || '').toLowerCase();
        const ticket = v.ticketId.toLowerCase();
        const descripcion = (v.descripcion || '').toLowerCase();
        return placa.includes(termino) || ticket.includes(termino) || descripcion.includes(termino);
      });
    }

    return filtrados;
  };

  // Procesar salida rápida
  const handleProcesarSalidaRapida = () => {
    if (!vehiculoSalidaRapida || !turnoActivo) return;

    setProcesandoSalida(true);

    try {
      // Registrar salida del vehiculo
      registrarSalidaVehiculo(vehiculoSalidaRapida.id);

      // Verificar si tiene mensualidad
      const esMensualidad = vehiculoSalidaRapida.placa
        ? !!getMensualidadActivaByPlaca(vehiculoSalidaRapida.placa, parqueadero.id)
        : false;

      const montoTotal = calcularTarifaEstimada(vehiculoSalidaRapida);

      // Si no es mensualidad, crear transaccion
      if (!esMensualidad && montoTotal > 0) {
        addTransaccion({
          parqueaderoId: parqueadero.id,
          vehiculoId: vehiculoSalidaRapida.id,
          vehiculoPlaca: vehiculoSalidaRapida.placa,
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

      // Cerrar modal y recargar
      setVehiculoSalidaRapida(null);
      window.location.reload();
    } catch {
      alert('Error al procesar la salida');
    } finally {
      setProcesandoSalida(false);
    }
  };

  const hoy = new Date();
  hoy.setHours(0, 0, 0, 0);
  const vehiculosHoy = vehiculosActivos.filter((v) => {
    const fechaEntrada = new Date(v.horaEntrada);
    fechaEntrada.setHours(0, 0, 0, 0);
    return fechaEntrada.getTime() === hoy.getTime() && v.empleadoId === user.id;
  });

  const vehiculosDentroFiltrados = filtrarVehiculos(vehiculosActivos);
  const vehiculosSalidaHoy = getVehiculosSalidaHoy();
  const porcentajeOcupacion = (vehiculosActivos.length / parqueadero.capacidad) * 100;

  // Modal para abrir turno si no hay uno activo
  if (!turnoActivo) {
    return (
      <div className="max-w-2xl mx-auto">
        <Card variant="glow">
          <CardContent className="p-8">
            <div className="text-center mb-6">
              <AlertCircle className="w-20 h-20 mx-auto text-[#f59e0b] mb-4" />
              <h2 className="text-3xl font-bold bg-gradient-to-r from-[#33d9ff] to-[#a855f7] bg-clip-text text-transparent mb-2">
                Iniciar Turno
              </h2>
              <p className="text-[#666666] dark:text-[#b3b3b3] mb-6">
                Para comenzar a trabajar, debes abrir un turno
              </p>
            </div>

            <div className="bg-gradient-to-br from-[#fafafa] to-white dark:from-[#212121] dark:to-[#1a1a1a] border-2 border-[#a855f7]/30 rounded-2xl p-8 mb-6">
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <p className="text-sm text-[#666666] dark:text-[#808080] mb-1">Empleado</p>
                  <p className="font-bold text-[#1a1a1a] dark:text-white">{user.nombre}</p>
                </div>
                <div>
                  <p className="text-sm text-[#666666] dark:text-[#808080] mb-1">Parqueadero</p>
                  <p className="font-bold text-[#1a1a1a] dark:text-white">{parqueadero.nombre}</p>
                </div>
                <div className="col-span-2">
                  <p className="text-sm text-[#666666] dark:text-[#808080] mb-1">Fecha y Hora</p>
                  <p className="font-bold text-[#1a1a1a] dark:text-white">
                    {new Date().toLocaleString('es-CO', {
                      dateStyle: 'full',
                      timeStyle: 'short',
                    })}
                  </p>
                </div>
              </div>
            </div>

            <div className="space-y-3 mb-6 text-sm text-[#666666] dark:text-[#b3b3b3]">
              <p>✓ Al abrir el turno podras registrar entradas y salidas de vehiculos</p>
              <p>✓ El sistema llevara el control de ingresos automaticamente</p>
              <p>✓ Al finalizar el dia podras cerrar el turno y generar el reporte</p>
            </div>

            <Button
              onClick={handleAbrirTurno}
              disabled={loading}
              variant="primary"
              className="w-full"
              size="lg"
            >
              {loading ? 'Abriendo Turno...' : 'Abrir Turno'}
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <>
      <PorteroNav />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-[#1a1a1a] dark:text-white mb-2">
            Dashboard Operativo
          </h1>
          <p className="text-[#666666] dark:text-[#b3b3b3]">
            Bienvenido, {user.nombre}
          </p>
        </div>

      {turnoActivo && (
        <Card variant="glow">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <h3 className="text-xl font-bold bg-gradient-to-r from-[#33d9ff] to-[#a855f7] bg-clip-text text-transparent mb-4">
                  Turno Actual
                </h3>
                <div className="flex flex-wrap items-center gap-6 text-sm">
                  <div className="flex items-center gap-2 text-[#666666] dark:text-[#b3b3b3]">
                    <Clock size={18} className="text-[#a855f7]" />
                    <span>
                      Inicio:{' '}
                      <span className="font-medium text-[#1a1a1a] dark:text-white">
                        {new Date(turnoActivo.fechaInicio).toLocaleTimeString('es-CO', {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </span>
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-[#666666] dark:text-[#b3b3b3]">
                    <Car size={18} className="text-[#33d9ff]" />
                    <span>
                      Entradas: <span className="font-medium text-[#1a1a1a] dark:text-white">{turnoActivo.vehiculosEntrada}</span>
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-[#666666] dark:text-[#b3b3b3]">
                    <DollarSign size={18} className="text-[#4ade80]" />
                    <span>
                      Recaudado: <span className="font-medium text-[#1a1a1a] dark:text-white">{formatCurrency(turnoActivo.ingresos)}</span>
                    </span>
                  </div>
                </div>
              </div>
              <Link href="/portero/turno">
                <Button variant="purple" size="sm">Ver Detalles</Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Link href="/portero/entrada">
          <div className="group relative overflow-hidden bg-white dark:bg-gradient-to-br dark:from-[#1a1a1a] dark:to-[#1f1f2e] border-2 border-[#e5e5e5] dark:border-[#4ade80]/30 rounded-2xl p-8 transition-all duration-300 hover:scale-105 hover:shadow-[0_0_40px_rgba(74,222,128,0.3)] cursor-pointer">
            <div className="absolute inset-0 bg-gradient-to-br from-transparent via-transparent to-[#4ade80]/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
            <div className="relative flex items-center gap-6">
              <div className="w-20 h-20 bg-gradient-to-br from-[#16a34a]/20 to-[#4ade80]/30 dark:from-[#16a34a]/30 dark:to-[#4ade80]/40 rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform duration-300 shadow-[0_0_20px_rgba(74,222,128,0.3)]">
                <LogIn className="w-10 h-10 text-[#16a34a] dark:text-[#4ade80]" />
              </div>
              <div>
                <h3 className="text-2xl font-bold text-[#1a1a1a] dark:text-white mb-2 group-hover:text-[#16a34a] dark:group-hover:text-[#4ade80] transition-colors">
                  Registrar Entrada
                </h3>
                <p className="text-sm text-[#666666] dark:text-[#b3b3b3]">
                  Nuevo vehiculo ingresando
                </p>
              </div>
            </div>
          </div>
        </Link>

        <Link href="/portero/salida">
          <div className="group relative overflow-hidden bg-white dark:bg-gradient-to-br dark:from-[#1a1a1a] dark:to-[#1f1f2e] border-2 border-[#e5e5e5] dark:border-[#f87171]/30 rounded-2xl p-8 transition-all duration-300 hover:scale-105 hover:shadow-[0_0_40px_rgba(248,113,113,0.3)] cursor-pointer">
            <div className="absolute inset-0 bg-gradient-to-br from-transparent via-transparent to-[#f87171]/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
            <div className="relative flex items-center gap-6">
              <div className="w-20 h-20 bg-gradient-to-br from-[#ef4444]/20 to-[#f87171]/30 dark:from-[#ef4444]/30 dark:to-[#f87171]/40 rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform duration-300 shadow-[0_0_20px_rgba(248,113,113,0.3)]">
                <LogOut className="w-10 h-10 text-[#ef4444] dark:text-[#f87171]" />
              </div>
              <div>
                <h3 className="text-2xl font-bold text-[#1a1a1a] dark:text-white mb-2 group-hover:text-[#ef4444] dark:group-hover:text-[#f87171] transition-colors">
                  Registrar Salida
                </h3>
                <p className="text-sm text-[#666666] dark:text-[#b3b3b3]">
                  Vehiculo saliendo y cobro
                </p>
              </div>
            </div>
          </div>
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatCard
          title="Vehiculos Registrados Hoy"
          value={vehiculosHoy.length}
          subtitle="Por ti"
          icon={Car}
          variant="cyan"
        />

        <StatCard
          title="Actualmente en Parqueadero"
          value={vehiculosActivos.length}
          subtitle={`${parqueadero.capacidad - vehiculosActivos.length} disponibles`}
          icon={Car}
          variant="purple"
        />

        <StatCard
          title="Recaudado en Turno"
          value={turnoActivo ? formatCurrency(turnoActivo.ingresos) : '$0'}
          subtitle="Ingresos del turno"
          icon={DollarSign}
          variant="green"
        />
      </div>

      {/* Indicador de capacidad */}
      <Card variant="glow">
        <CardContent className="p-6">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-lg font-bold text-[#1a1a1a] dark:text-white">
              Capacidad del Parqueadero
            </h3>
            <span className="text-2xl font-bold bg-gradient-to-r from-[#33d9ff] to-[#a855f7] bg-clip-text text-transparent">
              {vehiculosActivos.length} / {parqueadero.capacidad}
            </span>
          </div>
          <div className="w-full bg-[#e5e5e5] dark:bg-[#333333] rounded-full h-4 overflow-hidden">
            <div
              className={`h-full transition-all duration-500 ${
                porcentajeOcupacion < 70
                  ? 'bg-gradient-to-r from-[#16a34a] to-[#4ade80]'
                  : porcentajeOcupacion < 90
                  ? 'bg-gradient-to-r from-[#f59e0b] to-[#fbbf24]'
                  : 'bg-gradient-to-r from-[#ef4444] to-[#f87171]'
              }`}
              style={{ width: `${Math.min(porcentajeOcupacion, 100)}%` }}
            />
          </div>
          <p className="text-sm text-[#666666] dark:text-[#b3b3b3] mt-2">
            {porcentajeOcupacion.toFixed(1)}% de ocupacion
          </p>
        </CardContent>
      </Card>

      {/* Vehiculos Dentro del Parqueadero */}
      <Card variant="glow">
        <CardContent className="p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-[#1a1a1a] dark:text-white">
              Vehiculos Dentro del Parqueadero ({vehiculosActivos.length})
            </h2>
          </div>

          {/* Búsqueda y Filtros */}
          <div className="flex flex-col md:flex-row gap-4 mb-6">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-[#666666] dark:text-[#808080]" />
              <input
                type="text"
                value={busqueda}
                onChange={(e) => setBusqueda(e.target.value)}
                placeholder="Buscar por placa, ticket o descripcion..."
                className="w-full pl-10 pr-10 py-3 bg-white dark:bg-[#212121] border-2 border-[#e5e5e5] dark:border-[#333333] rounded-lg focus:border-[#a855f7] dark:focus:border-[#a855f7] focus:ring-0 text-[#1a1a1a] dark:text-white placeholder-[#999999] dark:placeholder-[#666666] transition-colors"
              />
              {busqueda && (
                <button
                  onClick={() => setBusqueda('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2"
                >
                  <X className="w-5 h-5 text-[#666666] dark:text-[#808080] hover:text-[#a855f7]" />
                </button>
              )}
            </div>
            <div className="relative">
              <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-[#666666] dark:text-[#808080]" />
              <select
                value={categoriaFiltro}
                onChange={(e) => setCategoriaFiltro(e.target.value as CategoriaVehiculo | 'todas')}
                className="pl-10 pr-8 py-3 bg-white dark:bg-[#212121] border-2 border-[#e5e5e5] dark:border-[#333333] rounded-lg focus:border-[#a855f7] dark:focus:border-[#a855f7] focus:ring-0 text-[#1a1a1a] dark:text-white transition-colors appearance-none cursor-pointer"
              >
                <option value="todas">Todas las categorias</option>
                <option value="carro">Carros</option>
                <option value="moto">Motos</option>
                <option value="bicicleta">Bicicletas</option>
                <option value="otros">Otros</option>
              </select>
            </div>
          </div>

          {vehiculosDentroFiltrados.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b-2 border-[#e5e5e5] dark:border-[#a855f7]/30 bg-gradient-to-r from-transparent via-[#a855f7]/5 to-transparent">
                    <th className="text-left py-4 px-4 text-sm font-semibold text-[#666666] dark:text-[#a855f7]">
                      Placa / Ticket
                    </th>
                    <th className="text-left py-4 px-4 text-sm font-semibold text-[#666666] dark:text-[#a855f7]">
                      Categoria
                    </th>
                    <th className="text-left py-4 px-4 text-sm font-semibold text-[#666666] dark:text-[#a855f7]">
                      Tiempo
                    </th>
                    <th className="text-left py-4 px-4 text-sm font-semibold text-[#666666] dark:text-[#a855f7]">
                      Tarifa Estimada
                    </th>
                    <th className="text-left py-4 px-4 text-sm font-semibold text-[#666666] dark:text-[#a855f7]">
                      Acciones
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {vehiculosDentroFiltrados.map((vehiculo) => {
                    const esMensualidad = vehiculo.placa
                      ? !!getMensualidadActivaByPlaca(vehiculo.placa, parqueadero.id)
                      : false;
                    const tarifaEstimada = calcularTarifaEstimada(vehiculo);

                    return (
                      <tr
                        key={vehiculo.id}
                        className="border-b border-[#e5e5e5]/50 dark:border-[#333333]/50 hover:bg-gradient-to-r hover:from-[#a855f7]/5 hover:via-[#a855f7]/10 hover:to-[#a855f7]/5 transition-all duration-300 group"
                      >
                        <td className="py-4 px-4">
                          <div>
                            <p className="font-bold text-[#1a1a1a] dark:text-white font-mono">
                              {vehiculo.placa || vehiculo.descripcion}
                            </p>
                            <p className="text-xs text-[#666666] dark:text-[#b3b3b3]">
                              Ticket: {vehiculo.ticketId}
                            </p>
                          </div>
                        </td>
                        <td className="py-4 px-4">
                          <Badge variant="cyan" className="capitalize">
                            {vehiculo.categoria}
                          </Badge>
                        </td>
                        <td className="py-4 px-4 text-sm text-[#666666] dark:text-[#b3b3b3]">
                          {calcularTiempoEstadia(vehiculo.horaEntrada, null)}
                        </td>
                        <td className="py-4 px-4">
                          {esMensualidad ? (
                            <Badge variant="success" glow>
                              Mensualidad
                            </Badge>
                          ) : (
                            <span className="font-bold text-[#16a34a] dark:text-[#4ade80]">
                              {formatCurrency(tarifaEstimada)}
                            </span>
                          )}
                        </td>
                        <td className="py-4 px-4">
                          <div className="flex gap-2">
                            <Button
                              onClick={() => setVehiculoDetalles(vehiculo)}
                              variant="secondary"
                              size="sm"
                            >
                              <Eye className="w-4 h-4" />
                            </Button>
                            <Button
                              onClick={() => setVehiculoSalidaRapida(vehiculo)}
                              variant="danger"
                              size="sm"
                            >
                              <LogOut className="w-4 h-4 mr-1" />
                              Salida
                            </Button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="text-center py-12">
              <Car className="w-16 h-16 mx-auto text-[#666666] dark:text-[#808080] mb-4 opacity-50" />
              <p className="text-[#666666] dark:text-[#b3b3b3]">
                {busqueda.trim() || categoriaFiltro !== 'todas'
                  ? 'No se encontraron vehiculos con esos filtros'
                  : 'No hay vehiculos en el parqueadero'}
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Salidas del Día */}
      <Card variant="glow">
        <CardContent className="p-6">
          <h2 className="text-xl font-bold text-[#1a1a1a] dark:text-white mb-4">
            Salidas del Dia ({vehiculosSalidaHoy.length})
          </h2>

          {vehiculosSalidaHoy.length > 0 ? (
            <div className="overflow-x-auto max-h-96 overflow-y-auto">
              <table className="w-full">
                <thead className="sticky top-0 bg-white dark:bg-[#1a1a1a]">
                  <tr className="border-b-2 border-[#e5e5e5] dark:border-[#a855f7]/30 bg-gradient-to-r from-transparent via-[#a855f7]/5 to-transparent">
                    <th className="text-left py-4 px-4 text-sm font-semibold text-[#666666] dark:text-[#a855f7]">
                      Placa / Ticket
                    </th>
                    <th className="text-left py-4 px-4 text-sm font-semibold text-[#666666] dark:text-[#a855f7]">
                      Hora Salida
                    </th>
                    <th className="text-left py-4 px-4 text-sm font-semibold text-[#666666] dark:text-[#a855f7]">
                      Tiempo Total
                    </th>
                    <th className="text-left py-4 px-4 text-sm font-semibold text-[#666666] dark:text-[#a855f7]">
                      Portero
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {vehiculosSalidaHoy.map((vehiculo) => (
                    <tr
                      key={vehiculo.id}
                      className="border-b border-[#e5e5e5]/50 dark:border-[#333333]/50 hover:bg-gradient-to-r hover:from-[#a855f7]/5 hover:via-[#a855f7]/10 hover:to-[#a855f7]/5 transition-all duration-300"
                    >
                      <td className="py-4 px-4">
                        <div>
                          <p className="font-medium text-[#1a1a1a] dark:text-white font-mono">
                            {vehiculo.placa || vehiculo.descripcion}
                          </p>
                          <p className="text-xs text-[#666666] dark:text-[#b3b3b3]">
                            {vehiculo.ticketId}
                          </p>
                        </div>
                      </td>
                      <td className="py-4 px-4 text-sm text-[#666666] dark:text-[#b3b3b3]">
                        {formatDateTime(vehiculo.horaSalida!)}
                      </td>
                      <td className="py-4 px-4 text-sm text-[#666666] dark:text-[#b3b3b3]">
                        {calcularTiempoEstadia(vehiculo.horaEntrada, vehiculo.horaSalida)}
                      </td>
                      <td className="py-4 px-4 text-sm text-[#666666] dark:text-[#b3b3b3]">
                        {vehiculo.empleadoId === user.id ? 'Tú' : 'Otro portero'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="text-center py-12">
              <LogOut className="w-16 h-16 mx-auto text-[#666666] dark:text-[#808080] mb-4 opacity-50" />
              <p className="text-[#666666] dark:text-[#b3b3b3]">
                No hay salidas registradas hoy
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Link href="/portero/mensualidades">
          <Card variant="gradient" className="cursor-pointer group">
            <CardContent className="p-6">
              <h3 className="text-lg font-bold text-[#1a1a1a] dark:text-white mb-2 group-hover:text-[#33d9ff] dark:group-hover:text-[#33d9ff] transition-colors">
                Consultar Mensualidades
              </h3>
              <p className="text-sm text-[#666666] dark:text-[#b3b3b3]">
                Verificar clientes con plan mensual activo
              </p>
            </CardContent>
          </Card>
        </Link>

        {turnoActivo && (
          <Link href="/portero/turno">
            <Card variant="gradient" className="cursor-pointer group">
              <CardContent className="p-6">
                <h3 className="text-lg font-bold text-[#1a1a1a] dark:text-white mb-2 group-hover:text-[#a855f7] dark:group-hover:text-[#a855f7] transition-colors">
                  Mi Turno
                </h3>
                <p className="text-sm text-[#666666] dark:text-[#b3b3b3]">
                  Ver detalles del turno y cerrar al finalizar el dia
                </p>
              </CardContent>
            </Card>
          </Link>
        )}
      </div>

      {/* Modal de Detalles */}
      {vehiculoDetalles && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
          <Card variant="glow" className="max-w-2xl w-full">
            <CardContent className="p-8">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold bg-gradient-to-r from-[#33d9ff] to-[#a855f7] bg-clip-text text-transparent">
                  Detalles del Vehiculo
                </h2>
                <button
                  onClick={() => setVehiculoDetalles(null)}
                  className="text-[#666666] dark:text-[#b3b3b3] hover:text-[#a855f7]"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>

              <div className="bg-gradient-to-br from-[#fafafa] to-white dark:from-[#212121] dark:to-[#1a1a1a] border-2 border-[#a855f7]/20 rounded-xl p-6 mb-6">
                <div className="grid grid-cols-2 gap-6">
                  <div>
                    <p className="text-sm text-[#666666] dark:text-[#808080] mb-1">Ticket</p>
                    <p className="text-2xl font-bold text-[#1a1a1a] dark:text-white font-mono">
                      {vehiculoDetalles.ticketId}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-[#666666] dark:text-[#808080] mb-1">Placa/Descripcion</p>
                    <p className="font-bold text-[#1a1a1a] dark:text-white">
                      {vehiculoDetalles.placa || vehiculoDetalles.descripcion}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-[#666666] dark:text-[#808080] mb-1">Categoria</p>
                    <Badge variant="cyan" className="capitalize">{vehiculoDetalles.categoria}</Badge>
                  </div>
                  <div>
                    <p className="text-sm text-[#666666] dark:text-[#808080] mb-1">Hora de Entrada</p>
                    <p className="font-medium text-[#1a1a1a] dark:text-white">
                      {formatDateTime(vehiculoDetalles.horaEntrada)}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-[#666666] dark:text-[#808080] mb-1">Tiempo de Estadia</p>
                    <p className="font-medium text-[#1a1a1a] dark:text-white">
                      {calcularTiempoEstadia(vehiculoDetalles.horaEntrada, null)}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-[#666666] dark:text-[#808080] mb-1">Tarifa Estimada</p>
                    <p className="text-xl font-bold text-[#16a34a] dark:text-[#4ade80]">
                      {vehiculoDetalles.placa && getMensualidadActivaByPlaca(vehiculoDetalles.placa, parqueadero.id)
                        ? 'Mensualidad'
                        : formatCurrency(calcularTarifaEstimada(vehiculoDetalles))}
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex gap-4">
                <Button onClick={() => setVehiculoDetalles(null)} variant="secondary" className="flex-1">
                  Cerrar
                </Button>
                <Button
                  onClick={() => {
                    setVehiculoSalidaRapida(vehiculoDetalles);
                    setVehiculoDetalles(null);
                  }}
                  variant="danger"
                  className="flex-1"
                >
                  <LogOut className="w-5 h-5 mr-2" />
                  Procesar Salida
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Modal de Salida Rápida */}
      {vehiculoSalidaRapida && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
          <Card variant="glow" className="max-w-2xl w-full">
            <CardContent className="p-8">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold bg-gradient-to-r from-[#ef4444] to-[#f87171] bg-clip-text text-transparent">
                  Confirmar Salida
                </h2>
                <button
                  onClick={() => setVehiculoSalidaRapida(null)}
                  className="text-[#666666] dark:text-[#b3b3b3] hover:text-[#a855f7]"
                  disabled={procesandoSalida}
                >
                  <X className="w-6 h-6" />
                </button>
              </div>

              {(() => {
                const esMensualidad = vehiculoSalidaRapida.placa
                  ? !!getMensualidadActivaByPlaca(vehiculoSalidaRapida.placa, parqueadero.id)
                  : false;
                const montoTotal = calcularTarifaEstimada(vehiculoSalidaRapida);

                return (
                  <>
                    {esMensualidad && (
                      <div className="mb-6 p-4 bg-[#16a34a]/10 dark:bg-[#16a34a]/20 border border-[#16a34a]/30 rounded-lg">
                        <p className="text-[#16a34a] dark:text-[#4ade80] text-sm font-medium">
                          ✓ Este vehiculo tiene mensualidad activa - Salida gratuita
                        </p>
                      </div>
                    )}

                    <div className="bg-gradient-to-br from-[#fafafa] to-white dark:from-[#212121] dark:to-[#1a1a1a] border-2 border-[#a855f7]/20 rounded-xl p-6 mb-6">
                      <div className="grid grid-cols-2 gap-4 mb-6">
                        <div>
                          <p className="text-sm text-[#666666] dark:text-[#808080] mb-1">Placa/Descripcion</p>
                          <p className="font-bold text-[#1a1a1a] dark:text-white">
                            {vehiculoSalidaRapida.placa || vehiculoSalidaRapida.descripcion}
                          </p>
                        </div>
                        <div>
                          <p className="text-sm text-[#666666] dark:text-[#808080] mb-1">Ticket</p>
                          <p className="font-bold text-[#1a1a1a] dark:text-white font-mono">
                            {vehiculoSalidaRapida.ticketId}
                          </p>
                        </div>
                        <div>
                          <p className="text-sm text-[#666666] dark:text-[#808080] mb-1">Tiempo Total</p>
                          <p className="font-medium text-[#1a1a1a] dark:text-white">
                            {calcularTiempoEstadia(vehiculoSalidaRapida.horaEntrada, null)}
                          </p>
                        </div>
                        <div>
                          <p className="text-sm text-[#666666] dark:text-[#808080] mb-1">Categoria</p>
                          <Badge variant="cyan" className="capitalize">{vehiculoSalidaRapida.categoria}</Badge>
                        </div>
                      </div>

                      <div className="pt-6 border-t-2 border-[#e5e5e5] dark:border-[#333333]">
                        <div className="flex items-center justify-between">
                          <span className="text-lg font-bold text-[#1a1a1a] dark:text-white">
                            <DollarSign className="inline w-6 h-6" />
                            Total a Cobrar
                          </span>
                          <span className="text-3xl font-bold bg-gradient-to-r from-[#16a34a] to-[#4ade80] bg-clip-text text-transparent">
                            {esMensualidad ? 'MENSUALIDAD' : formatCurrency(montoTotal)}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex gap-4">
                      <Button
                        onClick={() => setVehiculoSalidaRapida(null)}
                        variant="secondary"
                        className="flex-1"
                        disabled={procesandoSalida}
                      >
                        Cancelar
                      </Button>
                      <Button
                        onClick={handleProcesarSalidaRapida}
                        variant="success"
                        className="flex-1"
                        disabled={procesandoSalida}
                      >
                        {procesandoSalida ? 'Procesando...' : `Confirmar Salida${!esMensualidad && montoTotal > 0 ? ` - ${formatCurrency(montoTotal)}` : ''}`}
                      </Button>
                    </div>
                  </>
                );
              })()}
            </CardContent>
          </Card>
        </div>
      )}
      </div>
    </>
  );
}
