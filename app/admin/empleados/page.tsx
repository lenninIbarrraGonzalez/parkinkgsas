'use client';

import { useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useTenant } from '@/hooks/useTenant';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { AdminNav } from '@/components/admin/admin-nav';
import { Breadcrumbs } from '@/components/admin/breadcrumbs';
import { UserPlus, User, Mail, CheckCircle, XCircle, Edit } from 'lucide-react';
import { getUsuariosByParqueadero, addUsuario, updateUsuario } from '@/lib/storage';
import type { Usuario } from '@/lib/types';

export default function Empleados() {
  const { user } = useAuth();
  const { parqueadero } = useTenant();

  const [mostrarFormulario, setMostrarFormulario] = useState(false);
  const [empleadoEditando, setEmpleadoEditando] = useState<Usuario | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Form state
  const [formData, setFormData] = useState({
    nombre: '',
    email: '',
    password: '',
  });

  if (!user || !parqueadero) return null;

  const empleados = getUsuariosByParqueadero(parqueadero.id).filter((u) => u.rol === 'portero');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (!formData.nombre.trim() || !formData.email.trim()) {
        setError('Todos los campos son obligatorios');
        setLoading(false);
        return;
      }

      if (!empleadoEditando && !formData.password.trim()) {
        setError('La contraseña es obligatoria para nuevos empleados');
        setLoading(false);
        return;
      }

      if (empleadoEditando) {
        // Editar empleado existente
        updateUsuario(empleadoEditando.id, {
          nombre: formData.nombre.trim(),
          email: formData.email.trim(),
        });
      } else {
        // Crear nuevo empleado
        addUsuario({
          nombre: formData.nombre.trim(),
          email: formData.email.trim(),
          password: formData.password,
          rol: 'portero',
          parqueaderoId: parqueadero.id,
        });
      }

      // Limpiar formulario
      setFormData({ nombre: '', email: '', password: '' });
      setMostrarFormulario(false);
      setEmpleadoEditando(null);
    } catch {
      setError('Error al guardar el empleado');
    } finally {
      setLoading(false);
    }
  };

  const handleEditar = (empleado: Usuario) => {
    setEmpleadoEditando(empleado);
    setFormData({
      nombre: empleado.nombre,
      email: empleado.email,
      password: '',
    });
    setMostrarFormulario(true);
  };

  const handleToggleEstado = (empleado: Usuario) => {
    const nuevoEstado = !empleado.activo;
    updateUsuario(empleado.id, { activo: nuevoEstado });
  };

  const handleCancelar = () => {
    setMostrarFormulario(false);
    setEmpleadoEditando(null);
    setFormData({ nombre: '', email: '', password: '' });
    setError('');
  };

  return (
    <>
      <AdminNav />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <Breadcrumbs items={[{ label: 'Empleados' }]} />

        <div className="mb-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold bg-gradient-to-r from-[#33d9ff] to-[#a855f7] bg-clip-text text-transparent mb-2">
              Gestión de Empleados
            </h1>
            <p className="text-[#666666] dark:text-[#b3b3b3]">
              Administra los porteros de tu parqueadero
            </p>
          </div>

          {!mostrarFormulario && (
            <Button onClick={() => setMostrarFormulario(true)} variant="primary">
              <UserPlus className="w-5 h-5 mr-2" />
              Nuevo Empleado
            </Button>
          )}
        </div>

        {mostrarFormulario && (
          <Card variant="glow" className="mb-6">
            <CardContent className="p-6">
              <h2 className="text-xl font-bold text-[#1a1a1a] dark:text-white mb-6">
                {empleadoEditando ? 'Editar Empleado' : 'Nuevo Empleado'}
              </h2>

              {error && (
                <div className="mb-6 p-4 bg-[#ef4444]/10 dark:bg-[#ef4444]/20 border border-[#ef4444]/30 rounded-lg">
                  <p className="text-[#ef4444] dark:text-[#f87171] text-sm">{error}</p>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 gap-4">
                  <div>
                    <label htmlFor="nombre" className="block text-sm font-medium text-[#1a1a1a] dark:text-white mb-2">
                      Nombre Completo
                    </label>
                    <input
                      id="nombre"
                      type="text"
                      value={formData.nombre}
                      onChange={(e) => setFormData({ ...formData, nombre: e.target.value })}
                      placeholder="Ej: Juan Perez"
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
                      placeholder="empleado@ejemplo.com"
                      className="w-full px-4 py-3 bg-white dark:bg-[#212121] border-2 border-[#e5e5e5] dark:border-[#333333] rounded-lg focus:border-[#a855f7] dark:focus:border-[#a855f7] focus:ring-0 text-[#1a1a1a] dark:text-white placeholder-[#999999] dark:placeholder-[#666666] transition-colors"
                    />
                  </div>

                  <div>
                    <label htmlFor="password" className="block text-sm font-medium text-[#1a1a1a] dark:text-white mb-2">
                      Contraseña {empleadoEditando && '(dejar vacío para no cambiar)'}
                    </label>
                    <input
                      id="password"
                      type="password"
                      value={formData.password}
                      onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                      placeholder={empleadoEditando ? 'Nueva contraseña' : 'Contraseña'}
                      className="w-full px-4 py-3 bg-white dark:bg-[#212121] border-2 border-[#e5e5e5] dark:border-[#333333] rounded-lg focus:border-[#a855f7] dark:focus:border-[#a855f7] focus:ring-0 text-[#1a1a1a] dark:text-white placeholder-[#999999] dark:placeholder-[#666666] transition-colors"
                    />
                  </div>
                </div>

                <div className="flex gap-4 pt-4">
                  <Button type="submit" disabled={loading} variant="primary" className="flex-1">
                    {loading ? 'Guardando...' : empleadoEditando ? 'Actualizar' : 'Crear Empleado'}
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
              Lista de Empleados ({empleados.length})
            </h2>

            {empleados.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b-2 border-[#e5e5e5] dark:border-[#a855f7]/30 bg-gradient-to-r from-transparent via-[#a855f7]/5 to-transparent">
                      <th className="text-left py-4 px-4 text-sm font-semibold text-[#666666] dark:text-[#a855f7]">
                        Nombre
                      </th>
                      <th className="text-left py-4 px-4 text-sm font-semibold text-[#666666] dark:text-[#a855f7]">
                        Email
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
                    {empleados.map((empleado) => (
                      <tr
                        key={empleado.id}
                        className="border-b border-[#e5e5e5]/50 dark:border-[#333333]/50 hover:bg-gradient-to-r hover:from-[#a855f7]/5 hover:via-[#a855f7]/10 hover:to-[#a855f7]/5 transition-all duration-300"
                      >
                        <td className="py-4 px-4">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-gradient-to-br from-[#a855f7] to-[#33d9ff] rounded-full flex items-center justify-center">
                              <User className="w-5 h-5 text-white" />
                            </div>
                            <div>
                              <p className="font-medium text-[#1a1a1a] dark:text-white">{empleado.nombre}</p>
                              <p className="text-xs text-[#666666] dark:text-[#b3b3b3] capitalize">{empleado.rol}</p>
                            </div>
                          </div>
                        </td>
                        <td className="py-4 px-4">
                          <div className="flex items-center gap-2 text-[#666666] dark:text-[#b3b3b3]">
                            <Mail className="w-4 h-4" />
                            <span className="text-sm">{empleado.email}</span>
                          </div>
                        </td>
                        <td className="py-4 px-4">
                          {empleado.activo ? (
                            <Badge variant="success" glow>Activo</Badge>
                          ) : (
                            <Badge variant="error" glow>Inactivo</Badge>
                          )}
                        </td>
                        <td className="py-4 px-4">
                          <div className="flex items-center gap-2">
                            <Button
                              onClick={() => handleEditar(empleado)}
                              variant="secondary"
                              size="sm"
                            >
                              <Edit className="w-4 h-4" />
                            </Button>
                            <Button
                              onClick={() => handleToggleEstado(empleado)}
                              variant={empleado.activo ? 'danger' : 'success'}
                              size="sm"
                            >
                              {empleado.activo ? (
                                <XCircle className="w-4 h-4" />
                              ) : (
                                <CheckCircle className="w-4 h-4" />
                              )}
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="text-center py-12">
                <User className="w-16 h-16 mx-auto text-[#666666] dark:text-[#808080] mb-4 opacity-50" />
                <p className="text-[#666666] dark:text-[#b3b3b3]">
                  No hay empleados registrados. Crea tu primer empleado para comenzar.
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </>
  );
}
