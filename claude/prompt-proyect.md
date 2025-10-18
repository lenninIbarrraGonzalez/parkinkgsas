# PROMPT DEL PROYECTO: PLATAFORMA SAAS MULTI-TENANT PARA GESTIÓN DE PARQUEADEROS

**Fecha de creación:** 2025-10-17

## PROMPT: PLATAFORMA SAAS MULTI-TENANT PARA GESTIÓN DE PARQUEADEROS
Con Sistema de Diseño Vercel Cosmic Night + Modo Claro/Oscuro

### OBJETIVO PRINCIPAL:
Crear una plataforma web SaaS multi-tenant completa y profesional donde una empresa ofrece servicios de gestión de parqueaderos a múltiples clientes. Cada parqueadero (tenant) puede registrarse, crear sus propios usuarios (administradores y porteros), y gestionar sus operaciones de forma independiente y aislada. La plataforma debe incluir roles de super-administrador, administrador de parqueadero y portero, con soporte para tema claro y oscuro usando el sistema de diseño Cosmic Night de Vercel.

### ARQUITECTURA MULTI-TENANT:

La aplicación maneja MÚLTIPLES PARQUEADEROS (tenants), cada uno con:
- Sus propios usuarios (admin y porteros)
- Sus propios vehículos y transacciones
- Sus propias tarifas y configuraciones
- Sus propias mensualidades
- Sus propios reportes y turnos
- Datos completamente aislados de otros parqueaderos

### ESPECIFICACIONES TÉCNICAS:

Framework: Next.js 15 con App Router
Lenguaje: TypeScript estricto
Estilo: Tailwind CSS + Sistema de diseño Vercel Cosmic Night
Temas: Modo oscuro (Cosmic Night) predeterminado y modo claro complementario
Toggle de Tema: Switch persistente en localStorage con iconos de sol/luna
Componentes: shadcn/ui personalizado con soporte dual theme
Estado Global: Context API para tema, autenticación y tenant actual
Persistencia: LocalStorage con estructura multi-tenant
Multi-tenancy: Aislamiento completo de datos por parqueadero

### ESTRUCTURA DE DATOS - Definir interfaces TypeScript para:

- Parqueadero (id, nombre, direccion, telefono, email, capacidad, fechaRegistro, activo, configuracion)
- Usuario (id, parqueaderoId, nombre, rol, email, contraseña, activo, fechaCreacion)
- Vehículo (id, parqueaderoId, placa/descripción, categoría, horaEntrada, horaSalida, estado, empleadoId)
- Tarifa (id, parqueaderoId, categoría, precioFracción, tiempoFracción)
- Mensualidad (id, parqueaderoId, vehículo, cliente, fechaInicio, fechaFin, entradas[], salidas[])
- Turno (id, parqueaderoId, empleadoId, fechaInicio, fechaCierre, ingresos, vehículosAtendidos)
- Transacción (id, parqueaderoId, vehículoId, monto, fecha, empleadoId, tipo)
- ThemePreference ('light' | 'dark')

### SISTEMA DE ROLES Y PERMISOS:

**ROL 1: SUPER-ADMINISTRADOR (dueño de la plataforma SaaS)**
- Dashboard con métricas de toda la plataforma
- Ver lista de todos los parqueaderos registrados
- Ver estadísticas globales (total de parqueaderos, usuarios, transacciones)
- Activar/Desactivar parqueaderos
- Ver detalles de cada parqueadero (usuarios, ingresos, actividad)
- Reportes consolidados de la plataforma
- NO puede modificar datos internos de cada parqueadero
- NO gestiona vehículos ni transacciones directamente

**ROL 2: ADMINISTRADOR DE PARQUEADERO (cliente que contrata el servicio)**
- Acceso solo a SU parqueadero (datos aislados)
- Dashboard con métricas de su parqueadero
- Gestión completa de usuarios de su parqueadero (crear, editar, desactivar porteros)
- Configuración de tarifas de su parqueadero
- Reportes financieros detallados de su parqueadero (diario, semanal, mensual, anual)
- Historial completo de transacciones de su parqueadero
- Gestión de mensualidades de su parqueadero
- Visualización de turnos de sus empleados
- Auditoría de operaciones de sus empleados
- Exportación de datos de su parqueadero (CSV, PDF)
- Ver vehículos actualmente en su parqueadero
- Control de capacidad de su parqueadero
- Configuración general de su parqueadero (nombre, dirección, capacidad)

**ROL 3: PORTERO/EMPLEADO (trabaja en un parqueadero específico)**
- Acceso solo a SU parqueadero
- Dashboard simplificado con operaciones del día
- Registro de entrada de vehículos con generación de ticket
- Registro de salida y cobro automático
- Consulta de mensualidades activas de su parqueadero
- Gestión básica de mensualidades
- Cierre de turno personal
- Reporte de su turno actual
- Búsqueda rápida de vehículos por placa en su parqueadero

### FLUJO DE REGISTRO Y ONBOARDING:

**1. Landing Page Pública:**
- Página de inicio con información del servicio
- Características y beneficios de la plataforma
- Planes y precios (puede ser simulado)
- Botón "Registrar mi parqueadero" o "Comenzar prueba gratis"
- Botón "Iniciar sesión" para usuarios existentes

**2. Registro de Nuevo Parqueadero:**
- Formulario de registro con:
  * Nombre del parqueadero
  * Dirección completa
  * Teléfono de contacto
  * Email del parqueadero
  * Capacidad total de vehículos
  * Datos del administrador inicial:
    - Nombre completo
    - Email (será su usuario)
    - Contraseña
- Al registrarse:
  * Se crea el parqueadero (tenant)
  * Se crea el usuario administrador vinculado al parqueadero
  * Se crean tarifas predeterminadas
  * Se redirige al dashboard del administrador

**3. Login Multi-Tenant:**
- Email y contraseña
- El sistema identifica automáticamente:
  * A qué parqueadero pertenece el usuario
  * Qué rol tiene (super-admin, admin, portero)
- Redirige al dashboard correspondiente según el rol
- Super-admin puede ver selector de parqueaderos para inspeccionar

### FUNCIONALIDADES POR ROL:

**SUPER-ADMINISTRADOR:**

Dashboard Principal:
- Total de parqueaderos registrados (activos e inactivos)
- Total de usuarios en la plataforma
- Total de transacciones realizadas (todas)
- Ingresos totales procesados en la plataforma
- Gráfica de crecimiento de parqueaderos
- Gráfica de actividad de la plataforma

Gestión de Parqueaderos:
- Lista de todos los parqueaderos con:
  * Nombre, dirección, capacidad
  * Fecha de registro
  * Estado (activo/inactivo)
  * Cantidad de usuarios
  * Cantidad de transacciones
  * Ingresos totales generados
- Filtros: Activos, Inactivos, Por fecha de registro
- Ver detalles de cada parqueadero (solo lectura)
- Activar/Desactivar parqueaderos
- Buscar parqueaderos por nombre

Reportes de Plataforma:
- Parqueaderos más activos
- Ingresos por parqueadero
- Crecimiento de la plataforma
- Exportar datos consolidados

**ADMINISTRADOR DE PARQUEADERO:**

Toda la funcionalidad se limita a SU parqueadero específico:

Dashboard:
- Ingresos del día en tiempo real
- Vehículos actualmente en el parqueadero
- Gráfica de ingresos (últimos 7 días, último mes)
- Top categorías más usadas
- Promedio de estadía por categoría
- Ocupación actual vs capacidad
- Comparativa mensual

Gestión de Usuarios de su Parqueadero:
- Crear nuevos porteros para su parqueadero
- Editar información de porteros
- Activar/Desactivar porteros
- Ver historial de actividad por portero
- Restablecer contraseñas

Gestión de Vehículos:
- Ver vehículos actualmente en el parqueadero
- Historial de vehículos
- Buscar por placa
- Ver detalles de cada vehículo

Configuración de Tarifas:
- Configurar precio por categoría
- Configurar tiempo de fracción
- Tiempo de gracia
- Tarifa máxima diaria

Mensualidades:
- Crear, editar, renovar, cancelar mensualidades
- Ver mensualidades activas y vencidas
- Control de entradas/salidas de mensualidades
- Alertas de vencimiento

Turnos:
- Ver turnos de todos sus empleados
- Filtrar por empleado y fecha
- Comparativa de rendimiento
- Detalle de transacciones por turno

Reportes:
- Por rango de fechas
- Por categoría de vehículo
- Por empleado
- Exportar CSV y PDF

Configuración del Parqueadero:
- Editar nombre, dirección, teléfono
- Configurar capacidad
- Logo del parqueadero (opcional)

**PORTERO/EMPLEADO:**

Solo puede acceder a funciones operativas de SU parqueadero:

Dashboard:
- Resumen del día
- Su turno actual
- Vehículos que ha registrado hoy

Registro de Entrada:
- Formulario rápido: Placa + Categoría
- Generación de ticket con logo del parqueadero
- Validación de duplicados
- Asignación automática del portero

Registro de Salida:
- Buscar por placa o ticket
- Cálculo automático de tarifa
- Verificar mensualidad
- Confirmar pago
- Imprimir recibo

Mensualidades:
- Buscar mensualidades activas
- Ver detalles de mensualidad
- Registrar entrada/salida de mensualidad

Mi Turno:
- Ver resumen del turno actual
- Total recaudado
- Vehículos registrados y despachados
- Cerrar turno

### FUNCIONALIDADES DE VEHÍCULOS (para Admin y Portero):

**Categorías de Vehículos:**
1. Carros: Requiere placa obligatoria
2. Motos: Requiere placa obligatoria
3. Bicicletas: Sin placa, registrar marca/descripción/color
4. Otros: Campo flexible para descripción

**Registro de Entrada:**
- Formulario con placa/descripción + categoría
- Validar que no esté duplicado en el parqueadero
- Generar ticket único con:
  * Número de ticket
  * Fecha y hora de entrada
  * Placa/Descripción
  * Categoría
  * Nombre del parqueadero
  * Empleado que registró
- Captura automática de timestamp
- Verificar capacidad disponible

**Registro de Salida:**
- Buscar vehículo por placa o ticket
- Mostrar tiempo de estadía
- Calcular tarifa automáticamente según configuración
- Verificar si tiene mensualidad activa (no cobra si aplica)
- Confirmar pago
- Marcar como salida con timestamp
- Generar transacción
- Imprimir recibo opcional

**Cálculo de Tarifas:**
- Obtener tarifa del parqueadero actual
- Calcular tiempo transcurrido en minutos
- Calcular número de fracciones
- Aplicar tiempo de gracia si existe
- Aplicar tarifa máxima si existe
- Redondear hacia arriba las fracciones
- Formato: Pesos colombianos

**Mensualidades:**
- Vincular mensualidad a un vehículo específico
- Datos del cliente (nombre, teléfono, email)
- Periodo (fecha inicio y fin)
- Monto mensual
- Límite de entradas/salidas (opcional)
- Al registrar entrada/salida, verificar si tiene mensualidad activa
- Si tiene mensualidad activa válida: no cobrar
- Contador de usos si tiene límite
- Estados: Activa, Vencida, Cancelada
- Alertas de vencimiento próximo

### SISTEMA DE TARIFAS POR PARQUEADERO:

Cada parqueadero configura sus propias tarifas:
- Tarifa base por categoría (Carro, Moto, Bicicleta, Otros)
- Tiempo de fracción (15, 30, 60 minutos)
- Precio por fracción
- Tiempo de gracia (opcional): primeros X minutos gratis
- Tarifa máxima diaria (opcional): no cobrar más de X al día
- Formato: Pesos colombianos ($)

Tarifas predeterminadas al crear parqueadero:
- Carro: $2,000 por cada 30 minutos
- Moto: $1,000 por cada 30 minutos
- Bicicleta: $500 por cada 60 minutos
- Otros: $1,500 por cada 30 minutos

### CIERRE DE TURNO:

**Para Porteros:**
- Iniciar turno automáticamente al primer registro
- Durante el turno ver:
  * Hora de inicio
  * Vehículos de entrada registrados
  * Vehículos de salida registrados
  * Total recaudado en efectivo
  * Desglose por categoría
- Cerrar turno al final del día
- Generar reporte imprimible del turno
- No puede iniciar nuevo turno sin cerrar el anterior

**Para Administrador:**
- Ver todos los turnos de sus empleados
- Filtrar por empleado y fecha
- Ver detalles de cada turno
- Comparar rendimiento entre empleados
- Exportar reportes de turnos

### REPORTES Y ESTADÍSTICAS:

**Para Super-Admin (toda la plataforma):**
- Dashboard con métricas globales
- Ingresos totales procesados
- Parqueaderos más activos
- Crecimiento de usuarios
- Transacciones por periodo

**Para Administrador (su parqueadero):**
- Ingresos diarios, semanales, mensuales, anuales
- Vehículos procesados por periodo
- Top categorías más usadas
- Ocupación promedio del parqueadero
- Ingresos por empleado
- Comparativa entre periodos
- Mensualidades activas vs regulares
- Filtros por rango de fechas
- Exportación CSV y PDF

**Para Portero (su actividad):**
- Sus turnos actuales e históricos
- Su rendimiento personal
- Vehículos que ha procesado

### SISTEMA DE DISEÑO: DUAL THEME (LIGHT/DARK)

**MODO OSCURO - COSMIC NIGHT (Predeterminado):**

Fondos Oscuros:
- Background principal: #121212
- Background secundario: #1a1a1a
- Background terciario: #212121

Bordes Oscuros:
- Border: #333333
- Border hover: #4d4d4d

Texto Oscuro:
- Foreground principal: #fafafa
- Foreground secundario: #b3b3b3
- Foreground terciario: #808080

Colores de Acento Cosmic:
- Cyan: #33d9ff
- Purple: #a855f7
- Magenta: #f72585
- Blue: #3b82f6

**MODO CLARO - COSMIC DAY:**

Fondos Claros:
- Background principal: #ffffff
- Background secundario: #fafafa
- Background terciario: #f5f5f5

Bordes Claros:
- Border: #e5e5e5
- Border hover: #cccccc

Texto Claro:
- Foreground principal: #1a1a1a
- Foreground secundario: #666666
- Foreground terciario: #999999

Colores de Acento (ajustados para contraste):
- Cyan: #0891b2
- Purple: #9333ea
- Magenta: #db2777
- Blue: #2563eb

Estados (compartidos en ambos temas):
- Success: #16a34a (verde)
- Warning: #f59e0b (amarillo)
- Error: #ef4444 (rojo)
- Info: #33d9ff (cyan)

**SISTEMA DE TOGGLE DE TEMA:**

Implementar ThemeContext con:
- Estado del tema: 'light' | 'dark'
- Función toggleTheme para cambiar entre modos
- Persistencia en localStorage como 'theme-preference'
- Aplicación de clase 'dark' en el elemento html
- Transición suave entre temas (transition-colors duration-300)

Componente ThemeToggle:
- Ubicación: Navbar/Header, visible en todas las vistas
- Icono de Luna (Moon) cuando está en modo claro
- Icono de Sol (Sun) cuando está en modo oscuro
- Animación de rotación al cambiar
- Tooltip: "Cambiar a modo claro/oscuro"

**COMPONENTES CON SOPORTE DUAL THEME:**

Cards:
```
className="bg-white dark:bg-[#1a1a1a] border border-[#e5e5e5] dark:border-[#333333] hover:border-[#cccccc] dark:hover:border-[#4d4d4d] transition-all duration-300 rounded-xl p-6 hover:shadow-lg dark:hover:shadow-[0_0_30px_rgba(51,217,255,0.1)]"
```

Buttons Primarios:
```
className="bg-gradient-to-r from-[#33d9ff] to-[#a855f7] text-white font-medium px-6 py-3 rounded-lg hover:shadow-[0_0_20px_rgba(51,217,255,0.4)] transition-all duration-300 hover:scale-105"
```

Buttons Secundarios:
```
className="bg-white dark:bg-[#212121] text-[#1a1a1a] dark:text-white border border-[#e5e5e5] dark:border-[#333333] hover:border-[#cccccc] dark:hover:border-[#4d4d4d] px-6 py-3 rounded-lg transition-all duration-300"
```

Inputs:
```
className="bg-white dark:bg-[#212121] border border-[#e5e5e5] dark:border-[#333333] text-[#1a1a1a] dark:text-white rounded-lg px-4 py-3 w-full focus:border-[#33d9ff] focus:ring-2 focus:ring-[#33d9ff]/20 transition-all duration-200 placeholder:text-[#999999] dark:placeholder:text-[#666666]"
```

Sidebar/Navigation:
```
className="bg-white/80 dark:bg-[#1a1a1a]/80 backdrop-blur-xl border-r border-[#e5e5e5] dark:border-[#333333] shadow-lg dark:shadow-[0_0_40px_rgba(0,0,0,0.5)]"
```

Tables:
```
className="bg-white dark:bg-[#1a1a1a] border border-[#e5e5e5] dark:border-[#333333] rounded-lg overflow-hidden [&_th]:bg-[#f5f5f5] dark:[&_th]:bg-[#212121] [&_th]:border-b [&_th]:border-[#e5e5e5] dark:[&_th]:border-[#333333] [&_td]:border-b [&_td]:border-[#e5e5e5]/50 dark:[&_td]:border-[#333333]/50 [&_tr:hover]:bg-[#fafafa] dark:[&_tr:hover]:bg-[#212121] [&_tr]:transition-colors"
```

Badges Success:
```
className="bg-[#16a34a]/10 dark:bg-[#16a34a]/20 text-[#16a34a] dark:text-[#4ade80] border border-[#16a34a]/20 dark:border-[#16a34a]/30 px-3 py-1 rounded-full text-sm font-medium"
```

Badges Info:
```
className="bg-[#33d9ff]/10 dark:bg-[#33d9ff]/20 text-[#0891b2] dark:text-[#33d9ff] border border-[#33d9ff]/20 dark:border-[#33d9ff]/30 px-3 py-1 rounded-full text-sm font-medium"
```

Badges Warning:
```
className="bg-[#f59e0b]/10 dark:bg-[#f59e0b]/20 text-[#f59e0b] dark:text-[#fbbf24] border border-[#f59e0b]/20 dark:border-[#f59e0b]/30 px-3 py-1 rounded-full text-sm font-medium"
```

Badges Error:
```
className="bg-[#ef4444]/10 dark:bg-[#ef4444]/20 text-[#ef4444] dark:text-[#f87171] border border-[#ef4444]/20 dark:border-[#ef4444]/30 px-3 py-1 rounded-full text-sm font-medium"
```

Modales:
```
className="bg-white dark:bg-[#1a1a1a] border border-[#e5e5e5] dark:border-[#333333] rounded-2xl shadow-2xl dark:shadow-[0_0_60px_rgba(0,0,0,0.8)] p-8 max-w-2xl mx-auto"
```

Títulos:
```
className="text-[#1a1a1a] dark:text-white font-bold text-2xl"
```

Texto Normal:
```
className="text-[#666666] dark:text-[#b3b3b3]"
```

Texto Secundario:
```
className="text-[#999999] dark:text-[#808080] text-sm"
```

### AUTENTICACIÓN Y MULTI-TENANCY:

**Landing Page Pública:**
- Ruta: / (cuando no hay sesión)
- Hero section con título y CTA
- Sección de características del servicio
- Sección de beneficios
- Botón "Registrar mi parqueadero"
- Botón "Iniciar sesión"
- Toggle de tema visible

**Página de Registro:**
- Ruta: /registro
- Formulario con dos secciones:
  1. Datos del Parqueadero:
     - Nombre del parqueadero *
     - Dirección completa *
     - Teléfono *
     - Email de contacto *
     - Capacidad total de vehículos *
  2. Datos del Administrador:
     - Nombre completo *
     - Email (usuario de login) *
     - Contraseña *
     - Confirmar contraseña *
- Validaciones en tiempo real
- Al enviar:
  * Crear parqueadero con ID único
  * Crear usuario administrador vinculado
  * Crear tarifas predeterminadas
  * Iniciar sesión automáticamente
  * Redirigir a dashboard del administrador

**Página de Login:**
- Ruta: /login
- Email y contraseña
- Al autenticar:
  * Verificar credenciales
  * Identificar parqueaderoId del usuario
  * Identificar rol (superadmin, admin, portero)
  * Guardar sesión en localStorage:
    - userId
    - parqueaderoId (null si es superadmin)
    - rol
    - nombre
  * Redirigir según rol:
    - superadmin → /superadmin
    - admin → /admin
    - portero → /portero
- Toggle de tema visible
- Link a "Registrar mi parqueadero"

**Sistema de Sesión:**
- Guardar en localStorage:
  * currentUser: { id, parqueaderoId, rol, nombre, email }
  * authToken: string (puede ser simulado)
- Verificar sesión en cada carga
- Proteger rutas según rol
- Logout limpia la sesión

### AISLAMIENTO DE DATOS (Multi-tenancy):

CRÍTICO: Todos los datos deben estar aislados por parqueadero.

En localStorage, estructura sugerida:
```json
{
  "parqueaderos": [
    { "id": "p1", "nombre": "Parking Centro", ... },
    { "id": "p2", "nombre": "Parking Norte", ... }
  ],
  "usuarios": [
    { "id": "u1", "parqueaderoId": "p1", "rol": "admin", ... },
    { "id": "u2", "parqueaderoId": "p1", "rol": "portero", ... },
    { "id": "u3", "parqueaderoId": "p2", "rol": "admin", ... }
  ],
  "vehiculos": [
    { "id": "v1", "parqueaderoId": "p1", "placa": "ABC123", ... },
    { "id": "v2", "parqueaderoId": "p2", "placa": "XYZ789", ... }
  ],
  "transacciones": [
    { "id": "t1", "parqueaderoId": "p1", ... },
    { "id": "t2", "parqueaderoId": "p2", ... }
  ]
}
```

**Filtrado de Datos:**
- Admin y Portero: Solo acceden a datos donde parqueaderoId === su parqueaderoId
- Super-admin: Puede ver todos los parqueaderos pero solo en modo lectura

**Funciones de Utilidad:**
- getCurrentParqueadero(): obtiene el parqueadero del usuario actual
- getVehiculosByParqueadero(parqueaderoId): filtra vehículos
- getTransaccionesByParqueadero(parqueaderoId): filtra transacciones

### USUARIOS DE PRUEBA PRECARGADOS:

**Super-Administrador de la Plataforma:**
- Email: superadmin@parkingsaas.com
- Contraseña: super123
- Nombre: Super Admin
- Rol: superadmin
- ParqueaderoId: null

**Parqueadero 1: "Parking Centro"**
- ID: p1
- Dirección: Calle 50 #20-30, Bogotá
- Capacidad: 50 vehículos

Admin:
- Email: admin@parkingcentro.com
- Contraseña: admin123
- Nombre: Carlos Rodríguez
- Rol: admin
- ParqueaderoId: p1

Portero 1:
- Email: portero1@parkingcentro.com
- Contraseña: portero123
- Nombre: Juan Pérez
- Rol: portero
- ParqueaderoId: p1

Portero 2:
- Email: portero2@parkingcentro.com
- Contraseña: portero123
- Nombre: María García
- Rol: portero
- ParqueaderoId: p1

**Parqueadero 2: "Parking Norte"**
- ID: p2
- Dirección: Carrera 15 #80-45, Bogotá
- Capacidad: 30 vehículos

Admin:
- Email: admin@parkingnorte.com
- Contraseña: admin123
- Nombre: Ana López
- Rol: admin
- ParqueaderoId: p2

Portero:
- Email: portero@parkingnorte.com
- Contraseña: portero123
- Nombre: Pedro Martínez
- Rol: portero
- ParqueaderoId: p2

### DATOS DE DEMOSTRACIÓN:

**Parqueadero 1 (Parking Centro):**
- 3 carros actualmente dentro
- 2 motos actualmente dentro
- 1 bicicleta actualmente dentro
- 10-12 vehículos en historial (ya salieron)
- 2 mensualidades activas
- 1 mensualidad próxima a vencer
- Turno activo para cada portero
- 3-4 turnos cerrados en historial
- Transacciones de los últimos 7 días

**Parqueadero 2 (Parking Norte):**
- 2 carros actualmente dentro
- 1 moto actualmente dentro
- 5-8 vehículos en historial
- 1 mensualidad activa
- Turno activo
- Transacciones de los últimos días

**Tarifas predefinidas para ambos parqueaderos:**
- Carro: $2,000 por 30 minutos
- Moto: $1,000 por 30 minutos
- Bicicleta: $500 por 60 minutos
- Otros: $1,500 por 30 minutos

### ESTRUCTURA DEL PROYECTO:

```
/app
  /(public)
    /page.tsx - Landing page
    /registro/page.tsx - Registro de parqueadero
    /login/page.tsx - Login multi-tenant
  /(dashboard)
    /layout.tsx - Layout con sidebar, navbar y theme toggle
    /superadmin
      /page.tsx - Dashboard de super-admin
      /parqueaderos/page.tsx - Lista de parqueaderos
      /reportes/page.tsx - Reportes de plataforma
    /admin
      /page.tsx - Dashboard del admin
      /vehiculos/page.tsx - Vehículos en parqueadero
      /reportes/page.tsx - Reportes financieros
      /mensualidades/page.tsx - Gestión de mensualidades
      /empleados/page.tsx - Gestión de empleados
      /configuracion/page.tsx - Configuración de tarifas y parqueadero
      /turnos/page.tsx - Ver turnos de empleados
    /portero
      /page.tsx - Dashboard del portero
      /entrada/page.tsx - Registrar entrada
      /salida/page.tsx - Registrar salida y cobro
      /mensualidades/page.tsx - Consultar mensualidades
      /turno/page.tsx - Ver y cerrar turno
  /layout.tsx - Root layout con ThemeProvider
  /globals.css - Estilos globales

/components
  /ui
    /theme-toggle.tsx
    /button.tsx, /input.tsx, /card.tsx, etc.
  /public
    /hero.tsx - Hero section de landing
    /features.tsx - Sección de características
  /shared
    /navbar.tsx - Navbar con tenant info
    /sidebar.tsx - Sidebar según rol
    /vehicle-form.tsx
    /ticket.tsx
  /superadmin
    /parking-list.tsx - Lista de parqueaderos
    /platform-stats.tsx - Estadísticas globales
  /admin
    /stats-card.tsx
    /revenue-chart.tsx
    /employee-list.tsx
  /portero
    /quick-entry.tsx
    /shift-summary.tsx

/lib
  /types.ts - Interfaces TypeScript
  /utils.ts - Funciones utilitarias
  /storage.ts - Funciones de localStorage con multi-tenancy
  /constants.ts - Constantes

/context
  /AuthContext.tsx - Autenticación y usuario actual
  /ThemeContext.tsx - Tema light/dark
  /TenantContext.tsx - Parqueadero actual (tenant)

/hooks
  /useAuth.ts - Hook de autenticación
  /useTheme.ts - Hook de tema
  /useTenant.ts - Hook de tenant actual
  /useVehiculos.ts - Hook de vehículos (filtrado por tenant)
  /useTarifas.ts - Hook de tarifas (por tenant)
```

### NAVEGACIÓN Y RUTAS:

**Públicas (sin autenticación):**
- / → Landing page
- /registro → Formulario de registro de parqueadero
- /login → Login multi-tenant

**Protegidas por rol:**

Super-Admin:
- /superadmin → Dashboard global
- /superadmin/parqueaderos → Lista de todos los parqueaderos
- /superadmin/parqueaderos/[id] → Detalles de un parqueadero
- /superadmin/reportes → Reportes de plataforma

Admin:
- /admin → Dashboard del parqueadero
- /admin/vehiculos → Vehículos activos e historial
- /admin/reportes → Reportes financieros
- /admin/mensualidades → Gestión de mensualidades
- /admin/empleados → Gestión de porteros
- /admin/configuracion → Tarifas y configuración
- /admin/turnos → Turnos de empleados

Portero:
- /portero → Dashboard operativo
- /portero/entrada → Registrar entrada
- /portero/salida → Registrar salida
- /portero/mensualidades → Consultar mensualidades
- /portero/turno → Mi turno actual

### FUNCIONALIDADES ADICIONALES:

1. Multi-tenancy: Aislamiento completo de datos por parqueadero
2. Registro de Parqueaderos: Onboarding automático
3. Toggle de Tema: Switch sol/luna en todas las vistas
4. Búsqueda Global: Por parqueadero (filtrada según tenant)
5. Notificaciones Toast: Para confirmaciones y errores
6. Estados de Carga: Spinners mientras se procesan operaciones
7. Validaciones: En tiempo real con mensajes claros
8. Formato de Moneda: Pesos colombianos ($)
9. Selector de Fechas: Para filtros y reportes
10. Impresión: Tickets con branding del parqueadero
11. Exportación: CSV y PDF por parqueadero
12. Dashboard Contextual: Según el rol del usuario

### ASPECTOS VISUALES CLAVE:

**Landing Page:**
- Hero con gradiente cosmic
- Cards de características con iconos
- CTA prominente "Registrar mi parqueadero"
- Footer con links
- Toggle de tema visible

**Registro:**
- Formulario de dos columnas (desktop)
- Validación en tiempo real
- Progress indicator
- Diseño limpio y profesional

**Login:**
- Card central con glass morphism
- Fondo con gradiente
- Link a registro
- Toggle de tema

**Dashboard Super-Admin:**
- Grid de métricas globales
- Lista de parqueaderos con búsqueda
- Gráficas de crecimiento
- Tabla con estadísticas por parqueadero

**Dashboard Admin:**
- Nombre del parqueadero visible
- Métricas del parqueadero
- Gráficas de ingresos
- Estado de ocupación
- Accesos rápidos

**Dashboard Portero:**
- Interfaz simplificada
- Botones grandes para acciones principales
- Resumen de turno
- Acceso rápido a entrada/salida

**Sidebar:**
- Logo de la plataforma (arriba)
- Nombre del parqueadero (si aplica)
- Menú según rol
- Usuario actual (abajo)
- Toggle de tema (abajo)
- Logout (abajo)

### RESULTADO ESPERADO:

Una plataforma web React multi-tenant completamente funcional, lista para usar, con:

- Arquitectura SaaS multi-tenant con aislamiento de datos
- Sistema de registro de nuevos parqueaderos (onboarding)
- Tres roles claramente diferenciados (superadmin, admin, portero)
- Landing page pública para atraer clientes
- Toggle funcional entre modo claro y oscuro
- Modo oscuro (Cosmic Night) como predeterminado
- Persistencia de preferencias y datos
- Diseño profesional y moderno en ambos modos
- Múltiples parqueaderos de demostración precargados
- Usuarios de prueba para cada rol y parqueadero
- Todas las funcionalidades operativas
- Aislamiento completo de datos por parqueadero
- Cálculo automático de tarifas por parqueadero
- Generación de tickets con branding del parqueadero
- Reportes en tiempo real por parqueadero
- Gestión de mensualidades por parqueadero
- Cierre de turnos por empleado
- Exportación de datos por parqueadero
- Dashboard global para super-admin
- Código limpio, organizado y documentado
- TypeScript estricto sin errores
- Experiencia de usuario fluida e intuitiva

### DEPENDENCIAS ADICIONALES:

- chart.js y react-chartjs-2 para gráficas
- lucide-react para iconos
- date-fns para manejo de fechas

---

**Nota:** Este prompt fue generado el 2025-10-17 y contiene todas las especificaciones del proyecto de plataforma SaaS multi-tenant para gestión de parqueaderos.
