# SalesFlow

### Sistema de gestión de relaciones comerciales (CRM)

SalesFlow es una aplicación web de gestión comercial desarrollada con **React y TypeScript** como proyecto académico. Su propósito es centralizar la información y los procesos comerciales de una empresa en una sola plataforma, facilitando la administración de clientes, prospectos, oportunidades de venta, actividades, productos, cotizaciones y usuarios.

La aplicación utiliza una arquitectura frontend modular, validación de datos, gestión de estado y persistencia local en el navegador. No requiere un servidor backend ni una base de datos externa.

---

## Tabla de contenidos

1. [Características principales](#características-principales)
2. [Módulos del sistema](#módulos-del-sistema)
3. [Tecnologías utilizadas](#tecnologías-utilizadas)
4. [Arquitectura del proyecto](#arquitectura-del-proyecto)
5. [Requisitos previos](#requisitos-previos)
6. [Instalación y ejecución](#instalación-y-ejecución)
7. [Persistencia de datos](#persistencia-de-datos)
8. [Reglas de negocio](#reglas-de-negocio)
9. [Validación y calidad del código](#validación-y-calidad-del-código)
10. [Consideraciones y limitaciones](#consideraciones-y-limitaciones)
11. [Propósito académico](#propósito-académico)

---

## 1. Características principales

- Gestión centralizada de información comercial.
- Operaciones CRUD para las principales entidades.
- Búsqueda y filtrado de registros.
- Formularios con validación de datos.
- Reglas de negocio separadas de los componentes visuales.
- Gestión de estados y transiciones de procesos comerciales.
- Panel de indicadores y resumen de actividad.
- Reportes con indicadores y visualizaciones gráficas.
- Administración de usuarios y roles de demostración.
- Configuración de información de la empresa.
- Cálculo automático de importes, impuestos y totales.
- Persistencia mediante `localStorage`.
- Datos iniciales de demostración.
- Interfaz adaptable a diferentes tamaños de pantalla.
- Navegación mediante React Router.

---

## 2. Módulos del sistema

### 2.1. Dashboard

Presenta una visión general de la actividad comercial mediante indicadores y resúmenes de información relevante.

Permite consultar el estado general de los diferentes procesos gestionados por SalesFlow.

### 2.2. Clientes

Permite administrar la información de los clientes de la empresa.

Funcionalidades:

- Registro de nuevos clientes.
- Consulta y visualización de información.
- Edición de registros.
- Búsqueda de clientes.
- Gestión del estado de los registros.
- Visualización detallada de información.

### 2.3. Prospectos

Centraliza el seguimiento de contactos que representan posibles clientes.

Funcionalidades:

- Registro y edición de prospectos.
- Consulta y búsqueda.
- Gestión de estados comerciales.
- Seguimiento del proceso de captación.
- Conversión de prospectos calificados en clientes.

### 2.4. Oportunidades

Permite organizar y supervisar las oportunidades comerciales dentro del proceso de ventas.

Funcionalidades:

- Creación y edición de oportunidades.
- Asociación con clientes y prospectos.
- Seguimiento de etapas comerciales.
- Gestión de probabilidades.
- Organización del pipeline de ventas.
- Transiciones entre etapas según las reglas del dominio.

### 2.5. Actividades

Facilita la planificación y el seguimiento de tareas relacionadas con los procesos comerciales.

Funcionalidades:

- Registro y edición de actividades.
- Clasificación por tipo.
- Gestión de estados.
- Búsqueda y filtrado.
- Asociación con entidades comerciales.

### 2.6. Productos

Permite administrar el catálogo de productos y servicios de la empresa.

Funcionalidades:

- Creación de productos.
- Edición de información.
- Consulta y búsqueda.
- Clasificación por categorías.
- Gestión de disponibilidad mediante estados.

### 2.7. Cotizaciones

Permite elaborar y administrar propuestas comerciales a partir de los productos registrados.

Funcionalidades:

- Creación de cotizaciones.
- Incorporación de productos y cantidades.
- Conservación de información de los productos en los detalles de la cotización.
- Cálculo automático de subtotales.
- Cálculo del IVA.
- Cálculo del total.
- Gestión del ciclo de vida de las cotizaciones.
- Control de vencimientos.

Estados disponibles:

| Estado | Valor | Descripción |
|---|---|---|
| Borrador | `draft` | Cotización en preparación. |
| Enviada | `sent` | Propuesta enviada al cliente. |
| Aceptada | `accepted` | Propuesta aprobada. |
| Rechazada | `rejected` | Propuesta no aceptada. |
| Vencida | `expired` | Cotización que ha superado su vigencia. |

Las transiciones entre estados están controladas mediante reglas de negocio.

### 2.8. Reportes

Presenta información agregada del funcionamiento comercial mediante indicadores y gráficos.

Utiliza visualizaciones para facilitar la interpretación de los datos y apoyar el análisis de resultados.

### 2.9. Usuarios

Permite administrar los registros de usuarios de demostración.

Funcionalidades:

- Registro de usuarios.
- Edición de información.
- Búsqueda.
- Asignación de roles.
- Activación y desactivación.
- Validación de correos electrónicos únicos.
- Protección de la regla que impide desactivar al último administrador activo.

Roles disponibles:

| Rol | Identificador | Descripción |
|---|---|---|
| Administrador | `admin` | Rol administrativo de demostración. |
| Gerencia | `manager` | Rol de gerencia de demostración. |
| Ventas | `sales` | Rol de personal comercial de demostración. |

**Importante:** los roles forman parte de los registros del dominio. No representan un sistema de autenticación ni un mecanismo de autorización de seguridad.

### 2.10. Configuración

Permite administrar la información comercial de la empresa:

- Nombre.
- Correo electrónico.
- Teléfono.
- Dirección.

La configuración se conserva de forma independiente a las colecciones principales del sistema.

También se definen parámetros comerciales como moneda, configuración regional, impuesto y zona horaria.

---

## 3. Tecnologías utilizadas

### 3.1. Frontend

| Tecnología | Uso |
|---|---|
| React 19 | Construcción de interfaces mediante componentes. |
| TypeScript 6 | Tipado estático y desarrollo mantenible. |
| Vite 8 | Herramienta de desarrollo y compilación. |
| React Router 7 | Navegación y administración de rutas. |
| Tailwind CSS 4 | Estilización de la interfaz. |
| Base UI | Primitivas y componentes de interfaz. |
| Lucide React | Iconografía. |
| Geist | Tipografía de la aplicación. |

### 3.2. Estado, formularios y validación

| Tecnología | Uso |
|---|---|
| TanStack Query 5 | Gestión del estado de consultas, mutaciones y caché. |
| React Hook Form 7 | Administración de formularios. |
| Zod 4 | Definición de esquemas y validación de datos. |
| Hook Form Resolvers | Integración entre formularios y esquemas de validación. |

### 3.3. Visualización y utilidades

| Tecnología | Uso |
|---|---|
| Recharts 3 | Gráficos y visualización de indicadores. |
| dnd-kit | Funcionalidades de interacción y arrastre. |
| date-fns 4 | Operaciones y manipulación de fechas. |
| Sonner | Notificaciones de la interfaz. |
| UUID | Generación de identificadores únicos. |
| class-variance-authority | Administración de variantes de componentes. |

### 3.4. Herramientas de desarrollo

- ESLint 10.
- TypeScript ESLint.
- Vite.
- Plugin React para Vite.

---

## 4. Arquitectura del proyecto

SalesFlow utiliza una estructura modular organizada por responsabilidades.

La organización separa la configuración general, los componentes compartidos, las entidades del dominio, las funcionalidades y la infraestructura de persistencia.

### 4.1. Estructura de directorios

```text
src/
│
├── app/
│   ├── layouts/
│   │   ├── app-header.tsx
│   │   ├── app-sidebar.tsx
│   │   └── root-layout.tsx
│   │
│   ├── providers/
│   │   ├── app-providers.tsx
│   │   ├── query-provider.tsx
│   │   ├── router-provider.tsx
│   │   └── toaster-provider.tsx
│   │
│   └── router/
│       ├── app-router.tsx
│       └── initial-page.tsx
│
├── assets/
│
├── components/
│   ├── shared/
│   └── ui/
│
├── config/
│   └── business.ts
│
├── domain/
│   ├── entities/
│   ├── enums/
│   ├── rules/
│   └── value-objects/
│
├── features/
│   ├── activities/
│   ├── auth/
│   ├── customers/
│   ├── dashboard/
│   ├── leads/
│   ├── opportunities/
│   ├── products/
│   ├── quotes/
│   ├── reports/
│   ├── settings/
│   └── users/
│
├── hooks/
│
├── infrastructure/
│   ├── persistence/
│   │   ├── repositories/
│   │   ├── storage/
│   │   └── migrations/
│   │
│   └── seed/
│
├── lib/
│
├── App.tsx
├── App.css
├── index.css
└── main.tsx
```

### 4.2. Responsabilidades de las capas

**App (`app/`)**

Contiene la configuración general de la aplicación, los layouts, los proveedores globales y la definición de rutas.

**Components (`components/`)**

Agrupa componentes reutilizables de interfaz y componentes compartidos entre funcionalidades.

**Config (`config/`)**

Centraliza parámetros generales y configuraciones comerciales.

**Domain (`domain/`)**

Contiene la lógica central del negocio:

- `entities/`: interfaces y estructuras de las entidades.
- `enums/`: enumeraciones y valores permitidos.
- `rules/`: reglas y validaciones del dominio.
- `value-objects/`: objetos de valor y operaciones reutilizables, como el manejo de importes monetarios.

**Features (`features/`)**

Organiza el sistema por funcionalidades. Cada módulo puede contener sus propios componentes, páginas, esquemas de validación y servicios.

**Infrastructure (`infrastructure/`)**

Implementa los mecanismos de persistencia y acceso a los datos:

- `repositories/`: operaciones de acceso y administración de colecciones.
- `storage/`: almacenamiento local, inicialización y servicios de persistencia.
- `seed/`: datos iniciales de demostración.

### 4.3. Flujo general de datos

La aplicación mantiene una separación entre la interfaz, las reglas del dominio y el acceso a los datos.

```text
Usuario
   │
   ▼
Página del módulo
   │
   ▼
Componentes y formularios
   │
   ▼
Validación con Zod
   │
   ▼
Servicios de la funcionalidad
   │
   ▼
Repositorios
   │
   ▼
Adaptador de almacenamiento
   │
   ▼
localStorage del navegador
```

TanStack Query se utiliza para administrar la caché y el estado de las consultas y mutaciones de la aplicación.

---

## 5. Requisitos previos

Para ejecutar el proyecto se necesita:

- Node.js 20.19 o superior, o Node.js 22.12 o superior.
- npm.
- Un navegador web moderno.
- Git, si se desea clonar el repositorio.

Se recomienda utilizar una versión reciente de Node.js compatible con Vite 8.

Para comprobar las versiones instaladas:

```bash
node -v
npm -v
```

---

## 6. Instalación y ejecución

### 6.1. Obtener el proyecto

Si se dispone de un repositorio Git:

```bash
git clone URL_DEL_REPOSITORIO
```

Ingresar al directorio:

```bash
cd SalesFlow
```

Si ya se cuenta con el código fuente, basta con abrir una terminal en la carpeta raíz del proyecto.

### 6.2. Instalar dependencias

```bash
npm install
```

Este comando instala las dependencias declaradas en `package.json`.

### 6.3. Iniciar el entorno de desarrollo

```bash
npm run dev
```

Vite iniciará el servidor de desarrollo y mostrará en la terminal la dirección local para abrir la aplicación en el navegador.

### 6.4. Compilar para producción

```bash
npm run build
```

Este comando ejecuta primero la verificación de TypeScript y posteriormente genera la compilación optimizada de Vite.

Los archivos generados se guardan en el directorio `dist/`.

### 6.5. Ejecutar la versión compilada

Después de generar la compilación:

```bash
npm run preview
```

Vite permite visualizar localmente la versión de producción.

### 6.6. Ejecutar ESLint

```bash
npm run lint
```

Este comando analiza el código para detectar problemas de calidad y consistencia.

---

## 7. Persistencia de datos

SalesFlow utiliza `localStorage` como mecanismo de persistencia.

No se utiliza una base de datos externa ni un servidor backend.

### 7.1. Almacenamiento principal

La información de las entidades se almacena bajo la siguiente clave:

```text
salesflow:database
```

La estructura principal contiene ocho colecciones:

| Colección | Contenido |
|---|---|
| `users` | Usuarios de demostración. |
| `customers` | Clientes. |
| `leads` | Prospectos. |
| `opportunities` | Oportunidades comerciales. |
| `activities` | Actividades. |
| `products` | Productos y servicios. |
| `quotes` | Cotizaciones. |
| `quoteItems` | Detalles de las cotizaciones. |

La estructura también incluye una versión de la base de datos local para controlar la compatibilidad de los datos almacenados.

### 7.2. Configuración de la empresa

La información de configuración comercial se almacena de manera independiente bajo la clave:

```text
salesflow:company-settings
```

### 7.3. Datos iniciales

El proyecto incluye datos de demostración para facilitar la exploración de los módulos.

La función `seedDatabase()` inicializa el almacenamiento y carga los datos iniciales cuando todas las colecciones están vacías.

Si ya existe información en cualquiera de las colecciones, no vuelve a cargar las semillas ni sobrescribe los registros existentes.

### 7.4. Consideraciones sobre el almacenamiento

- Los datos permanecen en el navegador donde se utiliza la aplicación.
- No se sincronizan automáticamente entre diferentes dispositivos o navegadores.
- Limpiar los datos del sitio puede eliminar la información almacenada.
- El almacenamiento local no debe utilizarse como mecanismo de protección de información sensible.
- La persistencia depende de la disponibilidad de `localStorage` en el navegador.

### 7.5. Restablecimiento de datos de demostración

Para comenzar nuevamente con los datos iniciales, se pueden eliminar las claves de almacenamiento de SalesFlow desde las herramientas de desarrollo del navegador.

En la consola del navegador se pueden ejecutar:

```javascript
localStorage.removeItem('salesflow:database')
localStorage.removeItem('salesflow:company-settings')
```

Después, al recargar la aplicación, se inicializarán nuevamente los datos de demostración y la configuración predeterminada.

**Advertencia:** esta operación elimina los datos guardados localmente. Debe realizarse únicamente si se desea restablecer la información.

---

## 8. Reglas de negocio

### 8.1. Configuración comercial

Los parámetros centrales se encuentran en:

```text
src/config/business.ts
```

Configuración actual:

| Parámetro | Valor |
|---|---|
| Moneda | GTQ |
| Configuración regional | es-GT |
| Impuesto | IVA |
| Tasa de impuesto | 12 % |
| Zona horaria | America/Guatemala |

### 8.2. Manejo de importes monetarios

Los importes se representan internamente como números enteros en centavos para evitar errores comunes de precisión en operaciones monetarias con decimales.

El módulo de cotizaciones utiliza estas cantidades para calcular subtotales, impuestos y totales.

La presentación de los importes utiliza `Intl.NumberFormat` con la configuración regional de Guatemala y la moneda GTQ.

### 8.3. Cálculo de cotizaciones

El cálculo se realiza a partir de los productos incluidos en la cotización:

```text
Subtotal = Suma de (cantidad × precio unitario)

IVA = Subtotal × 0.12

Total = Subtotal + IVA
```

El impuesto se redondea a un importe entero en centavos.

Las cotizaciones deben contener al menos un producto, las cantidades deben ser enteros positivos y los precios deben ser importes válidos no negativos.

### 8.4. Validaciones

Los formularios utilizan React Hook Form y Zod para validar la información antes de procesarla.

Además, las reglas del dominio y los servicios aplican validaciones para proteger la consistencia de los datos y las transiciones permitidas.

---

## 9. Validación y calidad del código

El proyecto dispone de dos comandos principales para comprobar su estado técnico.

**Análisis estático:**

```bash
npm run lint
```

**Verificación de TypeScript y compilación:**

```bash
npm run build
```

Se recomienda ejecutar ambos comandos después de realizar cambios importantes.

La compilación de producción permite verificar los tipos de TypeScript y generar los archivos optimizados de la aplicación.

---

## 10. Consideraciones y limitaciones

SalesFlow es una aplicación académica enfocada en el desarrollo frontend.

Por su arquitectura actual:

- No dispone de backend.
- No utiliza Express ni otros servidores de aplicación.
- No utiliza Prisma ni PostgreSQL.
- No consume una API externa.
- No implementa autenticación real.
- No implementa autorización de seguridad por roles.
- No sincroniza información entre usuarios o dispositivos.
- La persistencia se limita al almacenamiento local del navegador.

Los usuarios y sus roles forman parte de los datos de demostración y de la lógica de administración de registros. No deben interpretarse como cuentas protegidas ni como un sistema de control de acceso.

Para un entorno de producción sería necesario incorporar una infraestructura backend, almacenamiento centralizado, autenticación, autorización y controles de seguridad apropiados.

---

## 11. Propósito académico

El proyecto permite aplicar conceptos de React avanzado y TypeScript mediante el desarrollo de una aplicación modular con funcionalidades propias de un sistema CRM.

Entre los conceptos y herramientas trabajados se encuentran:

- Arquitectura modular por funcionalidades.
- Componentización y reutilización.
- Tipado estático con TypeScript.
- Enrutamiento con React Router.
- Gestión de estado y caché con TanStack Query.
- Formularios con React Hook Form.
- Validación con Zod.
- Separación de responsabilidades.
- Entidades y reglas del dominio.
- Patrón Repository para el acceso a datos.
- Persistencia en el navegador.
- Operaciones CRUD.
- Gestión de estados y transiciones.
- Visualización de información mediante gráficos.
- Diseño de interfaces adaptables.

