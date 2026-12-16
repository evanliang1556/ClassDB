/**
 * ClassDB — API Client
 * Centralized fetch wrapper for backend communication.
 */

// Use a consistent API prefix in both dev and production.
const API_BASE = '/api';

/**
 * Get the stored session token.
 */
export function getToken() {
  return localStorage.getItem('classdb_token');
}

/**
 * Store the session token.
 */
export function setToken(token) {
  localStorage.setItem('classdb_token', token);
}

/**
 * Clear the session token (logout).
 */
export function clearToken() {
  localStorage.removeItem('classdb_token');
}

/**
 * Make an authenticated API request, returning the raw Response.
 */
async function rawFetch(path, options = {}) {
  const token = getToken();
  const headers = { ...options.headers };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    // Auto-clear stale tokens on 401 — pages handle their own redirects
    if (response.status === 401) {
      clearToken();
    }
    const error = await response.json().catch(() => ({ detail: 'Request failed' }));
    throw new Error(error.detail || `HTTP ${response.status}`);
  }

  return response;
}

/**
 * Make an authenticated API request and parse the JSON body.
 */
async function apiFetch(path, options = {}) {
  const response = await rawFetch(path, options);
  return response.json();
}

// ============================================================
// Auth API
// ============================================================

export async function loginWithEmail(email) {
  return apiFetch('/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email }),
  });
}

export async function verifyToken(token) {
  return apiFetch(`/auth/verify?token=${encodeURIComponent(token)}`);
}

export async function getCurrentUser() {
  const token = getToken();
  if (!token) throw new Error('Not authenticated');
  // Token goes in the Authorization header (added by rawFetch), never the URL.
  return apiFetch('/auth/me');
}

// ============================================================
// Materials API
// ============================================================

export async function uploadMaterial(formData) {
  return apiFetch('/materials/upload', {
    method: 'POST',
    body: formData,
  });
}

export async function downloadMaterial(materialId) {
  const response = await rawFetch(`/materials/${materialId}/download`);
  return response.blob();
}

// ============================================================
// Search API
// ============================================================

export async function searchMaterials(filters = {}) {
  const params = new URLSearchParams();
  Object.entries(filters).forEach(([key, value]) => {
    if (value) params.append(key, value);
  });
  return apiFetch(`/search/materials?${params.toString()}`);
}

export async function getFilterOptions() {
  return apiFetch('/search/filters');
}

// ============================================================
// Admin API
// ============================================================

export async function getAdminStats() {
  return apiFetch('/admin/stats');
}

export async function getAdminMaterials(status = null, page = 1) {
  const params = new URLSearchParams({ page });
  if (status) params.append('status', status);
  return apiFetch(`/admin/materials?${params.toString()}`);
}

export async function approveMaterial(materialId, offeringId = null, customCourse = null, customProfessor = null, customTerm = null) {
  return apiFetch(`/admin/materials/${materialId}/approve`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ 
      offering_id: offeringId, 
      custom_course: customCourse,
      custom_professor: customProfessor,
      custom_term: customTerm
    }),
  });
}

export async function rejectMaterial(materialId) {
  return apiFetch(`/admin/materials/${materialId}/reject`, { method: 'PATCH' });
}

export async function deleteMaterial(materialId) {
  return apiFetch(`/admin/materials/${materialId}`, { method: 'DELETE' });
}

export async function getAdminUsers(page = 1) {
  return apiFetch(`/admin/users?page=${page}`);
}

export async function updateUserRole(userId, role) {
  return apiFetch(`/admin/users/${userId}/role`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ role }),
  });
}

// ============================================================
// Offerings API
// ============================================================

export async function getOfferings() {
  return apiFetch('/offerings/');
}
