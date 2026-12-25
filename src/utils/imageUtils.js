import { fetchAuthMediaDataUrl, toApiRelativePath } from '@/utils/authMediaHelper';

/**
 * Loads an image from a URL and converts it to a PNG data URL
 * that pdfmake / docxtemplater can embed. Protected backend API URLs
 * are fetched through authenticated apiClient (cookie + Bearer header).
 *
 * @param {string} url - Absolute or relative URL to the image
 * @returns {Promise<string>} PNG data URL
 */
export async function loadImageAsPngDataUrl(url) {
  if (!url) return '';
  if (typeof url === 'string' && url.startsWith('data:image/png')) {
    return url;
  }
  if (typeof Image === 'undefined') {
    return url;
  }

  let sourceUrl = url;
  const apiPath = typeof url === 'string' ? toApiRelativePath(url) : null;
  if (apiPath && apiPath.startsWith('/auth/')) {
    sourceUrl = await fetchAuthMediaDataUrl(apiPath);
    if (sourceUrl.startsWith('data:image/png')) {
      return sourceUrl;
    }
  }

  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width  = img.naturalWidth;
      canvas.height = img.naturalHeight;
      canvas.getContext('2d').drawImage(img, 0, 0);
      resolve(canvas.toDataURL('image/png'));
    };
    img.onerror = () => reject(new Error(`Failed to load image: ${url}`));
    img.src = sourceUrl;
  });
}
