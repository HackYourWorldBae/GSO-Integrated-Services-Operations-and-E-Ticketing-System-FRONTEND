import apiClient from '@/api/client';

// ============================================================================
// Authenticated Media Helper
//
// Fetches protected backend media assets (ID cards, selfies, avatars, official
// signatures) through apiClient so HttpOnly cookies and Bearer JWT headers are
// always attached — never relying on unauthenticated <img src> or <a href>.
// ============================================================================

/**
 * Normalize an absolute or /api/v1-prefixed backend URL to an apiClient path.
 * Returns null if the URL is already a data:/blob: URI or external URL.
 */
export function toApiRelativePath(urlOrPath) {
  if (!urlOrPath || typeof urlOrPath !== 'string') return null;
  const trimmed = urlOrPath.trim();
  if (trimmed.startsWith('data:') || trimmed.startsWith('blob:')) {
    return null;
  }

  const marker = '/api/v1/';
  const idx = trimmed.indexOf(marker);
  if (idx !== -1) {
    return '/' + trimmed.slice(idx + marker.length).replace(/^\/+/, '');
  }

  if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
    return null;
  }

  return '/' + trimmed.replace(/^\/+/, '');
}

/**
 * Fetch a protected media asset as a Blob via authenticated apiClient.
 * @param {string} apiPath - e.g. '/auth/id-card/123?type=front'
 * @returns {Promise<Blob>}
 */
export async function fetchAuthMediaBlob(apiPath) {
  const path = toApiRelativePath(apiPath) || apiPath;
  const response = await apiClient.get(path, { responseType: 'blob' });
  return response.data;
}

/**
 * Fetch a protected media asset and return an object URL (caller should revoke when done).
 * @param {string} apiPath
 * @returns {Promise<string>}
 */
export async function fetchAuthMediaBlobUrl(apiPath) {
  const blob = await fetchAuthMediaBlob(apiPath);
  return URL.createObjectURL(blob);
}

/**
 * Fetch a protected media asset and convert it to a base64 data URL.
 * @param {string} apiPath
 * @returns {Promise<string>}
 */
export async function fetchAuthMediaDataUrl(apiPath) {
  const blob = await fetchAuthMediaBlob(apiPath);
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(String(reader.result || ''));
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}

/**
 * Safely revoke an object URL if it starts with blob:.
 * @param {string|null|undefined} url
 */
export function revokeAuthMediaUrl(url) {
  if (url && typeof url === 'string' && url.startsWith('blob:')) {
    try {
      URL.revokeObjectURL(url);
    } catch {
      // Ignore revoke errors
    }
  }
}

/**
 * Open a protected media asset in a new tab using an authenticated blob fetch
 * with noopener,noreferrer semantics.
 * @param {string} apiPath
 */
export async function openAuthMediaInNewTab(apiPath) {
  const blobUrl = await fetchAuthMediaBlobUrl(apiPath);
  const win = window.open(blobUrl, '_blank', 'noopener,noreferrer');
  if (win) {
    win.opener = null;
  }
  setTimeout(() => revokeAuthMediaUrl(blobUrl), 60000);
}
