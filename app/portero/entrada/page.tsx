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
import { TicketImprimible } from '@/components/portero/ticket-imprimible';
import { Car, CheckCircle, AlertCircle, Printer } from 'lucide-react';
import {
  addVehiculo,
  getMensualidadActivaByPlaca,
  getTurnoActivoByEmpleado,
  updateTurno,
} from '@/lib/storage';
import { normalizarPlaca, validarPlaca, formatDateTime } from '@/lib/utils';
import type { CategoriaVehiculo, Vehiculo } from '@/lib/types';

export default function RegistrarEntrada() {
  const { user } = useAuth();
  const { parqueadero } = useTenant();
  const router = useRouter();

  const [placa, setPlaca] = useState('');
  const [categoria, setCategoria] = useState<CategoriaVehiculo>('carro');
  const [descripcion, setDescripcion] = useState('');
  const [mensualidadActiva, setMensualidadActiva] = useState(false);
  const [vehiculoRegistrado, setVehiculoRegistrado] = useState<Vehiculo | null>(null);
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
              Debes abrir un turno antes de registrar vehiculos
            </p>
            <Button onClick={() => router.push('/portero')}>
              Ir al Dashboard
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const verificarMensualidad = () => {
    if (!placa.trim()) return;

    const placaNormalizada = normalizarPlaca(placa);
    const mensualidad = getMensualidadActivaByPlaca(placaNormalizada, parqueadero.id);

    setMensualidadActiva(!!mensualidad);
  };

  const handleRegistrar = () => {
    setError('');

    // Validaciones
    const requierePlaca = categoria === 'carro' || categoria === 'moto';

    if (requierePlaca && !placa.trim()) {
      setError('La placa es obligatoria para carros y motos');
      return;
    }

    if (placa.trim() && !validarPlaca(placa)) {
      setError('Formato de placa invalido (debe ser ABC123)');
      return;
    }

    if (!requierePlaca && !descripcion.trim()) {
      setError('La descripcion es obligatoria para bicicletas y otros');
      return;
    }

    setLoading(true);

    try {
      // Registrar vehiculo
      const vehiculo = addVehiculo({
        parqueaderoId: parqueadero.id,
        empleadoId: user.id,
        placa: placa.trim() ? normalizarPlaca(placa) : null,
        descripcion: descripcion.trim() || null,
        categoria,
      });

      // Actualizar contador del turno
      updateTurno(turnoActivo.id, {
        vehiculosEntrada: turnoActivo.vehiculosEntrada + 1,
      });

      setVehiculoRegistrado(vehiculo);

      // Limpiar formulario
      setPlaca('');
      setDescripcion('');
      setCategoria('carro');
      setMensualidadActiva(false);
    } catch {
      setError('Error al registrar el vehiculo');
    } finally {
      setLoading(false);
    }
  };

  const handleNuevoRegistro = () => {
    setVehiculoRegistrado(null);
    setError('');
  };

  const handleImprimir = () => {
    window.print();
  };

  if (vehiculoRegistrado) {
    return (
      <>
        <PorteroNav />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <Breadcrumbs items={[{ label: 'Registrar Entrada' }]} />
          <div className="max-w-2xl mx-auto">
            <Card variant="glow">
              <CardContent className="p-8">
                <div className="text-center mb-6">
                  <CheckCircle className="w-20 h-20 mx-auto text-[#16a34a] dark:text-[#4ade80] mb-4" />
                  <h2 className="text-3xl font-bold bg-gradient-to-r from-[#16a34a] to-[#4ade80] bg-clip-text text-transparent mb-2">
                    Vehiculo Registrado
                  </h2>
                  <p className="text-[#666666] dark:text-[#b3b3b3]">
                    Entregue el ticket al cliente
                  </p>
                </div>

            <div className="bg-gradient-to-br from-[#fafafa] to-white dark:from-[#212121] dark:to-[#1a1a1a] border-2 border-[#a855f7]/30 rounded-2xl p-8 mb-6">
              <div className="text-center mb-6">
                <div className="text-6xl font-bold bg-gradient-to-r from-[#33d9ff] to-[#a855f7] bg-clip-text text-transparent mb-2">
                  {vehiculoRegistrado.ticketId}
                </div>
                <p className="text-sm text-[#666666] dark:text-[#b3b3b3]">
                  Numero de Ticket
                </p>
              </div>

              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-[#666666] dark:text-[#808080] mb-1">Placa/Descripcion</p>
                  <p className="font-bold text-[#1a1a1a] dark:text-white">
                    {vehiculoRegistrado.placa || vehiculoRegistrado.descripcion}
                  </p>
                </div>
                <div>
                  <p className="text-[#666666] dark:text-[#808080] mb-1">Categoria</p>
                  <Badge variant="cyan" className="capitalize">{vehiculoRegistrado.categoria}</Badge>
                </div>
                <div>
                  <p className="text-[#666666] dark:text-[#808080] mb-1">Hora de Entrada</p>
                  <p className="font-bold text-[#1a1a1a] dark:text-white">
                    {formatDateTime(vehiculoRegistrado.horaEntrada)}
                  </p>
                </div>
                <div>
                  <p className="text-[#666666] dark:text-[#808080] mb-1">Tipo</p>
                  <p className="font-bold text-[#1a1a1a] dark:text-white">
                    {mensualidadActiva ? 'Mensualidad' : 'Ocasional'}
                  </p>
                </div>
              </div>
            </div>

            <div className="space-y-3">
              <Button onClick={handleImprimir} variant="primary" className="w-full" size="lg">
                <Printer className="w-5 h-5 mr-2" />
                Imprimir Ticket
              </Button>

              <div className="flex gap-4">
                <Button onClick={handleNuevoRegistro} variant="secondary" className="flex-1">
                  Registrar Otro Vehiculo
                </Button>
                <Button onClick={() => router.push('/portero')} variant="secondary" className="flex-1">
                  Ir al Dashboard
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
          </div>
        </div>

        {/* Componente de ticket para impresión (oculto en pantalla) */}
        <TicketImprimible vehiculo={vehiculoRegistrado} parqueadero={parqueadero} />
      </>
    );
  }

  return (
    <>
      <PorteroNav />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <Breadcrumbs items={[{ label: 'Registrar Entrada' }]} />
        <div className="max-w-2xl mx-auto">
          <div className="mb-6">
            <h1 className="text-3xl font-bold bg-gradient-to-r from-[#33d9ff] to-[#a855f7] bg-clip-text text-transparent mb-2">
              Registrar Entrada
            </h1>
            <p className="text-[#666666] dark:text-[#b3b3b3]">
              Ingresa los datos del vehiculo que esta entrando
            </p>
          </div>

      <Card variant="glow">
        <CardContent className="p-8">
          {error && (
            <div className="mb-6 p-4 bg-[#ef4444]/10 dark:bg-[#ef4444]/20 border border-[#ef4444]/30 rounded-lg">
              <p className="text-[#ef4444] dark:text-[#f87171] text-sm">{error}</p>
            </div>
          )}

          {mensualidadActiva && (
            <div className="mb-6 p-4 bg-[#16a34a]/10 dark:bg-[#16a34a]/20 border border-[#16a34a]/30 rounded-lg">
              <p className="text-[#16a34a] dark:text-[#4ade80] text-sm font-medium">
                ✓ Este vehiculo tiene mensualidad activa
              </p>
            </div>
          )}

          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-[#1a1a1a] dark:text-white mb-2">
                Categoria del Vehiculo
              </label>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {(['carro', 'moto', 'bicicleta', 'otros'] as CategoriaVehiculo[]).map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => {
                      setCategoria(cat);
                      setPlaca('');
                      setDescripcion('');
                    }}
                    className={`p-4 rounded-xl border-2 transition-all duration-300 capitalize ${
                      categoria === cat
                        ? 'border-[#a855f7] bg-[#a855f7]/10 text-[#a855f7] dark:shadow-[0_0_20px_rgba(168,85,247,0.3)]'
                        : 'border-[#e5e5e5] dark:border-[#333333] text-[#666666] dark:text-[#b3b3b3] hover:border-[#a855f7]/50'
                    }`}
                  >
                    <Car className="w-6 h-6 mx-auto mb-2" />
                    <span className="text-sm font-medium">{cat}</span>
                  </button>
                ))}
              </div>
            </div>

            {(categoria === 'carro' || categoria === 'moto') && (
              <div>
                <label htmlFor="placa" className="block text-sm font-medium text-[#1a1a1a] dark:text-white mb-2">
                  Placa del Vehiculo
                </label>
                <input
                  id="placa"
                  type="text"
                  value={placa}
                  onChange={(e) => setPlaca(e.target.value.toUpperCase())}
                  onBlur={verificarMensualidad}
                  placeholder="ABC123"
                  maxLength={6}
                  className="w-full px-4 py-3 bg-white dark:bg-[#212121] border-2 border-[#e5e5e5] dark:border-[#333333] rounded-lg focus:border-[#a855f7] dark:focus:border-[#a855f7] focus:ring-0 text-[#1a1a1a] dark:text-white placeholder-[#999999] dark:placeholder-[#666666] transition-colors uppercase"
                />
                <p className="text-xs text-[#666666] dark:text-[#808080] mt-2">
                  Formato: ABC123 (3 letras y 3 numeros)
                </p>
              </div>
            )}

            {(categoria === 'bicicleta' || categoria === 'otros') && (
              <div>
                <label htmlFor="descripcion" className="block text-sm font-medium text-[#1a1a1a] dark:text-white mb-2">
                  Descripcion del Vehiculo
                </label>
                <input
                  id="descripcion"
                  type="text"
                  value={descripcion}
                  onChange={(e) => setDescripcion(e.target.value)}
                  placeholder="Ej: Bicicleta roja marca XYZ"
                  className="w-full px-4 py-3 bg-white dark:bg-[#212121] border-2 border-[#e5e5e5] dark:border-[#333333] rounded-lg focus:border-[#a855f7] dark:focus:border-[#a855f7] focus:ring-0 text-[#1a1a1a] dark:text-white placeholder-[#999999] dark:placeholder-[#666666] transition-colors"
                />
              </div>
            )}

            <Button
              onClick={handleRegistrar}
              disabled={loading}
              variant="primary"
              className="w-full"
              size="lg"
            >
              {loading ? 'Registrando...' : 'Registrar Entrada'}
            </Button>
          </div>
        </CardContent>
      </Card>
        </div>
      </div>
    </>
  );
}
