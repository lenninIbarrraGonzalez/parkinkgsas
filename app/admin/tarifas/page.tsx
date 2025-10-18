'use client';

import { useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useTenant } from '@/hooks/useTenant';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { AdminNav } from '@/components/admin/admin-nav';
import { Breadcrumbs } from '@/components/admin/breadcrumbs';
import { DollarSign, Clock, Edit } from 'lucide-react';
import { getTarifasByParqueadero, updateTarifa } from '@/lib/storage';
import { formatCurrency } from '@/lib/utils';
import type { CategoriaVehiculo, Tarifa } from '@/lib/types';

const CATEGORIAS: CategoriaVehiculo[] = ['carro', 'moto', 'bicicleta', 'otros'];

const CATEGORIA_LABELS = {
  carro: 'Carro',
  moto: 'Moto',
  bicicleta: 'Bicicleta',
  otros: 'Otros',
};

const CATEGORIA_ICONS = {
  carro: '🚗',
  moto: '🏍️',
  bicicleta: '🚲',
  otros: '🛴',
};

export default function Tarifas() {
  const { user } = useAuth();
  const { parqueadero } = useTenant();

  const [tarifaEditando, setTarifaEditando] = useState<Tarifa | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Form state
  const [formData, setFormData] = useState({
    precioFraccion: 0,
    tiempoFraccion: 0,
    tiempoGracia: 0,
    tarifaMaxima: 0,
  });

  if (!user || !parqueadero) return null;

  const tarifas = getTarifasByParqueadero(parqueadero.id);

  const handleEditar = (tarifa: Tarifa) => {
    setTarifaEditando(tarifa);
    setFormData({
      precioFraccion: tarifa.precioFraccion,
      tiempoFraccion: tarifa.tiempoFraccion,
      tiempoGracia: tarifa.tiempoGracia || 0,
      tarifaMaxima: tarifa.tarifaMaxima || 0,
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (!tarifaEditando) return;

      if (formData.precioFraccion <= 0) {
        setError('El precio por fracción debe ser mayor a 0');
        setLoading(false);
        return;
      }

      if (formData.tiempoFraccion <= 0) {
        setError('El tiempo de fracción debe ser mayor a 0');
        setLoading(false);
        return;
      }

      updateTarifa(tarifaEditando.id, {
        precioFraccion: formData.precioFraccion,
        tiempoFraccion: formData.tiempoFraccion,
        tiempoGracia: formData.tiempoGracia > 0 ? formData.tiempoGracia : null,
        tarifaMaxima: formData.tarifaMaxima > 0 ? formData.tarifaMaxima : null,
      });

      setTarifaEditando(null);
      setFormData({ precioFraccion: 0, tiempoFraccion: 0, tiempoGracia: 0, tarifaMaxima: 0 });
    } catch {
      setError('Error al actualizar la tarifa');
    } finally {
      setLoading(false);
    }
  };

  const handleCancelar = () => {
    setTarifaEditando(null);
    setFormData({ precioFraccion: 0, tiempoFraccion: 0, tiempoGracia: 0, tarifaMaxima: 0 });
    setError('');
  };

  return (
    <>
      <AdminNav />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <Breadcrumbs items={[{ label: 'Tarifas' }]} />

        <div className="mb-6">
          <h1 className="text-3xl font-bold bg-gradient-to-r from-[#33d9ff] to-[#a855f7] bg-clip-text text-transparent mb-2">
            Configuración de Tarifas
          </h1>
          <p className="text-[#666666] dark:text-[#b3b3b3]">
            Gestiona los precios por categoría de vehículo
          </p>
        </div>

        {tarifaEditando && (
          <Card variant="glow" className="mb-6">
            <CardContent className="p-6">
              <h2 className="text-xl font-bold text-[#1a1a1a] dark:text-white mb-6">
                Editar Tarifa - {CATEGORIA_LABELS[tarifaEditando.categoria]}
              </h2>

              {error && (
                <div className="mb-6 p-4 bg-[#ef4444]/10 dark:bg-[#ef4444]/20 border border-[#ef4444]/30 rounded-lg">
                  <p className="text-[#ef4444] dark:text-[#f87171] text-sm">{error}</p>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="precioFraccion" className="block text-sm font-medium text-[#1a1a1a] dark:text-white mb-2">
                      Precio por Fracción (COP)
                    </label>
                    <div className="relative">
                      <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-[#999999] dark:text-[#666666]" />
                      <input
                        id="precioFraccion"
                        type="number"
                        min="0"
                        step="100"
                        value={formData.precioFraccion}
                        onChange={(e) => setFormData({ ...formData, precioFraccion: parseInt(e.target.value) || 0 })}
                        placeholder="2000"
                        className="w-full pl-12 pr-4 py-3 bg-white dark:bg-[#212121] border-2 border-[#e5e5e5] dark:border-[#333333] rounded-lg focus:border-[#a855f7] dark:focus:border-[#a855f7] focus:ring-0 text-[#1a1a1a] dark:text-white placeholder-[#999999] dark:placeholder-[#666666] transition-colors"
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="tiempoFraccion" className="block text-sm font-medium text-[#1a1a1a] dark:text-white mb-2">
                      Tiempo de Fracción (minutos)
                    </label>
                    <div className="relative">
                      <Clock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-[#999999] dark:text-[#666666]" />
                      <input
                        id="tiempoFraccion"
                        type="number"
                        min="1"
                        step="1"
                        value={formData.tiempoFraccion}
                        onChange={(e) => setFormData({ ...formData, tiempoFraccion: parseInt(e.target.value) || 0 })}
                        placeholder="30"
                        className="w-full pl-12 pr-4 py-3 bg-white dark:bg-[#212121] border-2 border-[#e5e5e5] dark:border-[#333333] rounded-lg focus:border-[#a855f7] dark:focus:border-[#a855f7] focus:ring-0 text-[#1a1a1a] dark:text-white placeholder-[#999999] dark:placeholder-[#666666] transition-colors"
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="tiempoGracia" className="block text-sm font-medium text-[#1a1a1a] dark:text-white mb-2">
                      Tiempo de Gracia (minutos) - Opcional
                    </label>
                    <div className="relative">
                      <Clock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-[#999999] dark:text-[#666666]" />
                      <input
                        id="tiempoGracia"
                        type="number"
                        min="0"
                        step="1"
                        value={formData.tiempoGracia}
                        onChange={(e) => setFormData({ ...formData, tiempoGracia: parseInt(e.target.value) || 0 })}
                        placeholder="0"
                        className="w-full pl-12 pr-4 py-3 bg-white dark:bg-[#212121] border-2 border-[#e5e5e5] dark:border-[#333333] rounded-lg focus:border-[#a855f7] dark:focus:border-[#a855f7] focus:ring-0 text-[#1a1a1a] dark:text-white placeholder-[#999999] dark:placeholder-[#666666] transition-colors"
                      />
                    </div>
                    <p className="text-xs text-[#666666] dark:text-[#808080] mt-1">
                      Primeros minutos sin costo. Dejar en 0 si no aplica.
                    </p>
                  </div>

                  <div>
                    <label htmlFor="tarifaMaxima" className="block text-sm font-medium text-[#1a1a1a] dark:text-white mb-2">
                      Tarifa Máxima Diaria (COP) - Opcional
                    </label>
                    <div className="relative">
                      <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-[#999999] dark:text-[#666666]" />
                      <input
                        id="tarifaMaxima"
                        type="number"
                        min="0"
                        step="1000"
                        value={formData.tarifaMaxima}
                        onChange={(e) => setFormData({ ...formData, tarifaMaxima: parseInt(e.target.value) || 0 })}
                        placeholder="0"
                        className="w-full pl-12 pr-4 py-3 bg-white dark:bg-[#212121] border-2 border-[#e5e5e5] dark:border-[#333333] rounded-lg focus:border-[#a855f7] dark:focus:border-[#a855f7] focus:ring-0 text-[#1a1a1a] dark:text-white placeholder-[#999999] dark:placeholder-[#666666] transition-colors"
                      />
                    </div>
                    <p className="text-xs text-[#666666] dark:text-[#808080] mt-1">
                      Precio máximo por día. Dejar en 0 si no aplica.
                    </p>
                  </div>
                </div>

                <div className="flex gap-4 pt-4">
                  <Button type="submit" disabled={loading} variant="primary" className="flex-1">
                    {loading ? 'Guardando...' : 'Actualizar Tarifa'}
                  </Button>
                  <Button type="button" onClick={handleCancelar} variant="secondary" className="flex-1">
                    Cancelar
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {CATEGORIAS.map((categoria) => {
            const tarifa = tarifas.find((t) => t.categoria === categoria);

            if (!tarifa) return null;

            return (
              <Card key={categoria} variant="glow">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center gap-3">
                      <div className="text-4xl">{CATEGORIA_ICONS[categoria]}</div>
                      <div>
                        <h3 className="text-xl font-bold text-[#1a1a1a] dark:text-white">
                          {CATEGORIA_LABELS[categoria]}
                        </h3>
                        <Badge variant="cyan" glow className="mt-1 capitalize">
                          {categoria}
                        </Badge>
                      </div>
                    </div>
                    <Button onClick={() => handleEditar(tarifa)} variant="secondary" size="sm">
                      <Edit className="w-4 h-4 mr-2" />
                      Editar
                    </Button>
                  </div>

                  <div className="space-y-4">
                    <div className="bg-gradient-to-br from-[#fafafa] to-white dark:from-[#212121] dark:to-[#1a1a1a] border-2 border-[#a855f7]/20 rounded-xl p-4">
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2 text-[#666666] dark:text-[#b3b3b3]">
                          <DollarSign className="w-4 h-4" />
                          <span className="text-sm">Precio por fracción</span>
                        </div>
                      </div>
                      <p className="text-2xl font-bold bg-gradient-to-r from-[#16a34a] to-[#4ade80] bg-clip-text text-transparent">
                        {formatCurrency(tarifa.precioFraccion)}
                      </p>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div className="bg-gradient-to-br from-[#fafafa] to-white dark:from-[#212121] dark:to-[#1a1a1a] border border-[#e5e5e5] dark:border-[#333333] rounded-lg p-3">
                        <div className="flex items-center gap-2 text-[#666666] dark:text-[#b3b3b3] mb-1">
                          <Clock className="w-4 h-4" />
                          <span className="text-xs">Tiempo fracción</span>
                        </div>
                        <p className="text-lg font-bold text-[#1a1a1a] dark:text-white">
                          {tarifa.tiempoFraccion} min
                        </p>
                      </div>

                      <div className="bg-gradient-to-br from-[#fafafa] to-white dark:from-[#212121] dark:to-[#1a1a1a] border border-[#e5e5e5] dark:border-[#333333] rounded-lg p-3">
                        <div className="flex items-center gap-2 text-[#666666] dark:text-[#b3b3b3] mb-1">
                          <Clock className="w-4 h-4" />
                          <span className="text-xs">Tiempo gracia</span>
                        </div>
                        <p className="text-lg font-bold text-[#1a1a1a] dark:text-white">
                          {tarifa.tiempoGracia ? `${tarifa.tiempoGracia} min` : 'N/A'}
                        </p>
                      </div>
                    </div>

                    {tarifa.tarifaMaxima && (
                      <div className="bg-gradient-to-br from-[#33d9ff]/10 to-[#a855f7]/10 border border-[#a855f7]/30 rounded-lg p-3">
                        <div className="flex items-center gap-2 text-[#666666] dark:text-[#b3b3b3] mb-1">
                          <DollarSign className="w-4 h-4" />
                          <span className="text-xs">Tarifa máxima diaria</span>
                        </div>
                        <p className="text-lg font-bold text-[#a855f7]">
                          {formatCurrency(tarifa.tarifaMaxima)}
                        </p>
                      </div>
                    )}

                    <div className="pt-3 border-t border-[#e5e5e5] dark:border-[#333333]">
                      <p className="text-xs text-[#666666] dark:text-[#808080]">
                        <strong>Ejemplo:</strong> {tarifa.tiempoFraccion} minutos = {formatCurrency(tarifa.precioFraccion)}
                        {tarifa.tiempoGracia && ` (Primeros ${tarifa.tiempoGracia} min gratis)`}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        <Card variant="glow" className="mt-6">
          <CardContent className="p-6">
            <h3 className="text-lg font-bold text-[#1a1a1a] dark:text-white mb-4">
              Información sobre Tarifas
            </h3>
            <div className="space-y-3 text-sm text-[#666666] dark:text-[#b3b3b3]">
              <p>
                <strong>Precio por fracción:</strong> Monto que se cobra por cada periodo de tiempo definido.
              </p>
              <p>
                <strong>Tiempo de fracción:</strong> Duración en minutos de cada periodo de cobro. Por ejemplo, 30 minutos.
              </p>
              <p>
                <strong>Tiempo de gracia:</strong> Minutos iniciales gratuitos antes de empezar a cobrar. Útil para estancias muy cortas.
              </p>
              <p>
                <strong>Tarifa máxima diaria:</strong> Precio tope que se cobrará por un día completo, sin importar las horas de estadía.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </>
  );
}
