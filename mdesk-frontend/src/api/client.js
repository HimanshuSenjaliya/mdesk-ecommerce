/** Every backend call (and uploaded image) is reached through this prefix; vite.config.js proxies it to the Node server. */
export const API_BASE = '/api';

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
  return handle(await fetch(API_BASE + path, {
    method,
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body)
  }));
}

/** POST a FormData (file upload). No Content-Type header: the browser sets it, including the multipart boundary. */
export async function upload(path, formData) {
  return handle(await fetch(API_BASE + path, { method: 'POST', credentials: 'include', body: formData }));
}