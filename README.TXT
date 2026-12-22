DESAFÍO MENTAL | FINAL DE PLATAFORMAS DE DESARROLLO

INICIO RÁPIDO EN WINDOWS

Si la carpeta ya contiene backend/.env, frontend/dist y .local/bin,
ejecutar INICIAR.cmd y abrir http://127.0.0.1:3001 en el navegador.
Mantener abierta la consola. Para finalizar, presionar Ctrl+C y luego
ejecutar DETENER_MYSQL.cmd para apagar la instancia privada de MySQL.

INSTALACIÓN DESDE EL ZIP

1. Extraer todo el contenido en una carpeta con permiso de escritura.
2. Instalar Node.js 24 LTS con npm. Verificar node -v y npm -v.
   El instalador utiliza Windows x64, curl.exe, tar.exe y el entorno de
   ejecución de Microsoft Visual C++ x64 requerido por MySQL.
3. Con conexión a internet, ejecutar INSTALAR.cmd. Esperar la confirmación.
   Se instalan las dependencias, se genera .env, se descarga MySQL Community
   8.4.11 desde el sitio oficial y se verifica la descarga con SHA-256.
   La instalación aplica la migración de Prisma, crea el administrador,
   carga el banco de preguntas y compila la interfaz de React.
4. Ejecutar INICIAR.cmd y abrir http://127.0.0.1:3001.

El instalador utiliza MySQL local en 127.0.0.1, puerto 3319, dentro de
.local. Dejar libres los puertos 3001 y 3319. No se registra un servicio
del sistema. Workbench es opcional. Con todo instalado se puede jugar
sin internet. Solo la importación de preguntas consulta un servicio externo.

CUENTAS

El registro público crea jugadores. Para administrar el banco, abrir
backend/.env y consultar ADMIN_EMAIL y ADMIN_PASSWORD. Los valores se
generan en la instalación. El seed conserva las cuentas existentes.
Cambiar ADMIN_PASSWORD después del alta no cambia la contraseña guardada.

Los datos de esta versión se guardan en MySQL. La base del parcial anterior
queda independiente. No borrar .local/data ni reemplazar el archivo .env
de una instalación activa. Ambos son privados. Para compartir el proyecto,
utilizar el ZIP de fuentes sin .env, .local, dist ni node_modules.

INSTALACIÓN MANUAL CON UN SERVIDOR MYSQL 8 EXISTENTE

Usar una copia limpia de las fuentes y una base vacía dedicada al proyecto.
Crear la base desafio_final y otorgar al usuario de la aplicación permisos
de lectura, escritura y migración sobre esa base. Ejecutar desde la raíz:

  cd backend
  node src/configure.js

Editar DATABASE_URL en backend/.env con usuario, contraseña, host y puerto
del servidor elegido. Formato de referencia:

  mysql://USUARIO:CLAVE@127.0.0.1:3306/desafio_final

Codificar los caracteres especiales de la contraseña para URL. Conservar
JWT_SECRET y configurar los datos del administrador antes del primer seed.

  npm ci
  npx prisma generate
  npm run migrar
  npm run seed
  cd ../frontend
  npm ci
  npm run build
  cd ../backend
  npm start

En esta modalidad se administra el servidor de MySQL por separado.
Si PowerShell bloquea npm.ps1, utilizar npm.cmd y npx.cmd.
Si la descarga portátil deja de estar disponible, utilizar la instalación manual.

DESARROLLO

Iniciar MySQL. Para la instancia portátil, desde la raíz:
  node mysql-local.mjs

En dos terminales, ejecutar npm run dev en backend y en frontend.
Abrir http://127.0.0.1:5173. El proxy de Vite reenvía /api a Express.
Si se cambia PORT, actualizar el proxy y ALLOWED_ORIGINS. COOKIE_SECURE
se deja en false para HTTP local. Para ejecutar la versión compilada
después de modificar React, repetir npm run build en frontend.

VERIFICACIÓN

Con MySQL activo y el banco inicial cargado, desde backend:
  npx prisma validate
  npx prisma migrate status
  npm test

Las pruebas de integración crean y eliminan registros temporales.
Ejecutarlas en una base de desarrollo sin jugadores concurrentes.

USO

Elegir una categoría. El modo clásico admite una cantidad de preguntas
y asigna 15 segundos a cada una. Contrarreloj dura 60 segundos en total
o hasta agotar la categoría. Responder, avanzar y consultar los resultados.
El historial incluye partidas abandonadas. El ranking considera las
completadas y se consulta por modalidad.

El panel de administración permite crear, editar, borrar e importar.
Cada pregunta exige cuatro opciones distintas, una correcta y un valor
entero de 1 a 100. Las preguntas externas quedan en borrador. Revisar,
traducir y habilitar antes de utilizarlas. Filosofía utiliza el banco local.

Fuente de importación: https://opentdb.com/
Licencia de las preguntas externas y sus adaptaciones: CC BY-SA 4.0
https://creativecommons.org/licenses/by-sa/4.0/
