export const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';
export const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || 'http://localhost:3000';
export const IMAGE_BASE = import.meta.env.VITE_IMAGE_BASE || 'http://localhost:3000/images';

export function getGuestSessionId() {
  let id = localStorage.getItem('aura_guest_session');
  if (!id) {
    id =
      typeof crypto !== 'undefined' && crypto.randomUUID
        ? crypto.randomUUID()
        : `guest_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
    localStorage.setItem('aura_guest_session', id);
  }
  return id;
}

export function getToken() {
  return localStorage.getItem('aura_token') || '';
}

export function setToken(token) {
  if (token) localStorage.setItem('aura_token', token);
  else localStorage.removeItem('aura_token');
}

export function getImageUrl(filename, fallback = '/images/coffee_hero.png') {
  if (!filename) return fallback;
  if (filename.startsWith('http://') || filename.startsWith('https://') || filename.startsWith('/')) {
    return filename;
  }
  return `${IMAGE_BASE}/${filename}`;
}

export function formatVND(amount) {
  return `${Math.round(Number(amount || 0)).toLocaleString('vi-VN')}đ`;
}

export async function apiRequest(path, { method = 'GET', body, isFormData = false } = {}) {
  const headers = {
    'x-guest-session': getGuestSessionId(),
  };

  const token = getToken();
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  let payload = body;
  if (body && !isFormData) {
    headers['Content-Type'] = 'application/json';
    payload = JSON.stringify(body);
  }

  const res = await fetch(`${API_URL}${path}`, {
    method,
    headers,
    body: payload,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.message || `Lỗi máy chủ (${res.status})`);
    err.status = res.status;
    err.data = data;
    throw err;
  }
  return data;
}

