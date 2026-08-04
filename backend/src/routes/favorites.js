const express = require('express');
const supabase = require('../config/supabase');
const { requireUser } = require('../middleware/auth');

const router = express.Router();
const ALLOWED_TYPES = ['course', 'article', 'slide'];

router.get('/', requireUser, async (req, res) => {
  const { data, error } = await supabase.from('favorites').select('entity_type, entity_id').eq('user_id', req.user.sub);
  if (error) return res.status(500).json({ error: error.message });
  res.json(data);
});

router.post('/', requireUser, async (req, res) => {
  const { entity_type, entity_id } = req.body || {};
  if (!ALLOWED_TYPES.includes(entity_type) || !entity_id) {
    return res.status(400).json({ error: 'Некорректный тип или id записи' });
  }

  const { data, error } = await supabase
    .from('favorites')
    .upsert({ user_id: req.user.sub, entity_type, entity_id }, { onConflict: 'user_id,entity_type,entity_id' })
    .select()
    .single();

  if (error) return res.status(400).json({ error: error.message });
  res.status(201).json(data);
});

router.delete('/:entityType/:entityId', requireUser, async (req, res) => {
  const { entityType, entityId } = req.params;
  const { error } = await supabase
    .from('favorites')
    .delete()
    .eq('user_id', req.user.sub)
    .eq('entity_type', entityType)
    .eq('entity_id', entityId);

  if (error) return res.status(400).json({ error: error.message });
  res.status(204).send();
});

module.exports = router;
