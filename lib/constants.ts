/**
 * CONSTANTES Y DATOS DE PRUEBA - PLATAFORMA SAAS MULTI-TENANT
 * Datos precargados para demostración y testing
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
  CategoriaVehiculo,
  Rol,
} from './types';

// ============================================================================
// CONSTANTES DE CATEGORÍAS Y ROLES
// ============================================================================

/**
 * Categorías de vehículos disponibles en el sistema
 */
export const CATEGORIAS_VEHICULOS: readonly CategoriaVehiculo[] = [
  'carro',
  'moto',
  'bicicleta',
  'otros',
] as const;

/**
 * Roles de usuario disponibles en el sistema
 */
export const ROLES: readonly Rol[] = [
  'superadmin',
  'admin',
  'portero',
] as const;

// ============================================================================
// TARIFAS PREDETERMINADAS
// ============================================================================

/**
 * Configuración de tarifas por defecto para nuevos parqueaderos
 * Todos los precios en pesos colombianos (COP)
 */
export const TARIFAS_DEFAULT: Record<CategoriaVehiculo, { precioFraccion: number; tiempoFraccion: number }> = {
  carro: {
    precioFraccion: 2000,
    tiempoFraccion: 30, // minutos
  },
  moto: {
    precioFraccion: 1000,
    tiempoFraccion: 30,
  },
  bicicleta: {
    precioFraccion: 500,
    tiempoFraccion: 60,
  },
  otros: {
    precioFraccion: 1500,
    tiempoFraccion: 30,
  },
} as const;

// ============================================================================
// DATOS DE PRUEBA - USUARIOS
// ============================================================================

/**
 * Usuarios de prueba precargados en el sistema
 * Incluye superadmin, admins y porteros de dos parqueaderos
 */
export const INITIAL_USUARIOS: Usuario[] = [
  // SUPER-ADMINISTRADOR DE LA PLATAFORMA
  {
    id: 'u0',
    parqueaderoId: null,
    nombre: 'Super Admin',
    rol: 'superadmin',
    email: 'superadmin@parkingsaas.com',
    password: 'super123',
    activo: true,
    fechaCreacion: '2025-01-01T00:00:00.000Z',
  },

  // PARKING CENTRO - USUARIOS
  {
    id: 'u1',
    parqueaderoId: 'p1',
    nombre: 'Carlos Rodríguez',
    rol: 'admin',
    email: 'admin@parkingcentro.com',
    password: 'admin123',
    activo: true,
    fechaCreacion: '2025-01-05T08:00:00.000Z',
  },
  {
    id: 'u2',
    parqueaderoId: 'p1',
    nombre: 'Juan Pérez',
    rol: 'portero',
    email: 'portero1@parkingcentro.com',
    password: 'portero123',
    activo: true,
    fechaCreacion: '2025-01-06T09:00:00.000Z',
  },
  {
    id: 'u3',
    parqueaderoId: 'p1',
    nombre: 'María García',
    rol: 'portero',
    email: 'portero2@parkingcentro.com',
    password: 'portero123',
    activo: true,
    fechaCreacion: '2025-01-06T09:30:00.000Z',
  },

  // PARKING NORTE - USUARIOS
  {
    id: 'u4',
    parqueaderoId: 'p2',
    nombre: 'Ana López',
    rol: 'admin',
    email: 'admin@parkingnorte.com',
    password: 'admin123',
    activo: true,
    fechaCreacion: '2025-02-01T10:00:00.000Z',
  },
  {
    id: 'u5',
    parqueaderoId: 'p2',
    nombre: 'Pedro Martínez',
    rol: 'portero',
    email: 'portero@parkingnorte.com',
    password: 'portero123',
    activo: true,
    fechaCreacion: '2025-02-02T08:00:00.000Z',
  },
];

// ============================================================================
// DATOS DE PRUEBA - PARQUEADEROS
// ============================================================================

/**
 * Parqueaderos de demostración precargados
 */
export const INITIAL_PARQUEADEROS: Parqueadero[] = [
  {
    id: 'p1',
    nombre: 'Parking Centro',
    direccion: 'Calle 50 #20-30, Bogotá',
    telefono: '3001234567',
    email: 'contacto@parkingcentro.com',
    capacidad: 50,
    fechaRegistro: '2025-01-05T00:00:00.000Z',
    activo: true,
  },
  {
    id: 'p2',
    nombre: 'Parking Norte',
    direccion: 'Carrera 15 #80-45, Bogotá',
    telefono: '3009876543',
    email: 'contacto@parkingnorte.com',
    capacidad: 30,
    fechaRegistro: '2025-02-01T00:00:00.000Z',
    activo: true,
  },
];

// ============================================================================
// DATOS DE PRUEBA - VEHÍCULOS
// ============================================================================

/**
 * Vehículos de demostración
 * Incluye vehículos activos (dentro) e históricos (salida)
 */
export const INITIAL_VEHICULOS: Vehiculo[] = [
  // ========== PARKING CENTRO - VEHÍCULOS ACTIVOS (DENTRO) ==========
  {
    id: 'v1',
    parqueaderoId: 'p1',
    placa: 'ABC123',
    descripcion: null,
    categoria: 'carro',
    horaEntrada: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(), // Hace 2 horas
    horaSalida: null,
    estado: 'dentro',
    empleadoId: 'u2',
    ticketId: 'T001-P1',
  },
  {
    id: 'v2',
    parqueaderoId: 'p1',
    placa: 'DEF456',
    descripcion: null,
    categoria: 'carro',
    horaEntrada: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString(), // Hace 1 hora
    horaSalida: null,
    estado: 'dentro',
    empleadoId: 'u2',
    ticketId: 'T002-P1',
  },
  {
    id: 'v3',
    parqueaderoId: 'p1',
    placa: 'GHI789',
    descripcion: null,
    categoria: 'carro',
    horaEntrada: new Date(Date.now() - 30 * 60 * 1000).toISOString(), // Hace 30 min
    horaSalida: null,
    estado: 'dentro',
    empleadoId: 'u3',
    ticketId: 'T003-P1',
  },
  {
    id: 'v4',
    parqueaderoId: 'p1',
    placa: 'MNO123',
    descripcion: null,
    categoria: 'moto',
    horaEntrada: new Date(Date.now() - 45 * 60 * 1000).toISOString(), // Hace 45 min
    horaSalida: null,
    estado: 'dentro',
    empleadoId: 'u2',
    ticketId: 'T004-P1',
  },
  {
    id: 'v5',
    parqueaderoId: 'p1',
    placa: 'PQR456',
    descripcion: null,
    categoria: 'moto',
    horaEntrada: new Date(Date.now() - 15 * 60 * 1000).toISOString(), // Hace 15 min
    horaSalida: null,
    estado: 'dentro',
    empleadoId: 'u3',
    ticketId: 'T005-P1',
  },
  {
    id: 'v6',
    parqueaderoId: 'p1',
    placa: null,
    descripcion: 'Bicicleta roja marca GW',
    categoria: 'bicicleta',
    horaEntrada: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString(), // Hace 3 horas
    horaSalida: null,
    estado: 'dentro',
    empleadoId: 'u2',
    ticketId: 'T006-P1',
  },

  // ========== PARKING CENTRO - HISTORIAL (SALIDA) ==========
  {
    id: 'v7',
    parqueaderoId: 'p1',
    placa: 'XYZ111',
    descripcion: null,
    categoria: 'carro',
    horaEntrada: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString(), // Entrada hace 5h
    horaSalida: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString(), // Salida hace 3h
    estado: 'salida',
    empleadoId: 'u2',
    ticketId: 'T007-P1',
  },
  {
    id: 'v8',
    parqueaderoId: 'p1',
    placa: 'AAA222',
    descripcion: null,
    categoria: 'moto',
    horaEntrada: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(), // Entrada hace 24h
    horaSalida: new Date(Date.now() - 22 * 60 * 60 * 1000).toISOString(), // Salida hace 22h
    estado: 'salida',
    empleadoId: 'u3',
    ticketId: 'T008-P1',
  },
  {
    id: 'v9-hist',
    parqueaderoId: 'p1',
    placa: 'BBB333',
    descripcion: null,
    categoria: 'carro',
    horaEntrada: new Date(Date.now() - 48 * 60 * 60 * 1000).toISOString(),
    horaSalida: new Date(Date.now() - 46 * 60 * 60 * 1000).toISOString(),
    estado: 'salida',
    empleadoId: 'u2',
    ticketId: 'T009-P1',
  },
  {
    id: 'v10-hist',
    parqueaderoId: 'p1',
    placa: 'CCC444',
    descripcion: null,
    categoria: 'moto',
    horaEntrada: new Date(Date.now() - 72 * 60 * 60 * 1000).toISOString(),
    horaSalida: new Date(Date.now() - 71 * 60 * 60 * 1000).toISOString(),
    estado: 'salida',
    empleadoId: 'u3',
    ticketId: 'T010-P1',
  },

  // ========== PARKING NORTE - VEHÍCULOS ACTIVOS (DENTRO) ==========
  {
    id: 'v11',
    parqueaderoId: 'p2',
    placa: 'NNN999',
    descripcion: null,
    categoria: 'carro',
    horaEntrada: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString(), // Hace 1 hora
    horaSalida: null,
    estado: 'dentro',
    empleadoId: 'u5',
    ticketId: 'T101-P2',
  },
  {
    id: 'v12',
    parqueaderoId: 'p2',
    placa: 'OOO888',
    descripcion: null,
    categoria: 'carro',
    horaEntrada: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(), // Hace 2 horas
    horaSalida: null,
    estado: 'dentro',
    empleadoId: 'u5',
    ticketId: 'T102-P2',
  },
  {
    id: 'v13',
    parqueaderoId: 'p2',
    placa: 'PPP777',
    descripcion: null,
    categoria: 'moto',
    horaEntrada: new Date(Date.now() - 30 * 60 * 1000).toISOString(), // Hace 30 min
    horaSalida: null,
    estado: 'dentro',
    empleadoId: 'u5',
    ticketId: 'T103-P2',
  },

  // ========== PARKING NORTE - HISTORIAL (SALIDA) ==========
  {
    id: 'v14-hist',
    parqueaderoId: 'p2',
    placa: 'QQQ666',
    descripcion: null,
    categoria: 'carro',
    horaEntrada: new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString(),
    horaSalida: new Date(Date.now() - 10 * 60 * 60 * 1000).toISOString(),
    estado: 'salida',
    empleadoId: 'u5',
    ticketId: 'T104-P2',
  },
  {
    id: 'v15-hist',
    parqueaderoId: 'p2',
    placa: 'RRR555',
    descripcion: null,
    categoria: 'moto',
    horaEntrada: new Date(Date.now() - 36 * 60 * 60 * 1000).toISOString(),
    horaSalida: new Date(Date.now() - 35 * 60 * 60 * 1000).toISOString(),
    estado: 'salida',
    empleadoId: 'u5',
    ticketId: 'T105-P2',
  },
];

// ============================================================================
// DATOS DE PRUEBA - TARIFAS
// ============================================================================

/**
 * Tarifas configuradas para cada parqueadero
 */
export const INITIAL_TARIFAS: Tarifa[] = [
  // PARKING CENTRO - TARIFAS
  {
    id: 't1',
    parqueaderoId: 'p1',
    categoria: 'carro',
    precioFraccion: 2000,
    tiempoFraccion: 30,
    tiempoGracia: 5,
    tarifaMaxima: null,
  },
  {
    id: 't2',
    parqueaderoId: 'p1',
    categoria: 'moto',
    precioFraccion: 1000,
    tiempoFraccion: 30,
    tiempoGracia: 5,
    tarifaMaxima: null,
  },
  {
    id: 't3',
    parqueaderoId: 'p1',
    categoria: 'bicicleta',
    precioFraccion: 500,
    tiempoFraccion: 60,
    tiempoGracia: 10,
    tarifaMaxima: null,
  },
  {
    id: 't4',
    parqueaderoId: 'p1',
    categoria: 'otros',
    precioFraccion: 1500,
    tiempoFraccion: 30,
    tiempoGracia: 5,
    tarifaMaxima: null,
  },

  // PARKING NORTE - TARIFAS
  {
    id: 't5',
    parqueaderoId: 'p2',
    categoria: 'carro',
    precioFraccion: 2000,
    tiempoFraccion: 30,
    tiempoGracia: null,
    tarifaMaxima: null,
  },
  {
    id: 't6',
    parqueaderoId: 'p2',
    categoria: 'moto',
    precioFraccion: 1000,
    tiempoFraccion: 30,
    tiempoGracia: null,
    tarifaMaxima: null,
  },
  {
    id: 't7',
    parqueaderoId: 'p2',
    categoria: 'bicicleta',
    precioFraccion: 500,
    tiempoFraccion: 60,
    tiempoGracia: null,
    tarifaMaxima: null,
  },
  {
    id: 't8',
    parqueaderoId: 'p2',
    categoria: 'otros',
    precioFraccion: 1500,
    tiempoFraccion: 30,
    tiempoGracia: null,
    tarifaMaxima: null,
  },
];

// ============================================================================
// DATOS DE PRUEBA - MENSUALIDADES
// ============================================================================

/**
 * Mensualidades de demostración
 * Incluye activas y próximas a vencer
 */
export const INITIAL_MENSUALIDADES: Mensualidad[] = [
  // PARKING CENTRO - MENSUALIDADES
  {
    id: 'm1',
    parqueaderoId: 'p1',
    vehiculoPlaca: 'JKL321',
    clienteNombre: 'Roberto Sánchez',
    clienteTelefono: '3101234567',
    clienteEmail: 'roberto@example.com',
    fechaInicio: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString(),
    fechaFin: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000).toISOString(),
    montoMensual: 150000,
    estado: 'activa',
    entradas: [],
    salidas: [],
  },
  {
    id: 'm2',
    parqueaderoId: 'p1',
    vehiculoPlaca: 'STU654',
    clienteNombre: 'Laura Gómez',
    clienteTelefono: '3209876543',
    clienteEmail: 'laura@example.com',
    fechaInicio: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(),
    fechaFin: new Date(Date.now() + 20 * 24 * 60 * 60 * 1000).toISOString(),
    montoMensual: 80000,
    estado: 'activa',
    entradas: [],
    salidas: [],
  },
  {
    id: 'm3',
    parqueaderoId: 'p1',
    vehiculoPlaca: 'VWX987',
    clienteNombre: 'Diego Martínez',
    clienteTelefono: '3158765432',
    clienteEmail: 'diego@example.com',
    fechaInicio: new Date(Date.now() - 25 * 24 * 60 * 60 * 1000).toISOString(),
    fechaFin: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString(), // Próxima a vencer
    montoMensual: 150000,
    estado: 'activa',
    entradas: [],
    salidas: [],
  },

  // PARKING NORTE - MENSUALIDADES
  {
    id: 'm4',
    parqueaderoId: 'p2',
    vehiculoPlaca: 'QQQ555',
    clienteNombre: 'Sandra Torres',
    clienteTelefono: '3134567890',
    clienteEmail: 'sandra@example.com',
    fechaInicio: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000).toISOString(),
    fechaFin: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000).toISOString(),
    montoMensual: 150000,
    estado: 'activa',
    entradas: [],
    salidas: [],
  },
];

// ============================================================================
// DATOS DE PRUEBA - TURNOS
// ============================================================================

/**
 * Turnos de trabajo de empleados
 * Incluye turnos activos y cerrados
 */
export const INITIAL_TURNOS: Turno[] = [
  // PARKING CENTRO - TURNOS ACTIVOS
  {
    id: 'turn1',
    parqueaderoId: 'p1',
    empleadoId: 'u2',
    empleadoNombre: 'Juan Pérez',
    fechaInicio: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(), // Hace 4 horas
    fechaCierre: null,
    abierto: true,
    ingresos: 12000,
    vehiculosEntrada: 4,
    vehiculosSalida: 2,
  },
  {
    id: 'turn2',
    parqueaderoId: 'p1',
    empleadoId: 'u3',
    empleadoNombre: 'María García',
    fechaInicio: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString(), // Hace 3 horas
    fechaCierre: null,
    abierto: true,
    ingresos: 8000,
    vehiculosEntrada: 3,
    vehiculosSalida: 1,
  },

  // PARKING CENTRO - TURNOS CERRADOS
  {
    id: 'turn3',
    parqueaderoId: 'p1',
    empleadoId: 'u2',
    empleadoNombre: 'Juan Pérez',
    fechaInicio: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
    fechaCierre: new Date(Date.now() - 16 * 60 * 60 * 1000).toISOString(),
    abierto: false,
    ingresos: 45000,
    vehiculosEntrada: 15,
    vehiculosSalida: 15,
  },
  {
    id: 'turn4',
    parqueaderoId: 'p1',
    empleadoId: 'u3',
    empleadoNombre: 'María García',
    fechaInicio: new Date(Date.now() - 48 * 60 * 60 * 1000).toISOString(),
    fechaCierre: new Date(Date.now() - 40 * 60 * 60 * 1000).toISOString(),
    abierto: false,
    ingresos: 38000,
    vehiculosEntrada: 12,
    vehiculosSalida: 12,
  },

  // PARKING NORTE - TURNO ACTIVO
  {
    id: 'turn5',
    parqueaderoId: 'p2',
    empleadoId: 'u5',
    empleadoNombre: 'Pedro Martínez',
    fechaInicio: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(), // Hace 2 horas
    fechaCierre: null,
    abierto: true,
    ingresos: 6000,
    vehiculosEntrada: 3,
    vehiculosSalida: 1,
  },

  // PARKING NORTE - TURNO CERRADO
  {
    id: 'turn6',
    parqueaderoId: 'p2',
    empleadoId: 'u5',
    empleadoNombre: 'Pedro Martínez',
    fechaInicio: new Date(Date.now() - 26 * 60 * 60 * 1000).toISOString(),
    fechaCierre: new Date(Date.now() - 18 * 60 * 60 * 1000).toISOString(),
    abierto: false,
    ingresos: 28000,
    vehiculosEntrada: 10,
    vehiculosSalida: 10,
  },
];

// ============================================================================
// DATOS DE PRUEBA - TRANSACCIONES
// ============================================================================

/**
 * Transacciones financieras registradas
 */
export const INITIAL_TRANSACCIONES: Transaccion[] = [
  // PARKING CENTRO - TRANSACCIONES
  {
    id: 'tr1',
    parqueaderoId: 'p1',
    vehiculoId: 'v7',
    vehiculoPlaca: 'XYZ111',
    monto: 8000,
    fecha: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString(),
    empleadoId: 'u2',
    empleadoNombre: 'Juan Pérez',
    tipo: 'salida',
  },
  {
    id: 'tr2',
    parqueaderoId: 'p1',
    vehiculoId: 'v8',
    vehiculoPlaca: 'AAA222',
    monto: 2000,
    fecha: new Date(Date.now() - 22 * 60 * 60 * 1000).toISOString(),
    empleadoId: 'u3',
    empleadoNombre: 'María García',
    tipo: 'salida',
  },
  {
    id: 'tr3',
    parqueaderoId: 'p1',
    vehiculoId: 'm1',
    vehiculoPlaca: 'JKL321',
    monto: 150000,
    fecha: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString(),
    empleadoId: 'u2',
    empleadoNombre: 'Juan Pérez',
    tipo: 'mensualidad',
  },
  {
    id: 'tr4',
    parqueaderoId: 'p1',
    vehiculoId: 'v9-hist',
    vehiculoPlaca: 'BBB333',
    monto: 4000,
    fecha: new Date(Date.now() - 46 * 60 * 60 * 1000).toISOString(),
    empleadoId: 'u2',
    empleadoNombre: 'Juan Pérez',
    tipo: 'salida',
  },
  {
    id: 'tr5',
    parqueaderoId: 'p1',
    vehiculoId: 'v10-hist',
    vehiculoPlaca: 'CCC444',
    monto: 1000,
    fecha: new Date(Date.now() - 71 * 60 * 60 * 1000).toISOString(),
    empleadoId: 'u3',
    empleadoNombre: 'María García',
    tipo: 'salida',
  },

  // PARKING NORTE - TRANSACCIONES
  {
    id: 'tr6',
    parqueaderoId: 'p2',
    vehiculoId: 'v14-hist',
    vehiculoPlaca: 'QQQ666',
    monto: 4000,
    fecha: new Date(Date.now() - 10 * 60 * 60 * 1000).toISOString(),
    empleadoId: 'u5',
    empleadoNombre: 'Pedro Martínez',
    tipo: 'salida',
  },
  {
    id: 'tr7',
    parqueaderoId: 'p2',
    vehiculoId: 'v15-hist',
    vehiculoPlaca: 'RRR555',
    monto: 1000,
    fecha: new Date(Date.now() - 35 * 60 * 60 * 1000).toISOString(),
    empleadoId: 'u5',
    empleadoNombre: 'Pedro Martínez',
    tipo: 'salida',
  },
  {
    id: 'tr8',
    parqueaderoId: 'p2',
    vehiculoId: 'm4',
    vehiculoPlaca: 'QQQ555',
    monto: 150000,
    fecha: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000).toISOString(),
    empleadoId: 'u5',
    empleadoNombre: 'Pedro Martínez',
    tipo: 'mensualidad',
  },
];

// ============================================================================
// CONSTANTES DE CONFIGURACIÓN
// ============================================================================

/**
 * Nombre de las keys en localStorage
 */
export const STORAGE_KEYS = {
  PARKING_DATA: 'parkingsaas_data',
  THEME: 'parkingsaas_theme',
  CURRENT_USER: 'parkingsaas_current_user',
} as const;

/**
 * Tema predeterminado del sistema
 */
export const DEFAULT_THEME: 'dark' | 'light' = 'dark';

/**
 * Longitud mínima de contraseña
 */
export const MIN_PASSWORD_LENGTH = 6;

/**
 * Formato de fecha predeterminado
 */
export const DATE_FORMAT = 'dd/MM/yyyy';

/**
 * Formato de hora predeterminado
 */
export const TIME_FORMAT = 'HH:mm';

/**
 * Formato de fecha y hora predeterminado
 */
export const DATETIME_FORMAT = 'dd/MM/yyyy HH:mm';
