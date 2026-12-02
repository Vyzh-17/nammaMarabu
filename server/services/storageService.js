const path = require('path');
const { supabaseAdmin, isSupabaseConfigured } = require('../config/supabase');

async function uploadBufferToSupabase({ bucket, userId, fileBuffer, originalName, mimeType }) {
  if (!isSupabaseConfigured()) {
    throw new Error('Supabase Storage is not configured.');
  }
  const ext = path.extname(originalName || '.jpg').toLowerCase() || '.jpg';
  const filePath = `${userId}/${Date.now()}-${Math.round(Math.random() * 1e6)}${ext}`;

  const { error } = await supabaseAdmin.storage
    .from(bucket)
    .upload(filePath, fileBuffer, {
      contentType: mimeType || 'image/jpeg',
      upsert: false,
    });

  if (error) {
    throw new Error(`Storage upload failed: ${error.message}`);
  }

  if (bucket === 'verification-docs') {
    const { data: signed } = await supabaseAdmin.storage
      .from(bucket)
      .createSignedUrl(filePath, 60 * 60 * 24 * 7);
    return { path: filePath, url: signed?.signedUrl || filePath };
  }

  const { data } = supabaseAdmin.storage.from(bucket).getPublicUrl(filePath);
  return { path: filePath, url: data.publicUrl };
}

module.exports = { uploadBufferToSupabase };
