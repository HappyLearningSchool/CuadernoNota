# Diagnóstico y preparación del token OMR

Auditoría del 7 de diciembre de 2026 sobre el código local en el commit 08a48b5. Se leyó la configuración efectiva y el estado de las migraciones de la conexión local. No se ejecutó ninguna migración, no se emitieron tokens y no se modificaron datos ni configuración. El estado del despliegue y de PostgreSQL en Render queda por comprobar desde el servicio autorizado.

## A. Diagnóstico

En la sesión local auditada, Laravel usó **SQLite**, no tenía caché de configuración activa y no cargó ningún valor para OMR_INSTITUTION_ID. El comando comprueba la configuración antes de consultar la base de datos. Con --days=90, que cumple el rango admitido, el mensaje reportado corresponde a un identificador ausente o inválido. En esta sesión se confirmó que estaba ausente. El comando termina con código 1 antes de intentar registrar el cliente.

Hay un segundo bloqueo independiente. En esa misma conexión local, la migración de omr_clients figura como pendiente. Con el identificador corregido, el comando intentaría acceder a esa tabla. Si realmente falta en el esquema de destino, PostgreSQL o SQLite rechazarían la operación. Un estado pendiente indica que la migración no está registrada como aplicada en esa conexión, no certifica por sí solo el estado físico de la tabla.

### Qué hace omr:token:issue

1. Lee config('omr.institution'), que proviene de OMR_INSTITUTION_ID. Valida --days como entero entre 1 y 365, inclusive. Su valor por defecto es 90.
2. Busca o crea un OmrClient por institution en omr_clients. institution es una cadena única y cada registro tiene un ID numérico.
3. Genera 32 bytes aleatorios y los convierte en 64 caracteres hexadecimales. Registra en personal_access_tokens el hash SHA-256 del secreto, el cliente mediante la relación polimórfica de Sanctum, el nombre exam-omr, la capacidad integration.omr.read y la fecha de vencimiento calculada.
4. Escribe una sola vez en stdout el formato ID|secreto. Desde la base se puede consultar el identificador, pero el secreto original no se puede recuperar del hash. Repetir el comando emite otra credencial para el mismo cliente. La emisión no revoca credenciales anteriores.

El permiso se guarda como capacidad del token, sin creación de roles ni permisos en otra tabla. El middleware exige una credencial de tipo OmrClient, vigente, emitida para la misma institución que carga el servicio y con la capacidad literal integration.omr.read. Una capacidad comodín no satisface esa comprobación. Si sanctum.expiration está configurado, también aplica ese límite global desde la creación del token. Las credenciales OMR solo sirven para las consultas autorizadas de la integración.

La conexión que emite necesita leer e insertar el cliente y crear la fila de Sanctum, con acceso a las secuencias de PostgreSQL cuando corresponda. El servicio HTTP necesita leer ambas tablas de autenticación y las tablas académicas consultadas. El rol que aplica migraciones necesita los permisos DDL correspondientes al esquema de destino. El permiso del token y los permisos SQL son controles distintos.

## B. Estado de las migraciones

| Migración | Función | Conexión local auditada | Render |
| --- | --- | --- | --- |
| 2026_06_19_130220_create_personal_access_tokens_table | Crea el almacén de credenciales Sanctum, con abilities, expires_at y la referencia polimórfica. | Ran | Por verificar |
| 2026_08_19_000001_normalize_subjects_and_teacher_assignments | Crea course_offerings y teacher_assignments. | Ran | Por verificar |
| 2026_08_20_000001_create_admin_student_workflow_tables | Crea student_enrollments. | Ran | Por verificar |
| 2026_12_07_000001_create_omr_clients_table | Crea la tabla de clientes institucionales OMR. | Pending, única pendiente en la sesión auditada | Por verificar |

La última es la única migración nueva específica de OMR y basta como cambio adicional si la instalación de destino ya tiene aplicadas las migraciones anteriores y las tablas están en el esquema correcto. No hay una migración adicional para registrar integration.omr.read. Si en Render figuran otras pendientes, revisa el conjunto antes de desplegar. El arranque estándar aplica todas las pendientes, incluidas las ajenas a OMR.

## C. Identificador institucional

El valor efectivo debe ser de tipo string y cumplir este patrón:

```text
\A[a-z][a-z0-9_-]{0,79}\z
```

Tiene de 1 a 80 caracteres ASCII. El primero es una letra minúscula. Los restantes admiten letras minúsculas, dígitos, guion y guion bajo. El comando no limpia espacios, no convierte mayúsculas y no busca el nombre ni un ID institucional en otra tabla. La variable no tiene valor por defecto. Laravel interpreta ciertos literales de entorno como tipos especiales, por lo que importa el valor efectivo que carga config().

Para recuperar el valor correcto, el responsable del servicio debe revisar OMR_INSTITUTION_ID en **Environment** del servicio de API de CuadernoNota en Render y en los grupos de variables vinculados. Si la integración se configuró antes, contrástalo en privado con las identidades existentes en omr_clients.institution de la base y esquema confirmados. El valor configurado y el de la fila deben coincidir exactamente. El código no puede determinar cuál de varias filas corresponde al servicio.

Si ninguna configuración o registro autorizado establece el identificador, el responsable de la instalación debe asignar y documentar un valor institucional estable antes de continuar. El nombre de la base, el dominio de Render y el ejemplo de la documentación no resuelven esa decisión. Cambiar un valor ya usado deja las credenciales de la institución anterior fuera del alcance autorizado.

## D. Procedimiento de producción en Render

### Verificaciones de solo lectura antes del cambio

1. En el Dashboard de Render, identifica el servicio web de la **API de CuadernoNota**. En su historial de despliegues verifica que el commit activo incluye 08a48b5 o los cambios de OMR. Confirma si usa api/Dockerfile con directorio raíz api y revisa si hay un comando Docker o un paso Pre-Deploy personalizado. [Despliegues de Render](https://render.com/docs/deploys)
2. Si el plan tiene acceso a **Shell**, entra en la instancia del despliegue correcto y trabaja desde el directorio que contiene artisan. En el Dockerfile del repositorio es /var/www/html. Si hay varias instancias, verifica que pertenecen al despliegue activo. Los servicios web gratuitos no tienen Shell ni SSH. [Shell y SSH en Render](https://render.com/docs/ssh)
3. Comprueba con la configuración **efectiva** de Laravel el motor, la base y el esquema de la conexión. PostgreSQL usa DB_CONNECTION=pgsql y admite DB_URL o DATABASE_URL. Si DB_URL está definido, tiene precedencia sobre DATABASE_URL. La URL efectiva puede aportar sus propios parámetros de conexión. DB_SEARCH_PATH tiene public como valor por defecto. Confirma el valor del servicio y conserva el modo TLS configurado, incluido DB_SSLMODE o el sslmode efectivo de la URL. El repositorio documenta Supabase como opción, pero el proveedor real debe confirmarse en la configuración del servicio.
4. Compara en privado el recurso de base de datos del proveedor, el nombre de la base y el esquema efectivo con los del entorno que emitiría. Una coincidencia de nombre de base aislada no identifica el servidor. Si comparas una conexión directa con una conexión por pooler, usa el identificador del proyecto o recurso del proveedor para confirmar que llegan a la misma instancia. No exportes las cadenas de conexión ni las pegues en el informe.

En la Shell de Render, estos dos comandos muestran rutas y estado, sin aplicar cambios:

```bash
php artisan route:list --path=integrations/omr
php artisan migrate:status --database=pgsql
```

Confirma que la aplicación usa pgsql por defecto antes de interpretar el segundo resultado como el estado que verá el emisor. Esta comprobación opcional ejecutada desde el mismo directorio imprime la validez del identificador y metadatos de base y esquema, sin imprimir la variable institucional, el DSN ni contraseñas. Conserva la salida dentro de la sesión privada.

```bash
php <<'PHP'
<?php
require 'vendor/autoload.php';
$app = require 'bootstrap/app.php';
$app->make(Illuminate\Contracts\Console\Kernel::class)->bootstrap();

$institution = config('omr.institution');
$conn = Illuminate\Support\Facades\DB::connection();

echo json_encode([
    'driver' => $conn->getDriverName(),
    'config_cached' => $app->configurationIsCached(),
    'omr_id_valid' => is_string($institution)
        && preg_match('/\A[a-z][a-z0-9_-]{0,79}\z/', $institution) === 1,
], JSON_THROW_ON_ERROR), PHP_EOL;

if ($conn->getDriverName() !== 'pgsql') {
    exit(1);
}

try {
    $pdo = $conn->getPdo();
    $result = $pdo->query(
        "select current_database() as database_name,
                current_schema() as schema_name,
                current_setting('search_path') as search_path,
                to_regclass('omr_clients')::text as omr_table,
                to_regclass('personal_access_tokens')::text as token_table"
    )->fetch(PDO::FETCH_ASSOC);

    echo json_encode($result, JSON_THROW_ON_ERROR), PHP_EOL;
} catch (Throwable $exception) {
    fwrite(STDERR, "No se pudo consultar la conexion PostgreSQL efectiva.\n");
    exit(1);
}
PHP
```

Un nombre de tabla nulo indica que la relación no es visible desde el search_path actual. Si el registro de migraciones y la visibilidad de tablas discrepan, concilia base y esquema antes de aplicar cambios. Ejecutar emisión desde la propia Shell del despliegue evita depender de la configuración local. Si el servicio carece de Shell, usa un entorno privado operado por el responsable con la misma versión de Laravel y la conexión PostgreSQL verificada contra ese recurso y esquema. Si no es posible verificar esa correspondencia, deja la emisión pendiente.

### Cambios a programar tras la auditoría

1. En **Environment** del servicio de CuadernoNota, configura OMR_INSTITUTION_ID con el valor institucional validado. Conserva la conexión de PostgreSQL confirmada. **Save only** permite guardar la variable para el siguiente despliegue. Para aplicarla, despliega una versión con OMR. Si la compilación activa todavía no contiene OMR, desplegar la compilación existente con variables nuevas no incorpora el código. [Variables de entorno en Render](https://render.com/docs/configure-environment-variables)
2. En el despliegue Docker estándar de este repositorio, api/docker/entrypoint.sh comprueba la conexión, ejecuta php artisan migrate --force y después limpia y reconstruye la caché de configuración de producción antes de iniciar el servicio. Revisa las migraciones pendientes **antes** de iniciar ese despliegue. El paso de arranque ya se encarga de aplicarlas y no necesita duplicarse con un Pre-Deploy. Si el servicio usa un arranque personalizado que omite las migraciones, el operador debe ejecutarlas en el entorno de la API verificado, con el código de la revisión correcta y después de revisar los pendientes. [Despliegues de Render](https://render.com/docs/deploys)
3. Para un arranque personalizado, si se confirma que la única migración pendiente es la de OMR y que sus dependencias ya están aplicadas, este es el comando acotado para **ejecución posterior por el operador** desde el directorio de artisan:

```bash
php artisan migrate --database=pgsql --path=database/migrations/2026_12_07_000001_create_omr_clients_table.php --force
```

4. Tras el despliegue, vuelve a comprobar migrate:status, la visibilidad de las tablas, la validez de la configuración efectiva y ambas rutas. Revisa que PHP use la caché generada por ese despliegue si el servicio opera con configuración cacheada. Una edición local del .env no controla la configuración de la instancia remota.

## E. Emisión del token

Cuando la revisión anterior confirme la institución, la base, el esquema y las migraciones, ejecuta el siguiente comando desde la Shell privada del despliegue o desde el entorno emisor verificado:

```bash
php artisan omr:token:issue --days=90
```

Ejecuta la emisión una vez. Usa una sesión privada sin grabación de salida. Transfiere el valor completo directamente al gestor de secretos del backend de exam-omr. Conserva por separado el ID numérico de la credencial para revocación. Evita ejecutar la emisión en Build, Pre-Deploy o el comando de arranque, donde la salida puede acabar en logs o repetirse con cada despliegue.

En exam-omr configura CUADERNO_API_URL con la URL HTTPS base de CuadernoNota terminada en /api y CUADERNO_OMR_TOKEN con el valor completo emitido. El cliente Laravel debe leerlos de configuración del backend y enviar el token en Authorization: Bearer. No incluyas el valor en URLs, código, chats, navegador ni logs.

## F. Validación desde exam-omr

1. Comprueba la ruta de asignaciones sin credencial mediante una solicitud HTTPS con Accept: application/json. HTTP 401 confirma que se alcanzó el control de autenticación para esa ruta. Un 404 en la ruta de asignaciones justifica comprobar el dominio, la ruta base y la versión activa. La comprobación sin credencial no demuestra que la tabla de tokens exista.
2. Con el token inyectado desde el gestor de secretos, llama desde el backend a GET /api/integrations/omr/teacher-assignments. Espera HTTP 200 con data y meta. Usa un docente de prueba autorizado y una oferta conocida si quieres verificar el contenido además de la conectividad. No imprimas el token, el encabezado Authorization ni cuerpos con datos de estudiantes en logs.
3. Toma el course_offering_id de una asignación conocida y llama a GET /api/integrations/omr/courses/{courseOfferingId}/roster. Espera HTTP 200 con data.course_offering, data.students y data.meta.total. Compara en privado con una sección de prueba. Un padrón vacío válido devuelve students: [] y total: 0. El éxito desde exam-omr con la credencial recién emitida confirma que la API desplegada puede leer esa credencial y que la institución efectiva coincide.

| Resultado | Comprobación |
| --- | --- |
| 401 con token | Verifica que el encabezado llega con el token completo, que está vigente y que se emitió en la base y esquema que lee el servicio. |
| 403 con token | Comprueba la coincidencia exacta de institution con la configuración efectiva y la capacidad explícita integration.omr.read. |
| 404 en padrón | Confirma que el ID es de course_offering y que pertenece a un registro existente en la base del despliegue. |
| 409 en padrón | Se detectaron varias matrículas activas de un estudiante seleccionado. Este resultado exige revisar el caso académico por el canal correspondiente. |
| 500 | Revisa los logs privados y verifica conexión, esquema, tablas visibles y permisos SQL. |

Referencias del repositorio: [comandos Artisan](../api/routes/console.php), [configuración OMR](../api/config/omr.php), [configuración de base](../api/config/database.php), [cliente institucional](../api/app/Infrastructure/Models/OmrClient.php), [middleware](../api/app/Infrastructure/Http/Middleware/AuthorizeOmr.php), [arranque Docker](../api/docker/entrypoint.sh) y [contrato de API](./API.md#18-integración-omr).
