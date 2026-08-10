// index.js
require('dotenv').config();
const path = require('path');
const express = require('express');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const auth = require('./middlewares/auth');

const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Usuarios en memoria. Usuario demo ya cargado: demo@mail.com / 123456
const users = [
  { email: 'demo@mail.com', passwordHash: bcrypt.hashSync('123456', 10), role: 'user' },
];

// -------- POST /auth/register (opcional) --------
app.post('/auth/register', async (req, res) => {
  const { email, password } = req.body || {};

  if (!email || !password) {
    return res.status(400).json({ ok: false, mensaje: 'Email y password son requeridos' });
  }
  if (users.find((u) => u.email === email)) {
    return res.status(409).json({ ok: false, mensaje: 'Email ya registrado' });
  }

  const passwordHash = await bcrypt.hash(password, 10);
  users.push({ email, passwordHash, role: 'user' });

  return res.status(201).json({ ok: true });
});

// -------- POST /auth/login --------
app.post('/auth/login', async (req, res) => {
  const { email, password } = req.body || {};

  if (!email || !password) {
    return res.status(400).json({ ok: false, mensaje: 'Email y password son requeridos' });
  }

  const user = users.find((u) => u.email === email);
  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    return res.status(401).json({ ok: false, mensaje: 'Credenciales inválidas' });
  }

  const token = jwt.sign(
    { sub: email, email, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES || '15m' }
  );

  return res.status(200).json({ ok: true, token });
});

// -------- GET /api/perfil (ruta protegida) --------
app.get('/api/perfil', auth, (req, res) => {
  return res.status(200).json({
    ok: true,
    data: {
      email: req.user.email,
      role: req.user.role,
      exp: req.user.exp,
    },
  });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`API segura en http://localhost:${PORT}`));
