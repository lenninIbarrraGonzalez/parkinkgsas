'use client';

import { useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { SuperAdminNav } from '@/components/superadmin/superadmin-nav';
import { Breadcrumbs } from '@/components/admin/breadcrumbs';
import { Building2, Plus, Edit, CheckCircle, XCircle, Mail, Phone, MapPin, Users as UsersIcon } from 'lucide-react';
import {
  getParqueaderos,
  addParqueadero,
  updateParqueadero,
  crearTarifasPredeterminadas,
  addUsuario,
  getVehiculosActivosByParqueadero,
  getUsuariosByParqueadero,
} from '@/lib/storage';
import type { Parqueadero } from '@/lib/types';

export default function ParqueaderosManagement() {
  const { user } = useAuth();

  const [mostrarFormulario, setMostrarFormulario] = useState(false);
  const [parqueaderoEditando, setParqueaderoEditando] = useState<Parqueadero | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Form state
  const [formData, setFormData] = useState({
    nombre: '',
    direccion: '',
    telefono: '',
    email: '',
    capacidad: 50,
    // Datos del admin
    adminNombre: '',
    adminEmail: '',
    adminPassword: '',
  });

  if (!user || user.rol !== 'superadmin') return null;

  const parqueaderos = getParqueaderos();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (
        !formData.nombre.trim() ||
        !formData.direccion.trim() ||
        !formData.telefono.trim() ||
        !formData.email.trim()
      ) {
        setError('Todos los campos del parqueadero son obligatorios');
        setLoading(false);
        return;
      }

      if (formData.capacidad <= 0) {
        setError('La capacidad debe ser mayor a 0');
        setLoading(false);
        return;
      }

      if (parqueaderoEditando) {
        // Editar parqueadero existente
        updateParqueadero(parqueaderoEditando.id, {
          nombre: formData.nombre.trim(),
          direccion: formData.direccion.trim(),
          telefono: formData.telefono.trim(),
          email: formData.email.trim(),
          capacidad: formData.capacidad,
        });
      } else {
        // Crear nuevo parqueadero
        if (!formData.adminNombre.trim() || !formData.adminEmail.trim() || !formData.adminPassword.trim()) {
          setError('Todos los campos del administrador son obligatorios');
          setLoading(false);
          return;
        }

        // 1. Crear el parqueadero
        const nuevoParqueadero = addParqueadero({
          nombre: formData.nombre.trim(),
          direccion: formData.direccion.trim(),
          telefono: formData.telefono.trim(),
          email: formData.email.trim(),
          capacidad: formData.capacidad,
        });

        // 2. Crear las tarifas predeterminadas
        crearTarifasPredeterminadas(nuevoParqueadero.id);

        // 3. Crear el usuario administrador
        addUsuario({
          nombre: formData.adminNombre.trim(),
          email: formData.adminEmail.trim(),
          password: formData.adminPassword,
          rol: 'admin',
          parqueaderoId: nuevoParqueadero.id,
        });
      }

      // Limpiar formulario
      setFormData({
        nombre: '',
        direccion: '',
        telefono: '',
        email: '',
        capacidad: 50,
        adminNombre: '',
        adminEmail: '',
        adminPassword: '',
      });
      setMostrarFormulario(false);
      setParqueaderoEditando(null);
    } catch (err) {
      setError('Error al guardar el parqueadero');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleEditar = (parqueadero: Parqueadero) => {
    setParqueaderoEditando(parqueadero);
    setFormData({
      nombre: parqueadero.nombre,
      direccion: parqueadero.direccion,
      telefono: parqueadero.telefono,
      email: parqueadero.email,
      capacidad: parqueadero.capacidad,
      adminNombre: '',
      adminEmail: '',
      adminPassword: '',
    });
    setMostrarFormulario(true);
  };

  const handleToggleEstado = (parqueadero: Parqueadero) => {
    const nuevoEstado = !parqueadero.activo;
    updateParqueadero(parqueadero.id, { activo: nuevoEstado });
  };

  const handleCancelar = () => {
    setMostrarFormulario(false);
    setParqueaderoEditando(null);
    setFormData({
      nombre: '',
      direccion: '',
      telefono: '',
      email: '',
      capacidad: 50,
      adminNombre: '',
      adminEmail: '',
      adminPassword: '',
    });
    setError('');
  };

  return (
    <>
      <SuperAdminNav />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <Breadcrumbs items={[{ label: 'Parqueaderos' }]} />

        <div className="mb-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold bg-gradient-to-r from-[#33d9ff] to-[#a855f7] bg-clip-text text-transparent mb-2">
              Gestión de Parqueaderos
            </h1>
            <p className="text-[#666666] dark:text-[#b3b3b3]">
              Administra todos los parqueaderos de la plataforma
            </p>
          </div>

          {!mostrarFormulario && (
            <Button onClick={() => setMostrarFormulario(true)} variant="primary">
              <Plus className="w-5 h-5 mr-2" />
              Nuevo Parqueadero
            </Button>
          )}
        </div>

        {mostrarFormulario && (
          <Card variant="glow" className="mb-6">
            <CardContent className="p-6">
              <h2 className="text-xl font-bold text-[#1a1a1a] dark:text-white mb-6">
                {parqueaderoEditando ? 'Editar Parqueadero' : 'Nuevo Parqueadero'}
              </h2>

              {error && (
                <div className="mb-6 p-4 bg-[#ef4444]/10 dark:bg-[#ef4444]/20 border border-[#ef4444]/30 rounded-lg">
                  <p className="text-[#ef4444] dark:text-[#f87171] text-sm">{error}</p>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Información del Parqueadero */}
                <div>
                  <h3 className="text-lg font-bold text-[#1a1a1a] dark:text-white mb-4 flex items-center gap-2">
                    <Building2 className="w-5 h-5 text-[#a855f7]" />
                    Información del Parqueadero
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="nombre" className="block text-sm font-medium text-[#1a1a1a] dark:text-white mb-2">
                        Nombre del Parqueadero
                      </label>
                      <input
                        id="nombre"
                        type="text"
                        value={formData.nombre}
                        onChange={(e) => setFormData({ ...formData, nombre: e.target.value })}
                        placeholder="Ej: Parking Centro"
                        className="w-full px-4 py-3 bg-white dark:bg-[#212121] border-2 border-[#e5e5e5] dark:border-[#333333] rounded-lg focus:border-[#a855f7] dark:focus:border-[#a855f7] focus:ring-0 text-[#1a1a1a] dark:text-white placeholder-[#999999] dark:placeholder-[#666666] transition-colors"
                      />
                    </div>

                    <div>
                      <label htmlFor="capacidad" className="block text-sm font-medium text-[#1a1a1a] dark:text-white mb-2">
                        Capacidad (Espacios)
                      </label>
                      <input
                        id="capacidad"
                        type="number"
                        min="1"
                        step="1"
                        value={formData.capacidad}
                        onChange={(e) => setFormData({ ...formData, capacidad: parseInt(e.target.value) || 0 })}
                        placeholder="50"
                        className="w-full px-4 py-3 bg-white dark:bg-[#212121] border-2 border-[#e5e5e5] dark:border-[#333333] rounded-lg focus:border-[#a855f7] dark:focus:border-[#a855f7] focus:ring-0 text-[#1a1a1a] dark:text-white placeholder-[#999999] dark:placeholder-[#666666] transition-colors"
                      />
                    </div>

                    <div className="md:col-span-2">
                      <label htmlFor="direccion" className="block text-sm font-medium text-[#1a1a1a] dark:text-white mb-2">
                        Dirección
                      </label>
                      <input
                        id="direccion"
                        type="text"
                        value={formData.direccion}
                        onChange={(e) => setFormData({ ...formData, direccion: e.target.value })}
                        placeholder="Calle 123 #45-67, Ciudad"
                        className="w-full px-4 py-3 bg-white dark:bg-[#212121] border-2 border-[#e5e5e5] dark:border-[#333333] rounded-lg focus:border-[#a855f7] dark:focus:border-[#a855f7] focus:ring-0 text-[#1a1a1a] dark:text-white placeholder-[#999999] dark:placeholder-[#666666] transition-colors"
                      />
                    </div>

                    <div>
                      <label htmlFor="telefono" className="block text-sm font-medium text-[#1a1a1a] dark:text-white mb-2">
                        Teléfono
                      </label>
                      <input
                        id="telefono"
                        type="tel"
                        value={formData.telefono}
                        onChange={(e) => setFormData({ ...formData, telefono: e.target.value })}
                        placeholder="3001234567"
                        className="w-full px-4 py-3 bg-white dark:bg-[#212121] border-2 border-[#e5e5e5] dark:border-[#333333] rounded-lg focus:border-[#a855f7] dark:focus:border-[#a855f7] focus:ring-0 text-[#1a1a1a] dark:text-white placeholder-[#999999] dark:placeholder-[#666666] transition-colors"
                      />
                    </div>

                    <div>
                      <label htmlFor="email" className="block text-sm font-medium text-[#1a1a1a] dark:text-white mb-2">
                        Email
                      </label>
                      <input
                        id="email"
                        type="email"
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        placeholder="contacto@parqueadero.com"
                        className="w-full px-4 py-3 bg-white dark:bg-[#212121] border-2 border-[#e5e5e5] dark:border-[#333333] rounded-lg focus:border-[#a855f7] dark:focus:border-[#a855f7] focus:ring-0 text-[#1a1a1a] dark:text-white placeholder-[#999999] dark:placeholder-[#666666] transition-colors"
                      />
                    </div>
                  </div>
                </div>

                {/* Información del Administrador (solo al crear) */}
                {!parqueaderoEditando && (
                  <div>
                    <h3 className="text-lg font-bold text-[#1a1a1a] dark:text-white mb-4 flex items-center gap-2">
                      <UsersIcon className="w-5 h-5 text-[#a855f7]" />
                      Administrador del Parqueadero
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label htmlFor="adminNombre" className="block text-sm font-medium text-[#1a1a1a] dark:text-white mb-2">
                          Nombre Completo
                        </label>
                        <input
                          id="adminNombre"
                          type="text"
                          value={formData.adminNombre}
                          onChange={(e) => setFormData({ ...formData, adminNombre: e.target.value })}
                          placeholder="Juan Pérez"
                          className="w-full px-4 py-3 bg-white dark:bg-[#212121] border-2 border-[#e5e5e5] dark:border-[#333333] rounded-lg focus:border-[#a855f7] dark:focus:border-[#a855f7] focus:ring-0 text-[#1a1a1a] dark:text-white placeholder-[#999999] dark:placeholder-[#666666] transition-colors"
                        />
                      </div>

                      <div>
                        <label htmlFor="adminEmail" className="block text-sm font-medium text-[#1a1a1a] dark:text-white mb-2">
                          Email
                        </label>
                        <input
                          id="adminEmail"
                          type="email"
                          value={formData.adminEmail}
                          onChange={(e) => setFormData({ ...formData, adminEmail: e.target.value })}
                          placeholder="admin@parqueadero.com"
                          className="w-full px-4 py-3 bg-white dark:bg-[#212121] border-2 border-[#e5e5e5] dark:border-[#333333] rounded-lg focus:border-[#a855f7] dark:focus:border-[#a855f7] focus:ring-0 text-[#1a1a1a] dark:text-white placeholder-[#999999] dark:placeholder-[#666666] transition-colors"
                        />
                      </div>

                      <div className="md:col-span-2">
                        <label htmlFor="adminPassword" className="block text-sm font-medium text-[#1a1a1a] dark:text-white mb-2">
                          Contraseña
                        </label>
                        <input
                          id="adminPassword"
                          type="password"
                          value={formData.adminPassword}
                          onChange={(e) => setFormData({ ...formData, adminPassword: e.target.value })}
                          placeholder="Contraseña segura"
                          className="w-full px-4 py-3 bg-white dark:bg-[#212121] border-2 border-[#e5e5e5] dark:border-[#333333] rounded-lg focus:border-[#a855f7] dark:focus:border-[#a855f7] focus:ring-0 text-[#1a1a1a] dark:text-white placeholder-[#999999] dark:placeholder-[#666666] transition-colors"
                        />
                      </div>
                    </div>
                  </div>
                )}

                <div className="flex gap-4 pt-4">
                  <Button type="submit" disabled={loading} variant="primary" className="flex-1">
                    {loading ? 'Guardando...' : parqueaderoEditando ? 'Actualizar' : 'Crear Parqueadero'}
                  </Button>
                  <Button type="button" onClick={handleCancelar} variant="secondary" className="flex-1">
                    Cancelar
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        )}

        <Card variant="glow">
          <CardContent className="p-6">
            <h2 className="text-xl font-bold text-[#1a1a1a] dark:text-white mb-4">
              Lista de Parqueaderos ({parqueaderos.length})
            </h2>

            {parqueaderos.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b-2 border-[#e5e5e5] dark:border-[#a855f7]/30 bg-gradient-to-r from-transparent via-[#a855f7]/5 to-transparent">
                      <th className="text-left py-4 px-4 text-sm font-semibold text-[#666666] dark:text-[#a855f7]">
                        Parqueadero
                      </th>
                      <th className="text-left py-4 px-4 text-sm font-semibold text-[#666666] dark:text-[#a855f7]">
                        Ubicación
                      </th>
                      <th className="text-left py-4 px-4 text-sm font-semibold text-[#666666] dark:text-[#a855f7]">
                        Contacto
                      </th>
                      <th className="text-left py-4 px-4 text-sm font-semibold text-[#666666] dark:text-[#a855f7]">
                        Ocupación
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
                    {parqueaderos.map((parqueadero) => {
                      const vehiculosActivos = getVehiculosActivosByParqueadero(parqueadero.id).length;
                      const ocupacion = Math.round((vehiculosActivos / parqueadero.capacidad) * 100);
                      const usuarios = getUsuariosByParqueadero(parqueadero.id);

                      return (
                        <tr
                          key={parqueadero.id}
                          className="border-b border-[#e5e5e5]/50 dark:border-[#333333]/50 hover:bg-gradient-to-r hover:from-[#a855f7]/5 hover:via-[#a855f7]/10 hover:to-[#a855f7]/5 transition-all duration-300"
                        >
                          <td className="py-4 px-4">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 bg-gradient-to-br from-[#a855f7] to-[#33d9ff] rounded-full flex items-center justify-center">
                                <Building2 className="w-5 h-5 text-white" />
                              </div>
                              <div>
                                <p className="font-medium text-[#1a1a1a] dark:text-white">{parqueadero.nombre}</p>
                                <p className="text-xs text-[#666666] dark:text-[#b3b3b3]">{usuarios.length} usuarios</p>
                              </div>
                            </div>
                          </td>
                          <td className="py-4 px-4">
                            <div className="flex items-start gap-2">
                              <MapPin className="w-4 h-4 text-[#666666] dark:text-[#b3b3b3] mt-0.5 flex-shrink-0" />
                              <span className="text-sm text-[#666666] dark:text-[#b3b3b3]">{parqueadero.direccion}</span>
                            </div>
                          </td>
                          <td className="py-4 px-4">
                            <div className="space-y-1">
                              <div className="flex items-center gap-2">
                                <Phone className="w-4 h-4 text-[#666666] dark:text-[#b3b3b3]" />
                                <span className="text-sm text-[#666666] dark:text-[#b3b3b3]">{parqueadero.telefono}</span>
                              </div>
                              <div className="flex items-center gap-2">
                                <Mail className="w-4 h-4 text-[#666666] dark:text-[#b3b3b3]" />
                                <span className="text-sm text-[#666666] dark:text-[#b3b3b3]">{parqueadero.email}</span>
                              </div>
                            </div>
                          </td>
                          <td className="py-4 px-4">
                            <div>
                              <p className="text-sm font-bold text-[#1a1a1a] dark:text-white">
                                {vehiculosActivos}/{parqueadero.capacidad}
                              </p>
                              <p className="text-xs text-[#666666] dark:text-[#b3b3b3]">
                                {ocupacion}% ocupado
                              </p>
                            </div>
                          </td>
                          <td className="py-4 px-4">
                            {parqueadero.activo ? (
                              <Badge variant="success" glow>Activo</Badge>
                            ) : (
                              <Badge variant="error" glow>Inactivo</Badge>
                            )}
                          </td>
                          <td className="py-4 px-4">
                            <div className="flex items-center gap-2">
                              <Button
                                onClick={() => handleEditar(parqueadero)}
                                variant="secondary"
                                size="sm"
                              >
                                <Edit className="w-4 h-4" />
                              </Button>
                              <Button
                                onClick={() => handleToggleEstado(parqueadero)}
                                variant={parqueadero.activo ? 'danger' : 'success'}
                                size="sm"
                              >
                                {parqueadero.activo ? (
                                  <XCircle className="w-4 h-4" />
                                ) : (
                                  <CheckCircle className="w-4 h-4" />
                                )}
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
                <Building2 className="w-16 h-16 mx-auto text-[#666666] dark:text-[#808080] mb-4 opacity-50" />
                <p className="text-[#666666] dark:text-[#b3b3b3]">
                  No hay parqueaderos registrados. Crea el primero para comenzar.
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </>
  );
}
