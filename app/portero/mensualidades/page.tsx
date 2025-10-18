'use client';

import { useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useTenant } from '@/hooks/useTenant';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { PorteroNav } from '@/components/portero/portero-nav';
import { Breadcrumbs } from '@/components/portero/breadcrumbs';
import { Search, Calendar, User, Car } from 'lucide-react';
import {
  getMensualidadesByParqueadero,
  getMensualidadActivaByPlaca,
} from '@/lib/storage';
import { formatDate, formatCurrency, normalizarPlaca, estaVencida } from '@/lib/utils';

export default function ConsultarMensualidades() {
  const { user } = useAuth();
  const { parqueadero } = useTenant();

  const [busqueda, setBusqueda] = useState('');
  const [mostrarTodas, setMostrarTodas] = useState(false);

  if (!user || !parqueadero) return null;

  const todasMensualidades = getMensualidadesByParqueadero(parqueadero.id);
  const mensualidadesActivas = todasMensualidades.filter(
    (m) => m.estado === 'activa' && !estaVencida(m.fechaFin)
  );

  const mensualidadesAMostrar = mostrarTodas ? todasMensualidades : mensualidadesActivas;

  const mensualidadesFiltradas = busqueda.trim()
    ? mensualidadesAMostrar.filter((m) =>
        m.vehiculoPlaca.toLowerCase().includes(busqueda.toLowerCase()) ||
        m.clienteNombre.toLowerCase().includes(busqueda.toLowerCase())
      )
    : mensualidadesAMostrar;

  const buscarPorPlaca = () => {
    if (!busqueda.trim()) return;

    const placaNormalizada = normalizarPlaca(busqueda);
    const mensualidad = getMensualidadActivaByPlaca(placaNormalizada, parqueadero.id);

    if (!mensualidad) {
      alert('No se encontro mensualidad activa para esta placa');
    }
  };

  return (
    <>
      <PorteroNav />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <Breadcrumbs items={[{ label: 'Mensualidades' }]} />
        <div className="max-w-6xl mx-auto">
          <div className="mb-6">
            <h1 className="text-3xl font-bold bg-gradient-to-r from-[#33d9ff] to-[#a855f7] bg-clip-text text-transparent mb-2">
              Consultar Mensualidades
            </h1>
            <p className="text-[#666666] dark:text-[#b3b3b3]">
              Verifica los clientes con plan mensual activo
            </p>
          </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
        <Card variant="gradient">
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-gradient-to-br from-[#16a34a]/20 to-[#4ade80]/30 rounded-xl flex items-center justify-center">
                <Calendar className="w-6 h-6 text-[#16a34a] dark:text-[#4ade80]" />
              </div>
              <div>
                <p className="text-sm text-[#666666] dark:text-[#b3b3b3]">Mensualidades Activas</p>
                <p className="text-2xl font-bold text-[#1a1a1a] dark:text-white">
                  {mensualidadesActivas.length}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card variant="gradient">
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-gradient-to-br from-[#ef4444]/20 to-[#f87171]/30 rounded-xl flex items-center justify-center">
                <Calendar className="w-6 h-6 text-[#ef4444] dark:text-[#f87171]" />
              </div>
              <div>
                <p className="text-sm text-[#666666] dark:text-[#b3b3b3]">Vencidas</p>
                <p className="text-2xl font-bold text-[#1a1a1a] dark:text-white">
                  {todasMensualidades.filter((m) => estaVencida(m.fechaFin)).length}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card variant="gradient">
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-gradient-to-br from-[#a855f7]/20 to-[#a855f7]/30 rounded-xl flex items-center justify-center">
                <User className="w-6 h-6 text-[#9333ea] dark:text-[#a855f7]" />
              </div>
              <div>
                <p className="text-sm text-[#666666] dark:text-[#b3b3b3]">Total Clientes</p>
                <p className="text-2xl font-bold text-[#1a1a1a] dark:text-white">
                  {todasMensualidades.length}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card variant="glow" className="mb-6">
        <CardContent className="p-6">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 flex gap-4">
              <input
                type="text"
                value={busqueda}
                onChange={(e) => setBusqueda(e.target.value.toUpperCase())}
                onKeyDown={(e) => e.key === 'Enter' && buscarPorPlaca()}
                placeholder="Buscar por placa o nombre de cliente"
                className="flex-1 px-4 py-3 bg-white dark:bg-[#212121] border-2 border-[#e5e5e5] dark:border-[#333333] rounded-lg focus:border-[#a855f7] dark:focus:border-[#a855f7] focus:ring-0 text-[#1a1a1a] dark:text-white placeholder-[#999999] dark:placeholder-[#666666] transition-colors"
              />
              <Button onClick={buscarPorPlaca} variant="primary">
                <Search className="w-5 h-5 mr-2" />
                Buscar
              </Button>
            </div>
            <Button
              onClick={() => setMostrarTodas(!mostrarTodas)}
              variant="secondary"
            >
              {mostrarTodas ? 'Solo Activas' : 'Ver Todas'}
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card variant="glow">
        <CardContent className="p-6">
          <h2 className="text-xl font-bold text-[#1a1a1a] dark:text-white mb-4">
            {mostrarTodas ? 'Todas las Mensualidades' : 'Mensualidades Activas'}
          </h2>

          {mensualidadesFiltradas.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b-2 border-[#e5e5e5] dark:border-[#a855f7]/30 bg-gradient-to-r from-transparent via-[#a855f7]/5 to-transparent">
                    <th className="text-left py-4 px-4 text-sm font-semibold text-[#666666] dark:text-[#a855f7]">
                      Cliente
                    </th>
                    <th className="text-left py-4 px-4 text-sm font-semibold text-[#666666] dark:text-[#a855f7]">
                      Placa
                    </th>
                    <th className="text-left py-4 px-4 text-sm font-semibold text-[#666666] dark:text-[#a855f7]">
                      Monto Mensual
                    </th>
                    <th className="text-left py-4 px-4 text-sm font-semibold text-[#666666] dark:text-[#a855f7]">
                      Inicio
                    </th>
                    <th className="text-left py-4 px-4 text-sm font-semibold text-[#666666] dark:text-[#a855f7]">
                      Vencimiento
                    </th>
                    <th className="text-left py-4 px-4 text-sm font-semibold text-[#666666] dark:text-[#a855f7]">
                      Estado
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {mensualidadesFiltradas.map((mensualidad) => {
                    const vencida = estaVencida(mensualidad.fechaFin);
                    const activa = mensualidad.estado === 'activa' && !vencida;

                    return (
                      <tr
                        key={mensualidad.id}
                        className="border-b border-[#e5e5e5]/50 dark:border-[#333333]/50 hover:bg-gradient-to-r hover:from-[#a855f7]/5 hover:via-[#a855f7]/10 hover:to-[#a855f7]/5 transition-all duration-300 group"
                      >
                        <td className="py-4 px-4">
                          <div>
                            <p className="font-medium text-[#1a1a1a] dark:text-white">
                              {mensualidad.clienteNombre}
                            </p>
                            <p className="text-xs text-[#666666] dark:text-[#b3b3b3]">
                              {mensualidad.clienteTelefono}
                            </p>
                          </div>
                        </td>
                        <td className="py-4 px-4">
                          <div className="flex items-center gap-2">
                            <Car className="w-4 h-4 text-[#a855f7]" />
                            <span className="font-mono font-bold text-[#1a1a1a] dark:text-white">
                              {mensualidad.vehiculoPlaca}
                            </span>
                          </div>
                        </td>
                        <td className="py-4 px-4">
                          <span className="font-bold text-[#16a34a] dark:text-[#4ade80]">
                            {formatCurrency(mensualidad.montoMensual)}
                          </span>
                        </td>
                        <td className="py-4 px-4 text-sm text-[#666666] dark:text-[#b3b3b3]">
                          {formatDate(mensualidad.fechaInicio)}
                        </td>
                        <td className="py-4 px-4 text-sm text-[#666666] dark:text-[#b3b3b3]">
                          {formatDate(mensualidad.fechaFin)}
                        </td>
                        <td className="py-4 px-4">
                          {activa ? (
                            <Badge variant="success" glow>Activa</Badge>
                          ) : vencida ? (
                            <Badge variant="error" glow>Vencida</Badge>
                          ) : (
                            <Badge variant="warning" glow>Suspendida</Badge>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="text-center py-12">
              <Calendar className="w-16 h-16 mx-auto text-[#666666] dark:text-[#808080] mb-4 opacity-50" />
              <p className="text-[#666666] dark:text-[#b3b3b3]">
                {busqueda.trim()
                  ? 'No se encontraron mensualidades con esa busqueda'
                  : 'No hay mensualidades registradas'}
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
