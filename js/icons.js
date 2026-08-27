/* ---------- minimal inline icon set (no external assets/fonts needed) ---------- */

const ICONS = {
  bell: '<path d="M12 3a4 4 0 0 0-4 4v3.2c0 .8-.3 1.6-.9 2.2L6 14h12l-1.1-1.6c-.6-.6-.9-1.4-.9-2.2V7a4 4 0 0 0-4-4z"/><path d="M10 17a2 2 0 0 0 4 0"/>',
  home: '<path d="M4 11 12 4l8 7"/><path d="M6 10v9h5v-5h2v5h5v-9"/>',
  report: '<rect x="6" y="3" width="12" height="18" rx="2"/><line x1="9" y1="8" x2="15" y2="8"/><line x1="9" y1="12" x2="15" y2="12"/><line x1="9" y1="16" x2="13" y2="16"/>',
  chat: '<path d="M4 5h16v11H9l-4 4z"/>',
  news: '<rect x="3" y="5" width="18" height="14" rx="2"/><line x1="7" y1="9" x2="13" y2="9"/><line x1="7" y1="12" x2="13" y2="12"/><line x1="7" y1="15" x2="11" y2="15"/><line x1="16" y1="9" x2="16" y2="15"/>',
  user: '<circle cx="12" cy="8" r="3.3"/><path d="M5 20c0-3.6 3.1-6.2 7-6.2s7 2.6 7 6.2"/>',
  heart: '<path d="M3 12h4l1.5-4 3 8 2-6 1.5 2H21"/>',
  wave: '<path d="M2 12c1.8-5 3.6-5 5.4 0s3.6 5 5.4 0 3.6-5 5.4 0 3.6 5 5.4 0"/>',
  droplet: '<path d="M12 3c4 5 6.5 8.4 6.5 11.2A6.5 6.5 0 0 1 5.5 14.2C5.5 11.4 8 8 12 3z"/>',
  gauge: '<circle cx="12" cy="12" r="9"/><line x1="12" y1="12" x2="16" y2="8.5"/><line x1="12" y1="12" x2="12" y2="7"/>',
  chevron: '<polyline points="9 6 15 12 9 18"/>',
  arrowUp: '<polyline points="6 15 12 9 18 15"/>',
  arrowDown: '<polyline points="6 9 12 15 18 9"/>',
  close: '<line x1="6" y1="6" x2="18" y2="18"/><line x1="6" y1="18" x2="18" y2="6"/>',
  finger: '<rect x="8" y="3" width="8" height="14" rx="4"/><path d="M6 12v2a6 6 0 0 0 12 0v-2"/><line x1="12" y1="20" x2="12" y2="22"/>',
  send: '<path d="M3 11 21 3l-8 18-2-8-8-2z"/>',
  back: '<polyline points="15 6 9 12 15 18"/>',
  trash: '<path d="M4 7h16"/><path d="M9 7V4h6v3"/><path d="M6 7l1 13h10l1-13"/>',
  check: '<polyline points="5 12 10 17 19 7"/>'
};

function icon(name, cls) {
  return '<svg class="icon ' + (cls || '') + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + (ICONS[name] || '') + '</svg>';
}
