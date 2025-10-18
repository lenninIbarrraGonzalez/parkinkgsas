'use client';

import { useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { SuperAdminNav } from '@/components/superadmin/superadmin-nav';
import { Breadcrumbs } from '@/components/admin/breadcrumbs';
import { UserPlus, User, Mail, Edit, CheckCircle, XCircle, Building2 } from 'lucide-react';
import {
  getParqueaderos,
  getUsuariosByParqueadero,
  addUsuario,
  updateUsuario,
  getParqueaderoById,
} from '@/lib/storage';
import type { Usuario, Rol } from '@/lib/types';

export default function UsuariosManagement() {
  const { user } = useAuth();

  const [filtroParqueadero, setFiltroParqueadero] = useState<string>('todos');
  const [filtroRol, setFiltroRol] = useState<Rol | 'todos'>('todos');
  const [mostrarFormulario, setMostrarFormulario] = useState(false);
  const [usuarioEditando, setUsuarioEditando] = useState<Usuario | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Form state
  const [formData, setFormData] = useState({
    nombre: '',
    email: '',
    password: '',
    rol: 'admin' as Rol,
    parqueaderoId: '',
  });

  if (!user || user.rol !== 'superadmin') return null;

  const parqueaderos = getParqueaderos();

  // Obtener todos los usuarios de todos los parqueaderos
  const todosUsuarios = parqueaderos.flatMap(p => getUsuariosByParqueadero(p.id));

  // Filtrar usuarios
  const usuariosFiltrados = todosUsuarios.filter(u => {
    const pasaFiltroParqueadero = filtroParqueadero === 'todos' || u.parqueaderoId === filtroParqueadero;
    const pasaFiltroRol = filtroRol === 'todos' || u.rol === filtroRol;
    return pasaFiltroParqueadero && pasaFiltroRol;
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (!formData.nombre.trim() || !formData.email.trim()) {
        setError('El nombre y email son obligatorios');
        setLoading(false);
        return;
      }

      if (!usuarioEditando && !formData.password.trim()) {
        setError('La contraseña es obligatoria para nuevos usuarios');
        setLoading(false);
        return;
      }

      if (!formData.parqueaderoId) {
        setError('Debes seleccionar un parqueadero');
        setLoading(false);
        return;
      }

      if (usuarioEditando) {
        // Editar usuario existente
        updateUsuario(usuarioEditando.id, {
          nombre: formData.nombre.trim(),
          email: formData.email.trim(),
          rol: formData.rol,
          parqueaderoId: formData.parqueaderoId,
        });
      } else {
        // Crear nuevo usuario
        addUsuario({
          nombre: formData.nombre.trim(),
          email: formData.email.trim(),
          password: formData.password,
          rol: formData.rol,
          parqueaderoId: formData.parqueaderoId,
        });
      }

      // Limpiar formulario
      setFormData({
        nombre: '',
        email: '',
        password: '',
        rol: 'admin',
        parqueaderoId: '',
      });
      setMostrarFormulario(false);
      setUsuarioEditando(null);
    } catch (err) {
      setError('Error al guardar el usuario');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleEditar = (usuario: Usuario) => {
    setUsuarioEditando(usuario);
    setFormData({
      nombre: usuario.nombre,
      email: usuario.email,
      password: '',
      rol: usuario.rol,
      parqueaderoId: usuario.parqueaderoId || '',
    });
    setMostrarFormulario(true);
  };

  const handleToggleEstado = (usuario: Usuario) => {
    const nuevoEstado = !usuario.activo;
    updateUsuario(usuario.id, { activo: nuevoEstado });
  };

  const handleCancelar = () => {
    setMostrarFormulario(false);
    setUsuarioEditando(null);
    setFormData({
      nombre: '',
      email: '',
      password: '',
      rol: 'admin',
      parqueaderoId: '',
    });
    setError('');
  };

  return (
    <>
      <SuperAdminNav />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <Breadcrumbs items={[{ label: 'Usuarios' }]} />

        <div className="mb-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold bg-gradient-to-r from-[#33d9ff] to-[#a855f7] bg-clip-text text-transparent mb-2">
              Gestión de Usuarios
            </h1>
            <p className="text-[#666666] dark:text-[#b3b3b3]">
              Administra usuarios de todos los parqueaderos
            </p>
          </div>

          {!mostrarFormulario && (
            <Button onClick={() => setMostrarFormulario(true)} variant="primary">
              <UserPlus className="w-5 h-5 mr-2" />
              Nuevo Usuario
            </Button>
          )}
        </div>

        {mostrarFormulario && (
          <Card variant="glow" className="mb-6">
            <CardContent className="p-6">
              <h2 className="text-xl font-bold text-[#1a1a1a] dark:text-white mb-6">
                {usuarioEditando ? 'Editar Usuario' : 'Nuevo Usuario'}
              </h2>

              {error && (
                <div className="mb-6 p-4 bg-[#ef4444]/10 dark:bg-[#ef4444]/20 border border-[#ef4444]/30 rounded-lg">
                  <p className="text-[#ef4444] dark:text-[#f87171] text-sm">{error}</p>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="nombre" className="block text-sm font-medium text-[#1a1a1a] dark:text-white mb-2">
                      Nombre Completo
                    </label>
                    <input
                      id="nombre"
                      type="text"
                      value={formData.nombre}
                      onChange={(e) => setFormData({ ...formData, nombre: e.target.value })}
                      placeholder="Juan Pérez"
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
                      placeholder="usuario@ejemplo.com"
                      className="w-full px-4 py-3 bg-white dark:bg-[#212121] border-2 border-[#e5e5e5] dark:border-[#333333] rounded-lg focus:border-[#a855f7] dark:focus:border-[#a855f7] focus:ring-0 text-[#1a1a1a] dark:text-white placeholder-[#999999] dark:placeholder-[#666666] transition-colors"
                    />
                  </div>

                  <div>
                    <label htmlFor="password" className="block text-sm font-medium text-[#1a1a1a] dark:text-white mb-2">
                      Contraseña {usuarioEditando && '(dejar vacío para no cambiar)'}
                    </label>
                    <input
                      id="password"
                      type="password"
                      value={formData.password}
                      onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                      placeholder={usuarioEditando ? 'Nueva contraseña' : 'Contraseña'}
                      className="w-full px-4 py-3 bg-white dark:bg-[#212121] border-2 border-[#e5e5e5] dark:border-[#333333] rounded-lg focus:border-[#a855f7] dark:focus:border-[#a855f7] focus:ring-0 text-[#1a1a1a] dark:text-white placeholder-[#999999] dark:placeholder-[#666666] transition-colors"
                    />
                  </div>

                  <div>
                    <label htmlFor="rol" className="block text-sm font-medium text-[#1a1a1a] dark:text-white mb-2">
                      Rol
                    </label>
                    <select
                      id="rol"
                      value={formData.rol}
                      onChange={(e) => setFormData({ ...formData, rol: e.target.value as Rol })}
                      className="w-full px-4 py-3 bg-white dark:bg-[#212121] border-2 border-[#e5e5e5] dark:border-[#333333] rounded-lg focus:border-[#a855f7] dark:focus:border-[#a855f7] focus:ring-0 text-[#1a1a1a] dark:text-white transition-colors"
                    >
                      <option value="admin">Administrador</option>
                      <option value="portero">Portero</option>
                    </select>
                  </div>

                  <div className="md:col-span-2">
                    <label htmlFor="parqueaderoId" className="block text-sm font-medium text-[#1a1a1a] dark:text-white mb-2">
                      Parqueadero
                    </label>
                    <select
                      id="parqueaderoId"
                      value={formData.parqueaderoId}
                      onChange={(e) => setFormData({ ...formData, parqueaderoId: e.target.value })}
                      className="w-full px-4 py-3 bg-white dark:bg-[#212121] border-2 border-[#e5e5e5] dark:border-[#333333] rounded-lg focus:border-[#a855f7] dark:focus:border-[#a855f7] focus:ring-0 text-[#1a1a1a] dark:text-white transition-colors"
                    >
                      <option value="">Selecciona un parqueadero</option>
                      {parqueaderos.filter(p => p.activo).map(p => (
                        <option key={p.id} value={p.id}>
                          {p.nombre} - {p.direccion}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="flex gap-4 pt-4">
                  <Button type="submit" disabled={loading} variant="primary" className="flex-1">
                    {loading ? 'Guardando...' : usuarioEditando ? 'Actualizar' : 'Crear Usuario'}
                  </Button>
                  <Button type="button" onClick={handleCancelar} variant="secondary" className="flex-1">
                    Cancelar
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        )}

        {/* Filtros */}
        <Card variant="glow" className="mb-6">
          <CardContent className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label htmlFor="filtroParqueadero" className="block text-sm font-medium text-[#1a1a1a] dark:text-white mb-2">
                  Filtrar por Parqueadero
                </label>
                <select
                  id="filtroParqueadero"
                  value={filtroParqueadero}
                  onChange={(e) => setFiltroParqueadero(e.target.value)}
                  className="w-full px-4 py-3 bg-white dark:bg-[#212121] border-2 border-[#e5e5e5] dark:border-[#333333] rounded-lg focus:border-[#a855f7] dark:focus:border-[#a855f7] focus:ring-0 text-[#1a1a1a] dark:text-white transition-colors"
                >
                  <option value="todos">Todos los Parqueaderos</option>
                  {parqueaderos.map(p => (
                    <option key={p.id} value={p.id}>{p.nombre}</option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="filtroRol" className="block text-sm font-medium text-[#1a1a1a] dark:text-white mb-2">
                  Filtrar por Rol
                </label>
                <select
                  id="filtroRol"
                  value={filtroRol}
                  onChange={(e) => setFiltroRol(e.target.value as Rol | 'todos')}
                  className="w-full px-4 py-3 bg-white dark:bg-[#212121] border-2 border-[#e5e5e5] dark:border-[#333333] rounded-lg focus:border-[#a855f7] dark:focus:border-[#a855f7] focus:ring-0 text-[#1a1a1a] dark:text-white transition-colors"
                >
                  <option value="todos">Todos los Roles</option>
                  <option value="admin">Administradores</option>
                  <option value="portero">Porteros</option>
                </select>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card variant="glow">
          <CardContent className="p-6">
            <h2 className="text-xl font-bold text-[#1a1a1a] dark:text-white mb-4">
              Lista de Usuarios ({usuariosFiltrados.length})
            </h2>

            {usuariosFiltrados.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b-2 border-[#e5e5e5] dark:border-[#a855f7]/30 bg-gradient-to-r from-transparent via-[#a855f7]/5 to-transparent">
                      <th className="text-left py-4 px-4 text-sm font-semibold text-[#666666] dark:text-[#a855f7]">
                        Usuario
                      </th>
                      <th className="text-left py-4 px-4 text-sm font-semibold text-[#666666] dark:text-[#a855f7]">
                        Email
                      </th>
                      <th className="text-left py-4 px-4 text-sm font-semibold text-[#666666] dark:text-[#a855f7]">
                        Parqueadero
                      </th>
                      <th className="text-left py-4 px-4 text-sm font-semibold text-[#666666] dark:text-[#a855f7]">
                        Rol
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
                    {usuariosFiltrados.map((usuario) => {
                      const parqueadero = usuario.parqueaderoId ? getParqueaderoById(usuario.parqueaderoId) : null;

                      return (
                        <tr
                          key={usuario.id}
                          className="border-b border-[#e5e5e5]/50 dark:border-[#333333]/50 hover:bg-gradient-to-r hover:from-[#a855f7]/5 hover:via-[#a855f7]/10 hover:to-[#a855f7]/5 transition-all duration-300"
                        >
                          <td className="py-4 px-4">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 bg-gradient-to-br from-[#a855f7] to-[#33d9ff] rounded-full flex items-center justify-center">
                                <User className="w-5 h-5 text-white" />
                              </div>
                              <div>
                                <p className="font-medium text-[#1a1a1a] dark:text-white">{usuario.nombre}</p>
                                <p className="text-xs text-[#666666] dark:text-[#b3b3b3]">ID: {usuario.id}</p>
                              </div>
                            </div>
                          </td>
                          <td className="py-4 px-4">
                            <div className="flex items-center gap-2">
                              <Mail className="w-4 h-4 text-[#666666] dark:text-[#b3b3b3]" />
                              <span className="text-sm text-[#666666] dark:text-[#b3b3b3]">{usuario.email}</span>
                            </div>
                          </td>
                          <td className="py-4 px-4">
                            {parqueadero ? (
                              <div className="flex items-center gap-2">
                                <Building2 className="w-4 h-4 text-[#666666] dark:text-[#b3b3b3]" />
                                <span className="text-sm text-[#666666] dark:text-[#b3b3b3]">{parqueadero.nombre}</span>
                              </div>
                            ) : (
                              <span className="text-sm text-[#666666] dark:text-[#b3b3b3]">N/A</span>
                            )}
                          </td>
                          <td className="py-4 px-4">
                            <Badge variant={usuario.rol === 'admin' ? 'purple' : 'cyan'} glow className="capitalize">
                              {usuario.rol}
                            </Badge>
                          </td>
                          <td className="py-4 px-4">
                            {usuario.activo ? (
                              <Badge variant="success" glow>Activo</Badge>
                            ) : (
                              <Badge variant="error" glow>Inactivo</Badge>
                            )}
                          </td>
                          <td className="py-4 px-4">
                            <div className="flex items-center gap-2">
                              <Button
                                onClick={() => handleEditar(usuario)}
                                variant="secondary"
                                size="sm"
                              >
                                <Edit className="w-4 h-4" />
                              </Button>
                              <Button
                                onClick={() => handleToggleEstado(usuario)}
                                variant={usuario.activo ? 'danger' : 'success'}
                                size="sm"
                              >
                                {usuario.activo ? (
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
                <User className="w-16 h-16 mx-auto text-[#666666] dark:text-[#808080] mb-4 opacity-50" />
                <p className="text-[#666666] dark:text-[#b3b3b3]">
                  No hay usuarios que coincidan con los filtros aplicados
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </>
  );
}
