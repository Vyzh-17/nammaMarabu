const express = require('express');
const multer = require('multer');
const { isSupabaseConfigured, supabasePublic, supabaseAdmin } = require('../config/supabase');
const { requireAuth } = require('../middleware/auth');
const { validateGovernmentCard } = require('../services/govIdService');
const { uploadBufferToSupabase } = require('../services/storageService');

const router = express.Router();
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 5 * 1024 * 1024 } });

router.post('/register', upload.single('cardDocument'), async (req, res) => {
  try {
    if (!isSupabaseConfigured()) {
      return res.status(503).json({ error: 'Supabase is not configured in .env.' });
    }

    const {
      role = 'customer',
      fullName,
      email,
      password,
      phone = '',
      preferredLanguage = 'en',
      // Artisan fields
      craftSpecialization = '',
      yearsOfExperience = 1,
      generationsInCraft = 1,
      village = '',
      town = '',
      district = '',
      state = '',
      pincode = '',
      workshopAddress = '',
      isLocationPublic = false,
      latitude,
      longitude,
      cardScheme = 'PAHCHAN',
      cardNumber = '',
      issuingAuthority = '',
    } = req.body;

    if (!fullName || !email || !password) {
      return res.status(400).json({ error: 'Full name, email, and password are required.' });
    }
    if (String(password).length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters.' });
    }

    const safeRole = role === 'artisan' ? 'artisan' : 'customer';

    let govValidation = null;
    if (safeRole === 'artisan') {
      if (!craftSpecialization || !district || !state) {
        return res.status(400).json({
          error: 'Artisans must provide craft specialization, district, and state.',
        });
      }
      govValidation = validateGovernmentCard({ cardScheme, cardNumber, issuingAuthority });
      if (!govValidation.valid) {
        return res.status(400).json({ error: govValidation.error });
      }
    }

    // Create auth user via Supabase Auth
    const { data: created, error: createErr } = await supabaseAdmin.auth.admin.createUser({
      email: email.trim().toLowerCase(),
      password,
      email_confirm: true,
      user_metadata: {
        role: safeRole,
        full_name: fullName.trim(),
        phone: phone.trim(),
        preferred_language: preferredLanguage,
      },
    });

    if (createErr || !created?.user) {
      return res.status(400).json({ error: createErr?.message || 'Registration failed.' });
    }

    const userId = created.user.id;

    // Ensure profile row matches role & metadata
    await supabaseAdmin.from('profiles').upsert({
      id: userId,
      role: safeRole,
      full_name: fullName.trim(),
      email: email.trim().toLowerCase(),
      phone: phone.trim(),
      preferred_language: preferredLanguage,
      account_status: 'active',
    });

    let artisanProfile = null;
    if (safeRole === 'artisan') {
      let documentUrl = '';
      if (req.file) {
        const uploaded = await uploadBufferToSupabase({
          bucket: 'verification-docs',
          userId,
          fileBuffer: req.file.buffer,
          originalName: req.file.originalname,
          mimeType: req.file.mimetype,
        });
        documentUrl = uploaded.path;
      }

      const { data: ap, error: apErr } = await supabaseAdmin
        .from('artisan_profiles')
        .insert({
          user_id: userId,
          craft_specialization: craftSpecialization.trim(),
          years_of_experience: Number(yearsOfExperience) || 1,
          generations_in_craft: Number(generationsInCraft) || 1,
          village: village.trim(),
          town: town.trim(),
          district: district.trim(),
          state: state.trim(),
          pincode: pincode.trim(),
          workshop_address: workshopAddress.trim(),
          is_location_public: isLocationPublic === true || isLocationPublic === 'true',
          latitude: latitude ? Number(latitude) : 20.5937,
          longitude: longitude ? Number(longitude) : 78.9629,
          verification_status: 'pending',
        })
        .select('*')
        .single();

      if (apErr) {
        return res.status(500).json({ error: `Failed to create artisan profile: ${apErr.message}` });
      }
      artisanProfile = ap;

      await supabaseAdmin.from('artisan_verifications').insert({
        artisan_id: ap.id,
        card_scheme: govValidation.cardScheme,
        card_number_masked: govValidation.cardNumberMasked,
        card_number_hash: govValidation.cardNumberHash,
        issuing_authority: govValidation.issuingAuthority,
        document_url: documentUrl,
        status: 'pending',
      });
    }

    // Sign in to return active session tokens
    const { data: signInData, error: signInErr } = await supabasePublic.auth.signInWithPassword({
      email: email.trim().toLowerCase(),
      password,
    });

    if (signInErr) {
      return res.status(201).json({
        message: 'Account created. Please log in.',
        artisanProfile,
      });
    }

    const { data: profile } = await supabaseAdmin
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .single();

    res.status(201).json({
      session: signInData.session,
      profile,
      artisanProfile,
    });
  } catch (err) {
    res.status(500).json({ error: err.message || 'Registration failed.' });
  }
});

router.post('/login', async (req, res) => {
  try {
    if (!isSupabaseConfigured()) {
      return res.status(503).json({ error: 'Supabase is not configured in .env.' });
    }
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required.' });
    }

    const { data, error } = await supabasePublic.auth.signInWithPassword({
      email: email.trim().toLowerCase(),
      password,
    });

    if (error || !data?.session) {
      return res.status(401).json({ error: error?.message || 'Invalid credentials.' });
    }

    const { data: profile } = await supabaseAdmin
      .from('profiles')
      .select('*')
      .eq('id', data.user.id)
      .single();

    if (profile?.account_status === 'suspended') {
      return res.status(403).json({ error: 'This account has been suspended by an administrator.' });
    }

    let artisanProfile = null;
    if (profile?.role === 'artisan') {
      const { data: ap } = await supabaseAdmin
        .from('artisan_profiles')
        .select('*')
        .eq('user_id', profile.id)
        .maybeSingle();
      artisanProfile = ap || null;
    }

    res.json({
      session: data.session,
      profile,
      artisanProfile,
    });
  } catch (err) {
    res.status(500).json({ error: err.message || 'Login failed.' });
  }
});

router.post('/logout', async (_req, res) => {
  if (supabasePublic) {
    await supabasePublic.auth.signOut().catch(() => {});
  }
  res.json({ ok: true });
});

router.post('/reset-password', async (req, res) => {
  try {
    if (!isSupabaseConfigured()) {
      return res.status(503).json({ error: 'Supabase is not configured in .env.' });
    }
    const { email } = req.body;
    if (!email) return res.status(400).json({ error: 'Email is required.' });

    const redirectTo = `${process.env.CLIENT_URL || 'http://localhost:5173'}/login`;
    const { error } = await supabasePublic.auth.resetPasswordForEmail(email.trim().toLowerCase(), {
      redirectTo,
    });
    if (error) return res.status(400).json({ error: error.message });

    res.json({ message: 'Password reset instructions have been sent to your email.' });
  } catch (err) {
    res.status(500).json({ error: err.message || 'Password reset failed.' });
  }
});

router.get('/me', requireAuth, async (req, res) => {
  res.json({
    profile: req.profile,
    artisanProfile: req.artisanProfile,
  });
});

router.put('/me', requireAuth, async (req, res) => {
  try {
    const { fullName, phone, preferredLanguage, avatarUrl } = req.body;
    const updates = {};
    if (fullName !== undefined) updates.full_name = fullName.trim();
    if (phone !== undefined) updates.phone = phone.trim();
    if (preferredLanguage !== undefined) updates.preferred_language = preferredLanguage;
    if (avatarUrl !== undefined) updates.avatar_url = avatarUrl;

    const { data, error } = await supabaseAdmin
      .from('profiles')
      .update(updates)
      .eq('id', req.profile.id)
      .select('*')
      .single();

    if (error) return res.status(400).json({ error: error.message });
    res.json({ profile: data });
  } catch (err) {
    res.status(500).json({ error: err.message || 'Failed to update profile.' });
  }
});

router.post('/avatar', requireAuth, upload.single('avatar'), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: 'Avatar image is required.' });
    const uploaded = await uploadBufferToSupabase({
      bucket: 'avatars',
      userId: req.profile.id,
      fileBuffer: req.file.buffer,
      originalName: req.file.originalname,
      mimeType: req.file.mimetype,
    });

    const { data, error } = await supabaseAdmin
      .from('profiles')
      .update({ avatar_url: uploaded.url })
      .eq('id', req.profile.id)
      .select('*')
      .single();

    if (error) return res.status(400).json({ error: error.message });
    res.json({ avatarUrl: uploaded.url, profile: data });
  } catch (err) {
    res.status(500).json({ error: err.message || 'Avatar upload failed.' });
  }
});

module.exports = router;
