'use client';

import { useAuth } from '@/hooks/useAuth';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { SuperAdminNav } from '@/components/superadmin/superadmin-nav';
import { Breadcrumbs } from '@/components/admin/breadcrumbs';
import { Settings, DollarSign, Info, HelpCircle, Zap } from 'lucide-react';
import { getParqueaderos } from '@/lib/storage';
import { TARIFAS_DEFAULT } from '@/lib/constants';
import { formatCurrency } from '@/lib/utils';

export default function ConfiguracionGlobal() {
  const { user } = useAuth();

  if (!user || user.rol !== 'superadmin') return null;

  const parqueaderos = getParqueaderos();

  return (
    <>
      <SuperAdminNav />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <Breadcrumbs items={[{ label: 'Configuración' }]} />

        <div className="mb-6">
          <h1 className="text-3xl font-bold bg-gradient-to-r from-[#33d9ff] to-[#a855f7] bg-clip-text text-transparent mb-2">
            Configuración de la Plataforma
          </h1>
          <p className="text-[#666666] dark:text-[#b3b3b3]">
            Información y configuraciones globales del sistema
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            {/* Información de la Plataforma */}
            <Card variant="glow">
              <CardContent className="p-6">
                <h2 className="text-xl font-bold text-[#1a1a1a] dark:text-white mb-6 flex items-center gap-2">
                  <Zap className="w-5 h-5 text-[#a855f7]" />
                  Información de la Plataforma
                </h2>

                <div className="space-y-4">
                  <div className="flex items-center justify-between p-4 bg-gradient-to-br from-[#fafafa] to-white dark:from-[#212121] dark:to-[#1a1a1a] border border-[#e5e5e5] dark:border-[#333333] rounded-lg">
                    <div>
                      <p className="text-sm text-[#666666] dark:text-[#b3b3b3]">Nombre de la Plataforma</p>
                      <p className="text-lg font-bold bg-gradient-to-r from-[#a855f7] to-[#33d9ff] bg-clip-text text-transparent">
                        Parking SaaS
                      </p>
                    </div>
                    <Badge variant="success" glow>Activa</Badge>
                  </div>

                  <div className="flex items-center justify-between p-4 bg-gradient-to-br from-[#fafafa] to-white dark:from-[#212121] dark:to-[#1a1a1a] border border-[#e5e5e5] dark:border-[#333333] rounded-lg">
                    <div>
                      <p className="text-sm text-[#666666] dark:text-[#b3b3b3]">Versión</p>
                      <p className="text-lg font-bold text-[#1a1a1a] dark:text-white">v1.0.0</p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between p-4 bg-gradient-to-br from-[#fafafa] to-white dark:from-[#212121] dark:to-[#1a1a1a] border border-[#e5e5e5] dark:border-[#333333] rounded-lg">
                    <div>
                      <p className="text-sm text-[#666666] dark:text-[#b3b3b3]">Total de Clientes (Parqueaderos)</p>
                      <p className="text-lg font-bold text-[#1a1a1a] dark:text-white">
                        {parqueaderos.length} parqueaderos
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between p-4 bg-gradient-to-br from-[#fafafa] to-white dark:from-[#212121] dark:to-[#1a1a1a] border border-[#e5e5e5] dark:border-[#333333] rounded-lg">
                    <div>
                      <p className="text-sm text-[#666666] dark:text-[#b3b3b3]">Clientes Activos</p>
                      <p className="text-lg font-bold text-[#16a34a] dark:text-[#4ade80]">
                        {parqueaderos.filter(p => p.activo).length} activos
                      </p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Tarifas Predeterminadas */}
            <Card variant="glow">
              <CardContent className="p-6">
                <h2 className="text-xl font-bold text-[#1a1a1a] dark:text-white mb-6 flex items-center gap-2">
                  <DollarSign className="w-5 h-5 text-[#a855f7]" />
                  Tarifas Predeterminadas
                </h2>

                <p className="text-sm text-[#666666] dark:text-[#b3b3b3] mb-4">
                  Estas son las tarifas que se aplican automáticamente al crear un nuevo parqueadero.
                  Cada parqueadero puede personalizarlas posteriormente.
                </p>

                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b-2 border-[#e5e5e5] dark:border-[#a855f7]/30 bg-gradient-to-r from-transparent via-[#a855f7]/5 to-transparent">
                        <th className="text-left py-4 px-4 text-sm font-semibold text-[#666666] dark:text-[#a855f7]">
                          Categoría
                        </th>
                        <th className="text-left py-4 px-4 text-sm font-semibold text-[#666666] dark:text-[#a855f7]">
                          Precio por Fracción
                        </th>
                        <th className="text-left py-4 px-4 text-sm font-semibold text-[#666666] dark:text-[#a855f7]">
                          Tiempo de Fracción
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {Object.entries(TARIFAS_DEFAULT).map(([categoria, config]) => (
                        <tr
                          key={categoria}
                          className="border-b border-[#e5e5e5]/50 dark:border-[#333333]/50 hover:bg-gradient-to-r hover:from-[#a855f7]/5 hover:via-[#a855f7]/10 hover:to-[#a855f7]/5 transition-all duration-300"
                        >
                          <td className="py-4 px-4">
                            <Badge variant="cyan" className="capitalize">{categoria}</Badge>
                          </td>
                          <td className="py-4 px-4 text-sm font-bold text-[#16a34a] dark:text-[#4ade80]">
                            {formatCurrency(config.precioFraccion)}
                          </td>
                          <td className="py-4 px-4 text-sm text-[#666666] dark:text-[#b3b3b3]">
                            {config.tiempoFraccion} minutos
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="space-y-6">
            {/* Información del Sistema */}
            <Card variant="gradient">
              <CardContent className="p-6">
                <h3 className="text-lg font-bold text-[#1a1a1a] dark:text-white mb-4 flex items-center gap-2">
                  <Info className="w-5 h-5 text-[#a855f7]" />
                  Sistema
                </h3>
                <div className="space-y-3 text-sm">
                  <div>
                    <p className="text-[#666666] dark:text-[#b3b3b3] mb-1">Tipo de Arquitectura</p>
                    <p className="font-medium text-[#1a1a1a] dark:text-white">Multi-Tenant SaaS</p>
                  </div>
                  <div>
                    <p className="text-[#666666] dark:text-[#b3b3b3] mb-1">Almacenamiento</p>
                    <p className="font-medium text-[#1a1a1a] dark:text-white">LocalStorage</p>
                  </div>
                  <div>
                    <p className="text-[#666666] dark:text-[#b3b3b3] mb-1">Framework</p>
                    <p className="font-medium text-[#1a1a1a] dark:text-white">Next.js 15</p>
                  </div>
                  <div>
                    <p className="text-[#666666] dark:text-[#b3b3b3] mb-1">UI Library</p>
                    <p className="font-medium text-[#1a1a1a] dark:text-white">React 19</p>
                  </div>
                  <div>
                    <p className="text-[#666666] dark:text-[#b3b3b3] mb-1">Estilo</p>
                    <p className="font-medium text-[#1a1a1a] dark:text-white">Tailwind CSS</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Estadísticas de la Plataforma */}
            <Card variant="gradient">
              <CardContent className="p-6">
                <h3 className="text-lg font-bold text-[#1a1a1a] dark:text-white mb-4 flex items-center gap-2">
                  <Settings className="w-5 h-5 text-[#a855f7]" />
                  Estadísticas Generales
                </h3>
                <div className="space-y-3 text-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-[#666666] dark:text-[#b3b3b3]">Parqueaderos Totales</span>
                    <span className="font-bold text-[#1a1a1a] dark:text-white">{parqueaderos.length}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-[#666666] dark:text-[#b3b3b3]">Parqueaderos Activos</span>
                    <span className="font-bold text-[#16a34a] dark:text-[#4ade80]">
                      {parqueaderos.filter(p => p.activo).length}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-[#666666] dark:text-[#b3b3b3]">Parqueaderos Inactivos</span>
                    <span className="font-bold text-[#ef4444] dark:text-[#f87171]">
                      {parqueaderos.filter(p => !p.activo).length}
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Ayuda y Soporte */}
            <Card variant="glow">
              <CardContent className="p-6">
                <h3 className="text-lg font-bold text-[#1a1a1a] dark:text-white mb-4 flex items-center gap-2">
                  <HelpCircle className="w-5 h-5 text-[#a855f7]" />
                  Ayuda y Soporte
                </h3>
                <p className="text-sm text-[#666666] dark:text-[#b3b3b3] mb-4">
                  ¿Necesitas ayuda con la plataforma? Accede a nuestra documentación o contacta al equipo de soporte.
                </p>
                <div className="space-y-3 text-sm">
                  <div>
                    <p className="text-[#666666] dark:text-[#b3b3b3] mb-1">Email de Soporte</p>
                    <p className="font-medium text-[#1a1a1a] dark:text-white">
                      soporte@parkingsaas.com
                    </p>
                  </div>
                  <div>
                    <p className="text-[#666666] dark:text-[#b3b3b3] mb-1">Teléfono</p>
                    <p className="font-medium text-[#1a1a1a] dark:text-white">
                      +57 300 123 4567
                    </p>
                  </div>
                  <div>
                    <p className="text-[#666666] dark:text-[#b3b3b3] mb-1">Horario de Atención</p>
                    <p className="font-medium text-[#1a1a1a] dark:text-white">
                      Lun - Vie: 8:00 AM - 6:00 PM
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </>
  );
}
