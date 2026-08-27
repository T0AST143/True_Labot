/* ---------- semicircular gauge (SVG, redrawn on demand) ---------- */

function renderGauge(container, opts) {
  if (!container) return;
  const value = opts.value;
  const min = opts.min != null ? opts.min : 20;
  const max = opts.max != null ? opts.max : 80;
  const size = opts.size || 220;

  const cx = size / 2;
  const cy = size * 0.5;
  const r = size * 0.38;
  const strokeW = size * 0.075;

  const frac = clamp((value - min) / (max - min), 0, 1);
  const angle = Math.PI - frac * Math.PI; // 180deg (left) -> 0deg (right)
  const px = cx + r * Math.cos(angle);
  const py = cy - r * Math.sin(angle);
  const x1 = cx - r, y1 = cy, x2 = cx + r, y2 = cy;
  const gradId = 'gaugeGrad' + Math.random().toString(36).slice(2, 8);

  container.innerHTML =
    '<svg viewBox="0 0 ' + size + ' ' + (size * 0.58) + '" class="gauge-svg">' +
      '<defs>' +
        '<linearGradient id="' + gradId + '" x1="0%" y1="0%" x2="100%" y2="0%">' +
          '<stop offset="0%" stop-color="#ef4444"/>' +
          '<stop offset="55%" stop-color="#b91c3c"/>' +
          '<stop offset="100%" stop-color="#4b4b52"/>' +
        '</linearGradient>' +
      '</defs>' +
      '<path d="M ' + x1 + ' ' + y1 + ' A ' + r + ' ' + r + ' 0 0 1 ' + x2 + ' ' + y2 + '" ' +
        'fill="none" stroke="url(#' + gradId + ')" stroke-width="' + strokeW + '" stroke-linecap="round"/>' +
      '<circle cx="' + px + '" cy="' + py + '" r="' + (strokeW * 0.6) + '" fill="#fff" stroke="#0b0b0d" stroke-width="3"/>' +
    '</svg>' +
    '<div class="gauge-scale"><span>' + min + '</span><span>' + max + '</span></div>';
}
