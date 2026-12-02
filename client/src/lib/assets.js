const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL || '';

export function storagePublicUrl(bucket, objectPath) {
  if (!SUPABASE_URL) return '';
  return `${SUPABASE_URL}/storage/v1/object/public/${bucket}/${objectPath}`;
}

export const DEFAULT_PRODUCT_IMAGE = storagePublicUrl('product-images', 'samples/pottery-pot.jpg');
export const DEFAULT_AVATAR_IMAGE = storagePublicUrl('avatars', 'samples/artisan-potter.jpg');
export const HERO_POTS_IMAGE = storagePublicUrl('product-images', 'samples/hero-pots.jpg');
export const HERO_WEAVER_IMAGE = storagePublicUrl('avatars', 'samples/artisan-weaver.jpg');
export const HERO_AJRAKH_IMAGE = storagePublicUrl('product-images', 'samples/textiles-ajrakh.jpg');

