const express = require('express');
const { supabaseAdmin } = require('../config/supabase');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

async function getOrCreateWishlist(customerId) {
  const { data: existing } = await supabaseAdmin
    .from('wishlists')
    .select('id')
    .eq('customer_id', customerId)
    .maybeSingle();
  if (existing) return existing;

  const { data: created, error } = await supabaseAdmin
    .from('wishlists')
    .insert({ customer_id: customerId })
    .select('id')
    .single();
  if (error) throw new Error(error.message);
  return created;
}

router.get('/', requireAuth, async (req, res) => {
  try {
    const wl = await getOrCreateWishlist(req.profile.id);
    const { data, error } = await supabaseAdmin
      .from('wishlist_items')
      .select(`
        id, product_id, created_at,
        products(
          id, translated_name, price, stock_quantity, is_available, average_rating,
          product_images(image_url, is_primary),
          artisan_profiles(id, verification_status, profiles(full_name))
        )
      `)
      .eq('wishlist_id', wl.id)
      .order('created_at', { ascending: false });
    if (error) return res.status(500).json({ error: error.message });
    res.json({ items: data || [] });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/toggle', requireAuth, async (req, res) => {
  try {
    const { productId } = req.body;
    if (!productId) return res.status(400).json({ error: 'productId is required.' });

    const wl = await getOrCreateWishlist(req.profile.id);
    const { data: existing } = await supabaseAdmin
      .from('wishlist_items')
      .select('id')
      .eq('wishlist_id', wl.id)
      .eq('product_id', productId)
      .maybeSingle();

    if (existing) {
      await supabaseAdmin.from('wishlist_items').delete().eq('id', existing.id);
      return res.json({ saved: false });
    }

    await supabaseAdmin.from('wishlist_items').insert({ wishlist_id: wl.id, product_id: productId });
    res.status(201).json({ saved: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
