/* ---------- generic helpers shared across pages ---------- */

function clamp(v, lo, hi) {
  return Math.max(lo, Math.min(hi, v));
}

function calcBMI(weightKg, heightCm) {
  const h = heightCm / 100;
  if (!h) return 0;
  return weightKg / (h * h);
}

// Asian BMI cut-offs (commonly used by Thai health guidelines)
function bmiCategory(bmi) {
  if (bmi < 18.5) return { label: 'น้ำหนักน้อย', tone: 'warn' };
  if (bmi < 23) return { label: 'สมส่วน', tone: 'good' };
  if (bmi < 25) return { label: 'น้ำหนักเกิน', tone: 'warn' };
  if (bmi < 30) return { label: 'อ้วน', tone: 'bad' };
  return { label: 'อ้วนมาก', tone: 'bad' };
}

function bpCategory(sbp, dbp) {
  if (sbp < 90 || dbp < 60) return { label: 'ความดันต่ำ', tone: 'warn' };
  if (sbp < 120 && dbp < 80) return { label: 'อยู่ในเกณฑ์ดี', tone: 'good' };
  if (sbp < 140 && dbp < 90) return { label: 'สูงเล็กน้อย', tone: 'warn' };
  return { label: 'ความดันสูง', tone: 'bad' };
}

function pwvCategory(pwv) {
  if (pwv < 8) return { label: 'อยู่ในเกณฑ์ดี', tone: 'good' };
  if (pwv < 10) return { label: 'เริ่มสูง', tone: 'warn' };
  return { label: 'สูง ควรดูแล', tone: 'bad' };
}

function vascularBadge(vascularAge, actualAge) {
  const diff = actualAge - vascularAge;
  if (diff >= 5) return { label: 'ดีเยี่ยม', tone: 'good', diff, arrow: 'up' };
  if (diff >= 1) return { label: 'ดี', tone: 'good', diff, arrow: 'up' };
  if (diff > -5) return { label: 'ปกติ', tone: 'neutral', diff, arrow: 'flat' };
  return { label: 'ควรดูแล', tone: 'bad', diff, arrow: 'down' };
}

function greetingByTime(date) {
  const d = date || new Date();
  const h = d.getHours();
  if (h < 12) return 'สวัสดีตอนเช้า';
  if (h < 17) return 'สวัสดีตอนบ่าย';
  if (h < 20) return 'สวัสดีตอนเย็น';
  return 'สวัสดีตอนค่ำ';
}

function initialsFromName(name) {
  const cleaned = (name || '').replace(/^(คุณ|นาย|นาง|นางสาว|น\.ส\.)\s*/, '').trim();
  const parts = cleaned.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) return (parts[0][0] || '') + (parts[1][0] || '');
  if (parts.length === 1) return parts[0].slice(0, 2);
  return 'ผช';
}

function formatDateTimeThai(ts) {
  const d = new Date(ts);
  const now = new Date();
  const sameDay = d.toDateString() === now.toDateString();
  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');
  if (sameDay) return `วันนี้ ${hh}:${mm} น.`;
  const dd = String(d.getDate()).padStart(2, '0');
  const mo = String(d.getMonth() + 1).padStart(2, '0');
  const yy = d.getFullYear() + 543;
  return `${dd}/${mo}/${yy} ${hh}:${mm} น.`;
}
