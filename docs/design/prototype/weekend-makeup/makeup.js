/* CHG-030 (ĐỀ XUẤT, chưa duyệt) – prototype màn Lịch: câu chuyên cần trên dải tuần lộc (GL-05), thẻ / chip "Chuỗi chăm chỉ",
   DLG-012, ô lịch mở bù ngày 25/12, thẻ quà mở bù (SCR-005). Dữ liệu giả, không gọi mạng.
   PO trả lời 11/12/2026: không tính T7 19 / CN 20 · câu nhắc chạy sau câu trúng quà, cách một khoảng · hiện tiến độ · đủ chuỗi là chắc chắn được mở bù · BTC bổ sung kho trước 25/12.
   Quy tắc: chuỗi = 9 ngày làm việc 14–18, 21–24/12, mỗi ngày ≥ 1 lượt bất kỳ. Đủ chuỗi → 25/12 từ 11:11 đến 23:59
   mở bù mỗi thứ Bảy / Chủ nhật đã lỡ (từ ngày bắt đầu lịch đến 20/12), mỗi ngày 1 lượt. */
(() => {
const $ = (s, r = document) => r.querySelector(s);
const DSK = document.body.dataset.size === '1440';
const DATA = JSON.parse($('#tileData').textContent);
const START = 3, REQ = [14, 15, 16, 17, 18, 21, 22, 23, 24], WKND = [5, 6, 12, 13, 19, 20];
const WD = ['Chủ nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];
const WDS = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];
const wd = d => new Date(Date.UTC(2026, 11, d)).getUTCDay();
const dd = d => String(d).padStart(2, '0');
const sv = (p, o = {}) => `<svg viewBox="0 0 24 24" fill="${o.fill || 'none'}" stroke="${o.fill ? 'none' : 'currentColor'}" stroke-width="${o.w || 2.2}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
const I = {
  check: sv('<path d="M5 12.5l4.5 4.5L19 7.5"/>', { w: 3 }),
  x: sv('<path d="M7 7l10 10M17 7L7 17"/>', { w: 3 }),
  clock: sv('<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>'),
  gift: sv('<rect x="3.5" y="9" width="17" height="11" rx="1.5"/><path d="M2.5 9h19M12 9v11M12 9c-2-4-6-4-5-1.5S12 9 12 9s4 0 5-1.5S14 5 12 9z"/>'),
  star: sv('<path d="M12 3l2.6 5.4 5.9.8-4.3 4.1 1 5.9L12 16.4l-5.2 2.8 1-5.9-4.3-4.1 5.9-.8z"/>', { fill: 'currentColor' }),
  lock: sv('<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>'),
  chev: sv('<path d="M9 6l6 6-6 6"/>', { w: 2.6 }),
  calcheck: sv('<rect x="3.5" y="5" width="17" height="15" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4M9 15l2 2 4-4"/>'),
  info: sv('<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 7.8v.2"/>'),
  err: sv('<circle cx="12" cy="12" r="9"/><path d="M12 7.5v5.5M12 16.4v.1"/>'),
  ok: sv('<circle cx="12" cy="12" r="9"/><path d="M8 12.5l3 3 5-6"/>'),
  close: sv('<path d="M6 6l12 12M18 6L6 18"/>', { w: 2.4 }),
  arrow: sv('<path d="M5 12h14M13 6l6 6-6 6"/>', { w: 2.4 }),
  bolt: sv('<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>'),
};
const TYPE_ICON = {
  gift: '<rect x="3.5" y="9" width="17" height="11" rx="1.5"/><path d="M2.5 9h19M12 9v11M12 9c-2-4-6-4-5-1.5S12 9 12 9s4 0 5-1.5S14 5 12 9z"/>',
  riddle: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.3-1 .9-1 1.7M12 16.5v.1"/>',
  image: '<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="10" r="1.8"/><path d="M21 16l-5-5-9 8"/>',
  music: '<path d="M9 18V5l11-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/>',
  ticket: '<path d="M3 7h18v4a2 2 0 0 0 0 4v4H3v-4a2 2 0 0 0 0-4z"/><path d="M14 7v12"/>',
  luck: '<path d="M12 3l2.2 6.6L21 11l-6.8 2.4L12 20l-2.2-6.6L3 11l6.8-2.4z"/>',
};
const TYPE_NAME = { gift: 'quà tặng', riddle: 'câu đố', image: 'meme', music: 'bài hát', ticket: 'voucher', luck: 'chúc may mắn' };
const DAY_TYPE = { 3: 'riddle', 4: 'image', 5: 'gift', 6: 'ticket', 7: 'music', 8: 'gift', 9: 'riddle', 10: 'image', 11: 'image', 12: 'luck', 13: 'luck', 14: 'gift', 15: 'ticket', 16: 'riddle', 17: 'music', 18: 'image', 19: 'gift', 20: 'ticket', 21: 'luck', 22: 'riddle', 23: 'gift', 24: 'music' };
const MK_GIFT = {
  5: { t: 'gift', n: 'Quà tặng', title: 'Quà tặng dành cho bạn', body: 'present', txt: 'Một hộp socola Bỉ 12 viên – ghé bàn ban tổ chức nhận quà nhé!' },
  6: { t: 'ticket', n: 'Voucher', title: 'Voucher cà phê 50.000đ', body: 'code', code: 'XMAS-7Q2K' },
  13: { t: 'luck', n: 'Chúc may mắn', title: 'Chúc may mắn lần sau!', body: 'luck', txt: 'Món quà cuối tuần này trốn kỹ quá – nhưng bạn vẫn là người chăm chỉ nhất văn phòng!' },
  19: { t: 'gift', n: 'Quà tặng', title: 'Quà tặng dành cho bạn', body: 'present', txt: 'Thú bông tuần lộc mũi đỏ – ghé bàn ban tổ chức nhận quà nhé!' },
  20: { t: 'ticket', n: 'Thẻ điện thoại', title: 'Thẻ điện thoại 50.000đ', body: 'code', code: '4815 2026 1225' },
  12: { t: 'gift', n: 'Quà tặng', title: 'Quà tặng dành cho bạn', body: 'present', txt: 'Bộ cốc sứ in hình người tuyết – ghé bàn ban tổ chức nhận quà nhé!' },
};
const WINNERS = [['Minh Thư', 'Voucher Highlands 50.000đ'], ['Quốc Bảo', 'Thẻ làm theo ý mình'], ['Thu Hà', 'Bài hát “Last Christmas”'], ['Đức Anh', 'Thẻ điện thoại 50.000đ'], ['Lan Chi', 'Một ly trà sữa size L']];
const MY_GIFT = 'Voucher cà phê 50.000đ';

// ---- Kịch bản (tài khoản giả "Minh Anh"; lịch bắt đầu 03/12) ----
const D0 = [3, 4, 7, 8, 9, 11, 12];                 // trước 14/12: lỡ 05, 06 (cuối tuần), 10 (thứ Năm), 13 (CN)
const FULL = [...D0, 14, 15, 16, 17, 18, 20, 21, 22, 23, 24]; // đủ chuỗi; lỡ thêm 19 (T7)
const SC = {
  pre: { day: 12, time: '09:30', drawn: [3, 4, 7, 8, 9, 11] },
  keep: { day: 17, time: '10:15', drawn: [...D0, 14, 15, 16] },
  keepDone: { day: 17, time: '15:40', drawn: [...D0, 14, 15, 16, 17] },
  broken: { day: 18, time: '09:40', drawn: [...D0, 14, 15, 17] },
  complete: { day: 24, time: '16:20', drawn: FULL },
  wait: { day: 25, time: '10:30', drawn: FULL },
  open: { day: 25, time: '11:32', drawn: FULL },
  done: { day: 25, time: '14:05', drawn: FULL, made: [5, 6, 13, 19] },
  notEligible: { day: 25, time: '11:32', drawn: [...D0, 14, 15, 17, 18, 21, 22, 23, 24] },
  noMissed: { day: 25, time: '11:32', drawn: [3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24] },
  loading: { day: 17, time: '10:15', drawn: [...D0, 14, 15, 16], loading: true },
};
const S = { key: 'keep', drawn: new Set(), made: new Set(), rm: false, failNext: false, tkK: 0 };

function model() {
  const sc = SC[S.key], today = sc.day, t = sc.time, drawn = S.drawn;
  let status = 'upcoming', brokenOn = null, done = 0, todayPending = false;
  if (today >= 14) {
    for (const r of REQ) {
      if (r < today) { if (drawn.has(r)) done++; else if (brokenOn == null) brokenOn = r; }
      else if (r === today) { if (drawn.has(r)) done++; else todayPending = true; }
    }
    status = brokenOn != null ? 'broken' : done === REQ.length ? 'complete' : 'active';
  }
  const missedW = WKND.filter(d => d >= START && d < today && d <= 20 && !drawn.has(d));
  const mk = today === 25 && status === 'complete' ? (t < '11:11' ? 'wait' : 'open') : null;
  const left = mk ? missedW.filter(d => !S.made.has(d)) : [];
  const nextReq = REQ.find(r => r > today);
  return { sc, today, t, drawn, status, brokenOn, done, todayPending, missedW, mk, left, nextReq };
}

// ---------- ô lịch ----------
const Z = DSK ? { h: 112, r: 13, nl: 12, nt: 2, fs: 48, lh: 54, ic: 33, io: 13, lb: 'height: 23px; padding: 0 10px; font-size: 13px; line-height: 23px', bd: 30, bi: 18, bo: 8 }
              : { h: 68, r: 10, nl: 7, nt: 1, fs: 30, lh: 34, ic: 20, io: 8, lb: 'height: 18px; padding: 0 8px; font-size: 10px; line-height: 18px', bd: 18, bi: 11, bo: 5 };
const btnStyle = extra => `position: relative; width: 100%; height: ${Z.h}px; box-sizing: border-box; padding: 0; margin: 0; border: none; border-radius: ${Z.r}px; overflow: hidden; cursor: pointer; font-family: inherit; ${extra}`;
const num = (d, c) => `<span style="position: absolute; left: ${Z.nl}px; top: ${Z.nt}px; font-family: 'Caveat Brush', 'Be Vietnam Pro', cursive; font-size: ${Z.fs}px; line-height: ${Z.lh}px; color: ${c}; ">${d}</span>`;
const typeIcon = d => `<span style="position: absolute; right: ${Z.io}px; bottom: ${Z.io}px"><svg aria-hidden="true" width="${Z.ic}" height="${Z.ic}" viewBox="0 0 24 24" style="display: block; fill: none; stroke: #1E4A8C; stroke-width: 1.75; stroke-linecap: round; stroke-linejoin: round">${TYPE_ICON[DAY_TYPE[d]]}</svg></span>`;
const todayLbl = (bg = '#D7353B') => `<span style="position: absolute; left: 50%; bottom: -8px; transform: translateX(-50%); ${Z.lb}; border-radius: 9px; background: ${bg}; color: #FFFFFF; font-weight: 700; white-space: nowrap; box-shadow: 0 0 0 2px #FFFFFF">Hôm nay</span>`;
const RING = 'overflow: visible; box-shadow: 0 0 0 3px #F2B84B, 0 8px 18px rgba(215,53,59,0.35)';
function tileHTML(d, st) {
  const D = `${dd(d)}/12`, wdn = WD[wd(d)];
  switch (st) {
    case 'none': return `<button disabled aria-label="${D}, không có quà" style="${btnStyle('background: #22385A')}">${num(d, '#9DB0C8')}</button>`;
    case 'missed': return `<button data-d="${d}" data-st="missed" aria-label="${D}, ${wdn}, đã lỡ" style="${btnStyle('background: #22385A')}">${num(d, '#9DB0C8')}</button>`;
    case 'opened': return `<button data-d="${d}" data-st="opened" aria-label="${D}, đã mở, ${TYPE_NAME[DAY_TYPE[d]]}" style="${btnStyle('background: #F5F8FC; box-shadow: inset 0 0 0 1.5px #CFDCEA')}">${num(d, '#D7353B')}${typeIcon(d)}</button>`;
    case 'today_opened': return `<button data-d="${d}" data-st="opened" aria-label="${D}, hôm nay, đã mở" style="${btnStyle('background: #F5F8FC; ' + RING)}">${num(d, '#D7353B')}${typeIcon(d)}${todayLbl('#1E6B3A')}</button>`;
    case 'today': {
      const m = DATA.motifs[d];
      return `<button data-d="${d}" data-st="today" aria-label="${D}, hôm nay, mở quà" style="${btnStyle(m.bg + '; ' + RING)}"><span style="position: absolute; inset: 0; border-radius: ${Z.r}px; overflow: hidden">${m.svg}</span>${num(d, m.num)}${todayLbl()}</button>`;
    }
    case 'locked': {
      const m = DATA.motifs[d];
      return `<button data-d="${d}" data-st="locked" aria-label="${D}, chưa đến" style="${btnStyle(m.bg)}">${m.svg}<span style="position: absolute; inset: 0; background: rgba(14,39,71,0.62)"></span>${num(d, '#F5F8FC')}<span style="position: absolute; right: ${Z.bo}px; top: ${Z.bo}px; width: ${Z.bd}px; height: ${Z.bd}px; border-radius: 50%; background: #FFFFFF; display: flex; align-items: center; justify-content: center"><svg aria-hidden="true" width="${Z.bi}" height="${Z.bi}" viewBox="0 0 24 24" style="display: block; fill: none; stroke: #1E4A8C; stroke-width: 2.2; stroke-linecap: round; stroke-linejoin: round"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg></span></button>`;
    }
    case 'mk_wait': return `<button class="mk-wait" data-d="${d}" data-st="mk_wait" aria-label="${D}, ${wdn} đã lỡ, mở bù lúc 11:11" style="${btnStyle('background: #22385A; overflow: visible')}"><span class="mk-ring"></span>${num(d, '#B9CDE6')}<span class="mk-badge clock">${I.clock}</span><span class="mk-lbl time">11:11</span></button>`;
    case 'mk_ready': return `<button class="mk-ready" data-d="${d}" data-st="mk_ready" aria-label="${D}, ${wdn}, mở bù được – mở quà" style="${btnStyle('background: #1E4A8C; overflow: visible')}"><span class="mk-ring"></span>${num(d, '#FFFFFF')}<span style="position: absolute; right: ${Z.io}px; bottom: ${Z.io + (DSK ? 4 : 2)}px; color: #F2B84B; width: ${Z.ic}px; height: ${Z.ic}px">${I.gift}</span><span class="mk-lbl red">Mở bù</span></button>`;
    case 'mk_opened': return `<button data-d="${d}" data-st="mk_opened" aria-label="${D}, đã mở bù, ${TYPE_NAME[MK_GIFT[d]?.t || 'gift']}" style="${btnStyle('background: #F5F8FC; box-shadow: inset 0 0 0 1.5px #CFDCEA')}">${num(d, '#D7353B')}<span style="position: absolute; right: ${Z.io}px; bottom: ${Z.io}px"><svg aria-hidden="true" width="${Z.ic}" height="${Z.ic}" viewBox="0 0 24 24" style="display: block; fill: none; stroke: #1E4A8C; stroke-width: 1.75; stroke-linecap: round; stroke-linejoin: round">${TYPE_ICON[MK_GIFT[d]?.t || 'gift']}</svg></span><span class="mk-badge star" title="Đã mở bù">${I.star}</span></button>`;
  }
}
function stateOf(d, m) {
  if (d < START) return 'none';
  if (d < m.today) {
    if (m.drawn.has(d)) return 'opened';
    if (m.mk && m.missedW.includes(d)) return S.made.has(d) ? 'mk_opened' : m.mk === 'wait' ? 'mk_wait' : 'mk_ready';
    return 'missed';
  }
  if (d === m.today) return m.drawn.has(d) ? 'today_opened' : 'today';
  return 'locked';
}

// ---------- vùng trên màn ----------
const grid = $('#grid'), cta = $('#cta'), legend = $('#legend'), evRow = $('#evRow');
let right = null, banner = document.createElement('div'), stk = document.createElement('section');
banner.id = 'mkBanner';
if (DSK) {
  right = document.createElement('div'); right.id = 'rightCol';
  right.style.cssText = 'display:flex;flex-direction:column;gap:16px;width:616px';
  grid.parentNode.insertBefore(right, grid); right.appendChild(banner); right.appendChild(grid);
  stk.className = 'stk'; stk.setAttribute('aria-labelledby', 'stkT');
  legend.parentNode.insertBefore(stk, legend);
} else {
  grid.parentNode.insertBefore(banner, grid);
  evRow.style.cssText += ';align-self:stretch';
}
const chip = document.createElement('button'); chip.type = 'button'; chip.className = 'stk-chip'; chip.setAttribute('aria-haspopup', 'dialog');
if (!DSK) evRow.appendChild(chip);
const legendHTML = legend.innerHTML;

function dotsHTML(m, big) {
  const li = r => {
    let c = 'up', inner = '', lab = 'chưa đến';
    if (m.drawn.has(r) && r <= m.today) { c = 'done'; inner = I.check; lab = 'đã bốc'; }
    else if (r < m.today) { c = 'miss'; inner = I.x; lab = 'không bốc – đứt chuỗi'; }
    else if (r === m.today) { c = 'today'; lab = 'hôm nay, chưa bốc'; }
    return `<li class="${c}" aria-label="${WDS[wd(r)]} ${dd(r)}/12: ${lab}"><span class="dot">${inner}</span><span class="d">${r}</span></li>`;
  };
  return `<ol class="stk-days" aria-label="Các ngày làm việc 14 → 24/12">${[14, 15, 16, 17, 18].map(li).join('')}<li class="gap" aria-label="Thứ Bảy 19, Chủ nhật 20: không bắt buộc"><span class="dot">${big ? 'T7·CN' : 'T7·CN'}</span><span class="d">&nbsp;</span></li>${[21, 22, 23, 24].map(li).join('')}</ol>`;
}
const listDays = a => a.length ? a.map(dd).join(', ') + '/12' : '';
function streakMsg(m) {
  const n = m.missedW.length;
  if (m.status === 'upcoming') return { cls: '', html: 'Bắt đầu từ thứ Hai <b>14/12</b>: mỗi ngày làm việc bốc ít nhất 1 lượt.' };
  if (m.status === 'broken') return { cls: '', html: `Chuỗi đứt ngày <b>${dd(m.brokenOn)}/12</b> – lần này không mở bù được. Quà mỗi ngày vẫn chờ bạn!` };
  if (m.status === 'complete') return { cls: 'ok', html: n ? `Đủ 9/9! Đúng <b>11:11 ngày 25/12</b> mở bù <b>${n}</b> quà cuối tuần đã lỡ (${listDays(m.missedW)}).` : 'Đủ 9/9! Bạn không lỡ cuối tuần nào – siêng quá!' };
  if (m.todayPending) return { cls: '', html: `Hôm nay chưa bốc – giữ chuỗi bằng 1 lượt trước <b>23:59</b> nhé.` };
  const nx = m.nextReq;
  return { cls: '', html: `Giữ chuỗi tốt lắm! Hẹn ${WD[wd(nx)].toLowerCase()} <b>${dd(nx)}/12</b>${wd(nx) === 1 ? ' – thứ Bảy, Chủ nhật không bắt buộc' : ''}.` };
}
function renderStreak(m) {
  if (DSK) {
    if (m.sc.loading) { stk.hidden = false; stk.innerHTML = '<div class="skel" style="height:22px;width:60%"></div><div class="skel" style="height:28px;margin-top:14px"></div><div class="skel" style="height:16px;width:85%;margin-top:12px"></div>'; return; }
    stk.hidden = m.today >= 25;
    if (stk.hidden) return;
    const msg = streakMsg(m);
    stk.innerHTML = `<div class="stk-top"><span class="stk-ic">${I.calcheck}</span><h2 id="stkT">Chuỗi chăm chỉ<small>Ngày làm việc 14 → 24/12</small></h2><span class="stk-n" aria-label="${m.done} trên 9 ngày">${m.done}<small>/9</small></span><button type="button" class="stk-more" data-act="sd" aria-haspopup="dialog" aria-label="Xem chi tiết Chuỗi chăm chỉ">${I.chev}</button></div>${dotsHTML(m)}<p class="stk-msg ${msg.cls}">${msg.html}</p>`;
  } else {
    if (m.sc.loading) { chip.hidden = true; return; }
    if (m.today >= 25) {
      chip.hidden = !(m.mk && m.missedW.length);
      chip.className = 'stk-chip gold';
      const ct = m.mk === 'wait' ? 'Mở bù 11:11' : m.left.length ? `Mở bù · còn ${m.left.length}` : 'Đã mở bù';
      chip.innerHTML = `${I.gift}<span>${ct}</span>${I.chev}`;
      chip.setAttribute('aria-label', (m.mk === 'wait' ? `Mở bù ${m.missedW.length} quà cuối tuần lúc 11:11` : `Mở bù quà cuối tuần: còn ${m.left.length} trên ${m.missedW.length}`) + ' – xem chi tiết');
      return;
    }
    chip.hidden = false; chip.className = 'stk-chip' + (m.status === 'complete' ? ' gold' : '');
    const mini = [14, 15, 16, 17, 18, 0, 21, 22, 23, 24].map(r => r === 0 ? '<i class="gap"></i>' : `<i class="${m.drawn.has(r) && r <= m.today ? 'done' : r < m.today ? 'miss' : r === m.today ? 'today' : ''}"></i>`).join('');
    const txt = m.status === 'upcoming' ? 'Từ 14/12' : m.status === 'broken' ? 'Đứt chuỗi' : `${m.done}/9`;
    chip.innerHTML = `<span class="mini" aria-hidden="true">${mini}</span><span>${txt}</span>${I.chev}`;
    chip.setAttribute('aria-label', `Chuỗi chăm chỉ: ${m.status === 'broken' ? 'đã đứt' : m.done + ' trên 9 ngày'} – xem chi tiết`);
  }
}
function renderBanner(m) {
  let h = '';
  if (m.today === 25 && m.status === 'complete') {
    const n = m.missedW.length;
    if (!n) h = `<div class="mbn ok" role="status">${I.star}<div><b>Siêng quá!</b> Bạn giữ đủ chuỗi và không lỡ ngày cuối tuần nào – không có quà cần mở bù.</div></div>`;
    else if (m.mk === 'wait') h = `<div class="mbn info" role="status">${I.clock}<div><b>Bạn giữ đủ chuỗi chăm chỉ!</b> Đúng 11:11 hôm nay mở bù ${n} quà cuối tuần đã lỡ (${listDays(m.missedW)}).</div></div>`;
    else if (m.left.length) h = `<div class="mbn warn" role="status">${I.gift}<div><b>Đến giờ mở bù rồi!</b> Còn ${m.left.length} quà cuối tuần – bấm ô viền vàng hoặc nút "Mở bù", trước 23:59 hôm nay.</div></div>`;
    else h = `<div class="mbn ok" role="status">${I.ok}<div><b>Đã mở bù đủ ${n} quà cuối tuần.</b> Giáng sinh an lành!</div></div>`;
  }
  banner.innerHTML = h; banner.hidden = !h;
}
function renderCta(m) {
  cta.hidden = false; cta.classList.remove('sec');
  const lab = cta.querySelector('span');
  if (m.sc.loading) { cta.hidden = true; return; }
  if (m.today <= 24) {
    if (m.drawn.has(m.today)) { lab.textContent = 'Xem lại quà hôm nay'; cta.classList.add('sec'); }
    else lab.textContent = 'Mở quà hôm nay';
    cta.dataset.act = 'today';
  } else if (m.mk === 'open' && m.left.length) { lab.textContent = `Mở bù quà cuối tuần · còn ${m.left.length}`; cta.dataset.act = 'mk'; }
  else cta.hidden = true;
}
function renderLegend(m) {
  if (DSK) {
    legend.innerHTML = legendHTML + (m.mk && m.left.length ? `<div style="display: flex; align-items: center; gap: 12px"><span style="position: relative; width: 28px; height: 28px; border-radius: 6px; background: #1E4A8C; flex: none"><span style="position:absolute;inset:3px;border:1.5px dashed #F2B84B;border-radius:4px"></span></span><span style="font-size: 14px; line-height: 20px; font-weight: 500; color: #F5F8FC">Viền vàng – cuối tuần được mở bù</span></div>` : '');
  } else {
    legend.innerHTML = m.mk && m.left.length ? 'Ô viền vàng: cuối tuần được mở bù · Ô tối: ngày đã qua' : 'Ô tối: ngày đã qua · ' + `<svg aria-hidden="true" width="13" height="13" viewBox="0 0 24 24" style="vertical-align:-2px;fill:none;stroke:#B9CDE6;stroke-width:2;stroke-linecap:round"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg> chưa đến`;
  }
}
function renderHead(m) {
  $('#dateLbl').textContent = `${WD[wd(m.today)]}, ${dd(m.today)}/12`;
  const [h, mi] = m.t.split(':').map(Number);
  let ms = Date.UTC(2026, 11, 25, 11, 11) - Date.UTC(2026, 11, m.today, h, mi, 0);
  ms = Math.max(0, ms); const s = Math.floor(ms / 1000);
  const v = { Ngày: Math.floor(s / 86400), Giờ: Math.floor(s % 86400 / 3600), Phút: Math.floor(s % 3600 / 60), Giây: s % 60 };
  document.querySelectorAll('[data-cd]').forEach(e => (e.textContent = v[e.dataset.cd]));
}
function render() {
  const m = model();
  renderHead(m);
  const kids = [...grid.children];
  if (m.sc.loading) {
    grid.innerHTML = Array.from({ length: 25 }, () => `<div class="skel" style="height:${Z.h}px"></div>`).join('');
  } else {
    if (kids.length !== 25 || kids[0].classList.contains('skel')) grid.innerHTML = Array.from({ length: 24 }, (_, i) => tileHTML(i + 1, stateOf(i + 1, m))).join('') + DATA.xmas;
    else for (let d = 1; d <= 24; d++) { const html = tileHTML(d, stateOf(d, m)); if (kids[d - 1].outerHTML !== html) kids[d - 1].outerHTML = html; }
  }
  renderStreak(m); renderBanner(m); renderCta(m); renderLegend(m); runTicker(m);
  tell(m);
}

// ---------- GL-05 · dải tuần lộc ----------
const tk = $('#tk'), tkTrack = tk.querySelector('.tk-track'), run0 = $('#tkRun'), tkBtn = $('#tkBtn'), tkSr = $('#tkSr');
const runTpl = run0.cloneNode(true); runTpl.removeAttribute('id'); runTpl.querySelector('.tk-text').removeAttribute('id');
const GIFT_SVG = '<svg class="tk-gift" viewBox="0 0 24 24" role="img" aria-label="hộp quà"><rect x="3.5" y="10" width="17" height="11" rx="1.6" fill="#D7353B"/><rect x="2.5" y="7" width="19" height="4.5" rx="1.2" fill="#E0464B"/><rect x="10.6" y="7" width="2.8" height="14" fill="#F2B84B"/><path d="M12 7c-1.6-3.6-5.6-4-5.2-1.6C7.1 7 12 7 12 7s4.9 0 5.2-1.6C17.6 3 13.6 3.4 12 7z" fill="#F2B84B"/></svg>';
const SMIRK = '<svg class="tk-smirk" viewBox="0 0 24 24" width="20" height="20" role="img" aria-label="mặt cười đểu"><circle cx="12" cy="12" r="10.5" fill="#F2B84B" stroke="#B9862A" stroke-width="1"/><path d="M6.6 9.2q1.8-1.2 3.6 0" stroke="#5A3A10" stroke-width="1.4" fill="none" stroke-linecap="round"/><path d="M13.8 8.2q2-1.8 4-.4" stroke="#5A3A10" stroke-width="1.4" fill="none" stroke-linecap="round"/><path d="M7 11h3" stroke="#5A3A10" stroke-width="1.6" stroke-linecap="round"/><circle cx="16" cy="11" r="1.3" fill="#5A3A10"/><path d="M8.6 15.6q4.2 1.4 7.4-2" stroke="#5A3A10" stroke-width="1.6" fill="none" stroke-linecap="round"/></svg>';
const REMIND = {
  streak: { html: `Chăm chỉ bốc thăm mỗi ngày làm việc từ <b class="d">14/12 đến 24/12</b>, hệ thống sẽ cân nhắc trao cho bạn cơ hội <b class="m">mở bù những món quà cuối tuần</b> đã lỡ hẹn. Đi làm có thể lười, nhưng săn quà thì đừng nhé! ${GIFT_SVG}`,
            short: `Bốc thăm đủ các ngày làm việc <b class="d">14 → 24/12</b> để có cơ hội <b class="m">mở bù quà cuối tuần</b> đã lỡ. ${GIFT_SVG}` },
  complete: { html: `Bạn đã giữ đủ chuỗi chăm chỉ <b class="d">14/12 → 24/12</b>! Đúng <b class="m">11:11 ngày 25/12</b> quay lại mở bù quà cuối tuần đã lỡ nhé. ${GIFT_SVG}`,
              short: `Đủ chuỗi chăm chỉ! <b class="m">11:11 ngày 25/12</b> mở bù quà cuối tuần đã lỡ. ${GIFT_SVG}` },
};
const plain = h => { const e = document.createElement('div'); e.innerHTML = h; return e.textContent.replace(/\s+/g, ' ').trim(); };
function winnerMsg(m, k) {
  const won = m.drawn.has(m.today);
  if (won) return { html: `Chúc mừng bạn đã bốc trúng <b class="g">${MY_GIFT}</b> nhé. Ngày mai lại bốc quà tiếp nè!`, cls: 'gold' };
  const [n, g] = WINNERS[k % WINNERS.length];
  return { html: `<b class="n">${n}</b> đã trúng <b class="g">${g}</b>. Còn bạn thì sao, lại chờ may mắn đến à? ${SMIRK}`, cls: '' };
}
function reminderKind(m) {
  if (m.today >= 25) return null;
  if (m.today < 14 || m.status === 'active') return 'streak';
  if (m.status === 'complete') return 'complete';
  return null; // đứt chuỗi: không nhắc nữa
}
let tkAnim = null, tkUser = false, tkHov = false, tkFreeze = false;
const SP = DSK ? 72 : 55;
/* PO 11/12 (Q-30.2): câu chuyên cần chạy CÙNG lượt, ngay sau băng trúng quà, CÁCH MỘT KHOẢNG (desktop 200 px, mobile 140 px) */
const GAP = DSK ? 200 : 140;
function setRun(runEl, msg, cls) {
  const t = runEl.querySelector('.tk-text'); t.className = 'tk-text' + (cls ? ' ' + cls : ''); t.innerHTML = '<span>' + msg + '</span>';
}
function runTicker(m) {
  if (tkAnim) { tkAnim.onfinish = null; tkAnim.cancel(); tkAnim = null; }
  tkTrack.querySelectorAll('.tk-run:not(#tkRun)').forEach(e => e.remove());
  run0.querySelectorAll('.tk-gap,.tk-text.remind,.tk-spark2').forEach(e => e.remove());
  const hidden = m.today >= 25 || m.sc.loading;
  tk.hidden = hidden; if (hidden) return;
  const rk = reminderKind(m);
  const stat = S.rm;
  tk.classList.toggle('static', stat); tkBtn.hidden = stat;
  if (stat) {
    const w = winnerMsg(m, S.tkK);
    setRun(run0, w.html, ''); tk.classList.toggle('gold', w.cls === 'gold');
    let srTxt = plain(w.html);
    if (rk) { const r2 = runTpl.cloneNode(true); setRun(r2, REMIND[rk].short, 'remind'); tkTrack.appendChild(r2); srTxt += ' ' + plain(REMIND[rk].short); }
    tkSr.textContent = srTxt; return;
  }
  lap(m);
}
let tkFreezeOn = 'w';
function lap(m) {
  const rk = reminderKind(m);
  const w = winnerMsg(m, S.tkK);
  run0.querySelectorAll('.tk-gap,.tk-text.remind,.tk-spark2').forEach(e => e.remove());
  setRun(run0, w.html, ''); tk.classList.toggle('gold', w.cls === 'gold');
  let rem = null;
  if (rk) {
    const gap = document.createElement('span'); gap.className = 'tk-gap'; gap.style.width = GAP + 'px';
    rem = document.createElement('span'); rem.className = 'tk-text remind'; rem.innerHTML = '<span>' + REMIND[rk].html + '</span>';
    const sp = run0.querySelector('.tk-spark').cloneNode(true); sp.classList.add('tk-spark2');
    run0.append(gap, rem, sp);
  }
  tkSr.textContent = plain(w.html) + (rk ? ' ' + plain(REMIND[rk].html) : '');
  const W = tkTrack.clientWidth, wd = run0.offsetWidth;
  tkAnim = run0.animate([{ transform: `translateX(${W}px)` }, { transform: `translateX(${-wd}px)` }], { duration: (W + wd) / SP * 1000, easing: 'linear', fill: 'forwards' });
  if (tkFreeze) {
    // ảnh chụp: 'w' = đầu đoàn (băng trúng quà + khoảng cách + đầu câu nhắc); 'r' = câu nhắc nằm trọn trong khung (thấy đuôi băng trúng quà + khoảng cách)
    const x = tkFreezeOn === 'r' && rem ? (DSK ? 300 : 12) - rem.offsetLeft : (DSK ? 40 : -168);
    tkAnim.currentTime = (W - x) / SP * 1000; tkAnim.pause();
  } else if (tkUser || tkHov || dlgOpen()) tkAnim.pause();
  tkAnim.onfinish = () => { S.tkK++; lap(model()); };
}
function setTkBtn() {
  tkBtn.setAttribute('aria-pressed', tkUser); tkBtn.setAttribute('aria-label', tkUser ? 'Chạy tiếp dải thông báo' : 'Tạm dừng dải thông báo');
  tkBtn.innerHTML = tkUser ? '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5l11 7-11 7z"/></svg>' : '<svg viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/></svg>';
}
tkBtn.onclick = () => { tkUser = !tkUser; tkFreeze = false; setTkBtn(); if (tkAnim) tkUser ? tkAnim.pause() : (!tkHov && tkAnim.play()); };
tk.addEventListener('mouseenter', () => { tkHov = true; tkAnim && tkAnim.pause(); });
tk.addEventListener('mouseleave', () => { tkHov = false; tkAnim && !tkUser && !tkFreeze && tkAnim.play(); });
tk.addEventListener('focusin', () => { tkHov = true; tkAnim && tkAnim.pause(); });
tk.addEventListener('focusout', () => { tkHov = false; tkAnim && !tkUser && !tkFreeze && tkAnim.play(); });
setTkBtn();

// ---------- Toast ----------
let toastT = 0;
function toast(html, icon = 'info') {
  let t = $('.toast'); if (!t) { t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status'); document.body.appendChild(t); }
  t.innerHTML = I[icon] + `<span>${html}</span>`; t.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => (t.hidden = true), 2600);
}

// ---------- DLG-012 Chuỗi chăm chỉ ----------
let back = null;
const dlgOpen = () => !!$('.dlg-scrim') || !!$('.gov');
function trap(e, root) {
  if (e.key !== 'Tab') return;
  const f = [...root.querySelectorAll('button:not([disabled])')]; const i = f.indexOf(document.activeElement);
  if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); } else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); }
}
function openStreakDlg() {
  const m = model(); back = document.activeElement; tkAnim && tkAnim.pause();
  const msg = streakMsg(m);
  const chips = m.missedW.length ? `<div class="sd-chips">${m.missedW.map(d => `<span class="sd-chip${S.made.has(d) ? ' done' : ''}">${S.made.has(d) ? I.ok : I.gift}${WD[wd(d)]} ${dd(d)}/12${S.made.has(d) ? ' · đã mở bù' : ''}</span>`).join('')}</div>` : '<p class="sd-none">Bạn chưa lỡ ngày cuối tuần nào.</p>';
  const when = m.today === 25 ? (m.mk === 'open' ? 'Đang mở bù: tới 23:59 hôm nay.' : m.mk === 'wait' ? 'Mở bù lúc 11:11 hôm nay, tới 23:59.' : 'Chuỗi chưa đủ nên lần này không mở bù được.') : '';
  const sc = document.createElement('div'); sc.className = 'dlg-scrim';
  sc.innerHTML = `<div class="dlg" role="dialog" aria-modal="true" aria-labelledby="sdT" aria-describedby="sdD" tabindex="-1">
   <div class="dlg-handle" aria-hidden="true"></div>
   <div class="sd-head"><span class="sd-ic" aria-hidden="true">${I.calcheck}</span><div><h2 id="sdT">Chuỗi chăm chỉ</h2><p class="sd-sub" id="sdD">Mỗi ngày làm việc từ 14/12 đến 24/12, bốc ít nhất 1 lượt. Giữ đủ chuỗi để mở bù quà thứ Bảy, Chủ nhật đã lỡ vào ngày 25/12.</p></div><button type="button" class="dlg-x" data-act="close" aria-label="Đóng">${I.close}</button></div>
   <div class="sd-body">
    <div class="sd-prog"><div class="row"><b>Tiến độ</b><span class="stk-n">${m.done}<small>/9</small></span></div>${dotsHTML(m, true)}<p class="stk-msg ${msg.cls}">${msg.html}</p></div>
    <div class="sd-sec"><h3>Cuối tuần đã lỡ${m.today === 25 && m.mk ? '' : ' – chờ mở bù'}</h3>${chips}${when ? `<p class="sd-note">${when}</p>` : ''}</div>
   </div>
   <div class="dlg-foot"><button type="button" class="btn pri" data-act="close">Đã hiểu</button></div></div>`;
  document.body.appendChild(sc); const d = sc.querySelector('.dlg'); d.focus();
  sc.addEventListener('click', e => { if (e.target === sc || e.target.closest('[data-act=close]')) closeDlg(sc); });
  sc.addEventListener('keydown', e => { if (e.key === 'Escape') { e.preventDefault(); closeDlg(sc); } trap(e, sc); });
  tell(m);
}
function closeDlg(sc) { sc.remove(); if (tkAnim && !tkUser && !tkHov && !tkFreeze) tkAnim.play(); back && back.focus && back.focus({ preventScroll: true }); tell(model()); }

// ---------- Mở bù: OVL-001 (rút gọn) → thẻ quà SCR-005 ----------
const BOX = '<svg viewBox="0 0 200 200" aria-hidden="true"><ellipse cx="100" cy="182" rx="64" ry="8" fill="#000" opacity=".25"/><g class="gbx"><rect x="44" y="92" width="112" height="84" rx="8" fill="#D7353B"/><rect x="92" y="92" width="16" height="84" fill="#F2B84B"/><g class="lid"><rect x="36" y="70" width="128" height="28" rx="6" fill="#E0464B"/><rect x="92" y="70" width="16" height="28" fill="#F2B84B"/><path d="M100 70c-12-26-46-26-38-6 4 10 24 10 38 6zM100 70c12-26 46-26 38-6-4 10-24 10-38 6z" fill="#F2B84B"/></g></g></svg>';
function cardHTML(d, m, err, review) {
  const g = MK_GIFT[d] || MK_GIFT[5];
  const left = m.left.filter(x => x !== d);
  if (err) return `<article class="gc" role="dialog" aria-modal="true" aria-labelledby="gcT" tabindex="-1"><div class="gc-top"><span class="gc-badge mk">${I.star}Mở bù</span><span class="gc-meta">Quà ngày ${dd(d)}/12</span></div><h2 class="gc-title" id="gcT">Chưa mở được</h2><div class="gc-err" role="alert">${I.err}<span>Không mở được quà mở bù. Quà chưa được tạo, bạn có thể thử lại.</span></div><div class="gc-foot"><button type="button" class="btn pri" data-act="retry" data-d="${d}">Thử lại</button><button type="button" class="btn ghost" data-act="close">Về lịch</button></div></article>`;
  const body = g.body === 'present' ? `<div class="gc-img">${BOX.replace('class="gbx"', '')}</div><p class="gc-txt">${g.txt}</p>`
    : g.body === 'code' ? `<div class="gc-code"><code>${g.code}</code><button type="button">Sao chép</button></div><p class="gc-txt" style="font-size:14px;color:#4A5B78">Hãy lưu lại mã này. Bạn vẫn xem lại được trong Lịch và Giỏ quà.</p>`
    : `<p class="gc-luck">${g.txt}</p>`;
  const next = left.length && !review ? `<button type="button" class="btn pri" data-act="next">Mở bù tiếp · còn ${left.length} ${I.arrow}</button>` : '';
  return `<article class="gc" role="dialog" aria-modal="true" aria-labelledby="gcT" aria-describedby="gcS" tabindex="-1">
   <div class="gc-top"><span class="gc-badge type"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${TYPE_ICON[g.t]}</svg>${g.n}</span><span class="gc-badge mk">${I.star}Mở bù</span><span class="gc-meta">Quà ngày ${dd(d)}/12</span></div>
   <p class="gc-sub" id="gcS">${WD[wd(d)]} ${dd(d)}/12 · mở bù lúc ${m.t} ngày 25/12 nhờ chuỗi chăm chỉ</p>
   <h2 class="gc-title" id="gcT">${g.title}</h2>${body}
   <div class="gc-foot">${next}<button type="button" class="btn ${next ? 'ghost' : 'pri'}" data-act="close">Về lịch</button></div></article>`;
}
function openMakeup(d) {
  const m = model();
  if (m.mk !== 'open') return;
  if (d == null) d = m.left[0]; if (d == null) return;
  back = back && document.contains(back) ? back : document.activeElement;
  let ov = $('.gov'); if (!ov) { ov = document.createElement('div'); ov.className = 'gov'; document.body.appendChild(ov); bindOv(ov); }
  const fail = S.failNext; S.failNext = false;
  const show = () => {
    if (!fail) { S.made.add(d); render(); }
    ov.className = 'gov'; ov.innerHTML = cardHTML(d, model(), fail); ov.dataset.d = d;
    ov.querySelector('.gc').focus(); tell(model());
  };
  if (S.rm || matchMedia('(prefers-reduced-motion: reduce)').matches) return show();
  ov.innerHTML = `<div class="gov-box" role="status">${BOX}<span>Đang mở quà mở bù ${dd(d)}/12… · Chạm để bỏ qua</span></div>`;
  ov.className = 'gov shake'; let doneShow = false; const go = () => { if (!doneShow) { doneShow = true; show(); } };
  setTimeout(() => (ov.className = 'gov pop'), 600); setTimeout(go, 1100);
  ov.onclick = e => { if (ov.querySelector('.gov-box')) go(); };
}
function bindOv(ov) {
  ov.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.act === 'close') closeOv();
    if (b.dataset.act === 'next') { const m = model(); openMakeup(m.left[0]); }
    if (b.dataset.act === 'retry') openMakeup(+b.dataset.d);
  });
  ov.addEventListener('keydown', e => { if (e.key === 'Escape') { e.preventDefault(); closeOv(); } trap(e, ov); });
}
function closeOv() {
  const ov = $('.gov'); if (!ov) return; const d = +ov.dataset.d; ov.remove();
  const t = grid.querySelector(`[data-d="${d}"]`); (t || back)?.focus?.({ preventScroll: true }); tell(model());
}

// ---------- tương tác ô / CTA ----------
function openToday() {
  const m = model(); if (m.today > 24 || m.drawn.has(m.today)) return;
  S.drawn.add(m.today); render();
  const n = model();
  if (n.today >= 14 && REQ.includes(n.today) && n.status !== 'broken') toast(n.status === 'complete' ? 'Đủ chuỗi chăm chỉ 9/9! Hẹn 11:11 ngày 25/12 mở bù quà cuối tuần.' : `Chuỗi chăm chỉ ${n.done}/9 – giữ vững nhé!`, 'check');
}
document.addEventListener('click', e => {
  if (!e.target.closest('button') && e.target.closest('.stk') && !stk.querySelector('.skel')) return openStreakDlg(); // bấm vào đâu trên thẻ cũng mở DLG-012 (chuột / chạm)
  const b = e.target.closest('button'); if (!b || b.closest('.dlg-scrim,.gov')) return;
  if (b.dataset.act === 'sd' || b === chip) return openStreakDlg();
  if (b === cta) return cta.dataset.act === 'mk' ? openMakeup() : openToday();
  if (b.dataset.act === 'mk') return openMakeup();
  const d = +b.dataset.d; if (!d) { if (b.getAttribute('aria-label')?.startsWith('25/12')) toast('Ngày Giáng sinh – ghép quà lúc 11:11 (DLG-003).', 'clock'); return; }
  const m = model(), st = b.dataset.st, isW = WKND.includes(d);
  if (st === 'today') return openToday();
  if (st === 'mk_ready') { back = b; return openMakeup(d); }
  if (st === 'mk_wait') return toast('Mở bù lúc 11:11 hôm nay – quay lại nhé!', 'clock');
  if (st === 'mk_opened') { back = b; let ov = $('.gov'); if (!ov) { ov = document.createElement('div'); ov.className = 'gov'; document.body.appendChild(ov); bindOv(ov); } ov.innerHTML = cardHTML(d, m, false, true); ov.dataset.d = d; ov.querySelector('.gc').focus(); return; }
  if (st === 'locked') return toast(`Mở vào ngày ${dd(d)}/12 – quay lại nhé!`, 'lock');
  if (st === 'missed') {
    if (m.today === 25 && isW && m.status !== 'complete') return toast(`Đã lỡ – ô ${dd(d)}/12 không mở bù được: chưa đủ chuỗi chăm chỉ 14 → 24/12.`);
    if (m.today === 25 && m.status === 'complete' && !isW) return toast(`Đã lỡ – chỉ thứ Bảy, Chủ nhật mới được mở bù.`);
    if (m.today < 25 && isW && m.status !== 'broken') return toast(`Đã lỡ – giữ chuỗi chăm chỉ 14 → 24/12 để mở bù ô ${dd(d)}/12 vào ngày 25/12.`, 'gift');
    return toast(`Đã lỡ – ô ${dd(d)}/12 không mở bù được`);
  }
});

// ---------- điều khiển từ index.html ----------
function tell(m) {
  if (parent === window) return;
  parent.postMessage({ wm: { key: S.key, day: m.today, time: m.t, status: m.status, done: m.done, mk: m.mk, left: m.left.length, missed: m.missedW.length, dlg: !!$('.dlg-scrim'), card: !!$('.gc') } }, '*');
}
function setScene(k) {
  S.key = k; const sc = SC[k]; S.drawn = new Set(sc.drawn); S.made = new Set(sc.made || []); S.tkK = 0; tkFreeze = false;
  document.querySelectorAll('.dlg-scrim,.gov,.toast').forEach(e => e.remove());
  render();
}
addEventListener('message', e => {
  const c = (e.data || {}).wm; if (!c) return;
  if ('rm' in c) { S.rm = !!c.rm; document.body.classList.toggle('rm', S.rm); }
  if (c.sc) setScene(c.sc); else if ('rm' in c) render();
  if (c.tk) { const m = model(); tkFreezeOn = c.tk; tkFreeze = !!c.freeze; if (!S.rm) { if (tkAnim) { tkAnim.onfinish = null; tkAnim.cancel(); } lap(m); } }
  if (c.dlg) openStreakDlg();
  if (c.open) { S.failNext = !!c.err; const was = S.rm; if (c.instant) S.rm = true; openMakeup(); S.rm = was; }
});
window.WM = { setScene, render, model, openStreakDlg, openMakeup, S };
setScene('keep');
})();
