'use client';

import { useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useTenant } from '@/hooks/useTenant';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { AdminNav } from '@/components/admin/admin-nav';
import { Breadcrumbs } from '@/components/admin/breadcrumbs';
import { Plus, Calendar, User, Car, Mail, Phone, Edit, XCircle, Search } from 'lucide-react';
import {
  getMensualidadesByParqueadero,
  addMensualidad,
  updateMensualidad,
} from '@/lib/storage';
import { formatDate, formatCurrency, normalizarPlaca, validarPlaca, estaVencida } from '@/lib/utils';
import type { Mensualidad } from '@/lib/types';

export default function MensualidadesAdmin() {
  const { user } = useAuth();
  const { parqueadero } = useTenant();

  const [mostrarFormulario, setMostrarFormulario] = useState(false);
  const [mensualidadEditando, setMensualidadEditando] = useState<Mensualidad | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [busqueda, setBusqueda] = useState('');
  const [filtroEstado, setFiltroEstado] = useState<'todas' | 'activas' | 'vencidas'>('activas');

  // Form state
  const [formData, setFormData] = useState({
    vehiculoPlaca: '',
    clienteNombre: '',
    clienteTelefono: '',
    clienteEmail: '',
    fechaInicio: '',
    fechaFin: '',
    montoMensual: 0,
  });

  if (!user || !parqueadero) return null;

  const todasMensualidades = getMensualidadesByParqueadero(parqueadero.id);

  // Filtrar por estado
  let mensualidadesFiltradas = todasMensualidades;
  if (filtroEstado === 'activas') {
    mensualidadesFiltradas = todasMensualidades.filter(
      (m) => m.estado === 'activa' && !estaVencida(m.fechaFin)
    );
  } else if (filtroEstado === 'vencidas') {
    mensualidadesFiltradas = todasMensualidades.filter((m) => estaVencida(m.fechaFin));
  }

  // Filtrar por búsqueda
  if (busqueda.trim()) {
    mensualidadesFiltradas = mensualidadesFiltradas.filter(
      (m) =>
        m.vehiculoPlaca.toLowerCase().includes(busqueda.toLowerCase()) ||
        m.clienteNombre.toLowerCase().includes(busqueda.toLowerCase()) ||
        m.clienteTelefono.includes(busqueda)
    );
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (
        !formData.vehiculoPlaca.trim() ||
        !formData.clienteNombre.trim() ||
        !formData.clienteTelefono.trim() ||
        !formData.fechaInicio ||
        !formData.fechaFin
      ) {
        setError('Todos los campos son obligatorios excepto el email');
        setLoading(false);
        return;
      }

      if (!validarPlaca(formData.vehiculoPlaca)) {
        setError('Formato de placa inválido (debe ser ABC123)');
        setLoading(false);
        return;
      }

      if (formData.montoMensual <= 0) {
        setError('El monto mensual debe ser mayor a 0');
        setLoading(false);
        return;
      }

      const fechaInicio = new Date(formData.fechaInicio);
      const fechaFin = new Date(formData.fechaFin);

      if (fechaFin <= fechaInicio) {
        setError('La fecha de fin debe ser posterior a la fecha de inicio');
        setLoading(false);
        return;
      }

      if (mensualidadEditando) {
        // Editar mensualidad existente
        updateMensualidad(mensualidadEditando.id, {
          vehiculoPlaca: normalizarPlaca(formData.vehiculoPlaca),
          clienteNombre: formData.clienteNombre.trim(),
          clienteTelefono: formData.clienteTelefono.trim(),
          clienteEmail: formData.clienteEmail.trim(),
          fechaInicio: fechaInicio.toISOString(),
          fechaFin: fechaFin.toISOString(),
          montoMensual: formData.montoMensual,
        });
      } else {
        // Crear nueva mensualidad
        addMensualidad({
          parqueaderoId: parqueadero.id,
          vehiculoPlaca: normalizarPlaca(formData.vehiculoPlaca),
          clienteNombre: formData.clienteNombre.trim(),
          clienteTelefono: formData.clienteTelefono.trim(),
          clienteEmail: formData.clienteEmail.trim(),
          fechaInicio: fechaInicio.toISOString(),
          fechaFin: fechaFin.toISOString(),
          montoMensual: formData.montoMensual,
        });
      }

      // Limpiar formulario
      setFormData({
        vehiculoPlaca: '',
        clienteNombre: '',
        clienteTelefono: '',
        clienteEmail: '',
        fechaInicio: '',
        fechaFin: '',
        montoMensual: 0,
      });
      setMostrarFormulario(false);
      setMensualidadEditando(null);
    } catch {
      setError('Error al guardar la mensualidad');
    } finally {
      setLoading(false);
    }
  };

  const handleEditar = (mensualidad: Mensualidad) => {
    setMensualidadEditando(mensualidad);
    setFormData({
      vehiculoPlaca: mensualidad.vehiculoPlaca,
      clienteNombre: mensualidad.clienteNombre,
      clienteTelefono: mensualidad.clienteTelefono,
      clienteEmail: mensualidad.clienteEmail,
      fechaInicio: new Date(mensualidad.fechaInicio).toISOString().split('T')[0],
      fechaFin: new Date(mensualidad.fechaFin).toISOString().split('T')[0],
      montoMensual: mensualidad.montoMensual,
    });
    setMostrarFormulario(true);
  };

  const handleCancelar = () => {
    setMostrarFormulario(false);
    setMensualidadEditando(null);
    setFormData({
      vehiculoPlaca: '',
      clienteNombre: '',
      clienteTelefono: '',
      clienteEmail: '',
      fechaInicio: '',
      fechaFin: '',
      montoMensual: 0,
    });
    setError('');
  };

  const handleCancelarMensualidad = (mensualidad: Mensualidad) => {
    if (confirm(`¿Estás seguro de cancelar la mensualidad de ${mensualidad.clienteNombre}?`)) {
      updateMensualidad(mensualidad.id, { estado: 'cancelada' });
    }
  };

  return (
    <>
      <AdminNav />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <Breadcrumbs items={[{ label: 'Mensualidades' }]} />

        <div className="mb-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold bg-gradient-to-r from-[#33d9ff] to-[#a855f7] bg-clip-text text-transparent mb-2">
              Gestión de Mensualidades
            </h1>
            <p className="text-[#666666] dark:text-[#b3b3b3]">
              Administra los planes mensuales de tus clientes
            </p>
          </div>

          {!mostrarFormulario && (
            <Button onClick={() => setMostrarFormulario(true)} variant="primary">
              <Plus className="w-5 h-5 mr-2" />
              Nueva Mensualidad
            </Button>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
          <Card variant="gradient">
            <CardContent className="p-6">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-gradient-to-br from-[#16a34a]/20 to-[#4ade80]/30 rounded-xl flex items-center justify-center">
                  <Calendar className="w-6 h-6 text-[#16a34a] dark:text-[#4ade80]" />
                </div>
                <div>
                  <p className="text-sm text-[#666666] dark:text-[#b3b3b3]">Activas</p>
                  <p className="text-2xl font-bold text-[#1a1a1a] dark:text-white">
                    {todasMensualidades.filter((m) => m.estado === 'activa' && !estaVencida(m.fechaFin)).length}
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
                  <p className="text-sm text-[#666666] dark:text-[#b3b3b3]">Total</p>
                  <p className="text-2xl font-bold text-[#1a1a1a] dark:text-white">
                    {todasMensualidades.length}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {mostrarFormulario && (
          <Card variant="glow" className="mb-6">
            <CardContent className="p-6">
              <h2 className="text-xl font-bold text-[#1a1a1a] dark:text-white mb-6">
                {mensualidadEditando ? 'Editar Mensualidad' : 'Nueva Mensualidad'}
              </h2>

              {error && (
                <div className="mb-6 p-4 bg-[#ef4444]/10 dark:bg-[#ef4444]/20 border border-[#ef4444]/30 rounded-lg">
                  <p className="text-[#ef4444] dark:text-[#f87171] text-sm">{error}</p>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                  <h3 className="text-md font-semibold text-[#1a1a1a] dark:text-white mb-4">
                    Información del Cliente
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="clienteNombre" className="block text-sm font-medium text-[#1a1a1a] dark:text-white mb-2">
                        Nombre Completo
                      </label>
                      <input
                        id="clienteNombre"
                        type="text"
                        value={formData.clienteNombre}
                        onChange={(e) => setFormData({ ...formData, clienteNombre: e.target.value })}
                        placeholder="Juan Pérez"
                        className="w-full px-4 py-3 bg-white dark:bg-[#212121] border-2 border-[#e5e5e5] dark:border-[#333333] rounded-lg focus:border-[#a855f7] dark:focus:border-[#a855f7] focus:ring-0 text-[#1a1a1a] dark:text-white placeholder-[#999999] dark:placeholder-[#666666] transition-colors"
                      />
                    </div>

                    <div>
                      <label htmlFor="clienteTelefono" className="block text-sm font-medium text-[#1a1a1a] dark:text-white mb-2">
                        Teléfono
                      </label>
                      <input
                        id="clienteTelefono"
                        type="tel"
                        value={formData.clienteTelefono}
                        onChange={(e) => setFormData({ ...formData, clienteTelefono: e.target.value })}
                        placeholder="3001234567"
                        className="w-full px-4 py-3 bg-white dark:bg-[#212121] border-2 border-[#e5e5e5] dark:border-[#333333] rounded-lg focus:border-[#a855f7] dark:focus:border-[#a855f7] focus:ring-0 text-[#1a1a1a] dark:text-white placeholder-[#999999] dark:placeholder-[#666666] transition-colors"
                      />
                    </div>

                    <div className="md:col-span-2">
                      <label htmlFor="clienteEmail" className="block text-sm font-medium text-[#1a1a1a] dark:text-white mb-2">
                        Email (Opcional)
                      </label>
                      <input
                        id="clienteEmail"
                        type="email"
                        value={formData.clienteEmail}
                        onChange={(e) => setFormData({ ...formData, clienteEmail: e.target.value })}
                        placeholder="cliente@ejemplo.com"
                        className="w-full px-4 py-3 bg-white dark:bg-[#212121] border-2 border-[#e5e5e5] dark:border-[#333333] rounded-lg focus:border-[#a855f7] dark:focus:border-[#a855f7] focus:ring-0 text-[#1a1a1a] dark:text-white placeholder-[#999999] dark:placeholder-[#666666] transition-colors"
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <h3 className="text-md font-semibold text-[#1a1a1a] dark:text-white mb-4">
                    Información del Vehículo y Plan
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="vehiculoPlaca" className="block text-sm font-medium text-[#1a1a1a] dark:text-white mb-2">
                        Placa del Vehículo
                      </label>
                      <input
                        id="vehiculoPlaca"
                        type="text"
                        value={formData.vehiculoPlaca}
                        onChange={(e) => setFormData({ ...formData, vehiculoPlaca: e.target.value.toUpperCase() })}
                        placeholder="ABC123"
                        maxLength={6}
                        className="w-full px-4 py-3 bg-white dark:bg-[#212121] border-2 border-[#e5e5e5] dark:border-[#333333] rounded-lg focus:border-[#a855f7] dark:focus:border-[#a855f7] focus:ring-0 text-[#1a1a1a] dark:text-white placeholder-[#999999] dark:placeholder-[#666666] transition-colors uppercase"
                      />
                    </div>

                    <div>
                      <label htmlFor="montoMensual" className="block text-sm font-medium text-[#1a1a1a] dark:text-white mb-2">
                        Monto Mensual (COP)
                      </label>
                      <input
                        id="montoMensual"
                        type="number"
                        min="0"
                        step="1000"
                        value={formData.montoMensual}
                        onChange={(e) => setFormData({ ...formData, montoMensual: parseInt(e.target.value) || 0 })}
                        placeholder="150000"
                        className="w-full px-4 py-3 bg-white dark:bg-[#212121] border-2 border-[#e5e5e5] dark:border-[#333333] rounded-lg focus:border-[#a855f7] dark:focus:border-[#a855f7] focus:ring-0 text-[#1a1a1a] dark:text-white placeholder-[#999999] dark:placeholder-[#666666] transition-colors"
                      />
                    </div>

                    <div>
                      <label htmlFor="fechaInicio" className="block text-sm font-medium text-[#1a1a1a] dark:text-white mb-2">
                        Fecha de Inicio
                      </label>
                      <input
                        id="fechaInicio"
                        type="date"
                        value={formData.fechaInicio}
                        onChange={(e) => setFormData({ ...formData, fechaInicio: e.target.value })}
                        className="w-full px-4 py-3 bg-white dark:bg-[#212121] border-2 border-[#e5e5e5] dark:border-[#333333] rounded-lg focus:border-[#a855f7] dark:focus:border-[#a855f7] focus:ring-0 text-[#1a1a1a] dark:text-white transition-colors"
                      />
                    </div>

                    <div>
                      <label htmlFor="fechaFin" className="block text-sm font-medium text-[#1a1a1a] dark:text-white mb-2">
                        Fecha de Fin
                      </label>
                      <input
                        id="fechaFin"
                        type="date"
                        value={formData.fechaFin}
                        onChange={(e) => setFormData({ ...formData, fechaFin: e.target.value })}
                        className="w-full px-4 py-3 bg-white dark:bg-[#212121] border-2 border-[#e5e5e5] dark:border-[#333333] rounded-lg focus:border-[#a855f7] dark:focus:border-[#a855f7] focus:ring-0 text-[#1a1a1a] dark:text-white transition-colors"
                      />
                    </div>
                  </div>
                </div>

                <div className="flex gap-4 pt-4">
                  <Button type="submit" disabled={loading} variant="primary" className="flex-1">
                    {loading ? 'Guardando...' : mensualidadEditando ? 'Actualizar' : 'Crear Mensualidad'}
                  </Button>
                  <Button type="button" onClick={handleCancelar} variant="secondary" className="flex-1">
                    Cancelar
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        )}

        <Card variant="glow" className="mb-6">
          <CardContent className="p-6">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1 flex gap-4">
                <input
                  type="text"
                  value={busqueda}
                  onChange={(e) => setBusqueda(e.target.value.toUpperCase())}
                  placeholder="Buscar por placa, nombre o teléfono"
                  className="flex-1 px-4 py-3 bg-white dark:bg-[#212121] border-2 border-[#e5e5e5] dark:border-[#333333] rounded-lg focus:border-[#a855f7] dark:focus:border-[#a855f7] focus:ring-0 text-[#1a1a1a] dark:text-white placeholder-[#999999] dark:placeholder-[#666666] transition-colors"
                />
                <Button variant="primary">
                  <Search className="w-5 h-5" />
                </Button>
              </div>
              <div className="flex gap-2">
                <Button
                  onClick={() => setFiltroEstado('todas')}
                  variant={filtroEstado === 'todas' ? 'primary' : 'secondary'}
                  size="sm"
                >
                  Todas
                </Button>
                <Button
                  onClick={() => setFiltroEstado('activas')}
                  variant={filtroEstado === 'activas' ? 'primary' : 'secondary'}
                  size="sm"
                >
                  Activas
                </Button>
                <Button
                  onClick={() => setFiltroEstado('vencidas')}
                  variant={filtroEstado === 'vencidas' ? 'primary' : 'secondary'}
                  size="sm"
                >
                  Vencidas
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card variant="glow">
          <CardContent className="p-6">
            <h2 className="text-xl font-bold text-[#1a1a1a] dark:text-white mb-4">
              Lista de Mensualidades ({mensualidadesFiltradas.length})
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
                        Monto
                      </th>
                      <th className="text-left py-4 px-4 text-sm font-semibold text-[#666666] dark:text-[#a855f7]">
                        Vigencia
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
                    {mensualidadesFiltradas.map((mensualidad) => {
                      const vencida = estaVencida(mensualidad.fechaFin);
                      const activa = mensualidad.estado === 'activa' && !vencida;

                      return (
                        <tr
                          key={mensualidad.id}
                          className="border-b border-[#e5e5e5]/50 dark:border-[#333333]/50 hover:bg-gradient-to-r hover:from-[#a855f7]/5 hover:via-[#a855f7]/10 hover:to-[#a855f7]/5 transition-all duration-300"
                        >
                          <td className="py-4 px-4">
                            <div>
                              <p className="font-medium text-[#1a1a1a] dark:text-white">
                                {mensualidad.clienteNombre}
                              </p>
                              <div className="flex items-center gap-2 text-xs text-[#666666] dark:text-[#b3b3b3] mt-1">
                                <Phone className="w-3 h-3" />
                                {mensualidad.clienteTelefono}
                              </div>
                              {mensualidad.clienteEmail && (
                                <div className="flex items-center gap-2 text-xs text-[#666666] dark:text-[#b3b3b3]">
                                  <Mail className="w-3 h-3" />
                                  {mensualidad.clienteEmail}
                                </div>
                              )}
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
                            <div>
                              <p>{formatDate(mensualidad.fechaInicio)}</p>
                              <p>{formatDate(mensualidad.fechaFin)}</p>
                            </div>
                          </td>
                          <td className="py-4 px-4">
                            {activa ? (
                              <Badge variant="success" glow>Activa</Badge>
                            ) : vencida ? (
                              <Badge variant="error" glow>Vencida</Badge>
                            ) : (
                              <Badge variant="warning" glow>Cancelada</Badge>
                            )}
                          </td>
                          <td className="py-4 px-4">
                            <div className="flex items-center gap-2">
                              <Button
                                onClick={() => handleEditar(mensualidad)}
                                variant="secondary"
                                size="sm"
                              >
                                <Edit className="w-4 h-4" />
                              </Button>
                              {activa && (
                                <Button
                                  onClick={() => handleCancelarMensualidad(mensualidad)}
                                  variant="danger"
                                  size="sm"
                                >
                                  <XCircle className="w-4 h-4" />
                                </Button>
                              )}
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
                <Calendar className="w-16 h-16 mx-auto text-[#666666] dark:text-[#808080] mb-4 opacity-50" />
                <p className="text-[#666666] dark:text-[#b3b3b3]">
                  {busqueda.trim()
                    ? 'No se encontraron mensualidades con esa búsqueda'
                    : 'No hay mensualidades registradas. Crea la primera para comenzar.'}
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </>
  );
}
