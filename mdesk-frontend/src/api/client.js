/** Every backend call (and uploaded image) is reached through this prefix; vite.config.js proxies it to the Node server. */
export const API_BASE = (import.meta.env.VITE_API_BASE || '/api').replace(/\/$/, '');

export class ApiError extends Error {
  constructor(message, status) { super(message); this.status = status; }
}

async function handle(res) {
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new ApiError(data.error || `Request failed (${res.status})`, res.status);
  return data;
}

/** Single place that talks to the backend. /api is proxied to the Node server (see vite.config.js). */
export async function request(path, method = 'GET', body) {
  const token = sessionStorage.getItem('authToken');
  return handle(await fetch(API_BASE + path, {
    method,
    credentials: 'include',
    headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    body: body === undefined ? undefined : JSON.stringify(body)
  }));
}

/** POST a FormData (file upload). No Content-Type header: the browser sets it, including the multipart boundary. */
export async function upload(path, formData) {
  const token = sessionStorage.getItem('authToken');
  return handle(await fetch(API_BASE + path, { method: 'POST', credentials: 'include', headers: token ? { Authorization: `Bearer ${token}` } : {}, body: formData }));
}

export async function downloadFile(path, fallbackName) {
  const token = sessionStorage.getItem('authToken');
  const res = await fetch(API_BASE + path, {
    credentials: 'include',
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new ApiError(data.error || `Request failed (${res.status})`, res.status);
  }
  const blob = await res.blob();
  const disposition = res.headers.get('content-disposition') || '';
  const filename = disposition.match(/filename\*?=(?:UTF-8''|["']?)([^;"']+)/i)?.[1] || fallbackName;
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = decodeURIComponent(filename);
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
}
