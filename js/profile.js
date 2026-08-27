/* ---------- profile page ---------- */

function renderProfile() {
  const profile = getProfile();
  const container = document.getElementById('profile-body');
  const bmi = calcBMI(profile.weightKg, profile.heightCm);

  container.innerHTML =
    '<div class="profile-head">' +
      '<div class="avatar avatar-lg">' + initialsFromName(profile.name) + '</div>' +
      '<h2>' + profile.name + '</h2>' +
    '</div>' +
    '<div class="card">' +
      '<label class="field-label">ชื่อ-นามสกุล</label>' +
      '<input id="p-name" class="field-input" type="text" value="' + profile.name + '" />' +
      '<label class="field-label">อายุจริง (ปี)</label>' +
      '<input id="p-age" class="field-input" type="number" value="' + profile.actualAge + '" />' +
      '<label class="field-label">ส่วนสูง (ซม.)</label>' +
      '<input id="p-height" class="field-input" type="number" value="' + profile.heightCm + '" />' +
      '<label class="field-label">น้ำหนัก (กก.)</label>' +
      '<input id="p-weight" class="field-input" type="number" value="' + profile.weightKg + '" />' +
      '<p class="muted-note">BMI ปัจจุบัน: ' + bmi.toFixed(1) + ' (' + bmiCategory(bmi).label + ')</p>' +
      '<button class="btn-primary" onclick="saveProfileForm()">บันทึก</button>' +
    '</div>' +
    '<div class="card">' +
      '<p class="section-label">ข้อมูลของฉัน</p>' +
      '<p class="muted-note">ข้อมูลทั้งหมดถูกเก็บไว้ในเบราว์เซอร์ของคุณเท่านั้น (localStorage) ไม่ถูกส่งออกไปยังเซิร์ฟเวอร์ใด ๆ</p>' +
      '<button class="btn-secondary danger" onclick="clearAllHistory()">' + icon('trash') + '<span>ล้างประวัติการวัดทั้งหมด</span></button>' +
    '</div>' +
    '<div class="disclaimer-box">' +
      icon('report') +
      '<p>แอปนี้เป็นต้นแบบ (prototype) สำหรับสาธิตการวิเคราะห์สัญญาณ PPG เพื่อประมาณอายุหลอดเลือดและค่าสุขภาพอื่น ๆ ยังไม่ใช่เครื่องมือทางการแพทย์ และไม่ควรใช้แทนคำแนะนำของแพทย์</p>' +
    '</div>';
}

function saveProfileForm() {
  const profile = {
    name: document.getElementById('p-name').value.trim() || 'คุณผู้ใช้งาน',
    actualAge: clamp(parseInt(document.getElementById('p-age').value, 10) || 30, 1, 120),
    heightCm: clamp(parseInt(document.getElementById('p-height').value, 10) || 165, 100, 220),
    weightKg: clamp(parseInt(document.getElementById('p-weight').value, 10) || 60, 20, 250)
  };
  saveProfile(profile);
  renderProfile();
  alert('บันทึกข้อมูลเรียบร้อยแล้ว');
}

function clearAllHistory() {
  if (!confirm('ต้องการล้างประวัติการวัดทั้งหมดหรือไม่? ไม่สามารถกู้คืนได้')) return;
  clearHistory();
  renderProfile();
  alert('ล้างประวัติเรียบร้อยแล้ว');
}
