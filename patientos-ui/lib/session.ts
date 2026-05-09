const ACTIVE_USER_KEY = "patientos.active_user_id";
const DEFAULT_USER_ID = "pt_demo_1";

function generateUserId() {
  return `pt_${Date.now().toString(36)}`;
}

export function getActiveUserId() {
  if (typeof window === "undefined") return DEFAULT_USER_ID;
  const existing = window.localStorage.getItem(ACTIVE_USER_KEY);
  if (existing) return existing;

  const generated = generateUserId();
  window.localStorage.setItem(ACTIVE_USER_KEY, generated);
  return generated;
}

export function setActiveUserId(userId: string) {
  if (typeof window === "undefined") return;
  const normalized = userId.trim() || DEFAULT_USER_ID;
  window.localStorage.setItem(ACTIVE_USER_KEY, normalized);
}
