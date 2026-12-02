const express = require('express');
const { supabaseAdmin } = require('../config/supabase');
const { requireAuth, optionalAuth, requireRole } = require('../middleware/auth');
const { detectLanguage, translateText } = require('../services/aiService');

const router = express.Router();

router.post('/', optionalAuth, async (req, res) => {
  try {
    const { productId = null, artisanId, customerName, customerEmail, message } = req.body;
    if (!artisanId || !customerName || !customerEmail || !message?.trim()) {
      return res.status(400).json({ error: 'Artisan ID, name, email, and message are required.' });
    }

    const { data: ap } = await supabaseAdmin
      .from('artisan_profiles')
      .select('id, profiles(preferred_language)')
      .eq('id', artisanId)
      .single();

    if (!ap) return res.status(404).json({ error: 'Artisan not found.' });

    const detected = detectLanguage(message);
    const targetLang = ap.profiles?.preferred_language || 'en';
    const tr = await translateText(message, targetLang, detected.code);

    const { data, error } = await supabaseAdmin
      .from('enquiries')
      .insert({
        product_id: productId || null,
        artisan_id: artisanId,
        customer_id: req.profile?.id || null,
        customer_name: customerName.trim(),
        customer_email: customerEmail.trim(),
        message_original: message.trim(),
        message_language: detected.code,
        message_translated: tr.translatedText || message.trim(),
        status: 'new',
      })
      .select('*')
      .single();

    if (error) return res.status(400).json({ error: error.message });
    res.status(201).json({ enquiry: data });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/mine', requireAuth, requireRole('artisan'), async (req, res) => {
  try {
    const { data, error } = await supabaseAdmin
      .from('enquiries')
      .select('*, products(id, translated_name)')
      .eq('artisan_id', req.artisanProfile.id)
      .order('created_at', { ascending: false });
    if (error) return res.status(500).json({ error: error.message });
    res.json({ enquiries: data || [] });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.patch('/:id/reply', requireAuth, requireRole('artisan'), async (req, res) => {
  try {
    const { replyText } = req.body;
    if (!replyText?.trim()) return res.status(400).json({ error: 'Reply text is required.' });
    const { data, error } = await supabaseAdmin
      .from('enquiries')
      .update({ reply_text: replyText.trim(), status: 'replied' })
      .eq('id', req.params.id)
      .eq('artisan_id', req.artisanProfile.id)
      .select('*')
      .single();
    if (error) return res.status(400).json({ error: error.message });
    res.json({ enquiry: data });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
