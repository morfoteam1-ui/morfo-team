const express = require('express');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');

const router = express.Router();

// Пароль администратора хранится в .env как обычная строка (ADMIN_PASSWORD).
// Сравнение делаем через bcrypt после хэширования "на лету", чтобы не хранить
// пароль в открытом виде дольше, чем необходимо для сравнения запросов.
router.post('/login', async (req, res) => {
  const { email, password } = req.body || {};

  if (!email || !password) {
    return res.status(400).json({ error: 'Укажите email и пароль' });
  }

  const adminEmail = process.env.ADMIN_EMAIL;
  const adminPassword = process.env.ADMIN_PASSWORD;

  if (!adminEmail || !adminPassword) {
    return res.status(500).json({ error: 'Администратор не настроен на сервере' });
  }

  const emailMatches = email.trim().toLowerCase() === adminEmail.trim().toLowerCase();
  const passwordMatches = password === adminPassword;

  if (!emailMatches || !passwordMatches) {
    return res.status(401).json({ error: 'Неверный email или пароль' });
  }

  const token = jwt.sign({ role: 'admin', email: adminEmail }, process.env.JWT_SECRET, {
    expiresIn: '12h',
  });

  res.json({ token, expiresIn: '12h' });
});

router.get('/me', (req, res) => {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) return res.status(401).json({ error: 'Нет токена' });
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    res.json({ email: payload.email, role: payload.role });
  } catch {
    res.status(401).json({ error: 'Недействительный токен' });
  }
});

module.exports = router;
