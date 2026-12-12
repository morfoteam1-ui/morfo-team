const express = require('express');
const multer = require('multer');
const supabase = require('../config/supabase');
const { requireAdmin } = require('../middleware/auth');

const router = express.Router();

// Расширение файла берём из проверенного типа, а не из имени, которое прислал клиент
const EXT_BY_TYPE = { 'image/png': 'png', 'image/jpeg': 'jpg', 'image/jpg': 'jpg', 'image/webp': 'webp', 'image/gif': 'gif' };

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 8 * 1024 * 1024 }, // 8MB
  fileFilter: (req, file, cb) => {
    if (!/^image\/(png|jpe?g|webp|gif)$/.test(file.mimetype)) {
      return cb(new Error('Разрешены только изображения (png, jpg, webp, gif)'));
    }
    cb(null, true);
  },
});

router.post('/', requireAdmin, upload.single('file'), async (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'Файл не передан' });

  const bucket = process.env.SUPABASE_BUCKET || 'media';
  const ext = EXT_BY_TYPE[req.file.mimetype] || 'jpg';
  const path = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;

  const { error: uploadError } = await supabase.storage.from(bucket).upload(path, req.file.buffer, {
    contentType: req.file.mimetype,
    upsert: false,
  });

  if (uploadError) return res.status(500).json({ error: uploadError.message });

  const { data } = supabase.storage.from(bucket).getPublicUrl(path);
  res.status(201).json({ url: data.publicUrl, path });
});

module.exports = router;
