
# TIGRE MÁQUINAS — Diccionario de Datos

## 1. Información general

- Proyecto: Tigre Máquinas Web
- Documento: Data Dictionary
- Versión del DER: 2.0
- Revisión documental: 1.0
- Fecha: 08/12/2026
- Motor: MariaDB
- Motor de almacenamiento: InnoDB
- Codificación: utf8mb4
- Collation propuesta: utf8mb4_unicode_ci
- ORM: Prisma

## 2. Convenciones

- PK: Primary Key.
- FK: Foreign Key.
- UQ: Unique.
- AI: Auto Increment.
- NN: Not Null.
- NULL: Admite valores nulos.
- IDX: Index.
- Los identificadores primarios serán inmutables.
- Las fechas se gestionarán utilizando UTC.
- Los atributos version comenzarán en 1.
- Los nombres de columnas físicas utilizarán snake_case.
- Los atributos de aplicación utilizarán camelCase.

Los atributos updatedAt serán gestionados mediante Prisma.
Las operaciones que modifiquen asociaciones deberán actualizar
explícitamente la versión de los productos afectados.

## 3. Entidad Category

Tabla física: categories.

Responsabilidad: administrar la clasificación comercial
de máquinas, accesorios y repuestos.

### 3.1. Atributos

| Atributo | Columna SQL | Tipo SQL | Nulo | Default | Restricción |
|---|---|---|---|---|---|
| id | id | INT UNSIGNED | No | AI | PK |
| name | name | VARCHAR(100) | No | - | NN |
| slug | slug | VARCHAR(120) | No | - | UQ |
| productType | product_type | ENUM | No | - | ProductType |
| isActive | is_active | BOOLEAN | No | TRUE | NN |
| sortOrder | sort_order | INT UNSIGNED | No | 1 | NN |
| createdAt | created_at | DATETIME | No | CURRENT_TIMESTAMP | NN |
| updatedAt | updated_at | DATETIME | No | Prisma | NN |
| version | version | INT UNSIGNED | No | 1 | NN |

### 3.2. Claves e índices

- PRIMARY KEY (id).
- UNIQUE (slug).
- UNIQUE (product_type, name).
- INDEX (product_type, is_active, sort_order).

### 3.3. Relaciones

- Una categoría puede contener cero o varios productos.
- Cada producto pertenece obligatoriamente a una categoría.

### 3.4. Consideraciones

- El slug identifica la categoría dentro de las rutas web.
- El nombre debe ser único dentro de cada tipo de producto.
- No se permitirá modificar productType cuando existan
  productos asociados.
- La desactivación de una categoría ocultará sus productos
  del catálogo público sin modificar su estado individual.

## 4. Entidad Product

Tabla física: products.

Responsabilidad: administrar el catálogo comercial unificado.

### 4.1. Atributos

| Atributo | Columna SQL | Tipo SQL | Nulo | Default | Restricción |
|---|---|---|---|---|---|
| id | id | INT UNSIGNED | No | AI | PK |
| categoryId | category_id | INT UNSIGNED | No | - | FK |
| name | name | VARCHAR(150) | No | - | NN |
| slug | slug | VARCHAR(180) | No | - | UQ |
| description | description | TEXT | No | - | NN |
| isActive | is_active | BOOLEAN | No | FALSE | NN |
| createdAt | created_at | DATETIME | No | CURRENT_TIMESTAMP | NN |
| updatedAt | updated_at | DATETIME | No | Prisma | NN |
| version | version | INT UNSIGNED | No | 1 | NN |

### 4.2. Claves e índices

- PRIMARY KEY (id).
- FOREIGN KEY (category_id) REFERENCES categories(id).
- UNIQUE (slug).
- INDEX (category_id, is_active).

### 4.3. Relaciones

- Cada producto pertenece a una categoría.
- Un producto puede contener cero o varios recursos multimedia.
- Un producto puede participar en múltiples compatibilidades.

### 4.4. Consideraciones

- El tipo de producto se determina mediante su categoría.
- El nombre contiene la denominación comercial del producto.
- El slug identifica inequívocamente su ficha web.
- isActive representa la habilitación comercial del producto.
- La disponibilidad física de stock no forma parte del modelo.
- Los cambios pendientes se gestionarán mediante AuditLog.
- La última versión aprobada permanecerá publicada durante
  el proceso de revisión.

## 5. Entidad Media

Tabla física: media.

Responsabilidad: administrar las referencias y metadatos
de los recursos multimedia.

### 5.1. Atributos

| Atributo | Columna SQL | Tipo SQL | Nulo | Default | Restricción |
|---|---|---|---|---|---|
| id | id | INT UNSIGNED | No | AI | PK |
| name | name | VARCHAR(150) | No | - | NN |
| storageKey | storage_key | VARCHAR(500) | No | - | NN |
| storageType | storage_type | ENUM | No | - | StorageType |
| type | type | ENUM | No | - | MediaType |
| mimeType | mime_type | VARCHAR(100) | Sí | NULL | - |
| fileSize | file_size | BIGINT UNSIGNED | Sí | NULL | - |
| isActive | is_active | BOOLEAN | No | TRUE | NN |
| createdAt | created_at | DATETIME | No | CURRENT_TIMESTAMP | NN |
| updatedAt | updated_at | DATETIME | No | Prisma | NN |
| version | version | INT UNSIGNED | No | 1 | NN |

### 5.2. Claves e índices

- PRIMARY KEY (id).

### 5.3. Relaciones

- Un recurso multimedia puede estar asociado a cero
  o varios productos.

### 5.4. Consideraciones

- Los archivos binarios no se almacenarán en MariaDB.
- storageKey contendrá una referencia interna o una URL externa.
- storageType determinará el mecanismo de acceso al recurso.
- mimeType identificará el formato del archivo.
- fileSize representará el tamaño del recurso en bytes.
- mimeType y fileSize serán obligatorios para archivos LOCAL,
  mediante validaciones de negocio.
- Los metadatos de recursos externos podrán ser nulos.
- Los videos externos podrán integrarse mediante YouTube.
- Los recursos desactivados no deberán mostrarse públicamente.
- Los valores BIGINT deberán convertirse explícitamente
  cuando se serialicen como JSON.

## 6. Entidad ProductMedia

Tabla física: product_media.

Responsabilidad: administrar las asociaciones entre productos
y recursos multimedia.

### 6.1. Atributos

| Atributo | Columna SQL | Tipo SQL | Nulo | Default | Restricción |
|---|---|---|---|---|---|
| productId | product_id | INT UNSIGNED | No | - | PK/FK |
| mediaId | media_id | INT UNSIGNED | No | - | PK/FK |
| sortOrder | sort_order | INT UNSIGNED | No | 1 | NN |
| isPrimary | is_primary | BOOLEAN | No | FALSE | NN |

### 6.2. Claves e índices

- PRIMARY KEY (product_id, media_id).
- FOREIGN KEY (product_id) REFERENCES products(id).
- FOREIGN KEY (media_id) REFERENCES media(id).
- INDEX (media_id).

### 6.3. Relaciones

- Cada asociación referencia un producto.
- Cada asociación referencia un recurso multimedia.
- La relación entre Product y Media es de muchos a muchos.

### 6.4. Consideraciones

- No se permitirán asociaciones duplicadas.
- Un recurso podrá reutilizarse en diferentes productos.
- sortOrder determinará el orden de presentación.
- isPrimary identificará la imagen principal del producto.
- Solamente los recursos IMAGE podrán ser principales.
- Se permitirá como máximo una imagen principal por producto.
- Las modificaciones deberán incrementar la versión
  del producto afectado.
- Las operaciones deberán registrarse en AuditLog
  como modificaciones de PRODUCT.

## 7. Entidad ProductCompatibility

Tabla física: product_compatibilities.

Responsabilidad: administrar las compatibilidades entre
máquinas, accesorios y repuestos.

### 7.1. Atributos

| Atributo | Columna SQL | Tipo SQL | Nulo | Default | Restricción |
|---|---|---|---|---|---|
| machineId | machine_id | INT UNSIGNED | No | - | PK/FK |
| componentId | component_id | INT UNSIGNED | No | - | PK/FK |

### 7.2. Claves e índices

- PRIMARY KEY (machine_id, component_id).
- FOREIGN KEY (machine_id) REFERENCES products(id).
- FOREIGN KEY (component_id) REFERENCES products(id).
- INDEX (component_id).

### 7.3. Relaciones

- Una máquina puede tener múltiples componentes compatibles.
- Un componente puede ser compatible con múltiples máquinas.
- Ambas claves foráneas referencian la entidad Product.

### 7.4. Consideraciones

- machineId deberá corresponder a un producto MACHINE.
- componentId deberá corresponder a un producto ACCESSORY
  o SPARE_PART.
- Los dos identificadores deberán ser diferentes.
- No se permitirán asociaciones duplicadas.
- Las modificaciones deberán considerar las versiones
  de ambos productos afectados.
- Las operaciones deberán registrarse en AuditLog.
- Las compatibilidades no se eliminarán automáticamente
  cuando un producto sea desactivado.

## 8. Entidad User

Tabla física: users.

Responsabilidad: administrar los usuarios internos
y sus permisos de acceso.

### 8.1. Atributos

| Atributo | Columna SQL | Tipo SQL | Nulo | Default | Restricción |
|---|---|---|---|---|---|
| id | id | INT UNSIGNED | No | AI | PK |
| name | name | VARCHAR(100) | No | - | NN |
| email | email | VARCHAR(255) | No | - | UQ |
| passwordHash | password_hash | VARCHAR(255) | No | - | NN |
| role | role | ENUM | No | COLLABORATOR | UserRole |
| isActive | is_active | BOOLEAN | No | TRUE | NN |
| lastLoginAt | last_login_at | DATETIME | Sí | NULL | - |
| createdAt | created_at | DATETIME | No | CURRENT_TIMESTAMP | NN |
| updatedAt | updated_at | DATETIME | No | Prisma | NN |
| version | version | INT UNSIGNED | No | 1 | NN |

### 8.2. Claves e índices

- PRIMARY KEY (id).
- UNIQUE (email).

### 8.3. Relaciones

- Un usuario puede ser autor de múltiples registros de auditoría.
- Un usuario puede actuar como revisor de múltiples registros.

### 8.4. Consideraciones

- El correo electrónico identificará al usuario.
- Las contraseñas se almacenarán mediante hashing seguro.
- El hash nunca se expondrá a la interfaz de usuario.
- El rol determinará los permisos administrativos.
- Los usuarios desactivados no podrán operar en el sistema.
- Deberá conservarse al menos un administrador activo.
- lastLoginAt registrará el último acceso satisfactorio.
- Las modificaciones administrativas deberán incrementar
  version.
- Las actualizaciones de último acceso no se considerarán
  modificaciones administrativas sujetas a aprobación.

## 9. Entidad AuditLog

Tabla física: audit_logs.

Responsabilidad: administrar la trazabilidad de operaciones,
las solicitudes y sus correspondientes resoluciones.

### 9.1. Atributos

| Atributo | Columna SQL | Tipo SQL | Nulo | Default | Restricción |
|---|---|---|---|---|---|
| id | id | INT UNSIGNED | No | AI | PK |
| userId | user_id | INT UNSIGNED | No | - | FK |
| reviewerId | reviewer_id | INT UNSIGNED | Sí | NULL | FK |
| entityType | entity_type | ENUM | No | - | EntityType |
| entityId | entity_id | INT UNSIGNED | Sí | NULL | Referencia lógica |
| action | action | ENUM | No | - | AuditAction |
| status | status | ENUM | No | PENDING | AuditStatus |
| previousData | previous_data | JSON | Sí | NULL | - |
| newData | new_data | JSON | Sí | NULL | - |
| comment | comment | TEXT | Sí | NULL | - |
| createdAt | created_at | DATETIME | No | CURRENT_TIMESTAMP | NN |
| reviewedAt | reviewed_at | DATETIME | Sí | NULL | - |
| baseVersion | base_version | INT UNSIGNED | Sí | NULL | - |

### 9.2. Claves e índices

- PRIMARY KEY (id).
- FOREIGN KEY (user_id) REFERENCES users(id).
- FOREIGN KEY (reviewer_id) REFERENCES users(id).
- INDEX (entity_type, entity_id, created_at).
- INDEX (status, created_at).
- INDEX (user_id).
- INDEX (reviewer_id).

### 9.3. Relaciones

- Cada registro posee obligatoriamente un usuario autor.
- Cada registro puede poseer un administrador revisor.
- Un usuario puede ser autor y revisor del mismo registro
  cuando ejecuta una operación administrativa directa.

### 9.4. Consideraciones

- entityType y entityId identifican lógicamente la entidad
  afectada.
- entityId no constituye una clave foránea física.
- entityId podrá ser nulo para solicitudes de alta pendientes
  o rechazadas que no hayan generado una entidad.
- previousData almacenará los valores anteriores.
- newData almacenará los valores propuestos o aplicados.
- baseVersion identificará la versión original de la entidad.
- baseVersion será nulo para operaciones CREATE.
- reviewerId y reviewedAt serán nulos mientras la solicitud
  permanezca PENDING.
- Los registros aprobados o rechazados conservarán su historial.
- Los datos de auditoría no podrán contener contraseñas,
  hashes, tokens ni credenciales.
- Las solicitudes resueltas no deberán modificarse ni eliminarse
  mediante las operaciones administrativas ordinarias.

## 10. Enumeraciones

### 10.1. ProductType

| Valor | Descripción |
|---|---|
| MACHINE | Máquina |
| ACCESSORY | Accesorio |
| SPARE_PART | Repuesto |

### 10.2. MediaType

| Valor | Descripción |
|---|---|
| IMAGE | Imagen |
| VIDEO | Video |
| PDF | Documento PDF |

### 10.3. StorageType

| Valor | Descripción |
|---|---|
| LOCAL | Recurso administrado por la aplicación |
| EXTERNAL | Recurso alojado externamente |

### 10.4. UserRole

| Valor | Descripción |
|---|---|
| ADMIN | Administrador |
| COLLABORATOR | Colaborador |

### 10.5. EntityType

| Valor | Descripción |
|---|---|
| PRODUCT | Producto |
| CATEGORY | Categoría |
| MEDIA | Recurso multimedia |
| USER | Usuario |

### 10.6. AuditAction

| Valor | Descripción |
|---|---|
| CREATE | Alta |
| UPDATE | Modificación |
| DELETE | Baja lógica |

### 10.7. AuditStatus

| Valor | Descripción |
|---|---|
| PENDING | Pendiente de aprobación |
| APPROVED | Operación aprobada |
| REJECTED | Operación rechazada |

## 11. Integridad referencial

| Tabla dependiente | Columna | Tabla referenciada | ON DELETE | ON UPDATE |
|---|---|---|---|---|
| products | category_id | categories | RESTRICT | RESTRICT |
| product_media | product_id | products | RESTRICT | RESTRICT |
| product_media | media_id | media | RESTRICT | RESTRICT |
| product_compatibilities | machine_id | products | RESTRICT | RESTRICT |
| product_compatibilities | component_id | products | RESTRICT | RESTRICT |
| audit_logs | user_id | users | RESTRICT | RESTRICT |
| audit_logs | reviewer_id | users | RESTRICT | RESTRICT |

## 12. Resumen de índices secundarios

| Tabla | Tipo | Columnas |
|---|---|---|
| categories | UNIQUE | slug |
| categories | UNIQUE | product_type, name |
| categories | INDEX | product_type, is_active, sort_order |
| products | UNIQUE | slug |
| products | INDEX | category_id, is_active |
| product_media | INDEX | media_id |
| product_compatibilities | INDEX | component_id |
| users | UNIQUE | email |
| audit_logs | INDEX | entity_type, entity_id, created_at |
| audit_logs | INDEX | status, created_at |
| audit_logs | INDEX | user_id |
| audit_logs | INDEX | reviewer_id |

Las claves primarias dispondrán de sus respectivos índices.

Los índices adicionales deberán justificarse mediante
consultas reales y análisis de rendimiento.

## 13. Control de concurrencia

| Entidad | Atributo | Tipo SQL | Nulo | Default |
|---|---|---|---|---|
| Category | version | INT UNSIGNED | No | 1 |
| Product | version | INT UNSIGNED | No | 1 |
| Media | version | INT UNSIGNED | No | 1 |
| User | version | INT UNSIGNED | No | 1 |
| AuditLog | baseVersion | INT UNSIGNED | Sí | NULL |

El control optimista deberá realizarse mediante operaciones
condicionales y transaccionales.

Las versiones de las entidades afectadas deberán verificarse
antes de confirmar una modificación.

Para operaciones sobre múltiples productos, las versiones
adicionales podrán registrarse dentro de los datos JSON
de la solicitud.

El control de solicitudes simultáneas deberá impedir
la aprobación múltiple de un mismo registro.

## 14. Resumen estructural

| Entidad | Atributos |
|---|---:|
| Category | 9 |
| Product | 9 |
| Media | 11 |
| ProductMedia | 4 |
| ProductCompatibility | 2 |
| User | 10 |
| AuditLog | 13 |
| Total | 58 |

| Indicador | Cantidad |
|---|---:|
| Tablas | 7 |
| Atributos persistidos | 58 |
| Enumeraciones | 7 |
| Claves foráneas físicas | 7 |
| Claves primarias simples | 5 |
| Claves primarias compuestas | 2 |
| Restricciones UNIQUE secundarias | 4 |
| Índices secundarios no únicos | 8 |

## 15. Validación de implementación

La estructura física deberá validarse después de generar
las migraciones correspondientes.

Se deberán verificar:

- Tipos de datos.
- Longitudes.
- Nulabilidad.
- Valores predeterminados.
- Claves primarias.
- Claves foráneas.
- Restricciones de unicidad.
- Índices.
- Reglas de eliminación y actualización.
- Integridad de datos JSON.
- Comportamiento de las transacciones.

Las restricciones que no puedan expresarse directamente
en Prisma deberán implementarse mediante mecanismos
complementarios de base de datos o validaciones
transaccionales en la capa Business.

## 16. Historial de revisiones

| Revisión | Fecha | Descripción |
|---|---|---|
| 1.0 | 08/12/2026 | Definición del diccionario de datos, tipos, restricciones, enumeraciones e índices del catálogo comercial. |
