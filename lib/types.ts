/**
 * ARQUITECTURA DE TIPOS TYPESCRIPT - PLATAFORMA SAAS MULTI-TENANT
 * Sistema de gestión de parqueaderos con aislamiento completo de datos por tenant
 *
 * @author Claude Code
 * @date 2025-10-17
 */

// ============================================================================
// TIPOS PRIMITIVOS Y LITERALES
// ============================================================================

/**
 * Preferencia de tema de usuario
 * @description Control del modo claro/oscuro en la interfaz
 */
export type ThemePreference = 'light' | 'dark';

/**
 * Roles del sistema con jerarquía definida
 * @description
 * - superadmin: Gestiona toda la plataforma SaaS
 * - admin: Gestiona un parqueadero específico
 * - portero: Opera en un parqueadero específico
 */
export type Rol = 'superadmin' | 'admin' | 'portero';

/**
 * Categorías de vehículos soportadas
 * @description Define tipos de vehículos con diferentes tarifas
 */
export type CategoriaVehiculo = 'carro' | 'moto' | 'bicicleta' | 'otros';

/**
 * Estado del vehículo en el parqueadero
 * @description
 * - dentro: Vehículo actualmente en el parqueadero
 * - salida: Vehículo que ya salió
 */
export type EstadoVehiculo = 'dentro' | 'salida';

/**
 * Estado de una mensualidad
 * @description
 * - activa: Mensualidad vigente
 * - vencida: Mensualidad que ha expirado
 * - cancelada: Mensualidad cancelada manualmente
 */
export type EstadoMensualidad = 'activa' | 'vencida' | 'cancelada';

/**
 * Tipo de transacción financiera
 * @description
 * - entrada: Registro inicial del vehículo
 * - salida: Cobro por servicio de parqueo
 * - mensualidad: Pago de plan mensual
 */
export type TipoTransaccion = 'entrada' | 'salida' | 'mensualidad';

// ============================================================================
// ENTIDADES PRINCIPALES
// ============================================================================

/**
 * Parqueadero (Tenant)
 * @description Representa un cliente de la plataforma SaaS
 * Cada parqueadero tiene datos completamente aislados
 */
export interface Parqueadero {
  /** Identificador único del parqueadero */
  id: string;

  /** Nombre comercial del parqueadero */
  nombre: string;

  /** Dirección física completa */
  direccion: string;

  /** Número de contacto */
  telefono: string;

  /** Email de contacto del parqueadero */
  email: string;

  /** Capacidad máxima de vehículos simultáneos */
  capacidad: number;

  /** Timestamp ISO 8601 de registro en la plataforma */
  fechaRegistro: string;

  /** Indica si el parqueadero está operativo */
  activo: boolean;
}

/**
 * Usuario del sistema
 * @description Puede ser superadmin, admin de parqueadero o portero
 * Los usuarios están vinculados a parqueaderos excepto el superadmin
 */
export interface Usuario {
  /** Identificador único del usuario */
  id: string;

  /**
   * ID del parqueadero al que pertenece
   * @nullable true para superadmin (acceso a todos los parqueaderos)
   */
  parqueaderoId: string | null;

  /** Nombre completo del usuario */
  nombre: string;

  /** Rol que determina permisos y accesos */
  rol: Rol;

  /** Email usado como identificador de login */
  email: string;

  /**
   * Contraseña (en producción debería estar hasheada)
   * @security En localStorage real se debe usar hash, no plaintext
   */
  password: string;

  /** Indica si el usuario puede acceder al sistema */
  activo: boolean;

  /** Timestamp ISO 8601 de creación de la cuenta */
  fechaCreacion: string;
}

/**
 * Vehículo en el parqueadero
 * @description Representa un vehículo que ha ingresado o está en el parqueadero
 */
export interface Vehiculo {
  /** Identificador único del vehículo (registro) */
  id: string;

  /** ID del parqueadero donde se registró el vehículo */
  parqueaderoId: string;

  /**
   * Placa del vehículo
   * @nullable Opcional para bicicletas y otros que no requieren placa
   */
  placa: string | null;

  /**
   * Descripción alternativa cuando no hay placa
   * @example "Bicicleta roja marca GW", "Patineta eléctrica negra"
   */
  descripcion: string | null;

  /** Categoría del vehículo para aplicar tarifa correcta */
  categoria: CategoriaVehiculo;

  /** Timestamp ISO 8601 de entrada al parqueadero */
  horaEntrada: string;

  /**
   * Timestamp ISO 8601 de salida del parqueadero
   * @nullable null si el vehículo aún está dentro
   */
  horaSalida: string | null;

  /** Estado actual del vehículo */
  estado: EstadoVehiculo;

  /** ID del empleado (portero) que registró la entrada */
  empleadoId: string;

  /** Número de ticket generado para el vehículo */
  ticketId: string;
}

/**
 * Configuración de tarifa para una categoría de vehículo
 * @description Cada parqueadero configura sus propias tarifas
 */
export interface Tarifa {
  /** Identificador único de la tarifa */
  id: string;

  /** ID del parqueadero dueño de esta tarifa */
  parqueaderoId: string;

  /** Categoría de vehículo a la que aplica esta tarifa */
  categoria: CategoriaVehiculo;

  /**
   * Precio en pesos colombianos por cada fracción de tiempo
   * @example 2000 (equivale a $2,000 COP)
   */
  precioFraccion: number;

  /**
   * Duración de cada fracción en minutos
   * @example 30 (cada 30 minutos se cobra precioFraccion)
   */
  tiempoFraccion: number;

  /**
   * Tiempo de gracia en minutos (primeros minutos gratis)
   * @nullable Opcional, null si no aplica
   * @example 15 (los primeros 15 minutos son gratis)
   */
  tiempoGracia: number | null;

  /**
   * Tarifa máxima a cobrar en un día (cap)
   * @nullable Opcional, null si no aplica
   * @example 20000 (máximo $20,000 por día sin importar tiempo)
   */
  tarifaMaxima: number | null;
}

/**
 * Registro de entrada/salida de una mensualidad
 * @description Lleva el conteo de usos de una mensualidad
 */
export interface RegistroMensualidad {
  /** Timestamp ISO 8601 del evento */
  fecha: string;

  /** Tipo de evento: entrada o salida */
  tipo: 'entrada' | 'salida';

  /** ID del empleado que registró el evento */
  empleadoId: string;
}

/**
 * Mensualidad (plan mensual)
 * @description Permite acceso ilimitado o limitado por un periodo
 */
export interface Mensualidad {
  /** Identificador único de la mensualidad */
  id: string;

  /** ID del parqueadero donde aplica la mensualidad */
  parqueaderoId: string;

  /** Placa del vehículo vinculado a la mensualidad */
  vehiculoPlaca: string;

  /** Nombre completo del cliente */
  clienteNombre: string;

  /** Teléfono de contacto del cliente */
  clienteTelefono: string;

  /** Email del cliente */
  clienteEmail: string;

  /** Timestamp ISO 8601 de inicio de la mensualidad */
  fechaInicio: string;

  /** Timestamp ISO 8601 de finalización de la mensualidad */
  fechaFin: string;

  /** Monto mensual en pesos colombianos */
  montoMensual: number;

  /** Estado actual de la mensualidad */
  estado: EstadoMensualidad;

  /** Historial de entradas registradas */
  entradas: RegistroMensualidad[];

  /** Historial de salidas registradas */
  salidas: RegistroMensualidad[];
}

/**
 * Turno de trabajo de un empleado
 * @description Registra la actividad de un portero durante su jornada
 */
export interface Turno {
  /** Identificador único del turno */
  id: string;

  /** ID del parqueadero donde se realizó el turno */
  parqueaderoId: string;

  /** ID del empleado (portero) que realizó el turno */
  empleadoId: string;

  /** Nombre del empleado para facilitar reportes */
  empleadoNombre: string;

  /** Timestamp ISO 8601 de inicio del turno */
  fechaInicio: string;

  /**
   * Timestamp ISO 8601 de cierre del turno
   * @nullable null si el turno aún está abierto
   */
  fechaCierre: string | null;

  /** Indica si el turno está actualmente abierto */
  abierto: boolean;

  /** Total de ingresos recaudados en este turno (en COP) */
  ingresos: number;

  /** Cantidad de vehículos que ingresaron durante el turno */
  vehiculosEntrada: number;

  /** Cantidad de vehículos que salieron durante el turno */
  vehiculosSalida: number;
}

/**
 * Transacción financiera
 * @description Registra todos los movimientos económicos del parqueadero
 */
export interface Transaccion {
  /** Identificador único de la transacción */
  id: string;

  /** ID del parqueadero donde ocurrió la transacción */
  parqueaderoId: string;

  /** ID del vehículo asociado a la transacción */
  vehiculoId: string;

  /** Placa del vehículo para facilitar búsquedas */
  vehiculoPlaca: string | null;

  /** Monto de la transacción en pesos colombianos */
  monto: number;

  /** Timestamp ISO 8601 de la transacción */
  fecha: string;

  /** ID del empleado que procesó la transacción */
  empleadoId: string;

  /** Nombre del empleado para reportes */
  empleadoNombre: string;

  /** Tipo de transacción realizada */
  tipo: TipoTransaccion;
}

// ============================================================================
// AUTENTICACIÓN Y SESIÓN
// ============================================================================

/**
 * Usuario autenticado en la sesión actual
 * @description Contiene información del usuario logueado para control de acceso
 */
export interface AuthUser {
  /** ID del usuario autenticado */
  id: string;

  /**
   * ID del parqueadero al que pertenece el usuario
   * @nullable null para superadmin
   */
  parqueaderoId: string | null;

  /** Rol del usuario para determinar permisos */
  rol: Rol;

  /** Nombre del usuario para mostrar en UI */
  nombre: string;

  /** Email del usuario */
  email: string;
}

// ============================================================================
// ESTRUCTURA DE ALMACENAMIENTO
// ============================================================================

/**
 * Estructura completa de datos en localStorage
 * @description Define el schema de datos multi-tenant en el cliente
 * Todos los arrays deben filtrarse por parqueaderoId según el usuario actual
 */
export interface StorageData {
  /** Lista de todos los parqueaderos registrados en la plataforma */
  parqueaderos: Parqueadero[];

  /** Lista de todos los usuarios del sistema */
  usuarios: Usuario[];

  /** Lista de todos los vehículos registrados */
  vehiculos: Vehiculo[];

  /** Lista de todas las tarifas configuradas */
  tarifas: Tarifa[];

  /** Lista de todas las mensualidades */
  mensualidades: Mensualidad[];

  /** Lista de todos los turnos de trabajo */
  turnos: Turno[];

  /** Lista de todas las transacciones financieras */
  transacciones: Transaccion[];

  /**
   * Usuario actualmente autenticado
   * @nullable null si no hay sesión activa
   */
  currentUser: AuthUser | null;

  /** Preferencia de tema del usuario */
  theme: ThemePreference;
}

// ============================================================================
// TYPES PARA OPERACIONES CRUD
// ============================================================================

/**
 * Datos para crear un nuevo parqueadero
 * @description Omite campos auto-generados: id, fechaRegistro, activo
 */
export type CreateParqueaderoInput = Omit<Parqueadero, 'id' | 'fechaRegistro' | 'activo'>;

/**
 * Datos para actualizar un parqueadero existente
 * @description Todos los campos son opcionales excepto id
 */
export type UpdateParqueaderoInput = Partial<Omit<Parqueadero, 'id' | 'fechaRegistro'>> & {
  id: string;
};

/**
 * Datos para crear un nuevo usuario
 * @description Omite campos auto-generados: id, fechaCreacion, activo
 */
export type CreateUsuarioInput = Omit<Usuario, 'id' | 'fechaCreacion' | 'activo'>;

/**
 * Datos para actualizar un usuario existente
 * @description Todos los campos son opcionales excepto id
 */
export type UpdateUsuarioInput = Partial<Omit<Usuario, 'id' | 'fechaCreacion'>> & {
  id: string;
};

/**
 * Datos para crear un nuevo vehículo
 * @description Omite campos auto-generados y calculados
 */
export type CreateVehiculoInput = Omit<Vehiculo, 'id' | 'horaEntrada' | 'horaSalida' | 'estado' | 'ticketId'>;

/**
 * Datos para actualizar un vehículo existente
 * @description Usado principalmente para registrar salida
 */
export type UpdateVehiculoInput = Partial<Omit<Vehiculo, 'id' | 'parqueaderoId' | 'empleadoId'>> & {
  id: string;
};

/**
 * Datos para crear una nueva tarifa
 * @description Omite solo el id
 */
export type CreateTarifaInput = Omit<Tarifa, 'id'>;

/**
 * Datos para actualizar una tarifa existente
 */
export type UpdateTarifaInput = Partial<Omit<Tarifa, 'id' | 'parqueaderoId'>> & {
  id: string;
};

/**
 * Datos para crear una nueva mensualidad
 * @description Omite campos auto-generados y arrays de registro
 */
export type CreateMensualidadInput = Omit<Mensualidad, 'id' | 'estado' | 'entradas' | 'salidas'>;

/**
 * Datos para actualizar una mensualidad existente
 */
export type UpdateMensualidadInput = Partial<Omit<Mensualidad, 'id' | 'parqueaderoId'>> & {
  id: string;
};

/**
 * Datos para crear un nuevo turno
 * @description Omite campos auto-generados y contadores
 */
export type CreateTurnoInput = Omit<Turno, 'id' | 'fechaInicio' | 'fechaCierre' | 'abierto' | 'ingresos' | 'vehiculosEntrada' | 'vehiculosSalida'>;

/**
 * Datos para crear una nueva transacción
 * @description Omite solo el id y la fecha (se genera automáticamente)
 */
export type CreateTransaccionInput = Omit<Transaccion, 'id' | 'fecha'>;

// ============================================================================
// UTILITY TYPES PARA FILTRADO MULTI-TENANT
// ============================================================================

/**
 * Filtra entidades que pertenecen a un parqueadero específico
 * @description Usado para garantizar aislamiento de datos por tenant
 */
export type FilterByTenant<T extends { parqueaderoId: string }> = T & {
  /** Marca de tipo para garantizar que el objeto fue filtrado por tenant */
  readonly __tenantFiltered: true;
};

/**
 * Entidad que puede pertenecer a un parqueadero o ser global
 * @description Para entidades como Usuario donde superadmin tiene parqueaderoId null
 */
export type TenantAware = {
  parqueaderoId: string | null;
};

/**
 * Type guard para verificar si una entidad pertenece a un tenant específico
 */
export type BelongsToTenant<T extends { parqueaderoId: string | null }> = (
  entity: T,
  tenantId: string
) => entity is T & { parqueaderoId: string };

// ============================================================================
// TIPOS PARA REPORTES Y ESTADÍSTICAS
// ============================================================================

/**
 * Estadísticas del dashboard de super-admin
 */
export interface PlatformStats {
  /** Total de parqueaderos registrados */
  totalParqueaderos: number;

  /** Parqueaderos actualmente activos */
  parqueaderosActivos: number;

  /** Total de usuarios en la plataforma */
  totalUsuarios: number;

  /** Total de transacciones procesadas */
  totalTransacciones: number;

  /** Suma de todos los ingresos de todos los parqueaderos */
  ingresosTotal: number;
}

/**
 * Estadísticas de un parqueadero específico
 */
export interface ParqueaderoStats {
  /** ID del parqueadero */
  parqueaderoId: string;

  /** Vehículos actualmente dentro del parqueadero */
  vehiculosDentro: number;

  /** Ocupación actual como porcentaje */
  ocupacionPorcentaje: number;

  /** Ingresos del día actual */
  ingresosDia: number;

  /** Ingresos del mes actual */
  ingresosMes: number;

  /** Total de transacciones del día */
  transaccionesDia: number;

  /** Mensualidades activas */
  mensualidadesActivas: number;

  /** Empleados activos */
  empleadosActivos: number;
}

/**
 * Resumen de turno para empleado
 */
export interface TurnoResumen {
  /** ID del turno */
  turnoId: string;

  /** Duración del turno en minutos */
  duracionMinutos: number;

  /** Total recaudado */
  totalRecaudado: number;

  /** Vehículos que entraron */
  vehiculosEntrada: number;

  /** Vehículos que salieron */
  vehiculosSalida: number;

  /** Promedio de ingreso por vehículo */
  promedioIngreso: number;
}

/**
 * Rango de fechas para filtros
 */
export interface DateRange {
  /** Fecha de inicio en formato ISO 8601 */
  desde: string;

  /** Fecha de fin en formato ISO 8601 */
  hasta: string;
}

/**
 * Filtros para reportes
 */
export interface ReporteFilters {
  /** Rango de fechas opcional */
  rango?: DateRange;

  /** Filtrar por categoría de vehículo */
  categoria?: CategoriaVehiculo;

  /** Filtrar por empleado específico */
  empleadoId?: string;

  /** Filtrar por tipo de transacción */
  tipoTransaccion?: TipoTransaccion;
}

// ============================================================================
// VALIDACIONES Y CONSTRAINS
// ============================================================================

/**
 * Resultado de validación
 */
export interface ValidationResult {
  /** Indica si la validación fue exitosa */
  valid: boolean;

  /** Mensajes de error si la validación falló */
  errors: string[];
}

/**
 * Capacidad del parqueadero
 */
export interface CapacidadInfo {
  /** Capacidad máxima configurada */
  capacidadMaxima: number;

  /** Espacios actualmente ocupados */
  ocupados: number;

  /** Espacios disponibles */
  disponibles: number;

  /** Porcentaje de ocupación (0-100) */
  porcentajeOcupacion: number;

  /** Indica si hay espacio disponible */
  hayEspacio: boolean;
}
