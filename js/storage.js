/* ---------- localStorage persistence ---------- */
/* Everything stays in the visitor's own browser - nothing is sent anywhere. */

const STORAGE_KEYS = { PROFILE: 'trl_profile_v1', HISTORY: 'trl_history_v1' };

const DEFAULT_PROFILE = { name: 'คุณผู้ใช้งาน', actualAge: 45, heightCm: 165, weightKg: 60 };

function getProfile() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.PROFILE);
    if (!raw) return Object.assign({}, DEFAULT_PROFILE);
    return Object.assign({}, DEFAULT_PROFILE, JSON.parse(raw));
  } catch (e) {
    return Object.assign({}, DEFAULT_PROFILE);
  }
}

function saveProfile(profile) {
  localStorage.setItem(STORAGE_KEYS.PROFILE, JSON.stringify(profile));
}

function getHistory() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.HISTORY);
    if (!raw) return [];
    const list = JSON.parse(raw);
    return Array.isArray(list) ? list : [];
  } catch (e) {
    return [];
  }
}

function saveHistoryList(list) {
  localStorage.setItem(STORAGE_KEYS.HISTORY, JSON.stringify(list));
}

function addHistoryRecord(record) {
  const list = getHistory();
  list.unshift(record); // newest first
  saveHistoryList(list);
  return list;
}

function getHistoryById(id) {
  return getHistory().find(r => r.id === id) || null;
}

function deleteHistoryRecord(id) {
  const list = getHistory().filter(r => r.id !== id);
  saveHistoryList(list);
  return list;
}

function clearHistory() {
  saveHistoryList([]);
}

function uid() {
  return 'm_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}
