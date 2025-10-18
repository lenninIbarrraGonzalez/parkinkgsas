'use client';

import Link from 'next/link';
import { Car, BarChart3, Shield, Clock, DollarSign, Users } from 'lucide-react';
import { ThemeToggle } from '@/components/ui/theme-toggle';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-white dark:bg-[#121212] transition-colors duration-300">
      {/* Header */}
      <header className="border-b border-[#e5e5e5] dark:border-[#333333] sticky top-0 bg-white/80 dark:bg-[#1a1a1a]/80 backdrop-blur-xl z-50">
        <div className="container mx-auto px-6 py-4 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <Car className="w-8 h-8 text-[#33d9ff]" />
            <h1 className="text-2xl font-bold bg-gradient-to-r from-[#33d9ff] to-[#a855f7] bg-clip-text text-transparent">
              Parking SaaS
            </h1>
          </div>
          <div className="flex items-center gap-4">
            <ThemeToggle />
            <Link href="/login">
              <Button variant="secondary">Iniciar Sesión</Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="container mx-auto px-6 py-20 text-center">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-5xl md:text-6xl font-bold text-[#1a1a1a] dark:text-white mb-6">
            Gestiona tu Parqueadero
            <span className="block bg-gradient-to-r from-[#33d9ff] to-[#a855f7] bg-clip-text text-transparent">
              de Forma Profesional
            </span>
          </h2>
          <p className="text-xl text-[#666666] dark:text-[#b3b3b3] mb-10">
            Plataforma SaaS completa para administrar parqueaderos. Control total de vehículos,
            tarifas, empleados y reportes financieros en tiempo real.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/registro">
              <Button className="w-full sm:w-auto">
                Registrar mi Parqueadero
              </Button>
            </Link>
            <Link href="/login">
              <Button variant="secondary" className="w-full sm:w-auto">
                Ver Demo
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="container mx-auto px-6 py-20">
        <h3 className="text-3xl font-bold text-center text-[#1a1a1a] dark:text-white mb-12">
          Todo lo que necesitas para gestionar tu parqueadero
        </h3>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          <Card>
            <CardContent className="p-6">
              <Car className="w-12 h-12 text-[#33d9ff] mb-4" />
              <h4 className="text-xl font-bold text-[#1a1a1a] dark:text-white mb-2">
                Control de Vehículos
              </h4>
              <p className="text-[#666666] dark:text-[#b3b3b3]">
                Registro rápido de entrada y salida con generación automática de tickets
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <DollarSign className="w-12 h-12 text-[#a855f7] mb-4" />
              <h4 className="text-xl font-bold text-[#1a1a1a] dark:text-white mb-2">
                Tarifas Personalizadas
              </h4>
              <p className="text-[#666666] dark:text-[#b3b3b3]">
                Configura tus propias tarifas por categoría y tiempo de fracción
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <BarChart3 className="w-12 h-12 text-[#33d9ff] mb-4" />
              <h4 className="text-xl font-bold text-[#1a1a1a] dark:text-white mb-2">
                Reportes en Tiempo Real
              </h4>
              <p className="text-[#666666] dark:text-[#b3b3b3]">
                Visualiza ingresos, ocupación y estadísticas al instante
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <Users className="w-12 h-12 text-[#a855f7] mb-4" />
              <h4 className="text-xl font-bold text-[#1a1a1a] dark:text-white mb-2">
                Gestión de Empleados
              </h4>
              <p className="text-[#666666] dark:text-[#b3b3b3]">
                Administra turnos y monitorea el rendimiento de tu equipo
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <Clock className="w-12 h-12 text-[#33d9ff] mb-4" />
              <h4 className="text-xl font-bold text-[#1a1a1a] dark:text-white mb-2">
                Mensualidades
              </h4>
              <p className="text-[#666666] dark:text-[#b3b3b3]">
                Gestiona planes mensuales para clientes frecuentes
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <Shield className="w-12 h-12 text-[#a855f7] mb-4" />
              <h4 className="text-xl font-bold text-[#1a1a1a] dark:text-white mb-2">
                Multi-tenant Seguro
              </h4>
              <p className="text-[#666666] dark:text-[#b3b3b3]">
                Datos completamente aislados y protegidos por parqueadero
              </p>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-gradient-to-r from-[#33d9ff]/10 to-[#a855f7]/10 dark:from-[#33d9ff]/5 dark:to-[#a855f7]/5 py-20">
        <div className="container mx-auto px-6 text-center">
          <h3 className="text-4xl font-bold text-[#1a1a1a] dark:text-white mb-6">
            Comienza a gestionar tu parqueadero hoy
          </h3>
          <p className="text-xl text-[#666666] dark:text-[#b3b3b3] mb-8 max-w-2xl mx-auto">
            Únete a cientos de parqueaderos que confían en nuestra plataforma para
            optimizar sus operaciones
          </p>
          <Link href="/registro">
            <Button className="text-lg px-8 py-4">
              Empezar Ahora Gratis
            </Button>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-[#e5e5e5] dark:border-[#333333] py-8">
        <div className="container mx-auto px-6 text-center">
          <p className="text-[#666666] dark:text-[#b3b3b3]">
            2025 Parking SaaS. Plataforma profesional de gestión de parqueaderos.
          </p>
        </div>
      </footer>
    </div>
  );
}
