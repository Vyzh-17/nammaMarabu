const express = require('express');
const { isSupabaseConfigured, supabaseAdmin } = require('../config/supabase');
const { requireAuth, requireRole } = require('../middleware/auth');

const router = express.Router();

function sanitizeArtisanForPublic(ap) {
  if (!ap) return null;
  return {
    ...ap,
    workshop_address: ap.is_location_public ? ap.workshop_address : '',
  };
}

function haversineKm(lat1, lon1, lat2, lon2) {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLon / 2) ** 2;
  return Number((R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))).toFixed(1));
}

// Public: List verified artisans
router.get('/', async (req, res) => {
  try {
    if (!isSupabaseConfigured()) return res.json({ artisans: [] });
    const { q = '', craft = '' } = req.query;

    let query = supabaseAdmin
      .from('artisan_profiles')
      .select('*, profiles!inner(id, full_name, avatar_url, preferred_language, account_status)')
      .eq('verification_status', 'verified')
      .eq('profiles.account_status', 'active')
      .order('average_rating', { ascending: false });

    if (craft && craft !== 'All') {
      query = query.ilike('craft_specialization', `%${craft}%`);
    }

    const { data, error } = await query;
    if (error) return res.status(500).json({ error: error.message });

    let list = (data || []).map(sanitizeArtisanForPublic);
    if (q.trim()) {
      const needle = q.trim().toLowerCase();
      list = list.filter(
        (a) =>
          a.profiles?.full_name?.toLowerCase().includes(needle) ||
          a.craft_specialization?.toLowerCase().includes(needle) ||
          a.village?.toLowerCase().includes(needle) ||
          a.town?.toLowerCase().includes(needle) ||
          a.district?.toLowerCase().includes(needle) ||
          a.state?.toLowerCase().includes(needle)
      );
    }

    res.json({ artisans: list });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Public: Nearby verified artisans (PostGIS RPC with clean Haversine fallback)
router.get('/nearby', async (req, res) => {
  try {
    if (!isSupabaseConfigured()) return res.json({ artisans: [] });
    const { lat, lng, radiusKm = 300, craft = '', q = '' } = req.query;

    const hasCoords = lat !== undefined && lng !== undefined && !Number.isNaN(Number(lat)) && !Number.isNaN(Number(lng));
    if (hasCoords) {
      const { data: rpcData, error: rpcErr } = await supabaseAdmin.rpc('nearby_artisans', {
        search_lat: Number(lat),
        search_lng: Number(lng),
        radius_km: Number(radiusKm),
        craft_filter: craft && craft !== 'All' ? craft : null,
      });

      if (!rpcErr && Array.isArray(rpcData)) {
        let filtered = rpcData;
        if (q.trim()) {
          const needle = q.trim().toLowerCase();
          filtered = filtered.filter(
            (a) =>
              a.full_name?.toLowerCase().includes(needle) ||
              a.craft_specialization?.toLowerCase().includes(needle) ||
              a.village?.toLowerCase().includes(needle) ||
              a.district?.toLowerCase().includes(needle) ||
              a.state?.toLowerCase().includes(needle)
          );
        }
        return res.json({ artisans: filtered, engine: 'postgis' });
      }
    }

    // Fallback query if no coords or RPC not present
    const { data, error } = await supabaseAdmin
      .from('artisan_profiles')
      .select('*, profiles!inner(id, full_name, avatar_url, preferred_language, account_status)')
      .eq('verification_status', 'verified')
      .eq('profiles.account_status', 'active');

    if (error) return res.status(500).json({ error: error.message });

    let items = (data || []).map((a) => ({
      id: a.id,
      user_id: a.user_id,
      full_name: a.profiles?.full_name,
      avatar_url: a.profiles?.avatar_url,
      preferred_language: a.profiles?.preferred_language,
      craft_specialization: a.craft_specialization,
      years_of_experience: a.years_of_experience,
      village: a.village,
      town: a.town,
      district: a.district,
      state: a.state,
      workshop_address: a.is_location_public ? a.workshop_address : '',
      is_location_public: a.is_location_public,
      visiting_hours: a.visiting_hours,
      latitude: a.latitude,
      longitude: a.longitude,
      verification_status: a.verification_status,
      average_rating: a.average_rating,
      distance_km:
        hasCoords && a.latitude && a.longitude
          ? haversineKm(Number(lat), Number(lng), a.latitude, a.longitude)
          : null,
    }));

    if (craft && craft !== 'All') {
      items = items.filter((a) => a.craft_specialization?.toLowerCase().includes(craft.toLowerCase()));
    }
    if (q.trim()) {
      const needle = q.trim().toLowerCase();
      items = items.filter(
        (a) =>
          a.full_name?.toLowerCase().includes(needle) ||
          a.craft_specialization?.toLowerCase().includes(needle) ||
          a.village?.toLowerCase().includes(needle) ||
          a.district?.toLowerCase().includes(needle) ||
          a.state?.toLowerCase().includes(needle)
      );
    }
    if (hasCoords) {
      items = items
        .filter((a) => a.distance_km !== null && a.distance_km <= Number(radiusKm))
        .sort((a, b) => a.distance_km - b.distance_km);
    }

    res.json({ artisans: items, engine: 'fallback' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Public: Artisan cultural stories feed
router.get('/stories', async (_req, res) => {
  try {
    if (!isSupabaseConfigured()) return res.json({ stories: [] });
    const { data, error } = await supabaseAdmin
      .from('artisan_profiles')
      .select('*, profiles!inner(full_name, avatar_url, preferred_language, account_status)')
      .eq('verification_status', 'verified')
      .eq('profiles.account_status', 'active')
      .order('generations_in_craft', { ascending: false });

    if (error) return res.status(500).json({ error: error.message });
    res.json({ stories: (data || []).map(sanitizeArtisanForPublic) });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Artisan: Dashboard analytics
router.get('/me/dashboard', requireAuth, requireRole('artisan'), async (req, res) => {
  try {
    const artisanId = req.artisanProfile?.id;
    if (!artisanId) return res.status(404).json({ error: 'Artisan profile not found.' });

    const [
      { data: products },
      { data: orderItems },
      { data: verification },
      { data: reviews },
    ] = await Promise.all([
      supabaseAdmin.from('products').select('id, is_published, is_available, stock_quantity').eq('artisan_id', artisanId),
      supabaseAdmin
        .from('order_items')
        .select('*, orders!inner(id, order_number, order_status, payment_status, created_at, shipping_address)')
        .eq('artisan_id', artisanId)
        .order('created_at', { ascending: false }),
      supabaseAdmin
        .from('artisan_verifications')
        .select('card_scheme, card_number_masked, issuing_authority, status, admin_notes, reviewed_at')
        .eq('artisan_id', artisanId)
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle(),
      supabaseAdmin
        .from('reviews')
        .select('*, products!inner(id, translated_name, artisan_id), profiles!inner(full_name)')
        .eq('products.artisan_id', artisanId)
        .eq('moderation_status', 'active')
        .order('created_at', { ascending: false })
        .limit(10),
    ]);

    const items = orderItems || [];
    const pendingOrders = items.filter((i) => ['pending', 'confirmed', 'processing', 'shipped'].includes(i.item_status)).length;
    const completedOrders = items.filter((i) => i.item_status === 'delivered').length;
    const totalSales = items
      .filter((i) => i.orders?.payment_status === 'paid' && i.item_status !== 'cancelled')
      .reduce((sum, i) => sum + Number(i.unit_price) * Number(i.quantity), 0);

    res.json({
      stats: {
        totalProducts: (products || []).length,
        activeListings: (products || []).filter((p) => p.is_published && p.is_available).length,
        pendingOrders,
        completedOrders,
        totalSales,
        verificationStatus: req.artisanProfile.verification_status,
        averageRating: req.artisanProfile.average_rating,
      },
      verification,
      recentOrders: items.slice(0, 10),
      reviews: reviews || [],
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Artisan: Orders containing only their products
router.get('/me/orders', requireAuth, requireRole('artisan'), async (req, res) => {
  try {
    const artisanId = req.artisanProfile?.id;
    const { data, error } = await supabaseAdmin
      .from('order_items')
      .select('*, orders!inner(id, order_number, order_status, payment_status, shipping_address, created_at)')
      .eq('artisan_id', artisanId)
      .order('created_at', { ascending: false });

    if (error) return res.status(500).json({ error: error.message });
    res.json({ orderItems: data || [] });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Artisan: Update fulfilment status of an order item
router.patch('/me/orders/:orderItemId', requireAuth, requireRole('artisan'), async (req, res) => {
  try {
    const { itemStatus, trackingNote = '' } = req.body;
    const allowed = ['confirmed', 'processing', 'shipped', 'delivered'];
    if (!allowed.includes(itemStatus)) {
      return res.status(400).json({ error: 'Invalid status. Must be confirmed, processing, shipped, or delivered.' });
    }

    const { data: item, error: findErr } = await supabaseAdmin
      .from('order_items')
      .select('*')
      .eq('id', req.params.orderItemId)
      .eq('artisan_id', req.artisanProfile.id)
      .single();

    if (findErr || !item) {
      return res.status(404).json({ error: 'Order item not found for this artisan.' });
    }

    const { data: updated, error: updErr } = await supabaseAdmin
      .from('order_items')
      .update({ item_status: itemStatus, tracking_note: trackingNote })
      .eq('id', item.id)
      .select('*')
      .single();

    if (updErr) return res.status(400).json({ error: updErr.message });

    // Sync parent order status based on all items in the order
    const { data: siblings } = await supabaseAdmin
      .from('order_items')
      .select('item_status')
      .eq('order_id', item.order_id);

    const statuses = (siblings || []).map((s) => s.item_status);
    let derivedStatus = itemStatus;
    if (statuses.every((s) => s === 'delivered')) derivedStatus = 'delivered';
    else if (statuses.some((s) => s === 'shipped')) derivedStatus = 'shipped';
    else if (statuses.some((s) => s === 'processing')) derivedStatus = 'processing';
    else if (statuses.every((s) => s === 'confirmed')) derivedStatus = 'confirmed';

    await supabaseAdmin
      .from('orders')
      .update({ order_status: derivedStatus })
      .eq('id', item.order_id);

    res.json({ orderItem: updated, orderStatus: derivedStatus });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Artisan: Update own profile, location, and craft story
router.put('/me', requireAuth, requireRole('artisan'), async (req, res) => {
  try {
    const {
      fullName,
      phone,
      preferredLanguage,
      craftSpecialization,
      yearsOfExperience,
      generationsInCraft,
      bio,
      storyHowLearned,
      storyFamilyHistory,
      storyTraditionalTechniques,
      storyCulturalSignificance,
      storyPersonalJourney,
      storyChallenges,
      village,
      town,
      district,
      state,
      pincode,
      workshopAddress,
      isLocationPublic,
      visitingHours,
      latitude,
      longitude,
    } = req.body;

    if (fullName || phone || preferredLanguage) {
      const pUpd = {};
      if (fullName) pUpd.full_name = fullName.trim();
      if (phone !== undefined) pUpd.phone = phone.trim();
      if (preferredLanguage) pUpd.preferred_language = preferredLanguage;
      await supabaseAdmin.from('profiles').update(pUpd).eq('id', req.profile.id);
    }

    const apUpd = {};
    if (craftSpecialization) apUpd.craft_specialization = craftSpecialization.trim();
    if (yearsOfExperience !== undefined) apUpd.years_of_experience = Number(yearsOfExperience);
    if (generationsInCraft !== undefined) apUpd.generations_in_craft = Number(generationsInCraft);
    if (bio !== undefined) apUpd.bio = bio;
    if (storyHowLearned !== undefined) apUpd.story_how_learned = storyHowLearned;
    if (storyFamilyHistory !== undefined) apUpd.story_family_history = storyFamilyHistory;
    if (storyTraditionalTechniques !== undefined) apUpd.story_traditional_techniques = storyTraditionalTechniques;
    if (storyCulturalSignificance !== undefined) apUpd.story_cultural_significance = storyCulturalSignificance;
    if (storyPersonalJourney !== undefined) apUpd.story_personal_journey = storyPersonalJourney;
    if (storyChallenges !== undefined) apUpd.story_challenges = storyChallenges;
    if (village !== undefined) apUpd.village = village;
    if (town !== undefined) apUpd.town = town;
    if (district !== undefined) apUpd.district = district;
    if (state !== undefined) apUpd.state = state;
    if (pincode !== undefined) apUpd.pincode = pincode;
    if (workshopAddress !== undefined) apUpd.workshop_address = workshopAddress;
    if (isLocationPublic !== undefined) apUpd.is_location_public = Boolean(isLocationPublic);
    if (visitingHours !== undefined) apUpd.visiting_hours = visitingHours;
    if (latitude !== undefined && longitude !== undefined) {
      apUpd.latitude = Number(latitude);
      apUpd.longitude = Number(longitude);
    }

    const { data, error } = await supabaseAdmin
      .from('artisan_profiles')
      .update(apUpd)
      .eq('id', req.artisanProfile.id)
      .select('*')
      .single();

    if (error) return res.status(400).json({ error: error.message });
    res.json({ artisanProfile: data });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Public: Single artisan profile, story, verification badge, and published products
router.get('/:id', async (req, res) => {
  try {
    if (!isSupabaseConfigured()) return res.status(404).json({ error: 'Not found' });
    const { data: ap, error } = await supabaseAdmin
      .from('artisan_profiles')
      .select('*, profiles!inner(id, full_name, avatar_url, preferred_language, account_status)')
      .eq('id', req.params.id)
      .single();

    if (error || !ap) return res.status(404).json({ error: 'Artisan profile not found.' });

    const [{ data: verification }, { data: products }] = await Promise.all([
      supabaseAdmin
        .from('artisan_verifications')
        .select('card_scheme, card_number_masked, issuing_authority, status, reviewed_at')
        .eq('artisan_id', ap.id)
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle(),
      supabaseAdmin
        .from('products')
        .select('*, categories(id, name, slug), product_images(id, image_url, is_primary)')
        .eq('artisan_id', ap.id)
        .eq('is_published', true)
        .eq('moderation_status', 'approved')
        .order('created_at', { ascending: false }),
    ]);

    res.json({
      artisan: sanitizeArtisanForPublic(ap),
      verification,
      products: products || [],
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
