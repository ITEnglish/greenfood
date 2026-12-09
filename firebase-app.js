import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js';
import { getDatabase, ref, push, set, get, update } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-database.js';
import { getAuth, signInWithEmailAndPassword, onAuthStateChanged, signOut } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js';
import { firebaseConfig } from './firebase-config.js';

const form = document.querySelector('#reservation-form');
const adminScreen = document.querySelector('#admin-screen');
const loginBox = document.querySelector('#admin-login');
const dashboard = document.querySelector('#admin-dashboard');
const resultBox = document.querySelector('#reservation-results');
const isConfigured = Object.values(firebaseConfig).every(value => value && !value.startsWith('YOUR_'));
let db, auth, reservations = [];
const statusNames = { r: '예약중', c: '예약취소', u: '예약사용완료' };
const setMessage = (element, message, error = false) => {
  element.textContent = message;
  element.classList.toggle('error', error);
};
if (isConfigured) {
  const app = initializeApp(firebaseConfig);
  db = getDatabase(app);
  auth = getAuth(app);
  onAuthStateChanged(auth, user => {
    loginBox.hidden = Boolean(user);
    dashboard.hidden = !user;
    if (user && !adminScreen.hidden) loadReservations();
  });
}
form.addEventListener('submit', async event => {
  event.preventDefault();
  const message = form.querySelector('.form-message');
  if (!isConfigured) return setMessage(message, 'Firebase 설정이 필요합니다. firebase-config.js를 확인해 주세요.', true);
  const data = new FormData(form);
  const visitDate = new Date(data.get('r_date'));
  if (visitDate <= new Date()) return setMessage(message, '현재 이후 날짜와 시간을 선택해 주세요.', true);
  try {
    const reservationRef = push(ref(db, 'reservation'));
    await set(reservationRef, {
      idx: reservationRef.key,
      r_name: data.get('r_name').trim(),
      r_date: visitDate.toISOString(),
      rs_date: new Date().toISOString(),
      r_number: Number(data.get('r_number')),
      r_tel: data.get('r_tel').trim(),
      r_status: 'r',
      r_content: data.get('r_content').trim()
    });
    form.reset(); form.elements.r_number.value = 1;
    setMessage(message, '예약 신청이 접수되었습니다. 매장에서 확인 후 연락드리겠습니다.');
  } catch (error) { setMessage(message, `예약 신청에 실패했습니다: ${error.message}`, true); }
});
document.querySelectorAll('[data-open-admin]').forEach(button => button.addEventListener('click', () => {
  adminScreen.hidden = false; document.body.classList.add('admin-open'); window.scrollTo(0, 0);
  if (!isConfigured) setMessage(loginBox.querySelector('.form-message'), 'Firebase 설정 후 관리자 로그인을 사용할 수 있습니다.', true);
}));
document.querySelector('[data-close-admin]').addEventListener('click', () => { adminScreen.hidden = true; document.body.classList.remove('admin-open'); });
document.querySelector('#admin-login-form').addEventListener('submit', async event => {
  event.preventDefault(); const loginForm = event.currentTarget; const message = loginForm.querySelector('.form-message');
  if (!isConfigured) return setMessage(message, 'Firebase 설정이 필요합니다.', true);
  try { await signInWithEmailAndPassword(auth, loginForm.elements.email.value, loginForm.elements.password.value); setMessage(message, '로그인되었습니다.'); }
  catch { setMessage(message, '로그인에 실패했습니다. 관리자 계정과 비밀번호를 확인해 주세요.', true); }
});
document.querySelector('#admin-logout').addEventListener('click', () => signOut(auth));
async function loadReservations() {
  resultBox.textContent = '예약 정보를 불러오는 중입니다.';
  try {
    const snapshot = await get(ref(db, 'reservation'));
    reservations = snapshot.exists() ? Object.entries(snapshot.val()).map(([id, item]) => ({ id, ...item })).sort((a, b) => String(b.rs_date).localeCompare(String(a.rs_date))) : [];
    renderReservations();
  } catch (error) { resultBox.textContent = `예약 조회 오류: ${error.message}`; }
}
function renderReservations() {
  const date = document.querySelector('#filter-date').value;
  const status = document.querySelector('#filter-status').value;
  const term = document.querySelector('#filter-search').value.trim().toLowerCase();
  const filtered = reservations.filter(item => {
    const visitDate = new Date(item.r_date);
    const dateMatch = !date || visitDate.toISOString().slice(0, 10) === date;
    const textMatch = !term || `${item.r_name} ${item.r_tel}`.toLowerCase().includes(term);
    return dateMatch && (!status || item.r_status === status) && textMatch;
  });
  if (!filtered.length) { resultBox.innerHTML = '<p class="empty-state">조건에 맞는 예약이 없습니다.</p>'; return; }
  resultBox.innerHTML = filtered.map(item => `<article class="reservation-row"><div class="reservation-person"><span class="status-badge status-${item.r_status}">${statusNames[item.r_status] || '상태 미정'}</span><h3>${escapeHTML(item.r_name || '')}</h3><p>${escapeHTML(item.r_tel || '')} · ${Number(item.r_number) || 1}명</p><p>${new Date(item.r_date).toLocaleString('ko-KR', { dateStyle: 'medium', timeStyle: 'short' })}</p>${item.r_content ? `<p class="reservation-note">${escapeHTML(item.r_content)}</p>` : ''}</div><label>상태 변경<select data-status-id="${escapeHTML(item.id)}"><option value="r" ${item.r_status === 'r' ? 'selected' : ''}>예약중</option><option value="c" ${item.r_status === 'c' ? 'selected' : ''}>예약취소</option><option value="u" ${item.r_status === 'u' ? 'selected' : ''}>예약사용완료</option></select></label></article>`).join('');
  resultBox.querySelectorAll('[data-status-id]').forEach(select => select.addEventListener('change', async () => {
    try { await update(ref(db, `reservation/${select.dataset.statusId}`), { r_status: select.value }); const item = reservations.find(row => row.id === select.dataset.statusId); item.r_status = select.value; renderReservations(); }
    catch (error) { alert(`상태 변경 실패: ${error.message}`); }
  }));
}
function escapeHTML(value) { return String(value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]); }
['#filter-date', '#filter-status', '#filter-search'].forEach(selector => document.querySelector(selector).addEventListener('input', renderReservations));
