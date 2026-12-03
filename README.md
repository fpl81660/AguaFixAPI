# AguaFix API

API de reportes de fugas con NestJS, PostgreSQL, TypeORM, S3 y Nodemailer.

## Desarrollo

Usa Node.js 22. Crea un `.env` local a partir de `.env.example` y completa las variables de PostgreSQL, correo y S3. El SDK de AWS usa la cadena de credenciales habitual. La EC2 usa su rol de IAM.

```bash
npm ci
npm test
npm run migration:run
npm run start:dev
```

Para probar las migraciones, define `TEST_DATABASE_URL` con una base PostgreSQL desechable cuyo nombre termine en `_test` y ejecuta `npm run test:migrations`.

## Rutas

| Método | Ruta | Uso |
| --- | --- | --- |
| GET | `/` | Estado público de inicio |
| GET | `/api/health` | Estado y revisión de la imagen |
| POST | `/api/auth/register` | Registro con `name`, `email` y `password` |
| POST | `/api/auth/login` | Login con `email` y `password` |
| POST | `/api/auth/logout` | Cierre de sesión |
| POST | `/api/reports` | Registro multipart de un reporte |
| GET | `/api/reports` | Consulta de reportes |
| GET | `/api/reports/:id/photos/:kind` | Descarga autenticada de la foto `report` o `repair` en producción |
| GET | `/api/users` | Listado de usuarios para personal municipal |

El alta de reportes acepta `address`, `description`, `severity`, `reporterPhone` y `photo`. Las fotos aceptadas son JPEG y PNG, de hasta 5 MiB. La severidad debe ser `baja`, `media` o `alta`.

Con `SESSION_SECRET` configurado, el login crea la cookie `aguafix_session`. Cada ciudadano ve sus reportes y el personal municipal ve todos, incluidos los registros anteriores. Usa `MUNICIPAL_USER_IDS` para identificar al personal por los UUID de sus cuentas existentes. La infraestructura de producción configura `AWS_S3_PRIVATE=true`, `PUBLIC_API_URL` y la sesión segura con HTTPS. Las notificaciones adjuntan la imagen del reporte en ese entorno.

## Despliegue

El workflow `.github/workflows/docker-publish.yaml` prueba la API y sus migraciones. En `main` también publica `aguafix-api:latest` en Docker Hub, entra por SSH a la EC2 mediante EC2 Instance Connect y comprueba que la revisión desplegada coincide con el commit. El workflow puede ejecutarse con `publish_only` para preparar la primera imagen antes de provisionar la EC2. Consulta el README de AguaFixInfra para las variables y secretos que habilitan el despliegue.
