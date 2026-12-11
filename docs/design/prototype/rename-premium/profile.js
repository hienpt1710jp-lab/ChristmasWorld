/* SCR-007 + DLG-011 – hành vi prototype (ĐỀ XUẤT CHG-029, chưa duyệt). Dữ liệu giả, không gọi mạng.
   Một tên duy nhất: vừa để đăng nhập vừa hiện với mọi người (PO 11/12). Đổi tên → lần sau đăng nhập bằng tên mới.
   Quy tắc tên: BR-009: NFC, gộp khoảng trắng, 2–30 ký tự, bắt đầu bằng chữ / số, chỉ chữ, số, khoảng trắng, . _ -
   Trùng tên: không trùng (không phân biệt hoa / thường) với tên của người khác. */
(() => {
const $ = (s, r = document) => r.querySelector(s);
const NAME_RE = /^[\p{L}\p{N}][\p{L}\p{N} ._-]{1,29}$/u;
const TAKEN = ['quốc bảo', 'thu hà', 'đức anh', 'lan chi', 'minh thư', 'santa'];  // tên giả của người khác
const norm = v => v.normalize('NFC').replace(/\s+/g, ' ').trim();
const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const initials = n => { const p = n.trim().split(/\s+/).filter(Boolean); if (!p.length) return '?'; return (p.length === 1 ? p[0].slice(0, 2) : p[0][0] + p[p.length - 1][0]).toUpperCase(); };
const ICON = {
  star: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 3l2.6 5.4 5.9.8-4.3 4.1 1 5.9L12 16.4l-5.2 2.8 1-5.9-4.3-4.1 5.9-.8z"/></svg>',
  info: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 7.8v.2"/></svg>',
  err: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7.5v5.5M12 16.4v.1"/></svg>',
  check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
  arrow: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>',
};

// ---------- dây đèn header (giống POP-002 / SCR-007 R1.1) ----------
(() => {
  const c = ['#F2B84B', '#E0464B', '#5FB98A', '#9FD3F0'], pts = [];
  for (let x = 24; x < 960; x += 44) pts.push([x, 13 + 3 * Math.sin(x / 30)]);
  $('#garland').outerHTML = `<svg class="garland" viewBox="0 0 960 30" preserveAspectRatio="xMidYMin slice" aria-hidden="true"><path d="M0 6Q120 26 240 8T480 8T720 8T960 6" fill="none" stroke="rgba(8,20,38,.7)" stroke-width="1.6"/>${pts.map(([x, y], i) => `<g transform="translate(${x} ${y})"><circle cy="8" r="7" fill="${c[i % 4]}" opacity=".28"/><rect x="-1.8" y="-1" width="3.6" height="3.8" rx="1" fill="#55657A"/><ellipse cy="7.6" rx="3.4" ry="5" fill="${c[i % 4]}"/></g>`).join('')}</svg>`;
})();

// ---------- trạng thái ----------
const S = { current: 'Minh Anh', premium: 'yes', premLoading: false, saving: false, failNext: false, slow: false };
const inp = $('#nmIn'), err = $('#nmErr'), help = $('#nmHelp'), btn = $('#nmSave');

function paintHeader() {
  $('#hdrName').textContent = S.current; $('#hdrAv').textContent = initials(S.current);
  $('#hdrChip').innerHTML = S.premium === 'yes' ? `<span class="pchip yes">${ICON.star}Premium</span>` : '';
}
function paintCount() { $('#nmCount').textContent = `${[...norm(inp.value)].length}/30`; }
function paintPreview() {
  const v = norm(inp.value);
  $('#prevName').textContent = v || 'Tên của bạn';
  $('#prevName').className = 'n' + (v ? '' : ' ph');
}
function setErr(msg) {
  if (msg) { err.hidden = false; err.querySelector('span').textContent = msg; help.hidden = true; inp.setAttribute('aria-invalid', 'true'); inp.setAttribute('aria-describedby', 'nmErr'); }
  else { err.hidden = true; help.hidden = false; inp.removeAttribute('aria-invalid'); inp.setAttribute('aria-describedby', 'nmHelp'); }
}
function validate(v) {
  if (!v) return 'Hãy nhập tên.';
  if ([...v].length < 2) return 'Tên cần ít nhất 2 ký tự.';
  if (!NAME_RE.test(v)) return 'Tên 2–30 ký tự, bắt đầu bằng chữ hoặc số; chỉ dùng chữ, số, khoảng trắng và . _ -';
  if (v === S.current) return 'Tên mới đang giống tên hiện tại.';
  if (TAKEN.includes(v.toLocaleLowerCase('vi'))) return `Tên «${v}» đã có người dùng. Chọn tên khác nhé.`;
  return '';
}
function banner(kind) {
  const b = $('#nmBanner');
  if (kind === 'net') b.innerHTML = `<div class="banner error" role="alert">${ICON.err}<div>Chưa lưu được tên mới. Kiểm tra kết nối rồi thử lại nhé – tên cũ vẫn giữ nguyên.</div><button class="act" type="button" data-act="retry">Thử lại</button></div>`;
  else b.innerHTML = '';
}
function setBusy(on) {
  S.saving = on; btn.setAttribute('aria-busy', on ? 'true' : 'false'); inp.readOnly = on;
  btn.innerHTML = on ? '<span class="spin" aria-hidden="true"></span><span>Đang lưu…</span>' : 'Lưu tên mới';
}
let toastT = 0;
function toast(html) { const t = $('#toast'); t.innerHTML = ICON.check + `<span>${html}</span>`; t.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => (t.hidden = true), 3500); }

function save() {
  if (S.saving) return;
  const v = norm(inp.value); inp.value = v; paintCount(); paintPreview();
  const m = validate(v); setErr(m); banner('');
  if (m) { inp.focus(); return; }
  setBusy(true); tell();
  setTimeout(() => {
    setBusy(false);
    if (S.failNext) { banner('net'); tell(); return; }
    S.current = v; paintHeader(); toast(`Đã đổi tên thành «${esc(v)}» – lần sau đăng nhập bằng tên này nhé.`); tell();
  }, S.slow ? 60000 : 900);
}
$('#nmForm').addEventListener('submit', e => { e.preventDefault(); save(); });
inp.addEventListener('input', () => { paintCount(); paintPreview(); if (!err.hidden) { const m = validate(norm(inp.value)); if (!m) setErr(''); } });
inp.addEventListener('blur', () => { const v = norm(inp.value); if (v && v !== S.current) setErr(validate(v)); });
$('#nmBanner').addEventListener('click', e => { if (e.target.closest('[data-act=retry]')) { S.failNext = false; save(); } });

// ---------- Trạng thái Premium (PremiumStatus) ----------
function paintPrem() {
  const box = $('#nmPrem');
  if (S.premLoading) { box.innerHTML = '<span class="sk" style="width:96px;height:24px"></span><span class="sk" style="height:16px"></span>'; return; }
  // Premium: chỉ báo đã hứa (Đồng ý không rút lại được → không có nút). Thường: chỉ nút "Đổi ý". Chưa trả lời: mời xem lời mời.
  if (S.premium === 'yes') box.innerHTML = `<span class="pchip yes">${ICON.star}Premium</span><span>Đã hứa tặng 1 thẻ ước vào kho quà.</span>`;
  else if (S.premium === 'no') box.innerHTML = `<span class="pchip no">Thành viên thường</span><button class="plink inline" type="button" data-act="dlg" aria-haspopup="dialog" aria-label="Đổi ý – xem lại lời mời Premium">Đổi ý${ICON.arrow}</button>`;
  else box.innerHTML = `<span class="pchip none">Chưa trả lời</span><span>Lời mời Premium đang chờ bạn.</span><button class="plink" type="button" data-act="dlg" aria-haspopup="dialog">Xem lời mời Premium${ICON.arrow}</button>`;
}
$('#nmPrem').addEventListener('click', e => { if (e.target.closest('[data-act=dlg]')) openDlg(); });

// ---------- DLG-011 Lời mời Premium ----------
const scrim = $('#dlgScrim'), dlg = $('#dlg');
const D = { choice: null, want: null, saving: false, err: false, fail: false };
let backEl = null, dT = 0;
function paintOffer() {
  const locked = S.premium === 'yes';
  dlg.querySelectorAll('.po-opt').forEach(b => { b.setAttribute('aria-pressed', String(b.dataset.choice === D.choice)); const off = locked && b.dataset.choice === 'no'; b.disabled = off; b.classList.toggle('off', off); });
  const r = $('#poRes'); r.className = 'po-res';
  if (D.saving) r.innerHTML = `<span class="spin" aria-hidden="true"></span><span>${D.want === 'yes' ? 'Đang cất thẻ ước vào kho…' : 'Đang ghi vào sổ…'}</span>`;
  else if (D.err) { r.classList.add('err'); r.innerHTML = `${ICON.err}<span>${D.want === 'yes' ? 'Chưa cất được thẻ ước vào kho.' : 'Chưa lưu được lựa chọn.'} <button type="button" class="po-retry" data-act="retry">Thử lại</button><small>Không sao – bạn vẫn đổi tên được như thường.</small></span>`; }
  else if (locked && D.choice === 'yes') { r.classList.add('ok-yes'); r.innerHTML = `${ICON.star}<span><b>Đã ký!</b> Chào thành viên Premium. Thẻ ước ghi tên <b>${esc(S.current)}</b> đã vào kho quà. Muốn giữ bí mật tới 25/12 thì đổi tên ngay nhé.</span>`; }
  else if (S.premium === 'no' && D.choice === 'no') { r.classList.add('ok-no'); r.innerHTML = `${ICON.info}<span><b>Đã ghi nhận.</b> Không sao, hệ thống rộng lượng lắm: bạn vẫn đổi tên được như thường.</span>`; }
  else r.innerHTML = '';
}
// Bấm là lưu ngay. Đã Đồng ý → khóa (không đổi sang Không đồng ý).
function choose(c) {
  if (D.saving || S.premium === 'yes') return;
  if (c === S.premium && !D.err) { D.choice = c; paintOffer(); return; }
  saveChoice(c);
}
function saveChoice(c) {
  D.choice = c; D.want = c; D.saving = true; D.err = false; paintOffer(); tell();
  clearTimeout(dT);
  dT = setTimeout(() => {
    D.saving = false;
    if (D.fail) { D.err = true; D.choice = S.premium; } else { S.premium = c; D.choice = c; paintHeader(); paintPrem(); }
    paintOffer(); tell();
    const f = dlg.querySelector(D.err ? '.po-retry' : '.po-opt[aria-pressed=true]'); f && f.focus();
  }, S.slow ? 60000 : 750);
}
function openDlg() { backEl = document.activeElement; D.choice = S.premium; D.err = false; D.saving = false; paintOffer(); scrim.hidden = false; dlg.focus(); tell(); }
function closeDlg() { if (scrim.hidden) return; scrim.hidden = true; (backEl && document.contains(backEl) ? backEl : $('#nmPrem .plink') || $('#nmPrem'))?.focus(); tell(); }
scrim.addEventListener('click', e => {
  if (e.target === scrim) return closeDlg();                       // bấm nền tối = đóng (Dialog chuẩn của app)
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.choice) return choose(b.dataset.choice);
  if (b.dataset.act === 'retry') { D.fail = false; return saveChoice(D.want || 'yes'); }
  if (b.dataset.act === 'close') closeDlg();
});
scrim.addEventListener('keydown', e => {
  if (e.key === 'Escape') { e.preventDefault(); closeDlg(); return; }
  if (e.key === 'Tab') { const f = [...dlg.querySelectorAll('button:not([disabled])')]; const i = f.indexOf(document.activeElement); if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); } else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); } }
});

// mật khẩu: hiện / ẩn
document.querySelectorAll('.pw-eye').forEach(b => b.addEventListener('click', () => { const i = b.previousElementSibling, show = i.type === 'password'; i.type = show ? 'text' : 'password'; b.setAttribute('aria-label', show ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'); }));

// ---------- vào từ POP-003: /profile#ten-hien-thi ----------
function arriveFromPopup() {
  const sec = $('#ten-hien-thi'); sec.scrollIntoView({ block: 'start', behavior: 'auto' });
  sec.classList.remove('flash'); void sec.offsetWidth; sec.classList.add('flash');
  inp.focus({ preventScroll: true }); inp.select();
}
if (location.hash === '#ten-hien-thi') setTimeout(arriveFromPopup, 300);
addEventListener('hashchange', () => { if (location.hash === '#ten-hien-thi') arriveFromPopup(); });

// ---------- điều khiển từ index.html (chỉ có trong prototype) ----------
function tell() { parent !== window && parent.postMessage({ pf: { name: S.current, premium: S.premium, saving: S.saving || D.saving, dlg: !scrim.hidden } }, '*'); }
function reset() {
  Object.assign(S, { current: 'Minh Anh', premium: 'yes', premLoading: false, failNext: false, slow: false });
  setBusy(false); inp.value = S.current; setErr(''); banner(''); D.fail = false; closeDlg(); $('#toast').hidden = true;
  document.querySelectorAll('.sk-hdr').forEach(n => n.remove()); $('#hdrName').hidden = false; $('#nmForm').hidden = false;
  document.querySelector('.nm-skel')?.remove();
}
const SCEN = {
  normal() {},
  editing() { inp.value = 'Tuyết Nhi'; inp.focus(); },
  empty() { inp.value = ''; save(); },
  short() { inp.value = 'A'; save(); },
  invalid() { inp.value = '@@Santa Claus'; save(); },
  taken() { inp.value = 'Quốc Bảo'; save(); },
  same() { inp.value = 'Minh  Anh '; save(); },
  saving() { S.slow = true; inp.value = 'Tuyết Nhi'; save(); },
  saved() { inp.value = 'Tuyết Nhi'; save(); },
  neterr() { S.failNext = true; inp.value = 'Tuyết Nhi'; save(); },
  long() { inp.value = 'Nguyễn Trần Hoàng Bảo Ngọc Anh'; S.current = inp.value; },
  loading() {
    S.premLoading = true;
    $('#hdrName').hidden = true; $('#hdrName').insertAdjacentHTML('afterend', '<span class="sk sk-hdr" style="width:140px;height:24px;margin:2px 0 6px"></span>');
    $('#nmForm').hidden = true;
    $('#nmForm').insertAdjacentHTML('afterend', '<div class="nm-skel" aria-busy="true" aria-label="Đang tải" style="display:flex;flex-direction:column;gap:12px"><span class="sk" style="width:160px;height:18px"></span><span class="sk" style="height:52px;border-radius:12px"></span><span class="sk" style="height:44px;border-radius:12px"></span><span class="sk" style="width:70%;height:16px"></span></div>');
  },
  popup() { inp.value = S.current; arriveFromPopup(); },
};
addEventListener('message', e => {
  const d = (e.data || {}).pf; if (!d) return;
  if ('rm' in d) document.body.classList.toggle('rm', !!d.rm);
  if (d.scene) { reset(); if ('premium' in d) S.premium = d.premium; SCEN[d.scene]?.(); }
  else if ('premium' in d) S.premium = d.premium;
  paintHeader(); paintCount(); paintPreview(); paintPrem();
  if (d.dlg) {
    openDlg();
    if (d.dlg === 'saving') { S.slow = true; saveChoice('yes'); }
    if (d.dlg === 'err') { D.fail = true; saveChoice('yes'); }
    if (d.dlg === 'yes') saveChoice('yes');
  }
  tell();
});
window.PF = { S, D, save, saveChoice, openDlg, closeDlg, choose, arriveFromPopup, SCEN, reset };
paintHeader(); paintCount(); paintPreview(); paintPrem();
})();
