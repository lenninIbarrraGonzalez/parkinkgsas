'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ThemeToggle } from '@/components/ui/theme-toggle';
import { Car, LogIn } from 'lucide-react';

export default function LoginPage() {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const result = await login(email, password);

    if (!result.success) {
      setError(result.error || 'Error al iniciar sesión');
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#33d9ff]/10 via-white to-[#a855f7]/10 dark:from-[#121212] dark:via-[#1a1a1a] dark:to-[#212121] flex items-center justify-center p-4 transition-colors duration-300">
      {/* Theme Toggle - Fixed Top Right */}
      <div className="fixed top-6 right-6 z-50">
        <ThemeToggle />
      </div>

      {/* Login Card */}
      <div className="w-full max-w-md">
        <div className="bg-white/80 dark:bg-[#1a1a1a]/80 backdrop-blur-xl border border-[#e5e5e5] dark:border-[#333333] rounded-2xl shadow-2xl dark:shadow-[0_0_60px_rgba(0,0,0,0.8)] p-8 transition-all duration-300">
          {/* Logo */}
          <div className="flex justify-center mb-6">
            <div className="flex items-center gap-2">
              <Car className="w-10 h-10 text-[#33d9ff]" />
              <h1 className="text-3xl font-bold bg-gradient-to-r from-[#33d9ff] to-[#a855f7] bg-clip-text text-transparent">
                Parking SaaS
              </h1>
            </div>
          </div>

          <h2 className="text-2xl font-bold text-[#1a1a1a] dark:text-white mb-2 text-center">
            Iniciar Sesión
          </h2>
          <p className="text-[#666666] dark:text-[#b3b3b3] mb-8 text-center">
            Accede a tu panel de control
          </p>

          {/* Error Message */}
          {error && (
            <div className="bg-[#ef4444]/10 dark:bg-[#ef4444]/20 border border-[#ef4444]/20 dark:border-[#ef4444]/30 text-[#ef4444] px-4 py-3 rounded-lg mb-6">
              {error}
            </div>
          )}

          {/* Login Form */}
          <form onSubmit={handleSubmit} className="space-y-6">
            <Input
              type="email"
              label="Correo Electrónico"
              placeholder="tu@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoComplete="email"
            />

            <Input
              type="password"
              label="Contraseña"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              autoComplete="current-password"
            />

            <Button
              type="submit"
              className="w-full"
              disabled={loading}
            >
              {loading ? (
                'Iniciando sesión...'
              ) : (
                <span className="flex items-center justify-center gap-2">
                  <LogIn className="w-5 h-5" />
                  Iniciar Sesión
                </span>
              )}
            </Button>
          </form>

          {/* Demo Credentials */}
          <div className="mt-8 p-4 bg-[#f5f5f5] dark:bg-[#212121] rounded-lg border border-[#e5e5e5] dark:border-[#333333]">
            <p className="text-sm font-semibold text-[#666666] dark:text-[#b3b3b3] mb-3">
              Credenciales de Prueba:
            </p>
            <div className="space-y-2 text-xs text-[#666666] dark:text-[#b3b3b3]">
              <div>
                <strong>Super Admin:</strong> superadmin@parkingsaas.com / super123
              </div>
              <div>
                <strong>Admin (Centro):</strong> admin@parkingcentro.com / admin123
              </div>
              <div>
                <strong>Portero (Centro):</strong> portero1@parkingcentro.com / portero123
              </div>
            </div>
          </div>

          {/* Register Link */}
          <div className="mt-6 text-center">
            <p className="text-[#666666] dark:text-[#b3b3b3]">
              ¿No tienes cuenta?{' '}
              <Link
                href="/registro"
                className="text-[#33d9ff] hover:text-[#a855f7] font-semibold transition-colors"
              >
                Registrar Parqueadero
              </Link>
            </p>
          </div>

          {/* Back to Home */}
          <div className="mt-4 text-center">
            <Link
              href="/"
              className="text-sm text-[#999999] dark:text-[#808080] hover:text-[#666666] dark:hover:text-[#b3b3b3] transition-colors"
            >
              ← Volver al inicio
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
