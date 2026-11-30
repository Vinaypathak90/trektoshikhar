/**
 * Universal Image Optimization Engine for TrekToShikhar
 * Automatically applies on-the-fly edge transformations for Cloudinary & Unsplash,
 * reducing file sizes by up to 90% while maintaining crisp visual fidelity.
 */

const DEFAULT_FALLBACK_IMAGE = 'https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=640&q=75';

/**
 * Clean & optimize any image URL
 * @param {string} url - Raw image URL (Cloudinary, Unsplash, or relative)
 * @param {object} options - Sizing and quality options
 * @param {number} [options.width=800] - Target width in pixels
 * @param {number} [options.quality=75] - Quality setting (1-100)
 * @param {string} [options.crop='limit'] - Cloudinary crop mode: 'limit' | 'fill' | 'scale'
 * @returns {string} Fully optimized URL
 */
export function optimizeImage(url, { width = 800, quality = 75, crop = 'limit' } = {}) {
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
  // Example: https://res.cloudinary.com/<cloud_name>/image/upload/v12345/sample.jpg
  // Target:  https://res.cloudinary.com/<cloud_name>/image/upload/f_auto,q_auto,w_800,c_limit/v12345/sample.jpg
  if (trimmed.includes('res.cloudinary.com') && trimmed.includes('/upload/')) {
    // Avoid double transformation if already present
    if (
      trimmed.includes('/upload/f_auto') ||
      trimmed.includes('/upload/w_') ||
      trimmed.includes('/upload/q_auto')
    ) {
      return trimmed;
    }

    const transformParams = `f_auto,q_auto:good,w_${width},c_${crop}`;
    return trimmed.replace('/upload/', `/upload/${transformParams}/`);
  }

  // 3. Unsplash on-the-fly imgix optimization
  // Example: https://images.unsplash.com/photo-1234?auto=format&fit=crop&w=1920&q=80
  // Target:  https://images.unsplash.com/photo-1234?auto=format&fit=crop&w=800&q=75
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
 * Preset for Hero Slider backgrounds (Desktop/Tablet high-res)
 */
export function getHeroImageUrl(url, width = 1400) {
  return optimizeImage(url, { width, quality: 75, crop: 'limit' }) || DEFAULT_FALLBACK_IMAGE;
}

/**
 * Preset for Trek Cards and Catalog Grid items
 */
export function getCardThumbnailUrl(url, width = 640) {
  return optimizeImage(url, { width, quality: 75, crop: 'limit' }) || DEFAULT_FALLBACK_IMAGE;
}

/**
 * Preset for Photo Gallery Grid tiles
 */
export function getGridThumbnailUrl(url, width = 500) {
  return optimizeImage(url, { width, quality: 75, crop: 'limit' }) || DEFAULT_FALLBACK_IMAGE;
}

/**
 * Preset for Trek Detail Hero Banner & Modal Carousel
 */
export function getDetailBannerUrl(url, width = 1200) {
  return optimizeImage(url, { width, quality: 80, crop: 'limit' }) || DEFAULT_FALLBACK_IMAGE;
}

/**
 * Preset for Team Members, Guides, and User Avatars
 */
export function getAvatarUrl(url, width = 160) {
  return optimizeImage(url, { width, quality: 80, crop: 'fill' }) || DEFAULT_FALLBACK_IMAGE;
}
