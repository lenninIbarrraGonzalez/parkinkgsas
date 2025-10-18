'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { addParqueadero, addUsuario, crearTarifasPredeterminadas, login } from '@/lib/storage';
import { validarEmail, validarTelefono, validarPassword } from '@/lib/utils';
import Link from 'next/link';

export default function RegistroPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  // Estado del formulario - Datos del Parqueadero
  const [nombreParqueadero, setNombreParqueadero] = useState('');
  const [direccion, setDireccion] = useState('');
  const [telefono, setTelefono] = useState('');
  const [emailParqueadero, setEmailParqueadero] = useState('');
  const [capacidad, setCapacidad] = useState('');

  // Estado del formulario - Datos del Administrador
  const [nombreAdmin, setNombreAdmin] = useState('');
  const [emailAdmin, setEmailAdmin] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  // Errores de validación
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    // Validar parqueadero
    if (!nombreParqueadero.trim()) newErrors.nombreParqueadero = 'Nombre del parqueadero requerido';
    if (!direccion.trim()) newErrors.direccion = 'Dirección requerida';
    if (!telefono.trim()) {
      newErrors.telefono = 'Teléfono requerido';
    } else if (!validarTelefono(telefono)) {
      newErrors.telefono = 'Teléfono inválido (formato: 3001234567)';
    }
    if (!emailParqueadero.trim()) {
      newErrors.emailParqueadero = 'Email del parqueadero requerido';
    } else if (!validarEmail(emailParqueadero)) {
      newErrors.emailParqueadero = 'Email inválido';
    }
    if (!capacidad.trim()) {
      newErrors.capacidad = 'Capacidad requerida';
    } else if (parseInt(capacidad) <= 0) {
      newErrors.capacidad = 'Capacidad debe ser mayor a 0';
    }

    // Validar admin
    if (!nombreAdmin.trim()) newErrors.nombreAdmin = 'Nombre del administrador requerido';
    if (!emailAdmin.trim()) {
      newErrors.emailAdmin = 'Email del administrador requerido';
    } else if (!validarEmail(emailAdmin)) {
      newErrors.emailAdmin = 'Email inválido';
    }

    const passwordValidation = validarPassword(password);
    if (!passwordValidation.valid) {
      newErrors.password = passwordValidation.errors[0];
    }

    if (password !== confirmPassword) {
      newErrors.confirmPassword = 'Las contraseñas no coinciden';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setLoading(true);

    try {
      // 1. Crear parqueadero
      const parqueadero = addParqueadero({
        nombre: nombreParqueadero,
        direccion,
        telefono,
        email: emailParqueadero,
        capacidad: parseInt(capacidad),
      });

      // 2. Crear usuario admin
      addUsuario({
        parqueaderoId: parqueadero.id,
        nombre: nombreAdmin,
        rol: 'admin',
        email: emailAdmin,
        password: password,
      });

      // 3. Crear tarifas predeterminadas
      crearTarifasPredeterminadas(parqueadero.id);

      // 4. Auto-login
      const authUser = login(emailAdmin, password);

      if (authUser) {
        // Redirigir a dashboard admin
        router.push('/admin');
      }
    } catch (error) {
      console.error('Error al registrar:', error);
      alert('Error al registrar el parqueadero. Por favor intente nuevamente.');
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-white dark:bg-[#121212] text-[#1a1a1a] dark:text-white transition-colors duration-300">
      <div className="container mx-auto px-4 py-12">
        <div className="max-w-5xl mx-auto">
          {/* Header */}
          <div className="text-center mb-8">
            <Link
              href="/"
              className="inline-block text-[#0891b2] dark:text-[#33d9ff] hover:underline mb-4"
            >
              Volver al inicio
            </Link>
            <h1 className="text-4xl font-bold mb-2 bg-gradient-to-r from-[#33d9ff] to-[#a855f7] bg-clip-text text-transparent">
              Registrar mi Parqueadero
            </h1>
            <p className="text-[#666666] dark:text-[#b3b3b3]">
              Completa el formulario para comenzar a usar la plataforma
            </p>
          </div>

          {/* Formulario */}
          <form onSubmit={handleSubmit}>
            <div className="bg-white dark:bg-[#1a1a1a] border border-[#e5e5e5] dark:border-[#333333] rounded-2xl p-8 shadow-lg dark:shadow-[0_0_40px_rgba(0,0,0,0.5)]">
              <div className="grid md:grid-cols-2 gap-8">
                {/* Columna 1: Datos del Parqueadero */}
                <div>
                  <h2 className="text-2xl font-bold mb-6">Datos del Parqueadero</h2>

                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium mb-2">
                        Nombre del Parqueadero
                      </label>
                      <input
                        type="text"
                        value={nombreParqueadero}
                        onChange={(e) => setNombreParqueadero(e.target.value)}
                        className="bg-white dark:bg-[#212121] border border-[#e5e5e5] dark:border-[#333333] text-[#1a1a1a] dark:text-white rounded-lg px-4 py-3 w-full focus:border-[#33d9ff] focus:ring-2 focus:ring-[#33d9ff]/20 transition-all duration-200 placeholder:text-[#999999] dark:placeholder:text-[#666666]"
                        placeholder="Ej: Parking Centro"
                      />
                      {errors.nombreParqueadero && (
                        <p className="text-[#ef4444] text-sm mt-1">{errors.nombreParqueadero}</p>
                      )}
                    </div>

                    <div>
                      <label className="block text-sm font-medium mb-2">
                        Dirección Completa
                      </label>
                      <input
                        type="text"
                        value={direccion}
                        onChange={(e) => setDireccion(e.target.value)}
                        className="bg-white dark:bg-[#212121] border border-[#e5e5e5] dark:border-[#333333] text-[#1a1a1a] dark:text-white rounded-lg px-4 py-3 w-full focus:border-[#33d9ff] focus:ring-2 focus:ring-[#33d9ff]/20 transition-all duration-200 placeholder:text-[#999999] dark:placeholder:text-[#666666]"
                        placeholder="Ej: Calle 50 #20-30, Bogotá"
                      />
                      {errors.direccion && (
                        <p className="text-[#ef4444] text-sm mt-1">{errors.direccion}</p>
                      )}
                    </div>

                    <div>
                      <label className="block text-sm font-medium mb-2">
                        Teléfono
                      </label>
                      <input
                        type="tel"
                        value={telefono}
                        onChange={(e) => setTelefono(e.target.value)}
                        className="bg-white dark:bg-[#212121] border border-[#e5e5e5] dark:border-[#333333] text-[#1a1a1a] dark:text-white rounded-lg px-4 py-3 w-full focus:border-[#33d9ff] focus:ring-2 focus:ring-[#33d9ff]/20 transition-all duration-200 placeholder:text-[#999999] dark:placeholder:text-[#666666]"
                        placeholder="3001234567"
                      />
                      {errors.telefono && (
                        <p className="text-[#ef4444] text-sm mt-1">{errors.telefono}</p>
                      )}
                    </div>

                    <div>
                      <label className="block text-sm font-medium mb-2">
                        Email de Contacto
                      </label>
                      <input
                        type="email"
                        value={emailParqueadero}
                        onChange={(e) => setEmailParqueadero(e.target.value)}
                        className="bg-white dark:bg-[#212121] border border-[#e5e5e5] dark:border-[#333333] text-[#1a1a1a] dark:text-white rounded-lg px-4 py-3 w-full focus:border-[#33d9ff] focus:ring-2 focus:ring-[#33d9ff]/20 transition-all duration-200 placeholder:text-[#999999] dark:placeholder:text-[#666666]"
                        placeholder="contacto@miparking.com"
                      />
                      {errors.emailParqueadero && (
                        <p className="text-[#ef4444] text-sm mt-1">{errors.emailParqueadero}</p>
                      )}
                    </div>

                    <div>
                      <label className="block text-sm font-medium mb-2">
                        Capacidad Total de Vehículos
                      </label>
                      <input
                        type="number"
                        value={capacidad}
                        onChange={(e) => setCapacidad(e.target.value)}
                        className="bg-white dark:bg-[#212121] border border-[#e5e5e5] dark:border-[#333333] text-[#1a1a1a] dark:text-white rounded-lg px-4 py-3 w-full focus:border-[#33d9ff] focus:ring-2 focus:ring-[#33d9ff]/20 transition-all duration-200 placeholder:text-[#999999] dark:placeholder:text-[#666666]"
                        placeholder="50"
                        min="1"
                      />
                      {errors.capacidad && (
                        <p className="text-[#ef4444] text-sm mt-1">{errors.capacidad}</p>
                      )}
                    </div>
                  </div>
                </div>

                {/* Columna 2: Datos del Administrador */}
                <div>
                  <h2 className="text-2xl font-bold mb-6">Datos del Administrador</h2>

                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium mb-2">
                        Nombre Completo
                      </label>
                      <input
                        type="text"
                        value={nombreAdmin}
                        onChange={(e) => setNombreAdmin(e.target.value)}
                        className="bg-white dark:bg-[#212121] border border-[#e5e5e5] dark:border-[#333333] text-[#1a1a1a] dark:text-white rounded-lg px-4 py-3 w-full focus:border-[#33d9ff] focus:ring-2 focus:ring-[#33d9ff]/20 transition-all duration-200 placeholder:text-[#999999] dark:placeholder:text-[#666666]"
                        placeholder="Juan Pérez"
                      />
                      {errors.nombreAdmin && (
                        <p className="text-[#ef4444] text-sm mt-1">{errors.nombreAdmin}</p>
                      )}
                    </div>

                    <div>
                      <label className="block text-sm font-medium mb-2">
                        Email (Usuario de acceso)
                      </label>
                      <input
                        type="email"
                        value={emailAdmin}
                        onChange={(e) => setEmailAdmin(e.target.value)}
                        className="bg-white dark:bg-[#212121] border border-[#e5e5e5] dark:border-[#333333] text-[#1a1a1a] dark:text-white rounded-lg px-4 py-3 w-full focus:border-[#33d9ff] focus:ring-2 focus:ring-[#33d9ff]/20 transition-all duration-200 placeholder:text-[#999999] dark:placeholder:text-[#666666]"
                        placeholder="admin@miparking.com"
                      />
                      {errors.emailAdmin && (
                        <p className="text-[#ef4444] text-sm mt-1">{errors.emailAdmin}</p>
                      )}
                    </div>

                    <div>
                      <label className="block text-sm font-medium mb-2">
                        Contraseña
                      </label>
                      <input
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="bg-white dark:bg-[#212121] border border-[#e5e5e5] dark:border-[#333333] text-[#1a1a1a] dark:text-white rounded-lg px-4 py-3 w-full focus:border-[#33d9ff] focus:ring-2 focus:ring-[#33d9ff]/20 transition-all duration-200 placeholder:text-[#999999] dark:placeholder:text-[#666666]"
                        placeholder="Mínimo 6 caracteres"
                      />
                      {errors.password && (
                        <p className="text-[#ef4444] text-sm mt-1">{errors.password}</p>
                      )}
                    </div>

                    <div>
                      <label className="block text-sm font-medium mb-2">
                        Confirmar Contraseña
                      </label>
                      <input
                        type="password"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        className="bg-white dark:bg-[#212121] border border-[#e5e5e5] dark:border-[#333333] text-[#1a1a1a] dark:text-white rounded-lg px-4 py-3 w-full focus:border-[#33d9ff] focus:ring-2 focus:ring-[#33d9ff]/20 transition-all duration-200 placeholder:text-[#999999] dark:placeholder:text-[#666666]"
                        placeholder="Repita la contraseña"
                      />
                      {errors.confirmPassword && (
                        <p className="text-[#ef4444] text-sm mt-1">{errors.confirmPassword}</p>
                      )}
                    </div>

                    <div className="pt-4">
                      <p className="text-sm text-[#666666] dark:text-[#b3b3b3] mb-4">
                        Al registrarte, aceptas nuestros términos y condiciones
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Botón de Submit */}
              <div className="mt-8 pt-6 border-t border-[#e5e5e5] dark:border-[#333333]">
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-gradient-to-r from-[#33d9ff] to-[#a855f7] text-white font-medium px-6 py-4 rounded-lg hover:shadow-[0_0_20px_rgba(51,217,255,0.4)] transition-all duration-300 hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
                >
                  {loading ? 'Registrando...' : 'Registrar Parqueadero'}
                </button>

                <p className="text-center mt-4 text-[#666666] dark:text-[#b3b3b3]">
                  Ya tienes cuenta?{' '}
                  <Link href="/login" className="text-[#0891b2] dark:text-[#33d9ff] hover:underline">
                    Inicia sesión
                  </Link>
                </p>
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
