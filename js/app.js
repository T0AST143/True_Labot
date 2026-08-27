/* ---------- app shell: routing & nav wiring ---------- */

const MAIN_PAGES = ['page-home', 'page-reports', 'page-chat', 'page-news', 'page-profile'];

function showPage(id) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.getElementById(id).classList.add('active');

  const nav = document.getElementById('bottom-nav');
  if (MAIN_PAGES.indexOf(id) !== -1) {
    nav.classList.remove('hidden');
    document.querySelectorAll('.nav-item').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.page === id);
    });
  } else {
    nav.classList.add('hidden');
  }
  window.scrollTo(0, 0);
}

function navigateTo(id) {
  showPage(id);
  if (id === 'page-home') renderHome();
  if (id === 'page-reports') renderReports();
  if (id === 'page-chat') renderChatIntro();
  if (id === 'page-news') renderNews();
  if (id === 'page-profile') renderProfile();
}

function toggleNotifications() {
  document.getElementById('notif-panel').classList.toggle('open');
}

document.addEventListener('click', (e) => {
  const panel = document.getElementById('notif-panel');
  const bell = document.getElementById('bell-btn');
  if (panel && panel.classList.contains('open') && !panel.contains(e.target) && e.target !== bell && !bell.contains(e.target)) {
    panel.classList.remove('open');
  }
});

document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('.nav-item').forEach(btn => {
    btn.addEventListener('click', () => navigateTo(btn.dataset.page));
  });
  document.getElementById('chat-send').addEventListener('click', sendChatMessage);
  document.getElementById('chat-input').addEventListener('keydown', (e) => {
    if (e.key === 'Enter') sendChatMessage();
  });
  navigateTo('page-home');
});
