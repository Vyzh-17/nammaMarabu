const { isSupabaseConfigured, supabaseAdmin, createUserClient } = require('../config/supabase');

async function requireAuth(req, res, next) {
  try {
    if (!isSupabaseConfigured()) {
      return res.status(503).json({
        error: 'Supabase is not configured. Set SUPABASE_URL, SUPABASE_ANON_KEY, and SUPABASE_SERVICE_ROLE_KEY in .env.',
      });
    }

    const header = req.headers.authorization || '';
    const token = header.startsWith('Bearer ') ? header.slice(7).trim() : null;
    if (!token) {
      return res.status(401).json({ error: 'Authentication required. Please sign in.' });
    }

    const { data: userData, error: userErr } = await supabaseAdmin.auth.getUser(token);
    if (userErr || !userData?.user) {
      return res.status(401).json({ error: 'Invalid or expired Supabase session token.' });
    }

    const { data: profile, error: profErr } = await supabaseAdmin
      .from('profiles')
      .select('*')
      .eq('id', userData.user.id)
      .single();

    if (profErr || !profile) {
      return res.status(403).json({ error: 'User profile not initialized.' });
    }

    if (profile.account_status === 'suspended') {
      return res.status(403).json({ error: 'Your account has been suspended. Please contact support.' });
    }

    let artisanProfile = null;
    if (profile.role === 'artisan') {
      const { data: ap } = await supabaseAdmin
        .from('artisan_profiles')
        .select('*')
        .eq('user_id', profile.id)
        .maybeSingle();
      artisanProfile = ap || null;
    }

    req.token = token;
    req.user = userData.user;
    req.profile = profile;
    req.artisanProfile = artisanProfile;
    req.supabaseUser = createUserClient(token);
    next();
  } catch (err) {
    res.status(401).json({ error: err.message || 'Authentication failed.' });
  }
}

async function optionalAuth(req, _res, next) {
  try {
    if (!isSupabaseConfigured()) return next();
    const header = req.headers.authorization || '';
    const token = header.startsWith('Bearer ') ? header.slice(7).trim() : null;
    if (!token) return next();

    const { data: userData } = await supabaseAdmin.auth.getUser(token);
    if (userData?.user) {
      const { data: profile } = await supabaseAdmin
        .from('profiles')
        .select('*')
        .eq('id', userData.user.id)
        .maybeSingle();
      req.user = userData.user;
      req.profile = profile || null;
      req.token = token;
      req.supabaseUser = createUserClient(token);
    }
  } catch {
    // ignore optional auth failure
  }
  next();
}

function requireRole(...allowedRoles) {
  return (req, res, next) => {
    if (!req.profile) {
      return res.status(401).json({ error: 'Authentication required.' });
    }
    if (!allowedRoles.includes(req.profile.role)) {
      return res.status(403).json({
        error: `Access denied. Required role: ${allowedRoles.join(' or ')}.`,
      });
    }
    next();
  };
}

module.exports = {
  requireAuth,
  optionalAuth,
  requireRole,
};
