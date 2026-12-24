const BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000';
export const authOn = Boolean(import.meta.env.VITE_AUTH0_DOMAIN);
let getToken = null;
export const setTokenGetter = (fn) => { getToken = fn; };

export async function api(path, body) {
  const headers = { 'Content-Type': 'application/json' };
  if (getToken) headers.Authorization = `Bearer ${await getToken()}`;
  const res = await fetch(`${BASE}/api${path}`, { method: body ? 'POST' : 'GET', headers, body: body && JSON.stringify(body) });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || 'Request failed. Please log in again or retry.');
  return data;
}
