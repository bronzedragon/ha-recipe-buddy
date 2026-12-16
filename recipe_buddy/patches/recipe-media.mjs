// SPDX-License-Identifier: GPL-3.0-only
export function httpUrl(value, base) {
  if (typeof value !== 'string' || !value.trim()) return undefined;
  try {
    const url = new URL(value.trim(), base);
    if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password) return undefined;
    return url.href;
  } catch { return undefined; }
}
export function selectRecipeImage(metadata, base, fallback = []) {
  function visit(value, depth = 0) {
    if (depth > 8) return undefined;
    if (typeof value === 'string') return httpUrl(value, base);
    if (Array.isArray(value)) {
      for (const item of value) { const url = visit(item, depth + 1); if (url) return url; }
    } else if (value && typeof value === 'object') {
      return visit(value.contentUrl, depth + 1) ?? visit(value.url, depth + 1);
    }
    return undefined;
  }
  return visit(metadata) ?? visit(fallback);
}
function escapeHtml(value) {
  return value.replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
}
export function appendOriginalRecipe(method, originalUrl) {
  const url = httpUrl(originalUrl);
  const text = (method ?? '').trimEnd();
  if (!url) return text;
  const escaped = escapeHtml(url);
  const footer = '<p>Original recipe: <a href="' + escaped + '">' + escaped + '</a></p>';
  if (text.endsWith(footer)) return text;
  return text + (text ? '\n' : '') + footer;
}
export function imageExtension(bytes) {
  if (bytes.length >= 3 && bytes[0]===255 && bytes[1]===216 && bytes[2]===255) return 'jpg';
  if (bytes.length >= 8 && [137,80,78,71,13,10,26,10].every((v,i)=>bytes[i]===v)) return 'png';
  if (bytes.length >= 12 && String.fromCharCode(...bytes.subarray(0,4))==='RIFF' && String.fromCharCode(...bytes.subarray(8,12))==='WEBP') return 'webp';
  if (bytes.length >= 6 && ['GIF87a','GIF89a'].includes(String.fromCharCode(...bytes.subarray(0,6)))) return 'gif';
  return undefined;
}
