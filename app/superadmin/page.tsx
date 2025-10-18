'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import { Card, CardContent } from '@/components/ui/card';
import { StatCard } from '@/components/ui/stat-card';
import { Badge } from '@/components/ui/badge';
import { Building2, Users, DollarSign, Car } from 'lucide-react';
import {
  getParqueaderos,
  getTransaccionesByParqueadero,
  getUsuariosByParqueadero,
} from '@/lib/storage';
import { formatCurrency } from '@/lib/utils';

export default function SuperAdminDashboard() {
  const { user } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (user && user.rol !== 'superadmin') {
      if (user.rol === 'admin') router.push('/admin');
      else if (user.rol === 'portero') router.push('/portero');
    }
  }, [user, router]);

  if (!user || user.rol !== 'superadmin') {
    return null;
  }

  const parqueaderos = getParqueaderos();

  // Calcular estadisticas globales
  const parqueaderosActivos = parqueaderos.filter(p => p.activo).length;

  // Obtener todos los usuarios de todos los parqueaderos
  const todosUsuarios = parqueaderos.flatMap(p => getUsuariosByParqueadero(p.id));
  const totalUsuarios = todosUsuarios.length;

  // Obtener todas las transacciones de todos los parqueaderos
  const todasTransacciones = parqueaderos.flatMap(p => getTransaccionesByParqueadero(p.id));
  const totalTransacciones = todasTransacciones.length;
  const ingresosTotal = todasTransacciones.reduce((sum, t) => sum + t.monto, 0);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-[#1a1a1a] dark:text-white mb-2">
          Dashboard Global
        </h1>
        <p className="text-[#666666] dark:text-[#b3b3b3]">
          Vista general de la plataforma SaaS
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Parqueaderos"
          value={parqueaderos.length}
          subtitle={`${parqueaderosActivos} activos`}
          icon={Building2}
          variant="cyan"
        />

        <StatCard
          title="Usuarios"
          value={totalUsuarios}
          subtitle="En la plataforma"
          icon={Users}
          variant="purple"
        />

        <StatCard
          title="Transacciones"
          value={totalTransacciones}
          subtitle="Totales"
          icon={Car}
          variant="blue"
        />

        <StatCard
          title="Ingresos Totales"
          value={formatCurrency(ingresosTotal)}
          subtitle="Procesados"
          icon={DollarSign}
          variant="green"
        />
      </div>

      <Card variant="glow">
        <CardContent className="p-6">
          <h2 className="text-2xl font-bold bg-gradient-to-r from-[#33d9ff] to-[#a855f7] bg-clip-text text-transparent mb-6">
            Parqueaderos Registrados
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b-2 border-[#e5e5e5] dark:border-[#a855f7]/30 bg-gradient-to-r from-transparent via-[#a855f7]/5 to-transparent">
                  <th className="text-left py-4 px-4 text-sm font-semibold text-[#666666] dark:text-[#a855f7]">
                    Nombre
                  </th>
                  <th className="text-left py-4 px-4 text-sm font-semibold text-[#666666] dark:text-[#a855f7]">
                    Direccion
                  </th>
                  <th className="text-left py-4 px-4 text-sm font-semibold text-[#666666] dark:text-[#a855f7]">
                    Capacidad
                  </th>
                  <th className="text-left py-4 px-4 text-sm font-semibold text-[#666666] dark:text-[#a855f7]">
                    Estado
                  </th>
                </tr>
              </thead>
              <tbody>
                {parqueaderos.map((parqueadero) => (
                  <tr
                    key={parqueadero.id}
                    className="border-b border-[#e5e5e5]/50 dark:border-[#333333]/50 hover:bg-gradient-to-r hover:from-[#a855f7]/5 hover:via-[#a855f7]/10 hover:to-[#a855f7]/5 dark:hover:shadow-[0_0_20px_rgba(168,85,247,0.1)] transition-all duration-300 group"
                  >
                    <td className="py-4 px-4 text-sm text-[#1a1a1a] dark:text-white font-medium group-hover:text-[#a855f7] dark:group-hover:text-[#33d9ff] transition-colors">
                      {parqueadero.nombre}
                    </td>
                    <td className="py-4 px-4 text-sm text-[#666666] dark:text-[#b3b3b3]">
                      {parqueadero.direccion}
                    </td>
                    <td className="py-4 px-4 text-sm text-[#666666] dark:text-[#b3b3b3]">
                      {parqueadero.capacidad} vehiculos
                    </td>
                    <td className="py-4 px-4">
                      {parqueadero.activo ? (
                        <Badge variant="success" glow>Activo</Badge>
                      ) : (
                        <Badge variant="error" glow>Inactivo</Badge>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
