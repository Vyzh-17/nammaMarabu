require('dotenv').config();
const { isSupabaseConfigured, supabaseAdmin } = require('../config/supabase');
const { isRazorpayConfigured } = require('../services/razorpayService');

async function verifySetup() {
  console.log('--- ArtisanConnect Environment Check ---');
  console.log('Supabase Configured:', isSupabaseConfigured());
  console.log('Razorpay Configured:', isRazorpayConfigured());

  if (!isSupabaseConfigured()) {
    console.log('Action required: Fill SUPABASE_URL, SUPABASE_ANON_KEY, SUPABASE_SERVICE_ROLE_KEY in .env');
    return;
  }

  const { data: cats, error } = await supabaseAdmin.from('categories').select('id, name').limit(5);
  if (error) {
    console.error('Supabase query failed (did you run migrations in supabase/migrations/?):', error.message);
  } else {
    console.log('Supabase connected! Categories found:', (cats || []).length);
  }
}

verifySetup().catch(console.error);
