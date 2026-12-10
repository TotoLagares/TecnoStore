# TecnoStore

Trabajo Práctico Obligatorio de **Aplicaciones Interactivas**: tienda de hardware y periféricos de PC con catálogo público y panel de administración.

- **Backend:** API REST con Node.js, Express, MongoDB (Mongoose) y autenticación JWT.
- **Frontend:** React 18 + Vite + React Router.

La documentación completa del proyecto está en [`TecnoStore. Documentación.pdf`](./TecnoStore.%20Documentaci%C3%B3n.pdf).

---

## Requisitos previos

| Herramienta | Versión | Para qué |
|---|---|---|
| [Node.js](https://nodejs.org/) | **20.19 o superior** (recomendado 22 LTS) | Correr backend y frontend (Vite 8 no funciona con versiones anteriores) |
| npm | Viene con Node.js | Instalar dependencias |
| [MongoDB Community Server](https://www.mongodb.com/try/download/community) | 6 o superior | Base de datos, escuchando en `localhost:27017` |
| Git | Cualquiera | Clonar el repositorio |

> También se puede usar una base en MongoDB Atlas: en ese caso, poner su cadena de conexión en `MONGO_URI` (paso 2).

Para verificar las versiones:

```bash
node -v
npm -v
```

---

## Puesta en marcha (paso a paso)

### 1. Clonar el repositorio

```bash
git clone https://github.com/TotoLagares/TecnoStore.git
cd TecnoStore
```

### 2. Configurar y levantar el backend

```bash
cd backend
npm install
```

Crear el archivo `.env` a partir del ejemplo:

```bash
# macOS / Linux
cp .env.example .env

# Windows (PowerShell)
copy .env.example .env
```

Los valores por defecto de `.env.example` ya funcionan para correrlo en local. Lo único obligatorio es que **`JWT_SECRET` tenga algún valor** (el ejemplo ya trae uno) y que `MONGO_URI` apunte a un MongoDB levantado.

Cargar la base de datos con datos de prueba (usuario admin, 10 categorías, ~120 productos con fotos, información del comercio y consultas de ejemplo):

```bash
npm run seed
```

> ⚠️ El seed **borra** las colecciones existentes de la base `tecnostore` antes de cargar los datos.

Levantar el servidor:

```bash
npm run dev     # con recarga automática (nodemon)
# o
npm start       # sin recarga automática
```

La API queda en **http://localhost:4000**. Para comprobar que anda, abrir http://localhost:4000/health → debe responder `{"status":"ok"}`.

### 3. Configurar y levantar el frontend

En **otra terminal**, desde la raíz del repositorio:

```bash
cd frontend
npm install
cp .env.example .env      # en Windows: copy .env.example .env
npm run dev
```

El frontend queda en **http://localhost:5173**.

> El `.env` del frontend solo define `VITE_API_URL=http://localhost:4000/api`. Si no se crea, se usa ese mismo valor por defecto.

### 4. Ingresar al panel de administración

Ir a http://localhost:5173/login con el usuario que crea el seed:

| Email | Contraseña | Rol |
|---|---|---|
| `admin@tecnostore.com` | `Admin123` | admin |

---

## Resumen rápido

```bash
# Terminal 1 – Backend (con MongoDB ya corriendo)
cd backend
npm install
cp .env.example .env
npm run seed
npm run dev

# Terminal 2 – Frontend
cd frontend
npm install
cp .env.example .env
npm run dev
```

Abrir http://localhost:5173 y loguearse con `admin@tecnostore.com` / `Admin123`.

---

## Variables de entorno

### Backend (`backend/.env`)

| Variable | Valor por defecto | Descripción |
|---|---|---|
| `PORT` | `4000` | Puerto de la API |
| `NODE_ENV` | `development` | `development`, `production` o `test` |
| `MONGO_URI` | `mongodb://127.0.0.1:27017/tecnostore` | Conexión a MongoDB |
| `JWT_SECRET` | — (**obligatoria**) | Secreto para firmar los tokens |
| `JWT_EXPIRES_IN` | `1d` | Duración del token |
| `CORS_ORIGIN` | `http://localhost:5173` | Orígenes permitidos (separados por coma) |
| `FRONTEND_URL` | `http://localhost:5173` | Se usa para armar los links de los mails de recuperación de contraseña |
| `API_URL` | `http://localhost:PORT` | Opcional. URL pública del back para las fotos del seed |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS` | vacío | Servidor de correo (ver abajo) |
| `MAIL_FROM` | `TecnoStore <no-reply@tecnostore.com>` | Remitente de los mails |
| `BUSINESS_EMAIL` | vacío | Destinatario de avisos de nuevas consultas si el comercio no tiene email cargado |

#### Envío de mails

No hace falta configurar nada para probarlo: si `SMTP_HOST` queda vacío, el backend usa una cuenta de prueba de **Ethereal**. Los mails (recuperación de contraseña, avisos de consultas) **no llegan a una casilla real**, pero en la **consola del backend** aparece una URL para verlos en el navegador.

Para enviar mails reales con Gmail, seguir las instrucciones comentadas en `backend/.env.example` (requiere una *contraseña de aplicación* de Google).

### Frontend (`frontend/.env`)

| Variable | Valor por defecto | Descripción |
|---|---|---|
| `VITE_API_URL` | `http://localhost:4000/api` | URL base de la API |

---

## Scripts disponibles

### Backend (`cd backend`)

| Comando | Descripción |
|---|---|
| `npm run dev` | Levanta la API con nodemon |
| `npm start` | Levanta la API con node |
| `npm run seed` | Limpia la base y carga los datos de prueba |
| `npm test` | Corre los tests (ver abajo) |

### Frontend (`cd frontend`)

| Comando | Descripción |
|---|---|
| `npm run dev` | Servidor de desarrollo de Vite |
| `npm run build` | Genera el build de producción en `dist/` |
| `npm run preview` | Sirve el build generado |

---

## Tests del backend

Los tests usan el test runner nativo de Node (`node --test`) y `supertest`. **Borran las colecciones**, por eso solo corren con `NODE_ENV=test` y se niegan a usar el puerto `27017` (la base de desarrollo). Hace falta un MongoDB de prueba en otro puerto, por ejemplo el `27018`:

```bash
# Levantar una instancia de MongoDB de prueba en el puerto 27018 (macOS / Linux)
mkdir -p /tmp/mongo-test
mongod --port 27018 --dbpath /tmp/mongo-test
```

```powershell
# Windows (PowerShell)
mkdir C:\mongo-test
mongod --port 27018 --dbpath C:\mongo-test
```

Dejar esa terminal abierta mientras corren los tests.

Y desde `backend/`:

```bash
# macOS / Linux
MONGO_URI=mongodb://127.0.0.1:27018/tecnostore_test JWT_SECRET=test-secret NODE_ENV=test npm test
```

```powershell
# Windows (PowerShell)
$env:MONGO_URI="mongodb://127.0.0.1:27018/tecnostore_test"; $env:JWT_SECRET="test-secret"; $env:NODE_ENV="test"; npm test
```

---

## Probar la API sin el frontend

El archivo [`requests.http`](./requests.http) tiene una colección con todos los endpoints, lista para usar con la extensión **REST Client** de VS Code. Con el backend levantado y el seed corrido, hacer clic en *Send Request* sobre cada bloque, en orden: el login guarda el token y los requests siguientes lo reutilizan.

### Endpoints principales

Base: `http://localhost:4000/api` — 🔒 = requiere token de admin (`Authorization: Bearer <token>`).

| Recurso | Endpoints |
|---|---|
| Auth | `POST /auth/login` · `GET/PUT /auth/me` · `POST /auth/register` 🔒 · `POST /auth/forgot-password` · `POST /auth/reset-password` · `POST /auth/confirm-password-change` |
| Categorías | `GET /categories` · `GET /categories/:id` · `POST/PUT/DELETE /categories` 🔒 |
| Productos | `GET /products` · `GET /products/:id` · `GET /products/admin` 🔒 · `POST/PUT/DELETE /products` 🔒 · `PATCH /products/:id/toggle-active` 🔒 |
| Info del comercio | `GET /business-info` · `PUT /business-info` 🔒 |
| Consultas | `POST /inquiries` · `GET /inquiries` 🔒 · `GET /inquiries/:id` 🔒 · `PATCH /inquiries/:id/status` 🔒 · `DELETE /inquiries/:id` 🔒 |
| Usuarios | `GET /users` 🔒 · `DELETE /users/:id` 🔒 |
| Estadísticas | `GET /stats` 🔒 |

---

## Estructura del proyecto

```
TecnoStore/
├── backend/
│   ├── public/productos/   # Fotos de los productos del seed (servidas en /img/productos)
│   ├── seed/               # Script de carga de la base (npm run seed)
│   ├── src/
│   │   ├── config/         # Variables de entorno y conexión a MongoDB
│   │   ├── controllers/
│   │   ├── middlewares/    # Auth JWT, rol admin, manejo de errores
│   │   ├── models/         # Esquemas de Mongoose
│   │   ├── routes/
│   │   ├── services/       # Lógica de negocio y envío de mails
│   │   ├── utils/
│   │   ├── validators/     # Reglas de express-validator
│   │   ├── app.js          # Configuración de Express
│   │   └── server.js       # Punto de entrada
│   └── tests/
├── frontend/
│   └── src/
│       ├── api/            # Llamadas a la API
│       ├── components/
│       ├── context/        # Sesión y datos del comercio
│       ├── hooks/
│       ├── layouts/
│       ├── pages/          # public/, auth/ y admin/
│       └── styles/
├── requests.http           # Colección de requests (REST Client)
└── TecnoStore. Documentación.pdf
```

### Rutas del frontend

- **Públicas:** `/` (inicio), `/productos`, `/productos/:id`, `/nosotros`, `/contacto`
- **Autenticación:** `/login`, `/recuperar-contrasena`, `/restablecer-contrasena`
- **Panel admin** (requiere login): `/admin`, `/admin/productos`, `/admin/categorias`, `/admin/consultas`, `/admin/comercio`, `/admin/usuarios`, `/admin/perfil`

---

## Problemas comunes

| Problema | Solución |
|---|---|
| `[server] No se pudo conectar a la base de datos` / `ECONNREFUSED 127.0.0.1:27017` | MongoDB no está corriendo. Iniciarlo (`brew services start mongodb-community`, o el servicio de Windows "MongoDB") y revisar `MONGO_URI`. |
| El login devuelve error o "secretOrPrivateKey must have a value" | Falta `JWT_SECRET` en `backend/.env`. |
| El login dice credenciales inválidas | No se corrió `npm run seed`. |
| El frontend carga pero no muestra productos / error de CORS | El backend no está levantado, o `CORS_ORIGIN` no coincide con la URL del frontend. |
| Las fotos de los productos no se ven | El backend tiene que estar corriendo en el puerto 4000 (o volver a correr el seed con `API_URL` apuntando a la URL correcta). |
| Vite falla al arrancar con un error de sintaxis o de versión | Actualizar Node.js a 20.19 o superior. |
| El puerto 4000 o 5173 está ocupado | Cambiar `PORT` en `backend/.env` (y `VITE_API_URL` en el frontend), o cerrar el proceso que lo usa. |
