'use client';

import { useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useTenant } from '@/hooks/useTenant';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { AdminNav } from '@/components/admin/admin-nav';
import { Breadcrumbs } from '@/components/admin/breadcrumbs';
import { Settings, Building2, MapPin, Phone, Mail, Users, CheckCircle } from 'lucide-react';
import { updateParqueadero } from '@/lib/storage';

export default function Configuracion() {
  const { user } = useAuth();
  const { parqueadero } = useTenant();

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const [formData, setFormData] = useState({
    nombre: parqueadero?.nombre || '',
    direccion: parqueadero?.direccion || '',
    telefono: parqueadero?.telefono || '',
    email: parqueadero?.email || '',
    capacidad: parqueadero?.capacidad || 0,
  });

  if (!user || !parqueadero) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess(false);
    setLoading(true);

    try {
      if (
        !formData.nombre.trim() ||
        !formData.direccion.trim() ||
        !formData.telefono.trim() ||
        !formData.email.trim()
      ) {
        setError('Todos los campos son obligatorios');
        setLoading(false);
        return;
      }

      if (formData.capacidad <= 0) {
        setError('La capacidad debe ser mayor a 0');
        setLoading(false);
        return;
      }

      updateParqueadero(parqueadero.id, {
        nombre: formData.nombre.trim(),
        direccion: formData.direccion.trim(),
        telefono: formData.telefono.trim(),
        email: formData.email.trim(),
        capacidad: formData.capacidad,
      });

      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch {
      setError('Error al actualizar la configuración');
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setFormData({
      nombre: parqueadero.nombre,
      direccion: parqueadero.direccion,
      telefono: parqueadero.telefono,
      email: parqueadero.email,
      capacidad: parqueadero.capacidad,
    });
    setError('');
    setSuccess(false);
  };

  return (
    <>
      <AdminNav />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <Breadcrumbs items={[{ label: 'Configuración' }]} />

        <div className="mb-6">
          <h1 className="text-3xl font-bold bg-gradient-to-r from-[#33d9ff] to-[#a855f7] bg-clip-text text-transparent mb-2">
            Configuración del Parqueadero
          </h1>
          <p className="text-[#666666] dark:text-[#b3b3b3]">
            Actualiza la información de tu parqueadero
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <Card variant="glow">
              <CardContent className="p-6">
                <h2 className="text-xl font-bold text-[#1a1a1a] dark:text-white mb-6 flex items-center gap-2">
                  <Settings className="w-5 h-5 text-[#a855f7]" />
                  Información General
                </h2>

                {error && (
                  <div className="mb-6 p-4 bg-[#ef4444]/10 dark:bg-[#ef4444]/20 border border-[#ef4444]/30 rounded-lg">
                    <p className="text-[#ef4444] dark:text-[#f87171] text-sm">{error}</p>
                  </div>
                )}

                {success && (
                  <div className="mb-6 p-4 bg-[#16a34a]/10 dark:bg-[#16a34a]/20 border border-[#16a34a]/30 rounded-lg">
                    <div className="flex items-center gap-2">
                      <CheckCircle className="w-5 h-5 text-[#16a34a] dark:text-[#4ade80]" />
                      <p className="text-[#16a34a] dark:text-[#4ade80] text-sm font-medium">
                        Configuración actualizada correctamente
                      </p>
                    </div>
                  </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-6">
                  <div>
                    <label htmlFor="nombre" className="block text-sm font-medium text-[#1a1a1a] dark:text-white mb-2">
                      Nombre del Parqueadero
                    </label>
                    <div className="relative">
                      <Building2 className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-[#999999] dark:text-[#666666]" />
                      <input
                        id="nombre"
                        type="text"
                        value={formData.nombre}
                        onChange={(e) => setFormData({ ...formData, nombre: e.target.value })}
                        placeholder="Parqueadero Central"
                        className="w-full pl-12 pr-4 py-3 bg-white dark:bg-[#212121] border-2 border-[#e5e5e5] dark:border-[#333333] rounded-lg focus:border-[#a855f7] dark:focus:border-[#a855f7] focus:ring-0 text-[#1a1a1a] dark:text-white placeholder-[#999999] dark:placeholder-[#666666] transition-colors"
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="direccion" className="block text-sm font-medium text-[#1a1a1a] dark:text-white mb-2">
                      Dirección
                    </label>
                    <div className="relative">
                      <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-[#999999] dark:text-[#666666]" />
                      <input
                        id="direccion"
                        type="text"
                        value={formData.direccion}
                        onChange={(e) => setFormData({ ...formData, direccion: e.target.value })}
                        placeholder="Calle 123 #45-67, Bogotá"
                        className="w-full pl-12 pr-4 py-3 bg-white dark:bg-[#212121] border-2 border-[#e5e5e5] dark:border-[#333333] rounded-lg focus:border-[#a855f7] dark:focus:border-[#a855f7] focus:ring-0 text-[#1a1a1a] dark:text-white placeholder-[#999999] dark:placeholder-[#666666] transition-colors"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="telefono" className="block text-sm font-medium text-[#1a1a1a] dark:text-white mb-2">
                        Teléfono
                      </label>
                      <div className="relative">
                        <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-[#999999] dark:text-[#666666]" />
                        <input
                          id="telefono"
                          type="tel"
                          value={formData.telefono}
                          onChange={(e) => setFormData({ ...formData, telefono: e.target.value })}
                          placeholder="3001234567"
                          className="w-full pl-12 pr-4 py-3 bg-white dark:bg-[#212121] border-2 border-[#e5e5e5] dark:border-[#333333] rounded-lg focus:border-[#a855f7] dark:focus:border-[#a855f7] focus:ring-0 text-[#1a1a1a] dark:text-white placeholder-[#999999] dark:placeholder-[#666666] transition-colors"
                        />
                      </div>
                    </div>

                    <div>
                      <label htmlFor="email" className="block text-sm font-medium text-[#1a1a1a] dark:text-white mb-2">
                        Email
                      </label>
                      <div className="relative">
                        <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-[#999999] dark:text-[#666666]" />
                        <input
                          id="email"
                          type="email"
                          value={formData.email}
                          onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                          placeholder="contacto@parqueadero.com"
                          className="w-full pl-12 pr-4 py-3 bg-white dark:bg-[#212121] border-2 border-[#e5e5e5] dark:border-[#333333] rounded-lg focus:border-[#a855f7] dark:focus:border-[#a855f7] focus:ring-0 text-[#1a1a1a] dark:text-white placeholder-[#999999] dark:placeholder-[#666666] transition-colors"
                        />
                      </div>
                    </div>
                  </div>

                  <div>
                    <label htmlFor="capacidad" className="block text-sm font-medium text-[#1a1a1a] dark:text-white mb-2">
                      Capacidad Total (Espacios)
                    </label>
                    <div className="relative">
                      <Users className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-[#999999] dark:text-[#666666]" />
                      <input
                        id="capacidad"
                        type="number"
                        min="1"
                        step="1"
                        value={formData.capacidad}
                        onChange={(e) => setFormData({ ...formData, capacidad: parseInt(e.target.value) || 0 })}
                        placeholder="100"
                        className="w-full pl-12 pr-4 py-3 bg-white dark:bg-[#212121] border-2 border-[#e5e5e5] dark:border-[#333333] rounded-lg focus:border-[#a855f7] dark:focus:border-[#a855f7] focus:ring-0 text-[#1a1a1a] dark:text-white placeholder-[#999999] dark:placeholder-[#666666] transition-colors"
                      />
                    </div>
                    <p className="text-xs text-[#666666] dark:text-[#808080] mt-2">
                      Número máximo de vehículos que puede albergar el parqueadero
                    </p>
                  </div>

                  <div className="flex gap-4 pt-4">
                    <Button type="submit" disabled={loading} variant="primary" className="flex-1">
                      {loading ? 'Guardando...' : 'Guardar Cambios'}
                    </Button>
                    <Button type="button" onClick={handleReset} variant="secondary" className="flex-1">
                      Restablecer
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>
          </div>

          <div className="space-y-6">
            <Card variant="gradient">
              <CardContent className="p-6">
                <h3 className="text-lg font-bold text-[#1a1a1a] dark:text-white mb-4">
                  Información del Sistema
                </h3>
                <div className="space-y-3 text-sm">
                  <div>
                    <p className="text-[#666666] dark:text-[#b3b3b3] mb-1">ID del Parqueadero</p>
                    <p className="font-mono text-[#1a1a1a] dark:text-white bg-[#fafafa] dark:bg-[#212121] px-2 py-1 rounded">
                      {parqueadero.id}
                    </p>
                  </div>
                  <div>
                    <p className="text-[#666666] dark:text-[#b3b3b3] mb-1">Fecha de Registro</p>
                    <p className="font-medium text-[#1a1a1a] dark:text-white">
                      {new Date(parqueadero.fechaRegistro).toLocaleDateString('es-CO', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric',
                      })}
                    </p>
                  </div>
                  <div>
                    <p className="text-[#666666] dark:text-[#b3b3b3] mb-1">Estado</p>
                    <p className="font-medium text-[#16a34a] dark:text-[#4ade80]">
                      {parqueadero.activo ? 'Activo' : 'Inactivo'}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card variant="glow">
              <CardContent className="p-6">
                <h3 className="text-lg font-bold text-[#1a1a1a] dark:text-white mb-4">
                  Ayuda
                </h3>
                <p className="text-sm text-[#666666] dark:text-[#b3b3b3] mb-4">
                  ¿Necesitas ayuda con la configuración? Consulta nuestra documentación o contacta al soporte.
                </p>
                <div className="space-y-2">
                  <Button variant="secondary" size="sm" className="w-full">
                    Ver Documentación
                  </Button>
                  <Button variant="secondary" size="sm" className="w-full">
                    Contactar Soporte
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </>
  );
}
