/**
 * FUNCIONES UTILITARIAS TYPE-SAFE - PLATAFORMA SAAS MULTI-TENANT
 * Helpers para formateo, cálculos y validaciones
 *
 * @author Claude Code
 * @date 2025-10-17
 */

import type { Vehiculo, Tarifa, CapacidadInfo, ValidationResult, CategoriaVehiculo } from './types';

// ============================================================================
// FORMATEO DE MONEDA
// ============================================================================

/**
 * Formatea un número como pesos colombianos
 * @param amount - Monto en número
 * @returns String formateado como $X,XXX COP
 * @example formatCurrency(2000) => "$2,000"
 */
export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

// ============================================================================
// FORMATEO DE FECHAS Y HORAS
// ============================================================================

/**
 * Formatea una fecha en formato dd/MM/yyyy
 * @param date - String ISO 8601 o objeto Date
 * @returns Fecha formateada
 * @example formatDate('2025-10-17T10:30:00Z') => "17/10/2025"
 */
export function formatDate(date: string | Date): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  const day = String(d.getDate()).padStart(2, '0');
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const year = d.getFullYear();
  return `${day}/${month}/${year}`;
}

/**
 * Formatea una hora en formato HH:mm
 * @param date - String ISO 8601 o objeto Date
 * @returns Hora formateada
 * @example formatTime('2025-10-17T10:30:00Z') => "10:30"
 */
export function formatTime(date: string | Date): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  const hours = String(d.getHours()).padStart(2, '0');
  const minutes = String(d.getMinutes()).padStart(2, '0');
  return `${hours}:${minutes}`;
}

/**
 * Formatea fecha y hora completa en formato dd/MM/yyyy HH:mm
 * @param date - String ISO 8601 o objeto Date
 * @returns Fecha y hora formateada
 * @example formatDateTime('2025-10-17T10:30:00Z') => "17/10/2025 10:30"
 */
export function formatDateTime(date: string | Date): string {
  return `${formatDate(date)} ${formatTime(date)}`;
}

/**
 * Obtiene una fecha relativa en texto (hace X minutos/horas/días)
 * @param date - String ISO 8601 o objeto Date
 * @returns String descriptivo del tiempo transcurrido
 * @example getRelativeTime(Date.now() - 5*60*1000) => "hace 5 minutos"
 */
export function getRelativeTime(date: string | Date): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  const now = new Date();
  const diff = now.getTime() - d.getTime();

  const segundos = Math.floor(diff / 1000);
  const minutos = Math.floor(segundos / 60);
  const horas = Math.floor(minutos / 60);
  const dias = Math.floor(horas / 24);

  if (dias > 0) return `hace ${dias} ${dias === 1 ? 'día' : 'días'}`;
  if (horas > 0) return `hace ${horas} ${horas === 1 ? 'hora' : 'horas'}`;
  if (minutos > 0) return `hace ${minutos} ${minutos === 1 ? 'minuto' : 'minutos'}`;
  return 'hace un momento';
}

// ============================================================================
// CÁLCULO DE TARIFAS
// ============================================================================

/**
 * Calcula el costo total de un vehículo basado en su tiempo de estadía
 * @param vehiculo - Vehículo con hora de entrada y salida
 * @param tarifa - Configuración de tarifa aplicable
 * @returns Monto total a cobrar en COP
 *
 * @description
 * - Calcula minutos de estadía
 * - Aplica tiempo de gracia si existe
 * - Calcula fracciones y redondea hacia arriba
 * - Aplica tarifa máxima si existe
 */
export function calculateTarifa(vehiculo: Vehiculo, tarifa: Tarifa): number {
  const entrada = new Date(vehiculo.horaEntrada);
  const salida = vehiculo.horaSalida ? new Date(vehiculo.horaSalida) : new Date();

  // Calcular minutos de estadía
  const milisegundos = salida.getTime() - entrada.getTime();
  let minutosEstadia = Math.floor(milisegundos / (1000 * 60));

  // Aplicar tiempo de gracia
  if (tarifa.tiempoGracia && minutosEstadia <= tarifa.tiempoGracia) {
    return 0; // No cobrar si está dentro del tiempo de gracia
  }

  // Restar tiempo de gracia del total
  if (tarifa.tiempoGracia) {
    minutosEstadia -= tarifa.tiempoGracia;
  }

  // Calcular número de fracciones (redondear hacia arriba)
  const fracciones = Math.ceil(minutosEstadia / tarifa.tiempoFraccion);

  // Calcular monto total
  let montoTotal = fracciones * tarifa.precioFraccion;

  // Aplicar tarifa máxima si existe
  if (tarifa.tarifaMaxima && montoTotal > tarifa.tarifaMaxima) {
    montoTotal = tarifa.tarifaMaxima;
  }

  return montoTotal;
}

/**
 * Calcula el tiempo de estadía en formato legible
 * @param entrada - Timestamp de entrada (ISO 8601)
 * @param salida - Timestamp de salida (ISO 8601) o null si aún está dentro
 * @returns String describiendo el tiempo de estadía
 * @example calcularTiempoEstadia(entrada, salida) => "2 horas 30 minutos"
 */
export function calcularTiempoEstadia(entrada: string, salida: string | null): string {
  const fechaEntrada = new Date(entrada);
  const fechaSalida = salida ? new Date(salida) : new Date();

  const milisegundos = fechaSalida.getTime() - fechaEntrada.getTime();
  const minutos = Math.floor(milisegundos / (1000 * 60));
  const horas = Math.floor(minutos / 60);
  const minutosRestantes = minutos % 60;

  if (horas > 0) {
    return `${horas} ${horas === 1 ? 'hora' : 'horas'}${minutosRestantes > 0 ? ` ${minutosRestantes} ${minutosRestantes === 1 ? 'minuto' : 'minutos'}` : ''}`;
  }

  return `${minutos} ${minutos === 1 ? 'minuto' : 'minutos'}`;
}

// ============================================================================
// GENERACIÓN DE IDs
// ============================================================================

/**
 * Genera un ID único con prefijo
 * @param prefix - Prefijo para el ID
 * @returns ID único en formato "prefix-timestamp-random"
 * @example generateId('p') => "p-1697545200000-a3f9"
 */
export function generateId(prefix: string): string {
  const timestamp = Date.now();
  const random = Math.random().toString(36).substring(2, 6);
  return `${prefix}-${timestamp}-${random}`;
}

/**
 * Genera un número de ticket único
 * @param parqueaderoId - ID del parqueadero
 * @returns Número de ticket formateado
 * @example generateTicketId('p1') => "T20251017-153045-P1"
 */
export function generateTicketId(parqueaderoId: string): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  const hours = String(now.getHours()).padStart(2, '0');
  const minutes = String(now.getMinutes()).padStart(2, '0');
  const seconds = String(now.getSeconds()).padStart(2, '0');

  return `T${year}${month}${day}-${hours}${minutes}${seconds}-${parqueaderoId.toUpperCase()}`;
}

/**
 * Genera un ID simple basado en timestamp
 * @returns ID numérico único
 */
export function generateSimpleId(): string {
  return `${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
}

// ============================================================================
// VALIDACIONES
// ============================================================================

/**
 * Valida el formato de una placa colombiana
 * @param placa - Placa a validar
 * @returns true si es válida, false en caso contrario
 * @description Formato: 3 letras seguidas de 3 números (ABC123)
 */
export function validarPlaca(placa: string): boolean {
  const regex = /^[A-Z]{3}\d{3}$/i;
  return regex.test(placa);
}

/**
 * Valida el formato de un email
 * @param email - Email a validar
 * @returns true si es válido, false en caso contrario
 */
export function validarEmail(email: string): boolean {
  const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return regex.test(email);
}

/**
 * Valida el formato de un teléfono colombiano
 * @param telefono - Teléfono a validar
 * @returns true si es válido, false en caso contrario
 * @description Acepta 10 dígitos, opcionalmente con código de país +57
 */
export function validarTelefono(telefono: string): boolean {
  // Acepta: 3001234567 o +573001234567
  const regex = /^(\+57)?3\d{9}$/;
  return regex.test(telefono.replace(/\s/g, ''));
}

/**
 * Valida una contraseña
 * @param password - Contraseña a validar
 * @param minLength - Longitud mínima requerida (default: 6)
 * @returns Resultado de validación con errores si los hay
 */
export function validarPassword(password: string, minLength = 6): ValidationResult {
  const errors: string[] = [];

  if (password.length < minLength) {
    errors.push(`La contraseña debe tener al menos ${minLength} caracteres`);
  }

  if (!/[a-zA-Z]/.test(password)) {
    errors.push('La contraseña debe contener al menos una letra');
  }

  if (!/\d/.test(password)) {
    errors.push('La contraseña debe contener al menos un número');
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}

/**
 * Valida si una placa es requerida para una categoría
 * @param categoria - Categoría del vehículo
 * @returns true si la categoría requiere placa
 */
export function requierePlaca(categoria: CategoriaVehiculo): boolean {
  return categoria === 'carro' || categoria === 'moto';
}

// ============================================================================
// CÁLCULOS DE CAPACIDAD
// ============================================================================

/**
 * Calcula la información de capacidad de un parqueadero
 * @param capacidadMaxima - Capacidad máxima del parqueadero
 * @param vehiculosDentro - Número de vehículos actualmente dentro
 * @returns Información completa de capacidad
 */
export function calcularCapacidad(capacidadMaxima: number, vehiculosDentro: number): CapacidadInfo {
  const ocupados = vehiculosDentro;
  const disponibles = capacidadMaxima - ocupados;
  const porcentajeOcupacion = Math.round((ocupados / capacidadMaxima) * 100);
  const hayEspacio = disponibles > 0;

  return {
    capacidadMaxima,
    ocupados,
    disponibles,
    porcentajeOcupacion,
    hayEspacio,
  };
}

// ============================================================================
// UTILIDADES DE FECHA
// ============================================================================

/**
 * Verifica si una fecha está vencida
 * @param fecha - Fecha a verificar (ISO 8601)
 * @returns true si la fecha ya pasó
 */
export function estaVencida(fecha: string): boolean {
  return new Date(fecha) < new Date();
}

/**
 * Calcula días faltantes hasta una fecha
 * @param fecha - Fecha objetivo (ISO 8601)
 * @returns Número de días faltantes (negativo si ya pasó)
 */
export function diasFaltantes(fecha: string): number {
  const objetivo = new Date(fecha);
  const hoy = new Date();
  const diff = objetivo.getTime() - hoy.getTime();
  return Math.ceil(diff / (1000 * 60 * 60 * 24));
}

/**
 * Verifica si una fecha está en el rango especificado
 * @param fecha - Fecha a verificar (ISO 8601)
 * @param desde - Fecha inicio del rango (ISO 8601)
 * @param hasta - Fecha fin del rango (ISO 8601)
 * @returns true si la fecha está en el rango
 */
export function estaEnRango(fecha: string, desde: string, hasta: string): boolean {
  const f = new Date(fecha);
  const d = new Date(desde);
  const h = new Date(hasta);
  return f >= d && f <= h;
}

/**
 * Obtiene el inicio del día actual
 * @returns ISO 8601 string del inicio del día
 */
export function getInicioDia(): string {
  const hoy = new Date();
  hoy.setHours(0, 0, 0, 0);
  return hoy.toISOString();
}

/**
 * Obtiene el fin del día actual
 * @returns ISO 8601 string del fin del día
 */
export function getFinDia(): string {
  const hoy = new Date();
  hoy.setHours(23, 59, 59, 999);
  return hoy.toISOString();
}

/**
 * Obtiene el inicio del mes actual
 * @returns ISO 8601 string del inicio del mes
 */
export function getInicioMes(): string {
  const hoy = new Date();
  const inicio = new Date(hoy.getFullYear(), hoy.getMonth(), 1, 0, 0, 0, 0);
  return inicio.toISOString();
}

/**
 * Obtiene el fin del mes actual
 * @returns ISO 8601 string del fin del mes
 */
export function getFinMes(): string {
  const hoy = new Date();
  const fin = new Date(hoy.getFullYear(), hoy.getMonth() + 1, 0, 23, 59, 59, 999);
  return fin.toISOString();
}

// ============================================================================
// UTILIDADES DE TEXTO
// ============================================================================

/**
 * Capitaliza la primera letra de un string
 * @param text - Texto a capitalizar
 * @returns Texto con primera letra mayúscula
 */
export function capitalize(text: string): string {
  if (!text) return '';
  return text.charAt(0).toUpperCase() + text.slice(1).toLowerCase();
}

/**
 * Trunca un texto a una longitud máxima
 * @param text - Texto a truncar
 * @param maxLength - Longitud máxima
 * @returns Texto truncado con "..." si excede la longitud
 */
export function truncate(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return `${text.substring(0, maxLength)}...`;
}

/**
 * Normaliza una placa a mayúsculas sin espacios
 * @param placa - Placa a normalizar
 * @returns Placa normalizada
 */
export function normalizarPlaca(placa: string): string {
  return placa.toUpperCase().replace(/\s/g, '');
}

// ============================================================================
// UTILIDADES DE ARRAY
// ============================================================================

/**
 * Agrupa elementos por una propiedad específica
 * @param array - Array de elementos
 * @param key - Key por la cual agrupar
 * @returns Objeto con elementos agrupados
 */
export function groupBy<T, K extends keyof T>(array: T[], key: K): Record<string, T[]> {
  return array.reduce(
    (result, item) => {
      const groupKey = String(item[key]);
      if (!result[groupKey]) {
        result[groupKey] = [];
      }
      result[groupKey].push(item);
      return result;
    },
    {} as Record<string, T[]>
  );
}

/**
 * Suma valores de una propiedad numérica en un array
 * @param array - Array de objetos
 * @param key - Key numérica a sumar
 * @returns Suma total
 */
export function sumBy<T>(array: T[], key: keyof T): number {
  return array.reduce((sum, item) => {
    const value = item[key];
    return sum + (typeof value === 'number' ? value : 0);
  }, 0);
}

/**
 * Calcula el promedio de una propiedad numérica en un array
 * @param array - Array de objetos
 * @param key - Key numérica
 * @returns Promedio o 0 si el array está vacío
 */
export function averageBy<T>(array: T[], key: keyof T): number {
  if (array.length === 0) return 0;
  return sumBy(array, key) / array.length;
}

// ============================================================================
// UTILIDADES DE ORDENAMIENTO
// ============================================================================

/**
 * Ordena un array por una propiedad de tipo fecha
 * @param array - Array a ordenar
 * @param key - Key que contiene la fecha
 * @param order - Orden: 'asc' o 'desc'
 * @returns Array ordenado
 */
export function sortByDate<T>(array: T[], key: keyof T, order: 'asc' | 'desc' = 'desc'): T[] {
  return [...array].sort((a, b) => {
    const dateA = new Date(a[key] as string).getTime();
    const dateB = new Date(b[key] as string).getTime();
    return order === 'asc' ? dateA - dateB : dateB - dateA;
  });
}

/**
 * Ordena un array por una propiedad numérica
 * @param array - Array a ordenar
 * @param key - Key numérica
 * @param order - Orden: 'asc' o 'desc'
 * @returns Array ordenado
 */
export function sortByNumber<T>(array: T[], key: keyof T, order: 'asc' | 'desc' = 'asc'): T[] {
  return [...array].sort((a, b) => {
    const numA = a[key] as number;
    const numB = b[key] as number;
    return order === 'asc' ? numA - numB : numB - numA;
  });
}

// ============================================================================
// TYPE GUARDS
// ============================================================================

/**
 * Type guard para verificar si un valor es un string no vacío
 * @param value - Valor a verificar
 * @returns true si es string no vacío
 */
export function isNonEmptyString(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}

/**
 * Type guard para verificar si un valor es un número válido
 * @param value - Valor a verificar
 * @returns true si es número válido (no NaN, no Infinity)
 */
export function isValidNumber(value: unknown): value is number {
  return typeof value === 'number' && !isNaN(value) && isFinite(value);
}

/**
 * Type guard para verificar si un valor es una fecha válida
 * @param value - Valor a verificar
 * @returns true si es fecha válida
 */
export function isValidDate(value: unknown): value is Date {
  return value instanceof Date && !isNaN(value.getTime());
}

// ============================================================================
// UTILIDADES DE CLASSNAMES
// ============================================================================

/**
 * Combina classNames condicionales de forma type-safe
 * @param classes - Array de strings, booleans, undefined o null
 * @returns String con las clases combinadas
 * @example cn('base', condition && 'active', 'text') => "base active text"
 */
export function cn(...classes: (string | boolean | undefined | null)[]): string {
  return classes.filter(Boolean).join(' ');
}
