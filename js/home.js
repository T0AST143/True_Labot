/* ---------- home page ---------- */

function renderHome() {
  const profile = getProfile();
  const history = getHistory();
  const latest = history[0] || null;

  document.getElementById('greeting-text').textContent = greetingByTime();
  document.getElementById('greeting-name').textContent = profile.name;
  document.getElementById('avatar-initials').textContent = initialsFromName(profile.name);

  const card = document.getElementById('vascular-card');
  const statsGrid = document.getElementById('stats-grid');

  if (!latest) {
    card.innerHTML =
      '<div class="empty-vascular">' +
        icon('gauge', 'empty-icon') +
        '<p>ยังไม่มีข้อมูลการวัด</p>' +
        '<button class="btn-primary" onclick="startMeasurement()">' + icon('finger') + '<span>เริ่มวัดครั้งแรก</span></button>' +
      '</div>';
    statsGrid.innerHTML = '<p class="muted-note">วัดค่าครั้งแรกเพื่อดูข้อมูลชีพจรและสุขภาพของคุณ</p>';
    return;
  }

  const badge = vascularBadge(latest.vascularAge, profile.actualAge);
  const arrowIcon = badge.arrow === 'up' ? 'arrowUp' : (badge.arrow === 'down' ? 'arrowDown' : 'chevron');
  const diffText = badge.diff > 0 ? ('อ่อนกว่าอายุจริง ' + badge.diff + ' ปี')
    : badge.diff < 0 ? ('แก่กว่าอายุจริง ' + (-badge.diff) + ' ปี')
    : 'เท่ากับอายุจริง';

  card.innerHTML =
    '<div class="vascular-header">' +
      '<span class="vascular-title">อายุหลอดเลือด</span>' +
      '<button class="icon-btn" onclick="startMeasurement()" title="วัดใหม่">' + icon('finger') + '</button>' +
    '</div>' +
    '<div id="gauge-holder" class="gauge-holder"></div>' +
    '<div class="gauge-value"><span class="gauge-number">' + latest.vascularAge + '</span><span class="gauge-unit">ปี</span></div>' +
    '<div class="vascular-badges">' +
      '<span class="badge badge-' + badge.tone + '">' + icon(arrowIcon) + badge.label + '</span>' +
      '<span class="diff-text">' + diffText + '</span>' +
    '</div>' +
    '<div class="vascular-footer">' +
      '<span class="last-measured">' + icon('report') + ' วัดล่าสุด ' + formatDateTimeThai(latest.timestamp) + '</span>' +
      '<a href="#" class="detail-link" onclick="goToDetail(\'' + latest.id + '\');return false;">ดูรายละเอียด ' + icon('chevron') + '</a>' +
    '</div>';
  renderGauge(document.getElementById('gauge-holder'), { value: latest.vascularAge });

  const prev = history[1] || null;
  const bmi = calcBMI(profile.weightKg, profile.heightCm);

  statsGrid.innerHTML = [
    statCard('wave', 'PWV', latest.pwv, 'm/s', deltaLine(latest.pwv, prev && prev.pwv, 1)),
    statCard('heart', 'ชีพจรพัก', latest.hr, 'ครั้ง/นาที', deltaLine(latest.hr, prev && prev.hr, 0)),
    statCard('droplet', 'ความดันโลหิต', latest.sbp + '/' + latest.dbp, 'mmHg', categoryLine(bpCategory(latest.sbp, latest.dbp))),
    statCard('gauge', 'BMI', bmi.toFixed(1), '', categoryLine(bmiCategory(bmi)))
  ].join('');
}

function statCard(iconName, label, value, unit, subLine) {
  return '<div class="stat-card">' +
    '<div class="stat-top">' + icon(iconName, 'stat-icon') + '<span class="stat-label">' + label + '</span></div>' +
    '<div class="stat-value">' + value + '<span class="stat-unit">' + unit + '</span></div>' +
    '<div class="stat-sub">' + subLine + '</div>' +
  '</div>';
}

function deltaLine(current, previous, decimals) {
  if (previous == null) return '<span class="sub-neutral">' + icon('chevron') + 'การวัดครั้งแรก</span>';
  const diff = Number((current - previous).toFixed(decimals));
  if (diff === 0) return '<span class="sub-neutral">คงที่จากครั้งก่อน</span>';
  const up = diff > 0;
  return '<span class="' + (up ? 'sub-bad' : 'sub-good') + '">' + icon(up ? 'arrowUp' : 'arrowDown') + (up ? '+' : '') + diff + ' จากครั้งก่อน</span>';
}

function categoryLine(cat) {
  const toneClass = cat.tone === 'good' ? 'sub-good' : (cat.tone === 'bad' ? 'sub-bad' : 'sub-warn');
  return '<span class="' + toneClass + '">' + icon('check') + cat.label + '</span>';
}

function goToDetail(id) {
  showPage('page-report-detail');
  renderReportDetail(id);
}
