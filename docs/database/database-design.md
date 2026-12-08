
# TIGRE MÁQUINAS — Diseño de Base de Datos

## 1. Información general

- Proyecto: Tigre Máquinas Web
- Documento: Database Design
- Versión del DER: 2.0
- Revisión documental: 1.0
- Fecha: 08/12/2026
- Motor de base de datos: MariaDB
- ORM: Prisma
- Lenguaje de aplicación: TypeScript

## 2. Objetivo

Definir una estructura de persistencia centralizada, escalable
y mantenible para la gestión del catálogo comercial, los recursos
multimedia, los usuarios administrativos y la auditoría de operaciones.

El modelo busca garantizar la integridad de los datos, la seguridad,
la trazabilidad y la continuidad de las publicaciones comerciales.

## 3. Alcance funcional

- Administración de máquinas.
- Administración de accesorios.
- Administración de repuestos.
- Administración de categorías comerciales.
- Gestión de recursos multimedia.
- Gestión de compatibilidades entre productos.
- Administración de usuarios y permisos.
- Auditoría de operaciones.
- Flujos de aprobación de modificaciones.
- Control de concurrencia.
- Publicación dinámica del catálogo comercial.

### 3.1. Funcionalidades fuera del alcance actual

- Gestión de inventario.
- Control de stock.
- Gestión de precios.
- Carrito de compras.
- Procesamiento de pagos.
- Registro de clientes.
- Integración con sistemas ERP.
- Eliminación física de entidades principales.

Las consultas comerciales se canalizarán mediante WhatsApp.

## 4. Arquitectura de la aplicación

La aplicación se organizará mediante una arquitectura por capas.

### Domain

Responsable de representar las entidades, tipos, enumeraciones
y estructuras propias del dominio de la aplicación.

### Service

Responsable de proporcionar el acceso a la base de datos
mediante Prisma Client.

No contendrá reglas comerciales específicas ni operaciones
ABML propias de cada entidad.

### Business

Responsable de implementar:

- Operaciones ABML.
- Consultas específicas.
- Validaciones.
- Reglas de negocio.
- Control de permisos.
- Auditoría.
- Gestión de transacciones.
- Control de concurrencia.

### Presentation

Responsable de la interacción con los usuarios mediante
React Router, React y Material UI.

El acceso a datos y las operaciones sensibles se ejecutarán
exclusivamente del lado del servidor.

## 5. Modelo de entidades

El modelo está compuesto por siete entidades.

| Entidad | Tabla física | Responsabilidad |
|---|---|---|
| Category | categories | Clasificación comercial |
| Product | products | Catálogo unificado |
| Media | media | Recursos multimedia |
| ProductMedia | product_media | Asociación multimedia |
| ProductCompatibility | product_compatibilities | Compatibilidad entre productos |
| User | users | Usuarios administrativos |
| AuditLog | audit_logs | Auditoría y aprobaciones |

## 6. Clasificación de productos

La entidad Product centraliza las máquinas, accesorios y repuestos.

Cada producto pertenece obligatoriamente a una categoría.

El tipo de producto se determina mediante el atributo productType
de la categoría correspondiente.

Tipos disponibles:

- MACHINE
- ACCESSORY
- SPARE_PART

Esta estructura permite administrar dinámicamente las categorías
sin duplicar entidades ni funcionalidades.

## 7. Gestión multimedia

Los archivos multimedia no se almacenarán como datos binarios
dentro de la base de datos.

La entidad Media almacenará referencias y metadatos asociados
a los recursos.

Se contempla un modelo híbrido de almacenamiento:

- LOCAL: archivos administrados por la aplicación.
- EXTERNAL: recursos alojados en plataformas externas.

Tipos multimedia admitidos:

- IMAGE
- VIDEO
- PDF

Los videos podrán integrarse mediante YouTube.

La entidad ProductMedia permitirá reutilizar recursos multimedia
en diferentes productos, definir su orden de presentación
y seleccionar una imagen principal.

La persistencia de los archivos durante los despliegues deberá
validarse en el entorno de alojamiento.

## 8. Compatibilidad entre productos

La entidad ProductCompatibility representa una relación
autorreferencial de muchos a muchos sobre Product.

Cada asociación contiene:

- machineId
- componentId

La combinación de ambos atributos constituye una clave
primaria compuesta.

machineId deberá identificar un producto de tipo MACHINE.

componentId deberá identificar un producto de tipo ACCESSORY
o SPARE_PART.

## 9. Seguridad y permisos

El acceso administrativo estará restringido a usuarios autorizados.

Se establecen dos roles:

### ADMIN

- Administración de usuarios.
- Administración del catálogo.
- Gestión de categorías y multimedia.
- Gestión de compatibilidades.
- Aprobación y rechazo de solicitudes.
- Consulta de auditoría.

### COLLABORATOR

- Propuesta de altas.
- Propuesta de modificaciones.
- Solicitud de bajas.
- Incorporación de recursos multimedia.
- Propuesta de compatibilidades.

Las operaciones realizadas por colaboradores requerirán
la aprobación de un administrador.

Las contraseñas se almacenarán mediante algoritmos seguros
de hashing.

Las credenciales y variables de entorno no deberán incorporarse
al repositorio de código fuente.

## 10. Auditoría

La entidad AuditLog centraliza la trazabilidad de las operaciones.

Cada registro permite identificar:

- Usuario responsable de la operación.
- Entidad afectada.
- Identificador de la entidad.
- Tipo de operación.
- Estado de aprobación.
- Datos anteriores.
- Datos nuevos.
- Observaciones.
- Fecha de creación.
- Administrador revisor.
- Fecha de resolución.
- Versión base de la entidad.

Los datos anteriores y nuevos se almacenarán mediante JSON.

No se almacenarán contraseñas, hashes de contraseñas,
credenciales ni tokens de autenticación dentro de la auditoría.

La combinación entityType y entityId constituye una referencia
lógica cuya integridad será controlada por la capa Business.

entityId podrá ser nulo cuando una solicitud de alta todavía
no tenga una entidad persistida.

## 11. Política de publicación

Las modificaciones propuestas por colaboradores permanecerán
pendientes de aprobación.

Durante la revisión, el catálogo conservará la última versión
aprobada de cada producto.

Las propuestas de modificación se almacenarán en AuditLog
y se aplicarán sobre la entidad correspondiente únicamente
después de su aprobación.

Una solicitud rechazada no modificará la versión publicada.

Las altas pendientes no estarán disponibles públicamente.

El atributo isActive determinará si una entidad se encuentra
habilitada.

La visibilidad efectiva de un producto también dependerá
del estado de su categoría.

## 12. Integridad referencial

Todas las relaciones físicas utilizarán inicialmente:

- ON DELETE RESTRICT
- ON UPDATE RESTRICT

Se priorizará la utilización de bajas lógicas para las
entidades principales.

La incorporación futura de eliminaciones físicas requerirá
una evaluación específica de las relaciones y dependencias.

Las asociaciones podrán desvincularse mediante operaciones
controladas y debidamente auditadas.

## 13. Gestión de transacciones

Las operaciones que involucren modificaciones relacionadas
deberán ejecutarse mediante transacciones.

La actualización de una entidad y su correspondiente registro
de auditoría deberán confirmarse de manera atómica.

Ante un error, la transacción deberá revertirse completamente.

Los archivos físicos requieren mecanismos complementarios
de recuperación y limpieza, debido a que su almacenamiento
no forma parte de las transacciones de MariaDB.

## 14. Control de concurrencia

Se implementará Optimistic Concurrency Control (OCC).

Las siguientes entidades incorporarán el atributo version:

- Category
- Product
- Media
- User

Cada modificación efectiva incrementará la versión correspondiente.

AuditLog incorporará el atributo baseVersion para identificar
la versión sobre la cual se preparó una solicitud.

Antes de aplicar una modificación se verificará que la versión
vigente coincida con la versión esperada.

En caso de conflicto, la operación no deberá sobrescribir
información modificada posteriormente.

Las modificaciones de asociaciones deberán actualizar las
versiones de los productos afectados.

El control de concurrencia se complementará con transacciones
y bloqueos puntuales cuando sean necesarios.

## 15. Convenciones de nomenclatura

Los identificadores internos se definirán en inglés.

| Elemento | Convención | Ejemplo |
|---|---|---|
| Entidades | PascalCase | ProductMedia |
| Atributos | camelCase | categoryId |
| Métodos | camelCase | getProductById |
| Enumeraciones | PascalCase | ProductType |
| Valores de enumeraciones | UPPER_SNAKE_CASE | SPARE_PART |
| Tablas físicas | snake_case | product_media |
| Columnas físicas | snake_case | category_id |
| Archivos | kebab-case | database-design.md |
| Variables de entorno | UPPER_SNAKE_CASE | DATABASE_URL |

La interfaz destinada a los usuarios se presentará en español.

## 16. Resumen estructural

| Indicador | Cantidad |
|---|---:|
| Entidades | 7 |
| Atributos persistidos | 58 |
| Enumeraciones | 7 |
| Claves foráneas físicas | 7 |
| Claves primarias simples | 5 |
| Claves primarias compuestas | 2 |

## 17. Documentación complementaria

- data-dictionary.md
- business-rules.md
- entity-relationship.mmd

## 18. Estado de validación

El modelo conceptual se encuentra definido.

La implementación física, las migraciones, las restricciones
de base de datos y las pruebas funcionales deberán validarse
durante la etapa de desarrollo de persistencia.

## 19. Historial de revisiones

| Revisión | Fecha | Descripción |
|---|---|---|
| 1.0 | 08/12/2026 | Definición y consolidación de la arquitectura de persistencia del catálogo comercial. |
