# TIGRE MÁQUINAS — Reglas de Negocio

## 1. Información general

- Proyecto: Tigre Máquinas Web
- Documento: Business Rules
- Versión del DER: 2.0
- Revisión documental: 1.2
- Fecha: 10/12/2026
- Capa responsable: Business
- Lenguaje: TypeScript
- ORM: Prisma
- Motor de base de datos: MariaDB

## 2. Objetivo

Establecer las reglas funcionales, restricciones, validaciones
y procedimientos que deberán garantizar la integridad,
seguridad y consistencia del sistema.

Las reglas de negocio serán independientes de los componentes
visuales y deberán ejecutarse del lado del servidor.

## 3. Principios generales

### BR-GEN-001 — Separación de responsabilidades

La capa Business será responsable de las operaciones ABML,
consultas específicas, validaciones, permisos y transacciones.

La capa Service proporcionará el acceso a los datos
mediante Prisma Client.

### BR-GEN-002 — Validación de entradas

Toda información recibida desde la interfaz deberá validarse
antes de realizar operaciones sobre la base de datos.

Las validaciones del cliente no reemplazarán las validaciones
del servidor.

### BR-GEN-003 — Identificadores

Los identificadores deberán ser enteros positivos.

Las claves primarias serán inmutables.

### BR-GEN-004 — Bajas lógicas

Las entidades principales se desactivarán mediante isActive.

No se implementarán inicialmente eliminaciones físicas
de entidades principales desde el panel administrativo.

### BR-GEN-005 — Integridad referencial

Las siete claves foráneas físicas utilizarán RESTRICT
para eliminación y actualización.

### BR-GEN-006 — Normalización

Los campos de texto deberán eliminar espacios innecesarios
al comienzo y al final.

Los correos electrónicos se normalizarán antes de almacenarse.

Los slugs utilizarán un formato válido para rutas web.

### BR-GEN-007 — Gestión de fechas

Las fechas se gestionarán utilizando UTC.

La presentación de fechas podrá adaptarse a la zona horaria
del usuario.

### BR-GEN-008 — Manejo de errores

Los errores deberán comunicarse mediante mensajes claros
y controlados.

No se expondrán consultas SQL, credenciales, trazas internas
ni información sensible al usuario final.

## 4. Reglas de Category

### BR-CAT-001 — Alta de categoría

El nombre será obligatorio y no podrá superar 100 caracteres.

El slug será obligatorio y no podrá superar 120 caracteres.

productType deberá corresponder a un valor válido
de ProductType.

### BR-CAT-002 — Unicidad

No se permitirán dos categorías con el mismo slug.

No se permitirán dos categorías con el mismo nombre
dentro del mismo tipo de producto.

### BR-CAT-003 — Clasificación

Los tipos disponibles serán:

- MACHINE
- ACCESSORY
- SPARE_PART

### BR-CAT-004 — Modificación de tipo

No se permitirá modificar productType cuando la categoría
posea productos asociados, activos o inactivos.

### BR-CAT-005 — Baja lógica

La desactivación de una categoría ocultará sus productos
del catálogo público.

No se modificarán los estados individuales de los productos
ni se eliminarán sus asociaciones.

### BR-CAT-006 — Reactivación

La reactivación de una categoría permitirá visualizar
nuevamente los productos que se encuentren activos.

### BR-CAT-007 — Orden de presentación

sortOrder determinará el orden de presentación de las
categorías dentro de su clasificación comercial.

El valor deberá ser un entero mayor o igual a cero.

En caso de igualdad, se utilizará un criterio secundario
determinista de ordenamiento.

### BR-CAT-008 — Concurrencia

Toda modificación efectiva deberá incrementar version.

## 5. Reglas de Product

### BR-PRO-001 — Alta de producto

El nombre será obligatorio y no podrá superar 150 caracteres.

El slug será obligatorio y no podrá superar 180 caracteres.

La descripción comercial será obligatoria.

### BR-PRO-002 — Categoría obligatoria

Todo producto deberá pertenecer a una categoría existente.

Para su publicación, la categoría deberá estar activa.

### BR-PRO-003 — Tipo de producto

El tipo se determinará mediante productType de Category.

No se almacenará un tipo de producto redundante en Product.

### BR-PRO-004 — Unicidad

El slug del producto deberá ser único.

El nombre comercial podrá repetirse siempre que los slugs
sean diferentes.

### BR-PRO-005 — Cambio de categoría

El cambio de categoría deberá validar las compatibilidades
existentes y las reglas de clasificación.

No se permitirán cambios de tipo de producto mediante una
reasignación de categoría durante el alcance inicial.

### BR-PRO-006 — Visibilidad pública

Un producto podrá mostrarse públicamente cuando:

- Product.isActive sea TRUE.
- Category.isActive sea TRUE.

La existencia de una solicitud de modificación pendiente
no ocultará la versión previamente aprobada.

### BR-PRO-007 — Alta pendiente

Las altas propuestas por colaboradores permanecerán
en AuditLog hasta su aprobación.

No se creará un producto definitivo mientras la solicitud
permanezca pendiente.

### BR-PRO-008 — Baja lógica

La baja lógica establecerá isActive en FALSE.

No se eliminarán automáticamente las asociaciones multimedia
ni las compatibilidades existentes.

### BR-PRO-009 — Reactivación

La reactivación establecerá isActive en TRUE.

Se deberán verificar las condiciones necesarias para
la publicación comercial.

### BR-PRO-010 — Alcance comercial

El sistema no administrará:

- Stock.
- Inventario.
- Precios.
- Cantidades disponibles.
- Carritos de compra.
- Pagos.

Las consultas comerciales serán canalizadas mediante WhatsApp.

### BR-PRO-011 — Concurrencia

Toda modificación efectiva deberá incrementar version.

Las modificaciones de asociaciones propias del producto
también deberán incrementar su versión.

## 6. Reglas de Media

### BR-MED-001 — Tipos multimedia

Los tipos admitidos serán:

- IMAGE
- VIDEO
- PDF

### BR-MED-002 — Tipos de almacenamiento

Los tipos admitidos serán:

- LOCAL
- EXTERNAL

### BR-MED-003 — Almacenamiento de archivos

Los archivos binarios no deberán almacenarse dentro
de MariaDB.

La base de datos almacenará referencias y metadatos.

### BR-MED-004 — Recursos locales

Los recursos LOCAL deberán contar con:

- Nombre.
- Identificador de almacenamiento válido.
- Tipo multimedia.
- MIME type.
- Tamaño del archivo en bytes.

Los identificadores internos de almacenamiento deberán
ser generados o controlados por la aplicación.

No se permitirá acceder a rutas arbitrarias del servidor.

### BR-MED-005 — Recursos externos

Los recursos EXTERNAL deberán contar con una referencia
externa válida y autorizada.

Las URLs deberán validarse mediante protocolos y proveedores
permitidos.

La integración de videos contemplará inicialmente YouTube.

No se admitirá código HTML arbitrario proporcionado
por los usuarios.

### BR-MED-006 — Validación de archivos

Los archivos deberán validarse considerando:

- Tipo permitido.
- Contenido real del archivo.
- MIME type.
- Tamaño máximo permitido.
- Extensión compatible.
- Nombre seguro de almacenamiento.

Los límites específicos deberán definirse durante
la implementación multimedia.

### BR-MED-007 — Optimización

Las imágenes podrán optimizarse durante su incorporación.

Se evitará procesar repetidamente un mismo archivo
en cada solicitud pública.

### BR-MED-008 — Baja lógica

La desactivación de un recurso impedirá su exposición pública.

No eliminará automáticamente sus asociaciones.

### BR-MED-009 — Recursos compartidos

Un recurso multimedia podrá utilizarse en varios productos.

Las modificaciones deberán contemplar el impacto sobre
todos los productos que utilicen dicho recurso.

### BR-MED-010 — Recursos pendientes

Los archivos pendientes de aprobación deberán mantenerse
fuera del acceso público.

Las modificaciones de archivos ya publicados no deberán
sobrescribir el contenido físico vigente antes de su aprobación.

### BR-MED-011 — Consistencia del almacenamiento

La aplicación deberá contemplar la limpieza controlada
de archivos temporales o no referenciados.

Las operaciones sobre archivos físicos no forman parte
de las transacciones de MariaDB.

Se deberán implementar mecanismos complementarios
de compensación y recuperación.

### BR-MED-012 — Concurrencia

Toda modificación efectiva deberá incrementar version.

### BR-MED-013 — Versionado de archivos físicos

Cada reemplazo aprobado de un archivo LOCAL deberá generar
una nueva referencia de almacenamiento controlada por el servidor.
No se sobrescribirá el archivo anterior.

Los cambios de nombre, metadatos o estado que no impliquen
reemplazar el archivo conservarán su storageKey.
No generarán copias físicas adicionales.

Una nueva carga se tratará como un nuevo archivo, incluso si
su contenido coincide con el anterior. La deduplicación y la
comparación de contenido mediante hashes quedan fuera del alcance.

### BR-MED-014 — Retención de archivos históricos

Por cada recurso LOCAL se conservará el archivo vigente y
hasta los cinco archivos físicos anteriores correspondientes
a reemplazos aprobados.

El límite se aplicará a referencias físicas distintas, no a
la cantidad de registros AuditLog ni a los cambios de metadatos.
La baja lógica no eliminará por sí sola el archivo vigente.

La retención de archivos no limitará la conservación del historial
JSON de auditoría. Para recursos EXTERNAL se conservarán las
referencias históricas, sin descargar ni garantizar el contenido
alojado por terceros.

### BR-MED-015 — Recuperación manual

Un archivo histórico disponible podrá recuperarse mediante
una nueva operación autorizada y auditada, previa comprobación
de su existencia, integridad y disponibilidad.

La recuperación respetará los permisos, las aprobaciones y el
control de concurrencia vigentes. La versión del registro deberá
incrementarse; no se revertirá su contador ni se modificará
el historial anterior.

La restauración automática queda fuera del alcance inicial.
Si un archivo ya no se conserva, se mantendrá su historial y
se informará que no está disponible para recuperación.

### BR-MED-016 — Limpieza y protección de referencias

La eliminación física de archivos históricos excedentes deberá
realizarse de manera controlada, después de confirmar el cambio
correspondiente en MariaDB y verificar nuevamente las referencias.

No se eliminarán archivos vigentes, utilizados por otros recursos,
pertenecientes a propuestas pendientes ni necesarios para cumplir
la retención de otro recurso. Estas protecciones prevalecerán
sobre el límite ordinario de cinco archivos anteriores.

La existencia de una referencia en un registro histórico resuelto,
por sí sola, no impedirá eliminar un archivo que exceda la retención.
La limpieza no modificará ni eliminará registros de auditoría.

El procedimiento deberá contemplar fallos de almacenamiento y
operaciones concurrentes, conforme a BR-MED-011 y BR-TRX-006.
Su implementación se realizará durante el desarrollo multimedia.

## 7. Reglas de ProductMedia

### BR-PME-001 — Existencia de referencias

El producto y el recurso multimedia deberán existir.

### BR-PME-002 — Unicidad

No se permitirán asociaciones duplicadas.

La clave primaria estará compuesta por productId y mediaId.

### BR-PME-003 — Orden de presentación

sortOrder determinará el orden de los recursos multimedia.

El valor deberá ser un entero mayor o igual a cero.

En caso de igualdad, se utilizará un criterio secundario
determinista de ordenamiento.

### BR-PME-004 — Imagen principal

Solamente un recurso multimedia de tipo IMAGE podrá
establecerse como imagen principal.

Se permitirá como máximo una imagen principal por producto.

### BR-PME-005 — Sustitución de imagen principal

El cambio de imagen principal deberá realizarse dentro
de una transacción que garantice la unicidad.

### BR-PME-006 — Desvinculación

Eliminar una asociación no eliminará el producto
ni el recurso multimedia relacionado.

### BR-PME-007 — Visibilidad pública

El recurso deberá estar activo y asociado a un producto
visible públicamente.

Las asociaciones pendientes no deberán mostrarse
hasta su aprobación.

### BR-PME-008 — Auditoría

Las modificaciones de asociaciones se registrarán
como operaciones UPDATE de PRODUCT.

Los datos JSON incluirán las asociaciones afectadas.

### BR-PME-009 — Concurrencia

Las modificaciones efectivas incrementarán version
del producto afectado.

## 8. Reglas de ProductCompatibility

### BR-PCO-001 — Máquina válida

machineId deberá identificar un producto existente
cuyo tipo sea MACHINE.

### BR-PCO-002 — Componente válido

componentId deberá identificar un producto existente
cuyo tipo sea ACCESSORY o SPARE_PART.

### BR-PCO-003 — Autorreferencia

machineId y componentId deberán ser diferentes.

### BR-PCO-004 — Unicidad

No se permitirán asociaciones duplicadas.

La clave primaria estará compuesta por machineId
y componentId.

### BR-PCO-005 — Consulta bidireccional

El sistema permitirá consultar:

- Componentes compatibles con una máquina.
- Máquinas compatibles con un componente.

### BR-PCO-006 — Baja lógica de productos

La desactivación de un producto no eliminará
sus compatibilidades.

### BR-PCO-007 — Visibilidad pública

Una compatibilidad será visible cuando ambos productos
y sus respectivas categorías estén activos.

### BR-PCO-008 — Desvinculación

La eliminación de una compatibilidad no eliminará
ninguno de los productos involucrados.

### BR-PCO-009 — Auditoría

Las modificaciones se registrarán como operaciones
UPDATE de PRODUCT.

Los datos JSON deberán identificar ambos productos
y las asociaciones afectadas.

### BR-PCO-010 — Concurrencia

Las modificaciones deberán validar e incrementar
las versiones de ambos productos afectados.

## 9. Reglas de User

### BR-USR-001 — Datos obligatorios

El nombre será obligatorio y no podrá superar 100 caracteres.

El correo electrónico deberá tener un formato válido
y no podrá superar 255 caracteres.

### BR-USR-002 — Unicidad

No se permitirán correos electrónicos duplicados.

### BR-USR-003 — Contraseñas

Las contraseñas deberán almacenarse exclusivamente
mediante algoritmos seguros de hashing.

Nunca se almacenarán contraseñas en texto plano.

La política específica de contraseñas se definirá
durante la implementación de autenticación.

### BR-USR-004 — Roles

Los roles admitidos serán:

- ADMIN
- COLLABORATOR

### BR-USR-005 — Gestión de usuarios

Solamente los administradores podrán gestionar
otros usuarios y modificar sus permisos.

### BR-USR-006 — Usuario desactivado

Un usuario desactivado no podrá autenticarse
ni continuar realizando operaciones administrativas.

### BR-USR-007 — Último administrador

No se permitirá desactivar ni modificar el rol
del último administrador activo.

Esta validación deberá protegerse frente a modificaciones
simultáneas.

### BR-USR-008 — Información sensible

passwordHash no deberá exponerse mediante listados,
respuestas públicas ni registros de auditoría.

### BR-USR-009 — Último acceso

lastLoginAt se actualizará después de una autenticación
satisfactoria.

Esta actualización no requerirá aprobación.

### BR-USR-010 — Concurrencia

Las modificaciones administrativas deberán incrementar
version.

La actualización de lastLoginAt no incrementará
la versión administrativa.

### BR-USR-011 — Autorización

Los permisos deberán verificarse del lado del servidor
en cada operación administrativa protegida.

No se confiará exclusivamente en los controles visuales.

### BR-USR-012 — Sesiones

La desactivación de un usuario deberá impedir
la utilización posterior de sus sesiones existentes.

Los cambios de permisos deberán reflejarse en las
operaciones protegidas siguientes.

## 10. Matriz de permisos

| Operación | ADMIN | COLLABORATOR |
|---|---|---|
| Consultar catálogo administrativo | Sí | Sí |
| Crear productos directamente | Sí | No |
| Proponer altas de productos | Sí | Sí |
| Modificar productos directamente | Sí | No |
| Proponer modificaciones | Sí | Sí |
| Desactivar productos directamente | Sí | No |
| Solicitar bajas de productos | Sí | Sí |
| Gestionar categorías directamente | Sí | No |
| Incorporar multimedia directamente | Sí | No |
| Proponer incorporación multimedia | Sí | Sí |
| Gestionar compatibilidades directamente | Sí | No |
| Proponer compatibilidades | Sí | Sí |
| Gestionar usuarios | Sí | No |
| Cambiar roles | Sí | No |
| Aprobar solicitudes | Sí | No |
| Rechazar solicitudes | Sí | No |
| Consultar auditoría general | Sí | No |
| Consultar historial aprobado de categorías | Sí | Sí |
| Consultar historial aprobado de productos | Sí | Sí |
| Consultar historial aprobado de multimedia | Sí | Sí |
| Consultar historial aprobado de asociaciones multimedia | Sí | Sí |
| Consultar historial aprobado de compatibilidades | Sí | Sí |
| Consultar solicitudes propias del catálogo | Sí | Sí |
| Consultar solicitudes pendientes de otros usuarios | Sí | No |
| Consultar solicitudes rechazadas de otros usuarios | Sí | No |
| Consultar auditorías de administración de usuarios | Sí | No |
| Modificar registros históricos resueltos | No | No |
| Eliminar registros históricos | No | No |

Las propuestas de operaciones no deberán interpretarse
como modificaciones autorizadas.

Los permisos no definidos expresamente se denegarán
de manera predeterminada.

## 11. Reglas de AuditLog

### BR-AUD-001 — Registro obligatorio

Las operaciones administrativas comprendidas en el alcance
de auditoría deberán generar su correspondiente registro.

### BR-AUD-002 — Entidades auditables

Los valores admitidos serán:

- PRODUCT
- CATEGORY
- MEDIA
- USER

Las asociaciones multimedia y compatibilidades se auditarán
como modificaciones de PRODUCT.

### BR-AUD-003 — Acciones

Las acciones disponibles serán:

- CREATE
- UPDATE
- DELETE

DELETE representará una baja lógica para las entidades
principales.

Las reactivaciones se registrarán mediante UPDATE.

### BR-AUD-004 — Estados

Los estados disponibles serán:

- PENDING
- APPROVED
- REJECTED

### BR-AUD-005 — Autor

userId deberá identificar al usuario responsable
de la operación o solicitud.

### BR-AUD-006 — Revisor

reviewerId identificará al administrador responsable
de la resolución.

El usuario deberá poseer permisos de administración
al momento de resolver la solicitud.

### BR-AUD-007 — Solicitud pendiente

Una solicitud PENDING deberá tener:

- reviewerId igual a NULL.
- reviewedAt igual a NULL.
- Datos necesarios para evaluar la operación.

### BR-AUD-008 — Alta pendiente

Una solicitud CREATE pendiente deberá tener entityId
igual a NULL.

El identificador se asignará cuando la entidad sea creada
mediante la aprobación correspondiente.

### BR-AUD-009 — Referencia lógica

Para operaciones UPDATE y DELETE, entityId deberá
identificar una entidad existente.

La integridad de esta referencia será responsabilidad
de Business.

### BR-AUD-010 — Datos anteriores

previousData deberá representar los datos relevantes
existentes antes de la operación.

En una operación CREATE deberá ser NULL.

### BR-AUD-011 — Datos nuevos

newData deberá representar los datos propuestos
o aplicados mediante la operación.

Para una baja lógica deberá reflejar el nuevo estado
de la entidad.

### BR-AUD-012 — Información sensible

Los datos de auditoría no deberán contener:

- Contraseñas.
- Hashes de contraseñas.
- Tokens de sesión.
- Credenciales de conexión.
- Secretos de autenticación.

### BR-AUD-013 — Operación administrativa directa

Cuando un administrador ejecute una operación directa:

- status será APPROVED.
- userId identificará al administrador.
- reviewerId identificará al mismo administrador.
- reviewedAt registrará la fecha de resolución.

### BR-AUD-014 — Operación de colaborador

Cuando un colaborador proponga una operación:

- status será PENDING.
- userId identificará al colaborador.
- reviewerId será NULL.
- reviewedAt será NULL.

Los datos publicados no deberán modificarse hasta
la aprobación.

### BR-AUD-015 — Aprobación

Solamente un administrador autorizado podrá aprobar
una solicitud PENDING.

La aprobación deberá validar nuevamente la información,
los permisos y las restricciones vigentes.

La modificación efectiva y la resolución de auditoría
deberán confirmarse en una misma transacción.

### BR-AUD-016 — Rechazo

Solamente un administrador autorizado podrá rechazar
una solicitud PENDING.

El rechazo deberá incluir un comentario explicativo.

La entidad publicada no deberá modificarse.

### BR-AUD-017 — Resolución única

Una solicitud solamente podrá resolverse una vez.

Las transiciones permitidas serán:

- PENDING a APPROVED.
- PENDING a REJECTED.

### BR-AUD-018 — Inmutabilidad histórica

Los registros resueltos no deberán modificarse ni eliminarse
mediante operaciones administrativas ordinarias.

Las correcciones posteriores generarán nuevos registros.

### BR-AUD-019 — Versiones

baseVersion deberá representar la versión vigente
al momento de preparar una solicitud UPDATE o DELETE.

En operaciones CREATE será NULL.

### BR-AUD-020 — Conflicto de versiones

Una solicitud desactualizada no deberá aprobarse
automáticamente.

Permanecerá pendiente hasta que sea revisada o rechazada.

Una propuesta corregida deberá preservar la trazabilidad
de la solicitud anterior.

### BR-AUD-021 — Operaciones sobre múltiples entidades

Cuando una operación afecte múltiples productos,
las versiones adicionales deberán registrarse
dentro de los datos JSON correspondientes.

Todas las versiones requeridas deberán verificarse
antes de confirmar los cambios.

### BR-AUD-022 — Auditoría general

La consulta integral de los registros de auditoría estará
reservada a los administradores activos y autorizados.

El permiso correspondiente será AUDIT_READ_ALL.

### BR-AUD-023 — Auditoría compartida del catálogo

Los administradores y colaboradores activos podrán consultar
el historial de modificaciones aprobadas del catálogo.

El permiso correspondiente será AUDIT_READ_CATALOG.

Los registros accesibles deberán cumplir las siguientes
condiciones:

- status igual a APPROVED.
- entityType igual a CATEGORY, PRODUCT o MEDIA.

Las modificaciones de asociaciones multimedia y
compatibilidades estarán comprendidas dentro del historial
de PRODUCT.

La consulta permitirá identificar los datos anteriores,
los datos nuevos, el autor, el revisor y las fechas
correspondientes.

El acceso al historial no otorgará permisos para modificar,
eliminar, aprobar ni rechazar registros.

### BR-AUD-024 — Consulta de solicitudes propias

Los administradores y colaboradores activos podrán consultar
sus propias solicitudes relacionadas con el catálogo.

El permiso correspondiente será AUDIT_READ_OWN.

Los registros deberán corresponder al identificador
del usuario autenticado y a una entidad del catálogo.

Se permitirá consultar solicitudes PENDING, APPROVED
y REJECTED, incluyendo los comentarios de resolución.

### BR-AUD-025 — Restricciones de acceso del colaborador

Los colaboradores no podrán consultar:

- Solicitudes pendientes de otros usuarios.
- Solicitudes rechazadas de otros usuarios.
- Auditorías correspondientes a la administración de usuarios.

Las restricciones deberán aplicarse tanto en los listados
como en las consultas individuales.

Los filtros proporcionados por el usuario no podrán ampliar
el alcance autorizado por Business.

### BR-AUD-026 — Protección de información histórica

Los datos históricos deberán exponerse mediante contratos
de salida controlados por la aplicación.

No deberán exponerse credenciales, hashes, tokens,
secretos de autenticación ni rutas internas de almacenamiento.

La identificación del autor y del revisor deberá limitarse
a la información necesaria para la trazabilidad.

No se expondrán datos personales innecesarios ni archivos
pendientes de aprobación pertenecientes a otros usuarios.

### BR-AUD-027 — Utilización del historial de modificaciones

El historial aprobado permitirá consultar los antecedentes
de modificación de las entidades del catálogo como referencia
para futuras operaciones.

Las correcciones o eventuales restauraciones de información
deberán generar nuevas operaciones sujetas a las reglas
vigentes de autorización, concurrencia y auditoría.

No se modificará el historial previamente registrado.

### BR-AUD-028 — Construcción de snapshots internos

Los estados históricos se construirán mediante selección explícita
de atributos autorizados por entidad, sin copiar objetos completos
de persistencia ni cuerpos de solicitudes HTTP.

Los valores deberán ser serializables como JSON. Los tamaños de
archivo BigInt se representarán mediante cadenas decimales sin
pérdida de precisión. La ausencia de snapshot se persistirá como
NULL de SQL. Se aplicarán controles complementarios de estructuras
JSON y campos sensibles, sin sustituir las validaciones específicas.

Los snapshots de Media conservarán storageKey para uso interno.
Los de User podrán conservar el correo electrónico como dato
administrativo, accesible únicamente por administradores autorizados.
Se excluirán contraseñas, hashes, tokens y credenciales conforme
a BR-AUD-012. Los contratos de salida excluirán las referencias
internas de almacenamiento conforme a BR-AUD-026.

### BR-AUD-029 — Identificación de operaciones sobre asociaciones

Las operaciones de ProductMedia y ProductCompatibility se registrarán
como UPDATE de PRODUCT. Los datos JSON deberán identificar scope
(PRODUCT_MEDIA o PRODUCT_COMPATIBILITY), operation y las asociaciones
anteriores y resultantes, así como las versiones afectadas.

Las vinculaciones y desvinculaciones se identificarán expresamente
mediante ATTACH y DETACH; las modificaciones de asociaciones multimedia
mediante UPDATE. La referencia principal de una compatibilidad será
el identificador de la máquina y deberán conservarse también el
identificador y la versión del componente afectado.

La estructura específica deberá validarse en cada ABML y durante
la resolución de propuestas. El registro común no sustituye estas
validaciones ni garantiza por sí solo la identificación persistente.

### BR-AUD-030 — Conservación del historial multimedia

Los registros resueltos conservarán permanentemente sus metadatos
y referencias históricas dentro de las operaciones ordinarias,
incluso cuando los archivos físicos hayan sido eliminados conforme
a BR-MED-014 y BR-MED-016.

La consulta de archivos históricos deberá utilizar mecanismos
controlados por el servidor, verificar permisos y disponibilidad,
y no exponer storageKey directamente al navegador.

### BR-AUD-031 — Coherencia del registro inicial

Las operaciones directas requerirán el permiso de gestión específico
del alcance y se registrarán inicialmente como APPROVED. Las propuestas
requerirán el permiso correspondiente y se registrarán como PENDING.
Category y User no admitirán propuestas pendientes.

CREATE requerirá newData no nulo, previousData y baseVersion iguales a NULL,
y entityId asignado exclusivamente cuando el alta se haya confirmado.
UPDATE y DELETE requerirán entityId, previousData, newData y baseVersion
válidos. Business deberá verificar que estos valores representen
la operación efectiva o propuesta.

El autor deberá obtenerse del contexto autenticado y autorizado
por el servidor, nunca de datos proporcionados por el navegador.

## 12. Política de publicación

| Operación pendiente | Comportamiento público |
|---|---|
| Alta de producto | No visible |
| Modificación de producto activo | Conserva la versión aprobada |
| Baja de producto activo | Conserva la versión aprobada |
| Reactivación de producto | Permanece oculto |
| Incorporación multimedia | Conserva los recursos aprobados |
| Modificación de compatibilidades | Conserva las relaciones aprobadas |

### 12.1. Operación aprobada

Se aplicarán los cambios autorizados.

La visibilidad resultante dependerá de los estados
y restricciones correspondientes.

### 12.2. Operación rechazada

No se aplicarán los cambios propuestos.

Se conservará la versión anteriormente aprobada.

## 13. Gestión de transacciones

### BR-TRX-001 — Atomicidad

Las operaciones relacionadas deberán confirmarse
de manera atómica.

### BR-TRX-002 — Auditoría obligatoria

No deberá confirmarse una modificación administrativa
si falla el registro de auditoría correspondiente.

### BR-TRX-003 — Aprobaciones

La aplicación de una propuesta, el incremento de versiones
y la resolución de AuditLog deberán formar parte
de una misma transacción.

### BR-TRX-004 — Rollback

Ante cualquier error deberá revertirse completamente
la transacción de base de datos.

### BR-TRX-005 — Duración

Las transacciones deberán mantenerse durante el tiempo
estrictamente necesario.

No deberán incluir operaciones externas prolongadas
ni esperar interacciones del usuario.

### BR-TRX-006 — Archivos físicos

Las operaciones físicas sobre archivos deberán gestionarse
mediante procedimientos complementarios.

No se considerarán automáticamente reversibles
mediante un rollback de MariaDB.

### BR-TRX-007 — Cliente transaccional compartido

Las operaciones relacionadas utilizarán el mismo cliente transaccional.
Los componentes comunes de registro de auditoría recibirán dicho cliente
y no abrirán transacciones independientes.

Los errores deberán propagarse al responsable de la transacción para
permitir el rollback. Las excepciones controladas no deberán ocultarse
ni convertirse en confirmaciones parciales.

## 14. Control de concurrencia

### BR-OCC-001 — Estrategia

Se implementará Optimistic Concurrency Control.

### BR-OCC-002 — Entidades versionadas

Las entidades versionadas serán:

- Category.
- Product.
- Media.
- User.

### BR-OCC-003 — Versión inicial

Cada entidad nueva comenzará con version igual a 1.

### BR-OCC-004 — Actualización condicional

Las modificaciones deberán ejecutarse verificando
simultáneamente el identificador y la versión esperada.

### BR-OCC-005 — Incremento de versión

Cada modificación efectiva deberá incrementar version
de manera atómica.

### BR-OCC-006 — Conflicto

Si la versión esperada no coincide con la vigente,
la operación deberá interrumpirse.

No se sobrescribirán datos modificados posteriormente
por otro usuario.

### BR-OCC-007 — Aprobación simultánea

La resolución de una solicitud deberá verificar
que su estado continúe siendo PENDING.

Si otro administrador ya resolvió la solicitud,
la segunda operación deberá rechazarse.

### BR-OCC-008 — Asociaciones

Las modificaciones de ProductMedia y ProductCompatibility
deberán actualizar las versiones de los productos afectados.

### BR-OCC-009 — Reglas globales

Las restricciones que involucren múltiples registros
deberán protegerse mediante mecanismos transaccionales
complementarios.

Se incluyen especialmente:

- Conservación del último administrador activo.
- Unicidad de la imagen principal.
- Consistencia de las compatibilidades.
- Cambios de clasificación comercial.

### BR-OCC-010 — Bloqueos puntuales

Podrán utilizarse bloqueos específicos o niveles
de aislamiento adecuados cuando el control optimista
individual no sea suficiente.

### BR-OCC-011 — Solicitudes desactualizadas

No se actualizará automáticamente baseVersion
para forzar la aprobación de una propuesta.

Los cambios deberán revisarse sobre los datos vigentes.

### BR-OCC-012 — Rango de versiones

Las versiones esperadas deberán ser enteros positivos comprendidos
entre 1 y 4294967295, de acuerdo con el tipo UnsignedInt del DER.
No se permitirá incrementar una versión que haya alcanzado su límite.

La escritura condicional deberá afectar exactamente un registro.
La ausencia de filas modificadas se tratará como conflicto en una
operación sobre una entidad previamente identificada. Business deberá
distinguir los registros inexistentes cuando corresponda.

## 15. Casos mínimos de prueba

| Identificador | Caso | Resultado esperado |
|---|---|---|
| TC-001 | Categoría con slug duplicado | Rechazo |
| TC-002 | Categoría con nombre duplicado dentro del mismo tipo | Rechazo |
| TC-003 | Cambio de tipo de categoría con productos | Rechazo |
| TC-004 | Producto sin categoría | Rechazo |
| TC-005 | Producto con slug duplicado | Rechazo |
| TC-006 | Desactivación de categoría | Productos ocultos |
| TC-007 | Reactivación de categoría | Productos activos visibles |
| TC-008 | Asociación multimedia duplicada | Rechazo |
| TC-009 | PDF como imagen principal | Rechazo |
| TC-010 | Dos imágenes principales simultáneas | Nunca permitido |
| TC-011 | Compatibilidad entre dos máquinas | Rechazo |
| TC-012 | Compatibilidad de producto consigo mismo | Rechazo |
| TC-013 | Compatibilidad duplicada | Rechazo |
| TC-014 | Desactivar producto compatible | Asociación conservada |
| TC-015 | Correo electrónico duplicado | Rechazo |
| TC-016 | Autenticación de usuario inactivo | Rechazo |
| TC-017 | Desactivación del último administrador | Rechazo |
| TC-018 | Cambio de rol del último administrador | Rechazo |
| TC-019 | Aprobación realizada por colaborador | Rechazo |
| TC-020 | Alta de producto pendiente | No visible públicamente |
| TC-021 | Modificación pendiente | Versión anterior visible |
| TC-022 | Modificación aprobada | Nueva versión aplicada |
| TC-023 | Modificación rechazada | Versión anterior conservada |
| TC-024 | Rechazo sin comentario | Rechazo de la operación |
| TC-025 | Aprobación simultánea | Una única resolución |
| TC-026 | Actualización con versión desactualizada | Conflicto |
| TC-027 | Error al registrar auditoría | Rollback |
| TC-028 | Eliminación física de entidad referenciada | RESTRICT |
| TC-029 | Exposición de passwordHash | Impedida |
| TC-030 | Acceso público a archivo pendiente | Impedido |
| TC-031 | Operación administrativa de usuario desactivado | Rechazo |
| TC-032 | Compatibilidad con categoría inactiva | No visible |
| TC-033 | Desactivación simultánea de administradores | Al menos uno activo |
| TC-034 | Aprobación de alta pendiente | EntityId asignado |
| TC-035 | Modificación de asociaciones | Versiones incrementadas |
| TC-036 | Modificación de auditoría resuelta | Rechazo |
| TC-037 | Inicio de sesión satisfactorio | LastLoginAt actualizado |
| TC-038 | Acceso directo a ruta de almacenamiento no autorizada | Rechazo |
| TC-039 | Actualización de archivo multimedia pendiente | Versión publicada intacta |
| TC-040 | Error durante aprobación con múltiples productos | Rollback completo |
| TC-041 | Colaborador consulta historial aprobado de categorías | Permitido |
| TC-042 | Colaborador consulta historial aprobado de productos | Permitido |
| TC-043 | Colaborador consulta historial aprobado de multimedia | Permitido |
| TC-044 | Colaborador consulta historial aprobado de asociaciones y compatibilidades | Permitido |
| TC-045 | Colaborador consulta solicitudes propias del catálogo en cualquier estado | Permitido |
| TC-046 | Colaborador consulta solicitud pendiente de otro usuario | Acceso impedido |
| TC-047 | Colaborador consulta solicitud rechazada de otro usuario | Acceso impedido |
| TC-048 | Colaborador consulta auditorías de administración de usuarios | Acceso impedido |
| TC-049 | Colaborador intenta ampliar su acceso mediante filtros de auditoría | Acceso no ampliado |
| TC-050 | Colaborador consulta individualmente una auditoría no autorizada | Acceso impedido |
| TC-051 | Exposición de rutas internas o credenciales en historial del catálogo | Impedida |
| TC-052 | Usuario desactivado consulta historial administrativo | Acceso impedido |
| TC-053 | Administrador consulta auditoría general | Permitido |
| TC-054 | Colaborador intenta modificar o eliminar un registro histórico | Rechazo |
| TC-055 | Corrección de información basada en una versión histórica | Nueva operación auditada |
| TC-056 | Modificación de metadatos sin reemplazo físico | Mismo storageKey y ningún archivo adicional |
| TC-057 | Reemplazo aprobado de archivo local | Nueva referencia sin sobrescribir la anterior |
| TC-058 | Sexto reemplazo de archivo local | Vigente y cinco anteriores conservados; excedentes elegibles para limpieza |
| TC-059 | Cambios sucesivos de metadatos | No consumen cupos de retención física |
| TC-060 | Archivo excedente utilizado por otro recurso o propuesta pendiente | Eliminación impedida |
| TC-061 | Limpieza de archivo histórico sin otras referencias protegidas | Historial de auditoría intacto |
| TC-062 | Recuperación manual de archivo histórico disponible | Nueva operación autorizada, auditada y versionada |
| TC-063 | Solicitud de recuperación de archivo ya eliminado | Se informa indisponibilidad y se conserva el historial |
| TC-064 | Recurso histórico consultado sin autorización | Acceso impedido |
| TC-065 | Snapshot interno de Media y contrato de salida | Referencia conservada internamente y no expuesta al navegador |
| TC-066 | Snapshot de User con atributos sensibles adicionales | Atributos sensibles excluidos |
| TC-067 | Serialización de tamaño BigInt | Cadena decimal sin pérdida de precisión |
| TC-068 | Asociación multimedia o compatibilidad auditada | Alcance, operación, referencias y versiones identificables |
| TC-069 | Registro inicial de auditoría con permiso insuficiente | Rechazo antes de persistencia |
| TC-070 | Incremento de versión en su límite máximo | Rechazo sin modificación |
| TC-071 | Error de auditoría dentro de la transacción de negocio | Rollback de todos los cambios relacionados |
| TC-072 | Nueva carga con contenido idéntico | Se trata como nuevo archivo sin deduplicación |

Los casos de prueba constituyen criterios iniciales
de aceptación.

Su incorporación en este documento no implica que
hayan sido implementados ni ejecutados.

## 16. Consideraciones pendientes de implementación

- Selección del algoritmo de hashing de contraseñas.
- Política de complejidad y longitud de contraseñas.
- Gestión de sesiones.
- Límites de tamaño de archivos multimedia.
- Formatos de imágenes permitidos.
- Optimización y compresión de archivos.
- Persistencia del almacenamiento durante despliegues.
- Implementación de recuperación manual y limpieza de archivos conforme a la retención definida.
- Validaciones de URLs externas.
- Estrategia de bloqueos e aislamiento transaccional.
- Validación específica del formato JSON de propuestas y asociaciones durante sus ABML.
- Consulta autorizada de auditoría y sanitización de contratos de salida.
- Implementación de rutas controladas de acceso a archivos históricos.
- Tratamiento seguro de propuestas desactualizadas.
- Inicialización segura del primer administrador.

## 17. Historial de revisiones

| Revisión | Fecha | Descripción |
|---|---|---|
| 1.0 | 08/12/2026 | Consolidación de reglas funcionales, permisos, auditoría, transacciones, concurrencia y criterios de aceptación. |
| 1.1 | 09/12/2026 | Incorporación de auditoría compartida del catálogo, restricciones de acceso por rol, protección de información histórica y ampliación de criterios de aceptación. |
| 1.2 | 10/12/2026 | Política de retención multimedia, recuperación manual, snapshots internos, identificación de asociaciones, coherencia del registro transaccional y ampliación de criterios de aceptación. |
