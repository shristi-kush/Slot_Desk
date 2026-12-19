const BASE = import.meta.env.VITE_API_URL || "";
const TOKEN_KEY = "slotdesk.token";

export function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function setToken(token) {
  if (token) localStorage.setItem(TOKEN_KEY, token);
  else localStorage.removeItem(TOKEN_KEY);
}

async function request(path, options = {}) {
  const token = getToken();
  const res = await fetch(`${BASE}${path}`, {
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {}),
    },
    ...options,
  });

  let body = null;
  const text = await res.text();
  if (text) {
    try {
      body = JSON.parse(text);
    } catch {
      body = { error: text };
    }
  }

  if (!res.ok) {
    const error = new Error(body?.error || "Request failed");
    error.status = res.status;
    throw error;
  }

  return body;
}

export function register(payload) {
  return request("/api/auth/register", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function login(payload) {
  return request("/api/auth/login", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function getMe() {
  return request("/api/auth/me");
}

export function getActiveDrive() {
  return request("/api/drives/active");
}

export function getSlots(driveId, status) {
  const params = new URLSearchParams({ driveId });
  if (status) params.set("status", status);
  return request(`/api/slots?${params}`);
}

export function getBookings(driveId) {
  const params = new URLSearchParams({ driveId });
  return request(`/api/bookings?${params}`);
}

export function createBooking(payload) {
  return request("/api/bookings", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function cancelBooking(id) {
  return request(`/api/bookings/${id}`, { method: "DELETE" });
}
