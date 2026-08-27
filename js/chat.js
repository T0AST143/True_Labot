/* ---------- AI chat page (rule-based demo, not a real LLM connection) ---------- */

const CHAT_RULES = [
  { keys: ['pwv', 'ความเร็วคลื่น'], reply: 'PWV (Pulse Wave Velocity) คือความเร็วของคลื่นชีพจรที่วิ่งผ่านหลอดเลือดแดง ยิ่งค่าสูงมักสัมพันธ์กับหลอดเลือดที่แข็งตัวมากขึ้น ค่าที่แสดงในแอปนี้เป็นค่าประมาณจากรูปคลื่น PPG เพียงจุดเดียว จึงมีความคลาดเคลื่อนได้' },
  { keys: ['ความดัน', 'blood pressure', 'bp'], reply: 'ความดันโลหิตที่ประเมินในแอปนี้เป็นการประมาณจากลักษณะรูปคลื่น PPG ไม่ใช่การวัดด้วยเครื่องวัดความดันจริง หากต้องการค่าที่แม่นยำแนะนำให้วัดด้วยเครื่องวัดความดันมาตรฐานร่วมด้วย' },
  { keys: ['bmi', 'น้ำหนัก'], reply: 'BMI คำนวณจากส่วนสูงและน้ำหนักที่คุณกรอกไว้ในโปรไฟล์ ช่วง 18.5-22.9 ถือว่าสมส่วนสำหรับคนเอเชียส่วนใหญ่' },
  { keys: ['หลอดเลือด', 'vascular', 'อายุหลอดเลือด'], reply: 'อายุหลอดเลือดเป็นดัชนีที่สะท้อนความยืดหยุ่นของหลอดเลือด คำนวณจากลักษณะรูปคลื่น PPG (SDPTG aging index) หากอายุหลอดเลือดสูงกว่าอายุจริงมาก ควรออกกำลังกายสม่ำเสมอ ลดอาหารเค็ม/มัน และพบแพทย์เพื่อตรวจเพิ่มเติม' },
  { keys: ['ออกกำลังกาย', 'exercise'], reply: 'การออกกำลังกายแบบแอโรบิกอย่างสม่ำเสมอ (เช่น เดินเร็ว ปั่นจักรยาน) 150 นาทีต่อสัปดาห์ ช่วยเพิ่มความยืดหยุ่นของหลอดเลือดและลดความแข็งตัวของหลอดเลือดได้' },
  { keys: ['อาหาร', 'diet', 'กิน'], reply: 'อาหารที่ดีต่อหลอดเลือด ได้แก่ ผัก ผลไม้ ปลา ถั่ว และไขมันไม่อิ่มตัว ควรลดอาหารเค็มจัด ของทอด และน้ำตาลสูง' }
];

function renderChatIntro() {
  const box = document.getElementById('chat-messages');
  if (box.childElementCount) return;
  appendChatBubble('bot', 'สวัสดีค่ะ ฉันเป็นผู้ช่วย AI ตัวอย่าง (เดโม ยังไม่เชื่อมต่อ AI จริง) ลองถามเกี่ยวกับ PWV ความดัน BMI หรืออายุหลอดเลือดได้เลยค่ะ');
}

function appendChatBubble(who, text) {
  const box = document.getElementById('chat-messages');
  const div = document.createElement('div');
  div.className = 'chat-bubble ' + (who === 'user' ? 'chat-user' : 'chat-bot');
  div.textContent = text;
  box.appendChild(div);
  box.scrollTop = box.scrollHeight;
}

function sendChatMessage() {
  const input = document.getElementById('chat-input');
  const text = input.value.trim();
  if (!text) return;
  appendChatBubble('user', text);
  input.value = '';

  const typing = document.createElement('div');
  typing.className = 'chat-bubble chat-bot chat-typing';
  typing.textContent = 'กำลังพิมพ์...';
  const box = document.getElementById('chat-messages');
  box.appendChild(typing);
  box.scrollTop = box.scrollHeight;

  setTimeout(() => {
    typing.remove();
    const lower = text.toLowerCase();
    const rule = CHAT_RULES.find(r => r.keys.some(k => lower.includes(k)));
    appendChatBubble('bot', rule ? rule.reply : 'ขอบคุณสำหรับคำถามค่ะ ในเวอร์ชันเดโมนี้ฉันตอบได้เฉพาะหัวข้อเกี่ยวกับ PWV ความดัน BMI และอายุหลอดเลือด');
  }, 700);
}
