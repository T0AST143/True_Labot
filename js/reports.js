/* ---------- reports (history + trend) page ---------- */

let reportsChartMetric = 'vascularAge';

function renderReports() {
  const history = getHistory();
  const container = document.getElementById('reports-body');
  if (!history.length) {
    container.innerHTML =
      '<div class="empty-state">' +
        icon('report', 'empty-icon') +
        '<p>ยังไม่มีประวัติการวัด</p>' +
        '<button class="btn-primary" onclick="startMeasurement()">' + icon('finger') + '<span>เริ่มวัดตอนนี้</span></button>' +
      '</div>';
    return;
  }

  const metrics = [
    { key: 'vascularAge', label: 'อายุหลอดเลือด' },
    { key: 'pwv', label: 'PWV' },
    { key: 'hr', label: 'ชีพจร' },
    { key: 'sbp', label: 'ความดัน' }
  ];

  container.innerHTML =
    '<div class="metric-tabs">' +
      metrics.map(m => '<button class="metric-tab ' + (m.key === reportsChartMetric ? 'active' : '') + '" onclick="setReportsMetric(\'' + m.key + '\')">' + m.label + '</button>').join('') +
    '</div>' +
    '<canvas id="trend-canvas" width="600" height="220" class="trend-canvas"></canvas>' +
    '<div class="history-list">' +
      history.map(r =>
        '<div class="history-item" onclick="goToDetail(\'' + r.id + '\')">' +
          '<div class="history-date">' + formatDateTimeThai(r.timestamp) + '</div>' +
          '<div class="history-metrics">' +
            '<span>' + icon('gauge') + r.vascularAge + ' ปี</span>' +
            '<span>' + icon('heart') + r.hr + ' ครั้ง/นาที</span>' +
            '<span>' + icon('droplet') + r.sbp + '/' + r.dbp + '</span>' +
          '</div>' +
          icon('chevron', 'history-chevron') +
        '</div>'
      ).join('') +
    '</div>';

  drawTrendChart(history);
}

function setReportsMetric(key) {
  reportsChartMetric = key;
  renderReports();
}

function drawTrendChart(history) {
  const canvas = document.getElementById('trend-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const data = history.slice(0, 12).reverse().map(r => r[reportsChartMetric]);
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  if (data.length < 2) {
    ctx.fillStyle = '#9ca3af';
    ctx.font = '14px sans-serif';
    ctx.fillText('ต้องมีข้อมูลอย่างน้อย 2 ครั้งเพื่อแสดงกราฟ', 20, canvas.height / 2);
    return;
  }
  const min = Math.min.apply(null, data), max = Math.max.apply(null, data);
  const pad = 24;
  const pt = (v, i) => ({
    x: pad + (i / (data.length - 1)) * (canvas.width - pad * 2),
    y: canvas.height - pad - ((v - min) / (max - min + 1e-6)) * (canvas.height - pad * 2)
  });

  ctx.beginPath();
  data.forEach((v, i) => {
    const p = pt(v, i);
    if (i === 0) ctx.moveTo(p.x, p.y); else ctx.lineTo(p.x, p.y);
  });
  ctx.strokeStyle = '#ef4444';
  ctx.lineWidth = 2.5;
  ctx.stroke();

  data.forEach((v, i) => {
    const p = pt(v, i);
    ctx.beginPath();
    ctx.arc(p.x, p.y, 3.5, 0, Math.PI * 2);
    ctx.fillStyle = '#fff';
    ctx.fill();
  });
}

function renderReportDetail(id) {
  const record = getHistoryById(id);
  const profile = getProfile();
  const container = document.getElementById('page-report-detail');
  if (!record) {
    container.innerHTML = '<p class="empty-state">ไม่พบข้อมูล</p>';
    return;
  }
  const bmi = calcBMI(record.weightKg || profile.weightKg, record.heightCm || profile.heightCm);

  container.innerHTML =
    '<div class="detail-header">' +
      '<button class="icon-btn" onclick="showPage(\'page-reports\')">' + icon('back') + '</button>' +
      '<h2>' + formatDateTimeThai(record.timestamp) + '</h2>' +
      '<button class="icon-btn" onclick="removeRecord(\'' + record.id + '\')">' + icon('trash') + '</button>' +
    '</div>' +
    '<div class="card">' +
      '<div id="detail-gauge" class="gauge-holder"></div>' +
      '<div class="gauge-value"><span class="gauge-number">' + record.vascularAge + '</span><span class="gauge-unit">ปี</span></div>' +
    '</div>' +
    '<div class="card">' +
      '<p class="section-label">รูปคลื่น PPG ที่บันทึกไว้</p>' +
      '<canvas id="snapshot-canvas" width="600" height="140" class="trend-canvas"></canvas>' +
    '</div>' +
    '<div class="detail-metrics">' +
      metricRow('wave', 'PWV (ประมาณ)', record.pwv + ' m/s') +
      metricRow('heart', 'ชีพจร', record.hr + ' ครั้ง/นาที') +
      metricRow('heart', 'HRV (SDNN / RMSSD)', record.sdnn + ' / ' + record.rmssd + ' ms') +
      metricRow('droplet', 'ความดันโลหิต (ประมาณ)', record.sbp + '/' + record.dbp + ' mmHg') +
      metricRow('gauge', 'BMI', bmi.toFixed(1)) +
    '</div>' +
    '<div class="disclaimer-box">' +
      icon('report') +
      '<p>ค่าทั้งหมดคำนวณจากการวิเคราะห์รูปคลื่น PPG ด้วยแบบจำลองอย่างง่ายเพื่อการสาธิตเท่านั้น ไม่ใช่เครื่องมือแพทย์และไม่สามารถใช้วินิจฉัยโรคได้ หากมีความกังวลด้านสุขภาพหลอดเลือด กรุณาปรึกษาแพทย์</p>' +
    '</div>';

  renderGauge(document.getElementById('detail-gauge'), { value: record.vascularAge });
  drawSnapshot(record.snapshot);
}

function metricRow(iconName, label, value) {
  return '<div class="metric-row"><span class="metric-label">' + icon(iconName) + label + '</span><span class="metric-value">' + value + '</span></div>';
}

function drawSnapshot(snapshot) {
  const canvas = document.getElementById('snapshot-canvas');
  if (!canvas || !snapshot || !snapshot.length) return;
  const ctx = canvas.getContext('2d');
  const min = Math.min.apply(null, snapshot), max = Math.max.apply(null, snapshot);
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.beginPath();
  snapshot.forEach((v, i) => {
    const x = (i / (snapshot.length - 1)) * canvas.width;
    const y = canvas.height - ((v - min) / (max - min + 1e-6)) * (canvas.height * 0.85) - canvas.height * 0.075;
    if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  });
  ctx.strokeStyle = '#ef4444';
  ctx.lineWidth = 2;
  ctx.stroke();
}

function removeRecord(id) {
  if (!confirm('ต้องการลบข้อมูลการวัดนี้หรือไม่?')) return;
  deleteHistoryRecord(id);
  showPage('page-reports');
  renderReports();
}
