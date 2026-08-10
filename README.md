# Autenticación y Autorización con JWT en Express

Servicio REST con Node.js + Express que emite un JWT en el login, lo valida
mediante middleware y protege rutas privadas.

## Instalación

```bash
npm install
cp .env.example .env
```

## Ejecución

```bash
npm run dev     # con nodemon
# o
npm start
```

Servidor en `http://localhost:3000`. Abre `http://localhost:3000/index.html`
en el navegador para probar el flujo completo (Login → Perfil → Acceso
denegado), o usa los endpoints directamente.

## Usuario de prueba

```
email: demo@mail.com
password: 123456
```

## Endpoints

### POST /auth/register (opcional)
```bash
curl -s -X POST http://localhost:3000/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"nuevo@mail.com","password":"123456"}'
```
- `201` → `{ "ok": true }`
- `400` → falta email/password
- `409` → email ya registrado

### POST /auth/login
```bash
curl -s -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"demo@mail.com","password":"123456"}'
```
- `200` → `{ "ok": true, "token": "<JWT>" }`
- `400` → falta email/password
- `401` → credenciales inválidas

### GET /api/perfil (protegida)
```bash
curl -s http://localhost:3000/api/perfil \
  -H "Authorization: Bearer <TOKEN>"
```
- `200` → `{ "ok": true, "data": { "email", "role", "exp" } }`
- `401` → sin token / token inválido o expirado

## Estructura

```
index.js
middlewares/auth.js
public/            # frontend estático (login, perfil, 401)
.env.example
```

## Notas de seguridad
- El `JWT_SECRET` y `JWT_EXPIRES` se configuran en `.env` (no versionado).
- Los passwords se guardan hasheados con `bcryptjs`.
- El token se envía en el header `Authorization: Bearer <token>`.
