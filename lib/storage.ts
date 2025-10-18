/**
 * FUNCIONES DE PERSISTENCIA MULTI-TENANT - LOCAL STORAGE
 * Gestión type-safe de datos con aislamiento completo por parqueadero
 *
 * @author Claude Code
 * @date 2025-10-17
 */

import type {
  Parqueadero,
  Usuario,
  Vehiculo,
  Tarifa,
  Mensualidad,
  Turno,
  Transaccion,
  AuthUser,
  ThemePreference,
  StorageData,
  CreateParqueaderoInput,
  CreateUsuarioInput,
  CreateVehiculoInput,
  CreateTarifaInput,
  CreateMensualidadInput,
  CreateTransaccionInput,
  CreateTurnoInput,
  EstadoVehiculo,
  CategoriaVehiculo,
} from './types';

import {
  INITIAL_PARQUEADEROS,
  INITIAL_USUARIOS,
  INITIAL_VEHICULOS,
  INITIAL_TARIFAS,
  INITIAL_MENSUALIDADES,
  INITIAL_TURNOS,
  INITIAL_TRANSACCIONES,
  STORAGE_KEYS,
  DEFAULT_THEME,
  TARIFAS_DEFAULT,
} from './constants';

import { generateId, generateTicketId, estaVencida } from './utils';

// ============================================================================
// INICIALIZACIÓN Y CARGA DE DATOS
// ============================================================================

/**
 * Obtiene todos los datos del storage
 * @returns Objeto completo de StorageData
 */
function getStorageData(): StorageData {
  if (typeof window === 'undefined') {
    return {
      parqueaderos: [],
      usuarios: [],
      vehiculos: [],
      tarifas: [],
      mensualidades: [],
      turnos: [],
      transacciones: [],
      currentUser: null,
      theme: DEFAULT_THEME,
    };
  }

  const data = localStorage.getItem(STORAGE_KEYS.PARKING_DATA);
  if (data) {
    return JSON.parse(data);
  }

  // Datos iniciales si no existen
  return {
    parqueaderos: INITIAL_PARQUEADEROS,
    usuarios: INITIAL_USUARIOS,
    vehiculos: INITIAL_VEHICULOS,
    tarifas: INITIAL_TARIFAS,
    mensualidades: INITIAL_MENSUALIDADES,
    turnos: INITIAL_TURNOS,
    transacciones: INITIAL_TRANSACCIONES,
    currentUser: null,
    theme: DEFAULT_THEME,
  };
}

/**
 * Guarda todos los datos en el storage
 * @param data - Objeto completo de StorageData
 */
function setStorageData(data: StorageData): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(STORAGE_KEYS.PARKING_DATA, JSON.stringify(data));
}

/**
 * Inicializa el localStorage con datos de prueba si no existen
 * @description Debe llamarse al iniciar la aplicación
 */
export function initializeStorage(): void {
  if (typeof window === 'undefined') return;

  const existing = localStorage.getItem(STORAGE_KEYS.PARKING_DATA);
  if (!existing) {
    setStorageData(getStorageData());
  }
}

// ============================================================================
// AUTENTICACIÓN Y SESIÓN
// ============================================================================

/**
 * Obtiene el usuario actualmente autenticado
 * @returns Usuario autenticado o null si no hay sesión
 */
export function getCurrentUser(): AuthUser | null {
  const data = getStorageData();
  return data.currentUser;
}

/**
 * Establece el usuario autenticado en la sesión
 * @param user - Usuario a autenticar
 */
export function setCurrentUser(user: AuthUser): void {
  const data = getStorageData();
  data.currentUser = user;
  setStorageData(data);
}

/**
 * Cierra la sesión del usuario actual
 */
export function logout(): void {
  const data = getStorageData();
  data.currentUser = null;
  setStorageData(data);
}

/**
 * Autentica un usuario con email y contraseña
 * @param email - Email del usuario
 * @param password - Contraseña del usuario
 * @returns Usuario autenticado o null si las credenciales son inválidas
 */
export function login(email: string, password: string): AuthUser | null {
  const data = getStorageData();
  const usuario = data.usuarios.find(
    (u) => u.email === email && u.password === password && u.activo
  );

  if (!usuario) return null;

  const authUser: AuthUser = {
    id: usuario.id,
    parqueaderoId: usuario.parqueaderoId,
    rol: usuario.rol,
    nombre: usuario.nombre,
    email: usuario.email,
  };

  setCurrentUser(authUser);
  return authUser;
}

// ============================================================================
// TEMA
// ============================================================================

/**
 * Obtiene la preferencia de tema del usuario
 * @returns Tema actual ('light' o 'dark')
 */
export function getTheme(): ThemePreference {
  const data = getStorageData();
  return data.theme;
}

/**
 * Establece la preferencia de tema del usuario
 * @param theme - Tema a establecer
 */
export function setTheme(theme: ThemePreference): void {
  const data = getStorageData();
  data.theme = theme;
  setStorageData(data);
}

// ============================================================================
// PARQUEADEROS
// ============================================================================

/**
 * Obtiene todos los parqueaderos (solo para superadmin)
 * @returns Array de parqueaderos
 */
export function getParqueaderos(): Parqueadero[] {
  const data = getStorageData();
  return data.parqueaderos;
}

/**
 * Obtiene un parqueadero por su ID
 * @param id - ID del parqueadero
 * @returns Parqueadero o undefined si no existe
 */
export function getParqueaderoById(id: string): Parqueadero | undefined {
  const data = getStorageData();
  return data.parqueaderos.find((p) => p.id === id);
}

/**
 * Agrega un nuevo parqueadero
 * @param input - Datos del parqueadero a crear
 * @returns Parqueadero creado
 */
export function addParqueadero(input: CreateParqueaderoInput): Parqueadero {
  const data = getStorageData();
  const parqueadero: Parqueadero = {
    id: generateId('p'),
    ...input,
    fechaRegistro: new Date().toISOString(),
    activo: true,
  };
  data.parqueaderos.push(parqueadero);
  setStorageData(data);
  return parqueadero;
}

/**
 * Actualiza un parqueadero existente
 * @param id - ID del parqueadero
 * @param updates - Campos a actualizar
 */
export function updateParqueadero(
  id: string,
  updates: Partial<Omit<Parqueadero, 'id' | 'fechaRegistro'>>
): void {
  const data = getStorageData();
  const index = data.parqueaderos.findIndex((p) => p.id === id);
  if (index !== -1) {
    data.parqueaderos[index] = { ...data.parqueaderos[index], ...updates };
    setStorageData(data);
  }
}

// ============================================================================
// USUARIOS (con filtrado por tenant)
// ============================================================================

/**
 * Obtiene usuarios de un parqueadero específico
 * @param parqueaderoId - ID del parqueadero
 * @returns Array de usuarios del parqueadero
 */
export function getUsuariosByParqueadero(parqueaderoId: string): Usuario[] {
  const data = getStorageData();
  return data.usuarios.filter((u) => u.parqueaderoId === parqueaderoId);
}

/**
 * Obtiene un usuario por su email
 * @param email - Email del usuario
 * @returns Usuario o undefined
 */
export function getUsuarioByEmail(email: string): Usuario | undefined {
  const data = getStorageData();
  return data.usuarios.find((u) => u.email === email);
}

/**
 * Agrega un nuevo usuario
 * @param input - Datos del usuario a crear
 * @returns Usuario creado
 */
export function addUsuario(input: CreateUsuarioInput): Usuario {
  const data = getStorageData();
  const usuario: Usuario = {
    id: generateId('u'),
    ...input,
    activo: true,
    fechaCreacion: new Date().toISOString(),
  };
  data.usuarios.push(usuario);
  setStorageData(data);
  return usuario;
}

/**
 * Actualiza un usuario existente
 * @param id - ID del usuario
 * @param updates - Campos a actualizar
 */
export function updateUsuario(
  id: string,
  updates: Partial<Omit<Usuario, 'id' | 'fechaCreacion'>>
): void {
  const data = getStorageData();
  const index = data.usuarios.findIndex((u) => u.id === id);
  if (index !== -1) {
    data.usuarios[index] = { ...data.usuarios[index], ...updates };
    setStorageData(data);
  }
}

// ============================================================================
// VEHÍCULOS (con filtrado estricto por tenant)
// ============================================================================

/**
 * Obtiene vehículos de un parqueadero específico
 * @param parqueaderoId - ID del parqueadero
 * @returns Array de vehículos del parqueadero
 */
export function getVehiculosByParqueadero(parqueaderoId: string): Vehiculo[] {
  const data = getStorageData();
  return data.vehiculos.filter((v) => v.parqueaderoId === parqueaderoId);
}

/**
 * Obtiene vehículos activos (dentro) de un parqueadero
 * @param parqueaderoId - ID del parqueadero
 * @returns Array de vehículos activos
 */
export function getVehiculosActivosByParqueadero(parqueaderoId: string): Vehiculo[] {
  const data = getStorageData();
  return data.vehiculos.filter(
    (v) => v.parqueaderoId === parqueaderoId && v.estado === 'dentro'
  );
}

/**
 * Busca un vehículo por placa en un parqueadero
 * @param placa - Placa del vehículo
 * @param parqueaderoId - ID del parqueadero
 * @param estado - Estado del vehículo (opcional, por defecto 'dentro')
 * @returns Vehículo encontrado o undefined
 */
export function getVehiculoByPlaca(
  placa: string,
  parqueaderoId: string,
  estado: EstadoVehiculo = 'dentro'
): Vehiculo | undefined {
  const data = getStorageData();
  return data.vehiculos.find(
    (v) =>
      v.placa === placa.toUpperCase() &&
      v.parqueaderoId === parqueaderoId &&
      v.estado === estado
  );
}

/**
 * Busca un vehículo por ticket en un parqueadero
 * @param ticketId - ID del ticket
 * @param parqueaderoId - ID del parqueadero
 * @returns Vehículo encontrado o undefined
 */
export function getVehiculoByTicket(
  ticketId: string,
  parqueaderoId: string
): Vehiculo | undefined {
  const data = getStorageData();
  return data.vehiculos.find(
    (v) =>
      v.ticketId === ticketId &&
      v.parqueaderoId === parqueaderoId &&
      v.estado === 'dentro'
  );
}

/**
 * Agrega un nuevo vehículo
 * @param input - Datos del vehículo a crear
 * @returns Vehículo creado
 */
export function addVehiculo(input: CreateVehiculoInput): Vehiculo {
  const data = getStorageData();
  const vehiculo: Vehiculo = {
    id: generateId('v'),
    ...input,
    horaEntrada: new Date().toISOString(),
    horaSalida: null,
    estado: 'dentro',
    ticketId: generateTicketId(input.parqueaderoId),
  };
  data.vehiculos.push(vehiculo);
  setStorageData(data);
  return vehiculo;
}

/**
 * Actualiza un vehículo existente
 * @param id - ID del vehículo
 * @param updates - Campos a actualizar
 */
export function updateVehiculo(
  id: string,
  updates: Partial<Omit<Vehiculo, 'id' | 'parqueaderoId' | 'empleadoId'>>
): void {
  const data = getStorageData();
  const index = data.vehiculos.findIndex((v) => v.id === id);
  if (index !== -1) {
    data.vehiculos[index] = { ...data.vehiculos[index], ...updates };
    setStorageData(data);
  }
}

/**
 * Registra la salida de un vehículo
 * @param id - ID del vehículo
 */
export function registrarSalidaVehiculo(id: string): void {
  updateVehiculo(id, {
    horaSalida: new Date().toISOString(),
    estado: 'salida',
  });
}

// ============================================================================
// TARIFAS (con filtrado por tenant)
// ============================================================================

/**
 * Obtiene tarifas de un parqueadero específico
 * @param parqueaderoId - ID del parqueadero
 * @returns Array de tarifas del parqueadero
 */
export function getTarifasByParqueadero(parqueaderoId: string): Tarifa[] {
  const data = getStorageData();
  return data.tarifas.filter((t) => t.parqueaderoId === parqueaderoId);
}

/**
 * Obtiene una tarifa por categoría en un parqueadero
 * @param parqueaderoId - ID del parqueadero
 * @param categoria - Categoría del vehículo
 * @returns Tarifa encontrada o undefined
 */
export function getTarifaByCategoria(
  parqueaderoId: string,
  categoria: CategoriaVehiculo
): Tarifa | undefined {
  const data = getStorageData();
  return data.tarifas.find(
    (t) => t.parqueaderoId === parqueaderoId && t.categoria === categoria
  );
}

/**
 * Agrega una nueva tarifa
 * @param input - Datos de la tarifa a crear
 * @returns Tarifa creada
 */
export function addTarifa(input: CreateTarifaInput): Tarifa {
  const data = getStorageData();
  const tarifa: Tarifa = {
    id: generateId('t'),
    ...input,
  };
  data.tarifas.push(tarifa);
  setStorageData(data);
  return tarifa;
}

/**
 * Actualiza una tarifa existente
 * @param id - ID de la tarifa
 * @param updates - Campos a actualizar
 */
export function updateTarifa(
  id: string,
  updates: Partial<Omit<Tarifa, 'id' | 'parqueaderoId'>>
): void {
  const data = getStorageData();
  const index = data.tarifas.findIndex((t) => t.id === id);
  if (index !== -1) {
    data.tarifas[index] = { ...data.tarifas[index], ...updates };
    setStorageData(data);
  }
}

/**
 * Crea tarifas predeterminadas para un parqueadero nuevo
 * @param parqueaderoId - ID del parqueadero
 */
export function crearTarifasPredeterminadas(parqueaderoId: string): void {
  const categorias: CategoriaVehiculo[] = ['carro', 'moto', 'bicicleta', 'otros'];

  categorias.forEach((categoria) => {
    const config = TARIFAS_DEFAULT[categoria];
    addTarifa({
      parqueaderoId,
      categoria,
      precioFraccion: config.precioFraccion,
      tiempoFraccion: config.tiempoFraccion,
      tiempoGracia: null,
      tarifaMaxima: null,
    });
  });
}

// ============================================================================
// MENSUALIDADES (con filtrado por tenant)
// ============================================================================

/**
 * Obtiene mensualidades de un parqueadero específico
 * @param parqueaderoId - ID del parqueadero
 * @returns Array de mensualidades del parqueadero
 */
export function getMensualidadesByParqueadero(parqueaderoId: string): Mensualidad[] {
  const data = getStorageData();
  return data.mensualidades.filter((m) => m.parqueaderoId === parqueaderoId);
}

/**
 * Obtiene mensualidades activas de un parqueadero
 * @param parqueaderoId - ID del parqueadero
 * @returns Array de mensualidades activas
 */
export function getMensualidadesActivasByParqueadero(parqueaderoId: string): Mensualidad[] {
  const data = getStorageData();
  return data.mensualidades.filter(
    (m) => m.parqueaderoId === parqueaderoId && m.estado === 'activa' && !estaVencida(m.fechaFin)
  );
}

/**
 * Busca una mensualidad activa por placa
 * @param placa - Placa del vehículo
 * @param parqueaderoId - ID del parqueadero
 * @returns Mensualidad activa o undefined
 */
export function getMensualidadActivaByPlaca(
  placa: string,
  parqueaderoId: string
): Mensualidad | undefined {
  const data = getStorageData();
  return data.mensualidades.find(
    (m) =>
      m.parqueaderoId === parqueaderoId &&
      m.vehiculoPlaca === placa.toUpperCase() &&
      m.estado === 'activa' &&
      !estaVencida(m.fechaFin)
  );
}

/**
 * Agrega una nueva mensualidad
 * @param input - Datos de la mensualidad a crear
 * @returns Mensualidad creada
 */
export function addMensualidad(input: CreateMensualidadInput): Mensualidad {
  const data = getStorageData();
  const mensualidad: Mensualidad = {
    id: generateId('m'),
    ...input,
    estado: 'activa',
    entradas: [],
    salidas: [],
  };
  data.mensualidades.push(mensualidad);
  setStorageData(data);
  return mensualidad;
}

/**
 * Actualiza una mensualidad existente
 * @param id - ID de la mensualidad
 * @param updates - Campos a actualizar
 */
export function updateMensualidad(
  id: string,
  updates: Partial<Omit<Mensualidad, 'id' | 'parqueaderoId'>>
): void {
  const data = getStorageData();
  const index = data.mensualidades.findIndex((m) => m.id === id);
  if (index !== -1) {
    data.mensualidades[index] = { ...data.mensualidades[index], ...updates };
    setStorageData(data);
  }
}

// ============================================================================
// TURNOS (con filtrado por tenant)
// ============================================================================

/**
 * Obtiene turnos de un parqueadero específico
 * @param parqueaderoId - ID del parqueadero
 * @returns Array de turnos del parqueadero
 */
export function getTurnosByParqueadero(parqueaderoId: string): Turno[] {
  const data = getStorageData();
  return data.turnos.filter((t) => t.parqueaderoId === parqueaderoId);
}

/**
 * Obtiene el turno activo de un empleado
 * @param empleadoId - ID del empleado
 * @param parqueaderoId - ID del parqueadero
 * @returns Turno activo o undefined
 */
export function getTurnoActivoByEmpleado(
  empleadoId: string,
  parqueaderoId: string
): Turno | undefined {
  const data = getStorageData();
  return data.turnos.find(
    (t) =>
      t.empleadoId === empleadoId &&
      t.parqueaderoId === parqueaderoId &&
      t.abierto
  );
}

/**
 * Agrega un nuevo turno
 * @param input - Datos del turno a crear
 * @returns Turno creado
 */
export function addTurno(input: CreateTurnoInput): Turno {
  const data = getStorageData();
  const turno: Turno = {
    id: generateId('turn'),
    ...input,
    fechaInicio: new Date().toISOString(),
    fechaCierre: null,
    abierto: true,
    ingresos: 0,
    vehiculosEntrada: 0,
    vehiculosSalida: 0,
  };
  data.turnos.push(turno);
  setStorageData(data);
  return turno;
}

/**
 * Actualiza un turno existente
 * @param id - ID del turno
 * @param updates - Campos a actualizar
 */
export function updateTurno(
  id: string,
  updates: Partial<Omit<Turno, 'id' | 'parqueaderoId' | 'empleadoId'>>
): void {
  const data = getStorageData();
  const index = data.turnos.findIndex((t) => t.id === id);
  if (index !== -1) {
    data.turnos[index] = { ...data.turnos[index], ...updates };
    setStorageData(data);
  }
}

/**
 * Cierra un turno
 * @param id - ID del turno
 */
export function cerrarTurno(id: string): void {
  updateTurno(id, {
    fechaCierre: new Date().toISOString(),
    abierto: false,
  });
}

// ============================================================================
// TRANSACCIONES (con filtrado por tenant)
// ============================================================================

/**
 * Obtiene transacciones de un parqueadero específico
 * @param parqueaderoId - ID del parqueadero
 * @returns Array de transacciones del parqueadero
 */
export function getTransaccionesByParqueadero(parqueaderoId: string): Transaccion[] {
  const data = getStorageData();
  return data.transacciones.filter((t) => t.parqueaderoId === parqueaderoId);
}

/**
 * Obtiene transacciones de un parqueadero en un rango de fechas
 * @param parqueaderoId - ID del parqueadero
 * @param desde - Fecha de inicio (ISO 8601)
 * @param hasta - Fecha de fin (ISO 8601)
 * @returns Array de transacciones en el rango
 */
export function getTransaccionesByRango(
  parqueaderoId: string,
  desde: string,
  hasta: string
): Transaccion[] {
  const data = getStorageData();
  return data.transacciones.filter((t) => {
    const fecha = new Date(t.fecha);
    return (
      t.parqueaderoId === parqueaderoId &&
      fecha >= new Date(desde) &&
      fecha <= new Date(hasta)
    );
  });
}

/**
 * Agrega una nueva transacción
 * @param input - Datos de la transacción a crear
 * @returns Transacción creada
 */
export function addTransaccion(input: CreateTransaccionInput): Transaccion {
  const data = getStorageData();
  const transaccion: Transaccion = {
    id: generateId('tr'),
    ...input,
    fecha: new Date().toISOString(),
  };
  data.transacciones.push(transaccion);
  setStorageData(data);
  return transaccion;
}

// ============================================================================
// FUNCIONES HELPER PARA ESTADÍSTICAS
// ============================================================================

/**
 * Calcula ingresos totales de un parqueadero en un rango
 * @param parqueaderoId - ID del parqueadero
 * @param desde - Fecha de inicio (ISO 8601)
 * @param hasta - Fecha de fin (ISO 8601)
 * @returns Total de ingresos
 */
export function calcularIngresosTotales(
  parqueaderoId: string,
  desde: string,
  hasta: string
): number {
  const transacciones = getTransaccionesByRango(parqueaderoId, desde, hasta);
  return transacciones.reduce((sum, t) => sum + t.monto, 0);
}

/**
 * Cuenta vehículos activos en un parqueadero
 * @param parqueaderoId - ID del parqueadero
 * @returns Número de vehículos activos
 */
export function contarVehiculosActivos(parqueaderoId: string): number {
  return getVehiculosActivosByParqueadero(parqueaderoId).length;
}
