const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const supabase = require('../config/supabase');
const { requireUser } = require('../middleware/auth');
const rateLimit = require('../middleware/rateLimit');

const router = express.Router();

// Не больше 20 попыток входа или регистрации за 15 минут с одного адреса
const authLimiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 20 });

function publicUser(row) {
  return { id: row.id, name: row.name, email: row.email };
}

function signUserToken(row) {
  return jwt.sign({ role: 'user', sub: row.id, email: row.email }, process.env.JWT_SECRET, {
    expiresIn: '30d',
  });
}

router.post('/register', authLimiter, async (req, res) => {
  const { name, email, password } = req.body || {};

  if (!name || !name.trim()) return res.status(400).json({ error: 'Укажите имя' });
  if (!email || !/^\S+@\S+\.\S+$/.test(email)) return res.status(400).json({ error: 'Укажите корректный email' });
  if (!password || password.length < 6) return res.status(400).json({ error: 'Пароль должен быть не короче 6 символов' });

  const normalizedEmail = email.trim().toLowerCase();

  const { data: existing } = await supabase.from('users').select('id').eq('email', normalizedEmail).maybeSingle();
  if (existing) return res.status(409).json({ error: 'Пользователь с таким email уже зарегистрирован' });

  const passwordHash = await bcrypt.hash(password, 10);

  const { data, error } = await supabase
    .from('users')
    .insert({ name: name.trim(), email: normalizedEmail, password_hash: passwordHash })
    .select()
    .single();

  if (error) return res.status(400).json({ error: error.message });

  res.status(201).json({ token: signUserToken(data), user: publicUser(data) });
});

router.post('/login', authLimiter, async (req, res) => {
  const { email, password } = req.body || {};
  if (!email || !password) return res.status(400).json({ error: 'Укажите email и пароль' });

  const normalizedEmail = email.trim().toLowerCase();
  const { data, error } = await supabase.from('users').select('*').eq('email', normalizedEmail).maybeSingle();

  if (error || !data) return res.status(401).json({ error: 'Неверный email или пароль' });

  const ok = await bcrypt.compare(password, data.password_hash);
  if (!ok) return res.status(401).json({ error: 'Неверный email или пароль' });

  res.json({ token: signUserToken(data), user: publicUser(data) });
});

router.get('/me', requireUser, async (req, res) => {
  const { data, error } = await supabase.from('users').select('*').eq('id', req.user.sub).single();
  if (error) return res.status(404).json({ error: 'Пользователь не найден' });
  res.json(publicUser(data));
});

router.put('/me', requireUser, async (req, res) => {
  const { name, password } = req.body || {};
  const payload = { updated_at: new Date().toISOString() };

  if (name !== undefined) {
    if (!name.trim()) return res.status(400).json({ error: 'Имя не может быть пустым' });
    payload.name = name.trim();
  }
  if (password) {
    if (password.length < 6) return res.status(400).json({ error: 'Пароль должен быть не короче 6 символов' });
    payload.password_hash = await bcrypt.hash(password, 10);
  }

  const { data, error } = await supabase.from('users').update(payload).eq('id', req.user.sub).select().single();
  if (error) return res.status(400).json({ error: error.message });
  res.json(publicUser(data));
});

module.exports = router;
