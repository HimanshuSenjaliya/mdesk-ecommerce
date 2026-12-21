import { API_BASE } from '../api/client';

/** product.images should be an array of image paths/URLs; this also copes with a JSON string or an empty value. */
export function toImageList(value) {
    if (Array.isArray(value)) return value;
    if (typeof value === 'string') {
        try { const parsed = JSON.parse(value); return Array.isArray(parsed) ? parsed : []; } catch { return []; }
    }
    return [];
}

/**
 * Turns a stored image value into something the browser can load.
 * Uploaded images are saved as "/uploads/products/<file>" and are served by the backend, so they need the API prefix.
 * Full http(s) links (for example images added by URL earlier) are used as they are.
 */
export function imageSrc(url) {
    if (!url) return '';
    return url.startsWith('/uploads/') ? API_BASE + url : url;
}