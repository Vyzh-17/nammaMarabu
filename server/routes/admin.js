const express = require('express');
const { supabaseAdmin } = require('../config/supabase');
const { requireAuth, requireRole } = require('../middleware/auth');

const router = express.Router();
router.use(requireAuth, requireRole('admin'));

// Analytics Dashboard
router.get('/analytics', async (_req, res) => {
  try {
    const [
      { data: profiles },
      { data: artisans },
      { data: products },
      { data: orders },
      { data: pendingVerifs },
    ] = await Promise.all([
      supabaseAdmin.from('profiles').select('id, role, account_status, created_at'),
      supabaseAdmin.from('artisan_profiles').select('id, verification_status'),
      supabaseAdmin.from('products').select('id, is_published, moderation_status'),
      supabaseAdmin.from('orders').select('id, order_number, total_amount, payment_status, order_status, created_at').order('created_at', { ascending: false }),
      supabaseAdmin.from('artisan_verifications').select('id, status').eq('status', 'pending'),
    ]);

    const totalRevenue = (orders || [])
      .filter((o) => o.payment_status === 'paid')
      .reduce((sum, o) => sum + Number(o.total_amount), 0);

    res.json({
      analytics: {
        totalArtisans: (artisans || []).length,
        verifiedArtisans: (artisans || []).filter((a) => a.verification_status === 'verified').length,
        totalCustomers: (profiles || []).filter((p) => p.role === 'customer').length,
        totalProducts: (products || []).length,
        totalOrders: (orders || []).length,
        totalRevenue,
        pendingVerifications: (pendingVerifs || []).length,
      },
      recentOrders: (orders || []).slice(0, 8),
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Artisan Verifications Queue
router.get('/verifications', async (_req, res) => {
  try {
    const { data, error } = await supabaseAdmin
      .from('artisan_verifications')
      .select(`
        *,
        artisan_profiles!inner(
          id, user_id, craft_specialization, village, district, state, verification_status,
          profiles!inner(full_name, email, phone, account_status)
        )
      `)
      .order('created_at', { ascending: false });

    if (error) return res.status(500).json({ error: error.message });

    // Generate short-lived signed URL for private verification documents if present
    const enriched = await Promise.all(
      (data || []).map(async (row) => {
        let signedDocUrl = '';
        if (row.document_url && !row.document_url.startsWith('http')) {
          const { data: s } = await supabaseAdmin.storage
            .from('verification-docs')
            .createSignedUrl(row.document_url, 60 * 30);
          signedDocUrl = s?.signedUrl || '';
        }
        return { ...row, signed_document_url: signedDocUrl || row.document_url };
      })
    );

    res.json({ verifications: enriched });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.patch('/verifications/:artisanId', async (req, res) => {
  try {
    const { status, adminNotes = '' } = req.body;
    if (!['verified', 'rejected', 'pending'].includes(status)) {
      return res.status(400).json({ error: 'Invalid verification status.' });
    }

    await supabaseAdmin
      .from('artisan_profiles')
      .update({ verification_status: status })
      .eq('id', req.params.artisanId);

    const { data, error } = await supabaseAdmin
      .from('artisan_verifications')
      .update({
        status,
        admin_notes: adminNotes,
        reviewed_by: req.profile.id,
        reviewed_at: new Date().toISOString(),
      })
      .eq('artisan_id', req.params.artisanId)
      .select('*');

    if (error) return res.status(400).json({ error: error.message });
    res.json({ verifications: data });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// User Management
router.get('/users', async (req, res) => {
  try {
    const { q = '', role = '' } = req.query;
    let query = supabaseAdmin.from('profiles').select('*, artisan_profiles(id, verification_status, craft_specialization)').order('created_at', { ascending: false });
    if (role && role !== 'all') query = query.eq('role', role);

    const { data, error } = await query;
    if (error) return res.status(500).json({ error: error.message });

    let users = data || [];
    if (q.trim()) {
      const needle = q.trim().toLowerCase();
      users = users.filter(
        (u) => u.full_name?.toLowerCase().includes(needle) || u.email?.toLowerCase().includes(needle)
      );
    }
    res.json({ users });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.patch('/users/:userId/status', async (req, res) => {
  try {
    const { accountStatus } = req.body;
    if (!['active', 'suspended'].includes(accountStatus)) {
      return res.status(400).json({ error: 'Invalid account status.' });
    }
    const { data, error } = await supabaseAdmin
      .from('profiles')
      .update({ account_status: accountStatus })
      .eq('id', req.params.userId)
      .select('*')
      .single();
    if (error) return res.status(400).json({ error: error.message });
    res.json({ user: data });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Product Management & Moderation
router.get('/products', async (_req, res) => {
  try {
    const { data, error } = await supabaseAdmin
      .from('products')
      .select(`
        *,
        categories(name),
        product_images(image_url, is_primary),
        artisan_profiles(id, verification_status, profiles(full_name)),
        product_reports(id, reason, status)
      `)
      .order('created_at', { ascending: false });
    if (error) return res.status(500).json({ error: error.message });
    res.json({ products: data || [] });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.patch('/products/:id/moderate', async (req, res) => {
  try {
    const { moderationStatus, isPublished } = req.body;
    const upd = {};
    if (moderationStatus) upd.moderation_status = moderationStatus;
    if (isPublished !== undefined) upd.is_published = Boolean(isPublished);
    const { data, error } = await supabaseAdmin
      .from('products')
      .update(upd)
      .eq('id', req.params.id)
      .select('*')
      .single();
    if (error) return res.status(400).json({ error: error.message });
    res.json({ product: data });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.delete('/products/:id', async (req, res) => {
  try {
    const { error } = await supabaseAdmin.from('products').delete().eq('id', req.params.id);
    if (error) return res.status(400).json({ error: error.message });
    res.json({ deleted: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Order & Payment / Refund Management
router.get('/orders', async (_req, res) => {
  try {
    const { data, error } = await supabaseAdmin
      .from('orders')
      .select('*, profiles(full_name, email), order_items(*), payments(*)')
      .order('created_at', { ascending: false });
    if (error) return res.status(500).json({ error: error.message });
    res.json({ orders: data || [] });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.patch('/orders/:id', async (req, res) => {
  try {
    const { orderStatus, paymentStatus, refundStatus } = req.body;
    const upd = {};
    if (orderStatus) upd.order_status = orderStatus;
    if (paymentStatus) upd.payment_status = paymentStatus;
    if (refundStatus) upd.refund_status = refundStatus;
    const { data, error } = await supabaseAdmin
      .from('orders')
      .update(upd)
      .eq('id', req.params.id)
      .select('*')
      .single();
    if (error) return res.status(400).json({ error: error.message });
    res.json({ order: data });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Review Moderation
router.get('/reviews', async (_req, res) => {
  try {
    const { data, error } = await supabaseAdmin
      .from('reviews')
      .select('*, products(translated_name), profiles(full_name, email)')
      .order('is_reported', { ascending: false })
      .order('created_at', { ascending: false });
    if (error) return res.status(500).json({ error: error.message });
    res.json({ reviews: data || [] });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.patch('/reviews/:id/moderate', async (req, res) => {
  try {
    const { moderationStatus } = req.body;
    if (!['active', 'removed'].includes(moderationStatus)) {
      return res.status(400).json({ error: 'Invalid moderation status.' });
    }
    const { data, error } = await supabaseAdmin
      .from('reviews')
      .update({ moderation_status: moderationStatus, is_reported: false })
      .eq('id', req.params.id)
      .select('*')
      .single();
    if (error) return res.status(400).json({ error: error.message });
    res.json({ review: data });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Category Management
router.get('/categories', async (_req, res) => {
  const { data, error } = await supabaseAdmin.from('categories').select('*').order('name');
  if (error) return res.status(500).json({ error: error.message });
  res.json({ categories: data || [] });
});

router.post('/categories', async (req, res) => {
  try {
    const { name, description = '', imageUrl = '' } = req.body;
    if (!name?.trim()) return res.status(400).json({ error: 'Category name is required.' });
    const slug = name.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    const { data, error } = await supabaseAdmin
      .from('categories')
      .insert({ name: name.trim(), slug, description, image_url: imageUrl })
      .select('*')
      .single();
    if (error) return res.status(400).json({ error: error.message });
    res.status(201).json({ category: data });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.put('/categories/:id', async (req, res) => {
  try {
    const { name, description, isActive } = req.body;
    const upd = {};
    if (name !== undefined) upd.name = name.trim();
    if (description !== undefined) upd.description = description;
    if (isActive !== undefined) upd.is_active = Boolean(isActive);
    const { data, error } = await supabaseAdmin
      .from('categories')
      .update(upd)
      .eq('id', req.params.id)
      .select('*')
      .single();
    if (error) return res.status(400).json({ error: error.message });
    res.json({ category: data });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.delete('/categories/:id', async (req, res) => {
  const { error } = await supabaseAdmin.from('categories').delete().eq('id', req.params.id);
  if (error) return res.status(400).json({ error: error.message });
  res.json({ deleted: true });
});

module.exports = router;
