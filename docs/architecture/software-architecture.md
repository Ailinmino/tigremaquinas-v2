# TIGRE WEB — Arquitectura de software

**Versión:** 1.0  
**Fecha:** 09/12/2026  
**Estado:** Aprobado

## 1. Objetivo

Establecer la arquitectura de software, las responsabilidades de sus componentes, las dependencias permitidas y las convenciones de desarrollo del sistema web de Tigre Máquinas.

La arquitectura prioriza la mantenibilidad, modularidad, seguridad, reutilización de código y separación de responsabilidades.

## 2. Stack tecnológico

| Componente | Tecnología |
|---|---|
| Framework web | React Router Framework Mode |
| Lenguaje | TypeScript |
| Entorno de ejecución | Node.js LTS |
| Interfaz gráfica prevista | React y Material UI |
| ORM | Prisma ORM |
| Adaptador de persistencia | Prisma MariaDB Adapter |
| Base de datos | MariaDB |
| Administración local de datos | Prisma Studio |
| Control de versiones | Git y GitHub |
| Pruebas de integración | TypeScript, tsx y Node Assert |

## 3. Arquitectura por capas

El sistema adopta una arquitectura modular por capas, con responsabilidades diferenciadas.

### 3.1. Domain

Representa los conceptos, entidades, enumeraciones, tipos y contratos utilizados por la aplicación.

Responsabilidades:

- Definir representaciones del dominio cuando sean necesarias.
- Establecer contratos de entrada y salida.
- Definir enumeraciones y tipos compartidos.
- Representar excepciones propias del dominio.
- Mantener independencia respecto de la ejecución de consultas y la interfaz gráfica.

Domain adopta una estrategia híbrida que permite reutilizar tipos y enumeraciones generados por Prisma cuando resulte conveniente.

No se duplicarán modelos de persistencia sin una justificación funcional o arquitectónica.

### 3.2. Business

Contiene la lógica funcional de la aplicación.

Responsabilidades:

- Implementar operaciones de alta, consulta, modificación y baja lógica.
- Implementar consultas específicas por entidad.
- Validar datos y reglas de negocio.
- Verificar permisos y roles.
- Administrar operaciones transaccionales.
- Implementar control de concurrencia.
- Gestionar auditoría y procesos de aprobación.
- Garantizar la integridad funcional de las operaciones.

Las operaciones se organizarán principalmente mediante funciones agrupadas en módulos por entidad.

Las clases podrán utilizarse cuando aporten beneficios concretos de encapsulamiento o comportamiento.

### 3.3. Service

Centraliza el acceso genérico a la base de datos.

Responsabilidades:

- Configurar Prisma Client.
- Administrar la conexión mediante el adaptador MariaDB.
- Gestionar el pool de conexiones.
- Proporcionar acceso a las operaciones de persistencia y transacciones.

Service no implementará operaciones ABML específicas por entidad ni reglas de negocio.

### 3.4. Presentation

Gestiona la interacción entre el usuario y el sistema.

Responsabilidades:

- Componentes visuales.
- Formularios.
- Páginas.
- Layouts públicos y administrativos.
- Navegación.
- Presentación de resultados y errores.
- Validaciones orientadas a la experiencia de usuario.

Las validaciones realizadas en Presentation no reemplazan las validaciones obligatorias del servidor.

Presentation no accederá directamente a la base de datos.

### 3.5. Routes

Gestiona la integración entre React Router, Presentation y Business.

Responsabilidades:

- Definir rutas de navegación.
- Recibir solicitudes.
- Procesar loaders y actions del servidor.
- Obtener y verificar el contexto de autenticación.
- Invocar operaciones de Business.
- Transformar resultados y errores en respuestas apropiadas.

Las rutas no deberán implementar directamente consultas de persistencia ni duplicar reglas de negocio.

### 3.6. Generated

Contiene los archivos generados automáticamente por Prisma ORM.

Estos archivos no deberán modificarse manualmente ni incorporarse al control de versiones.

El esquema de Prisma y las migraciones constituyen las fuentes versionadas de la estructura de persistencia.

## 4. Estructura de directorios

La estructura objetivo del proyecto será la siguiente:

    tigremaquinas-v2/
    ├── app/
    │   ├── domain/
    │   │   ├── entities/
    │   │   ├── enums/
    │   │   ├── contracts/
    │   │   └── errors/
    │   ├── business/
    │   ├── service/
    │   │   └── database.server.ts
    │   ├── presentation/
    │   │   ├── components/
    │   │   ├── layouts/
    │   │   ├── pages/
    │   │   ├── hooks/
    │   │   └── theme/
    │   ├── routes/
    │   ├── generated/
    │   │   └── prisma/
    │   ├── root.tsx
    │   ├── routes.ts
    │   └── app.css
    ├── docs/
    │   ├── architecture/
    │   └── database/
    ├── prisma/
    │   ├── migrations/
    │   └── schema.prisma
    ├── public/
    ├── tests/
    │   ├── integration/
    │   └── unit/
    ├── prisma.config.ts
    ├── prisma.studio.config.ts
    ├── package.json
    ├── package-lock.json
    └── tsconfig.json

Los directorios y archivos se incorporarán progresivamente de acuerdo con las necesidades de implementación.

## 5. Dependencias permitidas

| Componente | Dependencias permitidas |
|---|---|
| Domain | Tipos y enumeraciones de Prisma compatibles con el entorno correspondiente |
| Business | Domain, Service y tipos necesarios de Prisma |
| Service | Prisma Client y adaptador MariaDB |
| Presentation | Domain y componentes de presentación |
| Routes | Domain, Presentation y Business desde el servidor |
| Generated | Dependencias administradas por Prisma |

Se evitarán dependencias circulares entre módulos.

Domain no dependerá de Business, Service ni Presentation.

Service no dependerá de Business ni Presentation.

Presentation no importará módulos de persistencia ni código exclusivo del servidor.

## 6. Estrategia de entidades y contratos

Los modelos generados por Prisma representan la estructura de persistencia.

Domain podrá reutilizar estos tipos mediante importaciones de tipo o representaciones específicas compatibles con el entorno de ejecución.

Los contratos propios del dominio se utilizarán para:

- Definir datos permitidos en las operaciones de alta.
- Definir datos permitidos en las operaciones de modificación.
- Establecer filtros y parámetros de consulta.
- Representar resultados de operaciones.
- Restringir la exposición de información sensible.
- Representar estructuras independientes de la persistencia.

Los tipos generados de entrada de Prisma no se expondrán directamente como contratos de formularios o solicitudes externas.

La exclusión de atributos sensibles deberá garantizarse también durante la ejecución mediante selección explícita de campos o transformación de resultados.

Los tipos de TypeScript no reemplazan las validaciones en tiempo de ejecución.

## 7. Convenciones de programación

| Elemento | Convención |
|---|---|
| Directorios | minúsculas |
| Archivos | kebab-case |
| Entidades y tipos | PascalCase |
| Interfaces | PascalCase |
| Clases | PascalCase |
| Enumeraciones | PascalCase |
| Valores de enumeraciones | UPPER_SNAKE_CASE |
| Funciones y métodos | camelCase |
| Variables y atributos | camelCase |
| Constantes globales | UPPER_SNAKE_CASE |
| Variables de entorno | UPPER_SNAKE_CASE |
| Tablas de base de datos | snake_case |
| Columnas de base de datos | snake_case |

El código fuente utilizará nombres en inglés.

La interfaz gráfica y los mensajes dirigidos al usuario se presentarán en español.

## 8. Seguridad

Los módulos exclusivos del servidor utilizarán la convención `.server.ts` cuando corresponda.

Las conexiones a la base de datos, credenciales, procesamiento de contraseñas, autorización y operaciones sensibles permanecerán exclusivamente en el servidor.

Se mantendrá la separación entre las credenciales de aplicación y las credenciales de migración.

Los hashes de contraseñas, tokens y demás credenciales no deberán exponerse en respuestas, formularios ni registros de auditoría.

La autorización será aplicada en el servidor con un criterio de denegación por defecto.

Los archivos sensibles y el código generado permanecerán excluidos del control de versiones.

## 9. Integridad y transacciones

Las restricciones físicas se definirán mediante el esquema relacional y las migraciones de Prisma.

Las restricciones funcionales serán implementadas en Business.

Las operaciones que involucren múltiples modificaciones dependientes deberán ejecutarse dentro de transacciones.

Los cambios sujetos a auditoría deberán garantizar la atomicidad entre la modificación de datos y su registro de auditoría.

El control de concurrencia se implementará mediante el atributo version, conforme a las reglas de negocio documentadas.

## 10. Estrategia de pruebas

El proyecto contemplará:

- Pruebas unitarias.
- Pruebas de integración de persistencia.
- Pruebas funcionales de Business.
- Pruebas de autorización y seguridad.
- Pruebas de regresión.
- Validación estática de TypeScript.
- Compilación de producción.

Cada componente deberá validarse antes de considerarse finalizado.

## 11. Control de versiones

Los cambios se organizarán en commits correspondientes a bloques funcionales coherentes.

Cada commit deberá describir claramente los cambios realizados.

Las migraciones, documentación técnica, archivos fuente y pruebas serán incorporados al repositorio.

Las dependencias instaladas, credenciales, archivos temporales y archivos generados quedarán excluidos.

## 12. Infraestructura de desarrollo

El entorno local utilizará Node.js y una instancia independiente de MariaDB.

Docker y Docker Compose podrán evaluarse como mejoras futuras de reproducibilidad y portabilidad.

Su incorporación no constituye un requisito para la implementación de las funcionalidades actuales.

La validación definitiva de la infraestructura de producción se realizará en el ambiente de alojamiento correspondiente.

## 13. Documentación relacionada

- Database Design.
- Data Dictionary.
- Business Rules.
- Entity Relationship Diagram.

Estos documentos complementan la arquitectura de software y constituyen la referencia para la implementación de las funcionalidades del sistema.
