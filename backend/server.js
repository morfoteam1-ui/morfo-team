require('dotenv').config();

const express = require('express');
const cors = require('cors');

const authRoutes = require('./src/routes/auth');
const coursesRoutes = require('./src/routes/courses');
const articlesRoutes = require('./src/routes/articles');
const slidesRoutes = require('./src/routes/slides');
const uploadRoutes = require('./src/routes/upload');
const usersRoutes = require('./src/routes/users');
const favoritesRoutes = require('./src/routes/favorites');

const app = express();

// Render стоит перед приложением как прокси: берём реальный IP посетителя из X-Forwarded-For
app.set('trust proxy', 1);

const allowedOrigins = (process.env.FRONTEND_ORIGIN || '')
  .split(',')
  .map((s) => s.trim())
  .filter(Boolean);

app.use(
  cors({
    origin(origin, callback) {
      // Разрешаем запросы без Origin (curl, Postman) и из списка разрешённых доменов
      if (!origin || allowedOrigins.length === 0 || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      callback(new Error('Not allowed by CORS'));
    },
  })
);
app.use(express.json({ limit: '2mb' }));

app.get('/', (req, res) => res.json({ status: 'ok', service: 'insight-medicine-backend' }));
app.get('/health', (req, res) => res.json({ status: 'ok' }));

app.use('/api/auth', authRoutes);
app.use('/api/courses', coursesRoutes);
app.use('/api/articles', articlesRoutes);
app.use('/api/slides', slidesRoutes);
app.use('/api/upload', uploadRoutes);
app.use('/api/users', usersRoutes);
app.use('/api/favorites', favoritesRoutes);

app.use((req, res) => res.status(404).json({ error: 'Не найдено' }));

// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  console.error(err);
  res.status(err.status || 500).json({ error: err.message || 'Внутренняя ошибка сервера' });
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log(`Insight Medicine backend running on port ${PORT}`));
