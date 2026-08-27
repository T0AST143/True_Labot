/* ---------- measurement flow ---------- */

let measurementRaf = null;

function startMeasurement() {
  showPage('page-measure');
  document.getElementById('page-measure').innerHTML = renderMeasureIntro();
}

function renderMeasureIntro() {
  return '<div class="measure-screen">' +
    '<button class="icon-btn close-btn" onclick="cancelMeasurement()">' + icon('close') + '</button>' +
    '<div class="measure-intro">' +
      icon('finger', 'measure-finger-icon') +
      '<h2>วางนิ้วเบา ๆ บนกล้องเพื่อวัดสัญญาณ PPG</h2>' +
      '<p class="measure-hint">อยู่นิ่ง ๆ และหายใจตามปกติประมาณ 18 วินาที</p>' +
      '<p class="demo-note">* เดโมนี้ใช้สัญญาณจำลองเพื่อสาธิตการวิเคราะห์ ยังไม่ได้เชื่อมต่อกล้องจริง</p>' +
      '<button class="btn-primary" onclick="runMeasurement()">' + icon('finger') + '<span>เริ่มวัด</span></button>' +
    '</div></div>';
}

function cancelMeasurement() {
  if (measurementRaf) cancelAnimationFrame(measurementRaf);
  showPage('page-home');
}

function runMeasurement() {
  const page = document.getElementById('page-measure');
  const profile = getProfile();
  const duration = 18;

  // Pick a per-session stiffness loosely tied to the user's stated age,
  // with enough randomness that repeated measurements vary realistically.
  const ageFactor = clamp((profile.actualAge - 20) / 60, 0, 1);
  const stiffness = clamp(ageFactor + (Math.random() - 0.5) * 0.3, 0.05, 0.95);
  const targetHR = Math.round(58 + Math.random() * 24);

  const gen = PPGEngine.generateSignal({ durationSec: duration, fs: 100, targetHR: targetHR, stiffness: stiffness });
  const signal = gen.signal, fs = gen.fs;

  page.innerHTML = '<div class="measure-screen">' +
    '<button class="icon-btn close-btn" onclick="cancelMeasurement()">' + icon('close') + '</button>' +
    '<div class="measure-progress">' +
      '<h2>กำลังวัดสัญญาณ PPG...</h2>' +
      '<canvas id="live-canvas" width="600" height="200" class="live-canvas"></canvas>' +
      '<div class="progress-bar"><div id="progress-fill" class="progress-fill"></div></div>' +
      '<p id="progress-text" class="measure-hint">0%</p>' +
    '</div></div>';

  const canvas = document.getElementById('live-canvas');
  const ctx = canvas.getContext('2d');
  const totalPoints = signal.length;
  const startTime = performance.now();

  function draw() {
    const elapsed = performance.now() - startTime;
    const pct = clamp(elapsed / (duration * 1000), 0, 1);
    document.getElementById('progress-fill').style.width = (pct * 100) + '%';
    document.getElementById('progress-text').textContent = Math.round(pct * 100) + '%';

    const visibleCount = Math.max(2, Math.round(pct * totalPoints));
    const windowSize = Math.min(visibleCount, Math.round(fs * 5));
    const slice = signal.slice(Math.max(0, visibleCount - windowSize), visibleCount);

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.beginPath();
    const minV = Math.min.apply(null, slice);
    const maxV = Math.max.apply(null, slice) || 1;
    slice.forEach((v, i) => {
      const x = (i / windowSize) * canvas.width;
      const y = canvas.height - ((v - minV) / (maxV - minV + 1e-6)) * (canvas.height * 0.8) - canvas.height * 0.1;
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    });
    ctx.strokeStyle = '#ef4444';
    ctx.lineWidth = 2;
    ctx.stroke();

    if (pct < 1) {
      measurementRaf = requestAnimationFrame(draw);
    } else {
      finishMeasurement(signal, fs, profile);
    }
  }
  measurementRaf = requestAnimationFrame(draw);
}

function finishMeasurement(signal, fs, profile) {
  const result = PPGEngine.analyze(signal, fs, profile.heightCm);
  const page = document.getElementById('page-measure');

  if (!result.ok) {
    page.innerHTML = '<div class="measure-screen">' +
      '<button class="icon-btn close-btn" onclick="cancelMeasurement()">' + icon('close') + '</button>' +
      '<div class="measure-intro">' +
        '<p>' + result.reason + '</p>' +
        '<button class="btn-primary" onclick="runMeasurement()">ลองอีกครั้ง</button>' +
      '</div></div>';
    return;
  }

  const snapshot = decimateSignal(signal, 200);
  const record = {
    id: uid(),
    timestamp: Date.now(),
    vascularAge: result.vascularAge,
    pwv: result.pwv,
    hr: result.hr,
    sdnn: result.sdnn,
    rmssd: result.rmssd,
    ri: result.ri,
    stiffnessScore: result.stiffnessScore,
    sbp: result.sbp,
    dbp: result.dbp,
    heightCm: profile.heightCm,
    weightKg: profile.weightKg,
    snapshot: snapshot
  };
  addHistoryRecord(record);

  page.innerHTML = '<div class="measure-screen">' +
    '<button class="icon-btn close-btn" onclick="finishToHome()">' + icon('close') + '</button>' +
    '<div class="measure-result">' +
      icon('check', 'result-check') +
      '<h2>วัดสำเร็จ</h2>' +
      '<div id="result-gauge" class="gauge-holder"></div>' +
      '<div class="gauge-value"><span class="gauge-number">' + result.vascularAge + '</span><span class="gauge-unit">ปี</span></div>' +
      '<p class="demo-note">* ค่าประมาณจากการวิเคราะห์รูปคลื่น PPG จำลอง ไม่ใช่การวินิจฉัยทางการแพทย์</p>' +
      '<div class="result-actions">' +
        '<button class="btn-secondary" onclick="goToDetail(\'' + record.id + '\')">ดูรายละเอียด</button>' +
        '<button class="btn-primary" onclick="finishToHome()">เสร็จสิ้น</button>' +
      '</div>' +
    '</div></div>';
  renderGauge(document.getElementById('result-gauge'), { value: result.vascularAge });
}

function finishToHome() {
  showPage('page-home');
  renderHome();
}

function decimateSignal(signal, targetLen) {
  if (signal.length <= targetLen) return signal.slice();
  const step = signal.length / targetLen;
  const out = [];
  for (let i = 0; i < targetLen; i++) out.push(signal[Math.floor(i * step)]);
  return out;
}
