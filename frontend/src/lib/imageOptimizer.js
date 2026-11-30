/**
 * Universal Image Optimization Engine for TrekToShikhar
 * Automatically applies on-the-fly edge transformations for Cloudinary & Unsplash,
 * reducing file sizes by up to 85% while delivering razor-sharp, Ultra-HD Retina clarity.
 */

const DEFAULT_FALLBACK_IMAGE = 'https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=1920&q=85';

/**
 * Clean & optimize any image URL
 * @param {string} url - Raw image URL (Cloudinary, Unsplash, or relative)
 * @param {object} options - Sizing and quality options
 * @param {number} [options.width=1200] - Target width in pixels (Retina-aware)
 * @param {number} [options.quality=85] - Quality setting (1-100)
 * @param {string} [options.crop='limit'] - Cloudinary crop mode: 'limit' | 'fill' | 'scale'
 * @returns {string} Fully optimized URL
 */
export function optimizeImage(url, { width = 1200, quality = 85, crop = 'limit' } = {}) {
  if (!url || typeof url !== 'string') return '';
  const trimmed = url.trim();
  if (!trimmed) return '';

  // 1. Skip SVG icons, local data URLs, or blob URLs
  if (
    trimmed.startsWith('data:') ||
    trimmed.startsWith('blob:') ||
    trimmed.endsWith('.svg') ||
    trimmed.includes('.svg?')
  ) {
    return trimmed;
  }

  // 2. Cloudinary on-the-fly dynamic optimization
  // Uses q_auto:best to preserve sharp mountain edges, snow textures, and text
  if (trimmed.includes('res.cloudinary.com') && trimmed.includes('/upload/')) {
    // Avoid double transformation if already present
    if (
      trimmed.includes('/upload/f_auto') ||
      trimmed.includes('/upload/w_') ||
      trimmed.includes('/upload/q_auto')
    ) {
      return trimmed;
    }

    const transformParams = `f_auto,q_auto:best,w_${width},c_${crop}`;
    return trimmed.replace('/upload/', `/upload/${transformParams}/`);
  }

  // 3. Unsplash on-the-fly imgix optimization
  // Preserves high-definition resolution and rich dynamic contrast
  if (trimmed.includes('images.unsplash.com')) {
    try {
      const urlObj = new URL(trimmed);
      urlObj.searchParams.set('auto', 'format');
      urlObj.searchParams.set('fit', 'crop');
      urlObj.searchParams.set('w', String(width));
      urlObj.searchParams.set('q', String(quality));
      return urlObj.toString();
    } catch {
      // Fallback regex if URL parsing fails
      const clean = trimmed
        .replace(/[?&]w=\d+/, '')
        .replace(/[?&]q=\d+/, '')
        .replace(/[?&]auto=\w+/, '');
      const sep = clean.includes('?') ? '&' : '?';
      return `${clean}${sep}auto=format&fit=crop&w=${width}&q=${quality}`;
    }
  }

  // 4. Return other public / local URLs as is
  return trimmed;
}

/**
 * Preset for Hero Slider backgrounds (Ultra-HD 1920px Retina-ready)
 */
export function getHeroImageUrl(url, width = 1920) {
  return optimizeImage(url, { width, quality: 85, crop: 'limit' }) || DEFAULT_FALLBACK_IMAGE;
}

/**
 * Preset for Trek Cards and Catalog Grid items (800px 2x Retina crisp)
 */
export function getCardThumbnailUrl(url, width = 800) {
  return optimizeImage(url, { width, quality: 82, crop: 'limit' }) || DEFAULT_FALLBACK_IMAGE;
}

/**
 * Preset for Photo Gallery Grid tiles (720px crisp)
 */
export function getGridThumbnailUrl(url, width = 720) {
  return optimizeImage(url, { width, quality: 82, crop: 'limit' }) || DEFAULT_FALLBACK_IMAGE;
}

/**
 * Preset for Trek Detail Hero Banner & Full-width Headers (1920px crisp)
 */
export function getDetailBannerUrl(url, width = 1920) {
  return optimizeImage(url, { width, quality: 85, crop: 'limit' }) || DEFAULT_FALLBACK_IMAGE;
}

/**
 * Preset for Team Members, Guides, and User Avatars (240px crisp)
 */
export function getAvatarUrl(url, width = 240) {
  return optimizeImage(url, { width, quality: 85, crop: 'fill' }) || DEFAULT_FALLBACK_IMAGE;
}
