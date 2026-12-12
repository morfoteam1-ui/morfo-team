const express = require('express');
const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const rateLimit = require('../middleware/rateLimit');

const router = express.Router();

// Сравнение строк за постоянное время, чтобы по скорости ответа нельзя было угадывать пароль
function safeEqual(a, b) {
  const ha = crypto.createHash('sha256').update(String(a)).digest();
  const hb = crypto.createHash('sha256').update(String(b)).digest();
  return crypto.timingSafeEqual(ha, hb);
}

// Не больше 10 попыток входа в админку за 15 минут с одного адреса
const loginLimiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 10 });

// Пароль администратора хранится в переменной окружения ADMIN_PASSWORD.
router.post('/login', loginLimiter, async (req, res) => {
  const { email, password } = req.body || {};

  if (!email || !password) {
    return res.status(400).json({ error: 'Укажите email и пароль' });
  }

  const adminEmail = process.env.ADMIN_EMAIL;
  const adminPassword = process.env.ADMIN_PASSWORD;

  if (!adminEmail || !adminPassword) {
    return res.status(500).json({ error: 'Администратор не настроен на сервере' });
  }

  const emailMatches = String(email).trim().toLowerCase() === adminEmail.trim().toLowerCase();
  const passwordMatches = safeEqual(password, adminPassword);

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
