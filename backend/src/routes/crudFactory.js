const express = require('express');
const supabase = require('../config/supabase');
const { requireAdmin } = require('../middleware/auth');

/**
 * Создаёт стандартный набор REST-роутов для таблицы Supabase:
 *   GET    /            — публичный список (только published, с фильтрами)
 *   GET    /all         — admin: весь список, включая неопубликованное
 *   GET    /:id         — публичная карточка (только опубликованная)
 *   POST   /            — admin: создать
 *   PUT    /:id         — admin: обновить
 *   DELETE /:id         — admin: удалить
 */
function createCrudRouter(table, { filterFields = [] } = {}) {
  const router = express.Router();

  router.get('/', async (req, res) => {
    let query = supabase.from(table).select('*').eq('published', true).order('sort_order', { ascending: true }).order('created_at', { ascending: false });

    for (const field of filterFields) {
      if (req.query[field]) {
        query = query.ilike(field, req.query[field]);
      }
    }

    const { data, error } = await query;
    if (error) return res.status(500).json({ error: error.message });
    res.json(data);
  });

  router.get('/all', requireAdmin, async (req, res) => {
    const { data, error } = await supabase.from(table).select('*').order('sort_order', { ascending: true }).order('created_at', { ascending: false });
    if (error) return res.status(500).json({ error: error.message });
    res.json(data);
  });

  router.get('/:id', async (req, res) => {
    const { data, error } = await supabase
      .from(table)
      .select('*')
      .eq('id', req.params.id)
      .eq('published', true)
      .single();
    if (error) return res.status(404).json({ error: 'Не найдено' });
    res.json(data);
  });

  router.post('/', requireAdmin, async (req, res) => {
    const payload = { ...req.body };
    delete payload.id;
    delete payload.created_at;
    delete payload.updated_at;

    const { data, error } = await supabase.from(table).insert(payload).select().single();
    if (error) return res.status(400).json({ error: error.message });
    res.status(201).json(data);
  });

  router.put('/:id', requireAdmin, async (req, res) => {
    const payload = { ...req.body, updated_at: new Date().toISOString() };
    delete payload.id;
    delete payload.created_at;

    const { data, error } = await supabase.from(table).update(payload).eq('id', req.params.id).select().single();
    if (error) return res.status(400).json({ error: error.message });
    res.json(data);
  });

  router.delete('/:id', requireAdmin, async (req, res) => {
    const { error } = await supabase.from(table).delete().eq('id', req.params.id);
    if (error) return res.status(400).json({ error: error.message });
    res.status(204).send();
  });

  return router;
}

module.exports = createCrudRouter;
