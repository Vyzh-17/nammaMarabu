const express = require('express');
const multer = require('multer');
const { isSupabaseConfigured, supabaseAdmin } = require('../config/supabase');
const { requireAuth, requireRole } = require('../middleware/auth');
const { analyzeAndTranslateListing } = require('../services/aiService');
const { uploadBufferToSupabase } = require('../services/storageService');

const router = express.Router();
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 5 * 1024 * 1024 } });

// Public: Active categories
router.get('/categories', async (_req, res) => {
  try {
    if (!isSupabaseConfigured()) return res.json({ categories: [] });
    const { data, error } = await supabaseAdmin
      .from('categories')
      .select('*')
      .eq('is_active', true)
      .order('name', { ascending: true });
    if (error) return res.status(500).json({ error: error.message });
    res.json({ categories: data || [] });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Public: Marketplace search, filters & sorting
router.get('/', async (req, res) => {
  try {
    if (!isSupabaseConfigured()) return res.json({ products: [] });
    const {
      q = '',
      categoryId = '',
      minPrice = '',
      maxPrice = '',
      location = '',
      minRating = '',
      inStock = '',
      sort = 'newest',
    } = req.query;

    let query = supabaseAdmin
      .from('products')
      .select(`
        *,
        categories(id, name, slug),
        product_images(id, image_url, is_primary, display_order),
        artisan_profiles!inner(
          id, user_id, craft_specialization, village, town, district, state, verification_status, average_rating,
          profiles!inner(full_name, avatar_url, account_status)
        )
      `)
      .eq('is_published', true)
      .eq('moderation_status', 'approved')
      .eq('artisan_profiles.verification_status', 'verified')
      .eq('artisan_profiles.profiles.account_status', 'active');

    if (categoryId && categoryId !== 'all') query = query.eq('category_id', categoryId);
    if (minPrice !== '' && !Number.isNaN(Number(minPrice))) query = query.gte('price', Number(minPrice));
    if (maxPrice !== '' && !Number.isNaN(Number(maxPrice))) query = query.lte('price', Number(maxPrice));
    if (minRating !== '' && !Number.isNaN(Number(minRating))) query = query.gte('average_rating', Number(minRating));
    if (inStock === 'true') query = query.eq('is_available', true).gt('stock_quantity', 0);

    if (sort === 'price_asc') query = query.order('price', { ascending: true });
    else if (sort === 'price_desc') query = query.order('price', { ascending: false });
    else if (sort === 'rating') query = query.order('average_rating', { ascending: false });
    else query = query.order('created_at', { ascending: false });

    const { data, error } = await query;
    if (error) return res.status(500).json({ error: error.message });

    let list = data || [];
    if (q.trim()) {
      const needle = q.trim().toLowerCase();
      list = list.filter(
        (p) =>
          p.translated_name?.toLowerCase().includes(needle) ||
          p.translated_description?.toLowerCase().includes(needle) ||
          p.original_name?.toLowerCase().includes(needle) ||
          p.material?.toLowerCase().includes(needle) ||
          p.categories?.name?.toLowerCase().includes(needle) ||
          p.artisan_profiles?.profiles?.full_name?.toLowerCase().includes(needle)
      );
    }
    if (location.trim()) {
      const loc = location.trim().toLowerCase();
      list = list.filter(
        (p) =>
          p.artisan_profiles?.village?.toLowerCase().includes(loc) ||
          p.artisan_profiles?.town?.toLowerCase().includes(loc) ||
          p.artisan_profiles?.district?.toLowerCase().includes(loc) ||
          p.artisan_profiles?.state?.toLowerCase().includes(loc)
      );
    }

    res.json({ products: list });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Artisan: Own products
router.get('/mine', requireAuth, requireRole('artisan'), async (req, res) => {
  try {
    const { data, error } = await supabaseAdmin
      .from('products')
      .select('*, categories(id, name, slug), product_images(id, image_url, is_primary, display_order)')
      .eq('artisan_id', req.artisanProfile.id)
      .order('created_at', { ascending: false });

    if (error) return res.status(500).json({ error: error.message });
    res.json({ products: data || [] });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// AI Multilingual Translation Preview (Mandatory review step before publishing)
router.post('/translate-preview', requireAuth, async (req, res) => {
  try {
    const { name = '', description = '', sourceLanguage = 'auto' } = req.body;
    if (!name.trim() || !description.trim()) {
      return res.status(400).json({ error: 'Product name and description are required for translation.' });
    }

    const result = await analyzeAndTranslateListing({
      name: name.trim(),
      description: description.trim(),
      sourceLanguage,
      targetLanguages: ['en'],
    });

    res.json({
      detectedLanguage: result.sourceLanguage,
      detectedLanguageName: result.aiMetadata.detectedLanguageName,
      confidence: result.aiMetadata.confidence,
      translatedName: result.translations.en?.name || name.trim(),
      translatedDescription: result.translations.en?.description || description.trim(),
      suggestedCategory: result.aiMetadata.suggestedCategory,
      provider: result.translations.en?.provider || 'artisanconnect-nlp',
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Verified Artisan: Create product
router.post('/', requireAuth, requireRole('artisan'), async (req, res) => {
  try {
    if (req.artisanProfile.verification_status !== 'verified') {
      return res.status(403).json({
        error: 'Only verified artisans can publish products for sale. Your verification status is: ' + req.artisanProfile.verification_status,
      });
    }

    const {
      categoryId,
      originalLanguage = 'en',
      originalName,
      originalDescription,
      translatedName,
      translatedDescription,
      translationReviewed = false,
      translationProvider = 'artisanconnect-nlp',
      price,
      stockQuantity = 1,
      dimensions = '',
      material = '',
      isAvailable = true,
      isPublished = false,
      imageUrls = [],
    } = req.body;

    if (!originalName || !originalDescription || price === undefined) {
      return res.status(400).json({ error: 'Original name, description, and price are required.' });
    }
    if (isPublished && !translationReviewed) {
      return res.status(400).json({
        error: 'Please review and confirm the English translation before publishing.',
      });
    }

    const { data: product, error } = await supabaseAdmin
      .from('products')
      .insert({
        artisan_id: req.artisanProfile.id,
        category_id: categoryId || null,
        original_language: originalLanguage,
        original_name: originalName.trim(),
        original_description: originalDescription.trim(),
        translated_name: (translatedName || originalName).trim(),
        translated_description: (translatedDescription || originalDescription).trim(),
        translation_reviewed: Boolean(translationReviewed),
        translation_provider: translationProvider,
        price: Number(price),
        stock_quantity: Number(stockQuantity),
        dimensions: dimensions.trim(),
        material: material.trim(),
        is_available: Boolean(isAvailable),
        is_published: Boolean(isPublished),
        moderation_status: 'approved',
      })
      .select('*')
      .single();

    if (error) return res.status(400).json({ error: error.message });

    if (Array.isArray(imageUrls) && imageUrls.length > 0) {
      await supabaseAdmin.from('product_images').insert(
        imageUrls.map((url, idx) => ({
          product_id: product.id,
          image_url: url,
          is_primary: idx === 0,
          display_order: idx,
        }))
      );
    }

    res.status(201).json({ product });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Artisan: Upload multiple product images to Supabase Storage
router.post('/:id/images', requireAuth, requireRole('artisan'), upload.array('images', 6), async (req, res) => {
  try {
    const { data: existing } = await supabaseAdmin
      .from('products')
      .select('id')
      .eq('id', req.params.id)
      .eq('artisan_id', req.artisanProfile.id)
      .single();

    if (!existing) return res.status(404).json({ error: 'Product not found.' });
    if (!req.files || req.files.length === 0) return res.status(400).json({ error: 'No image files uploaded.' });

    const uploadedRows = [];
    for (let i = 0; i < req.files.length; i += 1) {
      const f = req.files[i];
      const up = await uploadBufferToSupabase({
        bucket: 'product-images',
        userId: req.profile.id,
        fileBuffer: f.buffer,
        originalName: f.originalname,
        mimeType: f.mimetype,
      });
      uploadedRows.push({
        product_id: existing.id,
        image_url: up.url,
        is_primary: i === 0,
        display_order: i,
      });
    }

    const { data: inserted, error } = await supabaseAdmin
      .from('product_images')
      .insert(uploadedRows)
      .select('*');

    if (error) return res.status(400).json({ error: error.message });
    res.status(201).json({ images: inserted });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Artisan: Update product
router.put('/:id', requireAuth, requireRole('artisan'), async (req, res) => {
  try {
    const { data: existing } = await supabaseAdmin
      .from('products')
      .select('*')
      .eq('id', req.params.id)
      .eq('artisan_id', req.artisanProfile.id)
      .single();

    if (!existing) return res.status(404).json({ error: 'Product not found.' });

    const {
      categoryId,
      originalLanguage,
      originalName,
      originalDescription,
      translatedName,
      translatedDescription,
      translationReviewed,
      price,
      stockQuantity,
      dimensions,
      material,
      isAvailable,
      isPublished,
    } = req.body;

    if (isPublished && !(translationReviewed ?? existing.translation_reviewed)) {
      return res.status(400).json({ error: 'Review the English translation before publishing.' });
    }
    if (isPublished && req.artisanProfile.verification_status !== 'verified') {
      return res.status(403).json({ error: 'Artisan account must be verified to publish products.' });
    }

    const upd = {};
    if (categoryId !== undefined) upd.category_id = categoryId || null;
    if (originalLanguage !== undefined) upd.original_language = originalLanguage;
    if (originalName !== undefined) upd.original_name = originalName.trim();
    if (originalDescription !== undefined) upd.original_description = originalDescription.trim();
    if (translatedName !== undefined) upd.translated_name = translatedName.trim();
    if (translatedDescription !== undefined) upd.translated_description = translatedDescription.trim();
    if (translationReviewed !== undefined) upd.translation_reviewed = Boolean(translationReviewed);
    if (price !== undefined) upd.price = Number(price);
    if (stockQuantity !== undefined) upd.stock_quantity = Number(stockQuantity);
    if (dimensions !== undefined) upd.dimensions = dimensions;
    if (material !== undefined) upd.material = material;
    if (isAvailable !== undefined) upd.is_available = Boolean(isAvailable);
    if (isPublished !== undefined) upd.is_published = Boolean(isPublished);

    const { data: updated, error } = await supabaseAdmin
      .from('products')
      .update(upd)
      .eq('id', existing.id)
      .select('*')
      .single();

    if (error) return res.status(400).json({ error: error.message });
    res.json({ product: updated });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.delete('/:id', requireAuth, requireRole('artisan'), async (req, res) => {
  try {
    const { error } = await supabaseAdmin
      .from('products')
      .delete()
      .eq('id', req.params.id)
      .eq('artisan_id', req.artisanProfile.id);

    if (error) return res.status(400).json({ error: error.message });
    res.json({ deleted: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Report inappropriate product
router.post('/:id/report', requireAuth, async (req, res) => {
  try {
    const { reason } = req.body;
    if (!reason || !reason.trim()) return res.status(400).json({ error: 'Reason is required.' });
    const { data, error } = await supabaseAdmin
      .from('product_reports')
      .insert({ product_id: req.params.id, reporter_id: req.profile.id, reason: reason.trim() })
      .select('*')
      .single();
    if (error) return res.status(400).json({ error: error.message });
    res.status(201).json({ report: data });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Public: Product detail with artisan story & reviews
router.get('/:id', async (req, res) => {
  try {
    if (!isSupabaseConfigured()) return res.status(404).json({ error: 'Product not found' });
    const { data: product, error } = await supabaseAdmin
      .from('products')
      .select(`
        *,
        categories(id, name, slug),
        product_images(id, image_url, is_primary, display_order),
        artisan_profiles(
          *,
          profiles(id, full_name, avatar_url, preferred_language)
        )
      `)
      .eq('id', req.params.id)
      .single();

    if (error || !product) return res.status(404).json({ error: 'Product not found.' });

    const { data: reviews } = await supabaseAdmin
      .from('reviews')
      .select('*, profiles(full_name, avatar_url)')
      .eq('product_id', product.id)
      .eq('moderation_status', 'active')
      .order('created_at', { ascending: false });

    res.json({ product, reviews: reviews || [] });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
