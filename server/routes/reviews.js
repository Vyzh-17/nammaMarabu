const express = require('express');
const multer = require('multer');
const { supabaseAdmin } = require('../config/supabase');
const { requireAuth } = require('../middleware/auth');
const { uploadBufferToSupabase } = require('../services/storageService');

const router = express.Router();
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 4 * 1024 * 1024 } });

// Customer: My written reviews
router.get('/mine', requireAuth, async (req, res) => {
  try {
    const { data, error } = await supabaseAdmin
      .from('reviews')
      .select('*, products(id, translated_name, product_images(image_url, is_primary))')
      .eq('customer_id', req.profile.id)
      .order('created_at', { ascending: false });
    if (error) return res.status(500).json({ error: error.message });
    res.json({ reviews: data || [] });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Artisan: Reviews on their products
router.get('/artisan/mine', requireAuth, async (req, res) => {
  try {
    if (!req.artisanProfile) return res.status(403).json({ error: 'Artisan profile required.' });
    const { data, error } = await supabaseAdmin
      .from('reviews')
      .select('*, products!inner(id, translated_name, artisan_id), profiles(full_name)')
      .eq('products.artisan_id', req.artisanProfile.id)
      .eq('moderation_status', 'active')
      .order('created_at', { ascending: false });
    if (error) return res.status(500).json({ error: error.message });
    res.json({ reviews: data || [] });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Create review ONLY if customer has a delivered order containing this product
router.post('/', requireAuth, upload.single('image'), async (req, res) => {
  try {
    const { productId, rating, comment } = req.body;
    const numRating = Number(rating);
    if (!productId || !numRating || numRating < 1 || numRating > 5 || !comment?.trim()) {
      return res.status(400).json({ error: 'Product ID, star rating (1-5), and comment are required.' });
    }

    // Verify delivered purchase
    const { data: eligibleOrders } = await supabaseAdmin
      .from('orders')
      .select('id, order_status, order_items!inner(product_id, item_status)')
      .eq('customer_id', req.profile.id)
      .eq('order_items.product_id', productId);

    const deliveredOrder = (eligibleOrders || []).find(
      (o) =>
        o.order_status === 'delivered' ||
        (o.order_items || []).some((i) => i.item_status === 'delivered')
    );

    if (!deliveredOrder) {
      return res.status(403).json({
        error: 'Only customers who have received this purchased product (delivered status) can submit a review.',
      });
    }

    let imageUrl = '';
    if (req.file) {
      const up = await uploadBufferToSupabase({
        bucket: 'review-images',
        userId: req.profile.id,
        fileBuffer: req.file.buffer,
        originalName: req.file.originalname,
        mimeType: req.file.mimetype,
      });
      imageUrl = up.url;
    }

    const { data: review, error } = await supabaseAdmin
      .from('reviews')
      .insert({
        product_id: productId,
        customer_id: req.profile.id,
        order_id: deliveredOrder.id,
        rating: numRating,
        comment: comment.trim(),
        image_url: imageUrl,
        is_verified_purchase: true,
      })
      .select('*, profiles(full_name, avatar_url)')
      .single();

    if (error) return res.status(400).json({ error: error.message });
    res.status(201).json({ review });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.put('/:id', requireAuth, async (req, res) => {
  try {
    const { rating, comment } = req.body;
    const upd = {};
    if (rating !== undefined) upd.rating = Number(rating);
    if (comment !== undefined) upd.comment = comment.trim();

    const { data, error } = await supabaseAdmin
      .from('reviews')
      .update(upd)
      .eq('id', req.params.id)
      .eq('customer_id', req.profile.id)
      .select('*')
      .single();

    if (error) return res.status(400).json({ error: error.message });
    res.json({ review: data });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.delete('/:id', requireAuth, async (req, res) => {
  try {
    const { error } = await supabaseAdmin
      .from('reviews')
      .delete()
      .eq('id', req.params.id)
      .eq('customer_id', req.profile.id);
    if (error) return res.status(400).json({ error: error.message });
    res.json({ deleted: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/:id/report', requireAuth, async (req, res) => {
  try {
    const { reason = 'Reported by user' } = req.body;
    const { data, error } = await supabaseAdmin
      .from('reviews')
      .update({ is_reported: true, report_reason: reason })
      .eq('id', req.params.id)
      .select('*')
      .single();
    if (error) return res.status(400).json({ error: error.message });
    res.json({ review: data });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
