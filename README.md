# In Fox Gym · API

[![CI](https://github.com/Mileniumm/infoxgym-back/actions/workflows/ci.yml/badge.svg)](https://github.com/Mileniumm/infoxgym-back/actions/workflows/ci.yml)

API del sitio de **In Fox Gym**, un gimnasio. Maneja los horarios de las clases que se muestran en la web y que se editan desde el panel de administración.

El frontend está en [infoxgym-front](https://github.com/Mileniumm/infoxgym-front).

## Tecnologías

- [NestJS](https://nestjs.com/) 11 con TypeScript
- [Supabase](https://supabase.com/) (PostgreSQL) a través de `@supabase/supabase-js`
- Supabase Auth para el login del panel
- `class-validator` para validar los datos
- `@nestjs/config` para las variables de entorno

## Endpoints

| Método | Ruta | Acceso | Qué hace |
| --- | --- | --- | --- |
| `GET` | `/schedule` | Público | Devuelve los días, cada uno con sus clases |
| `POST` | `/auth/login` | Público | Recibe email y contraseña, y devuelve el token |
| `POST` | `/schedule/:day_id` | Admin | Agrega una clase al día indicado |
| `PUT` | `/schedule/:id` | Admin | Modifica una clase |
| `DELETE` | `/schedule/:id` | Admin | Elimina una clase |

Las rutas de admin piden `Authorization: Bearer <token>`. Una clase lleva `start_time` y `end_time` (en formato `HH:MM`), `activity` y `trainer`.

## Estructura

```
src/
├── configure-app.ts        validación y CORS
├── auth/                   login y guard de administración
├── schedule/               horarios: controller, service, DTO y repositorio
└── supabase/               cliente de Supabase
test/                       tests de punta a punta, con datos en memoria
```

## Decisiones técnicas

- **El servicio no conoce Supabase.** Depende de `ScheduleRepository`, una clase abstracta. La app usa la versión de Supabase y los tests, una en memoria. Es inversión de dependencias, la D de SOLID.
- **Tener cuenta no alcanza para administrar.** El correo también tiene que estar en `ADMIN_EMAILS`.
- **Se guarda solo lo esperado.** La validación descarta los campos de más, así editar una clase no puede cambiarla de día.
- **Los errores de la base quedan en el servidor.** Afuera sale un mensaje general.

## Cómo correrlo

1. Instalar las dependencias:

   ```bash
   npm install
   ```

2. Crear el usuario del panel en Supabase, en **Authentication → Users → Add user**.

3. Copiar `.env.example` como `.env` y completarlo:

   | Variable | Qué es |
   | --- | --- |
   | `SUPABASE_URL` | Dirección del proyecto |
   | `SUPABASE_SERVICE_ROLE_KEY` | Clave del servidor. No se comparte ni se usa en el frontend |
   | `ADMIN_EMAILS` | Correos que pueden entrar al panel, separados por coma |
   | `FRONTEND_URL` | Dirección del sitio, para CORS |
   | `PORT` | Puerto, por defecto `3001` |

   El `.env` está en el `.gitignore`: las claves no se suben al repositorio.

4. Levantar la API:

   ```bash
   npm run start:dev
   ```

   Queda escuchando en `http://localhost:3001`.

```bash
npm test             # tests unitarios
npm run test:e2e     # tests de punta a punta
```

## Base de datos

Usa dos tablas de Supabase:

- `days`: los días de la semana (`id`, `name`).
- `schedules`: las clases de cada día (`id`, `day_id`, `start_time`, `end_time`, `activity`, `trainer`).
