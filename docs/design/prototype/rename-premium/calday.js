/* SCR-004 · banner lượt thưởng lời chúc (ĐỀ XUẤT CHG-029, chưa duyệt) + đổi ngày 12/12 ↔ 14/12 cho prototype.
   Chữ banner: ngày thường giữ nguyên chữ đang chạy ("… +1 lượt mở quà hôm nay");
   riêng 14/12: "… +2 lượt mở quà (duy nhất hôm nay)". Banner chỉ hiện khi còn nhận được lượt thưởng (bonusAvailable). */
(() => {
  const D = JSON.parse(document.getElementById('dayData').textContent);
  const INFO = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 7.8v.2"/></svg>';
  const TEXT = {
    12: 'Viết một lời chúc ở Quảng trường để nhận +1 lượt mở quà hôm nay',
    14: 'Viết một lời chúc ở Quảng trường để nhận <b>+2 lượt</b> mở quà (duy nhất hôm nay)',
  };
  const grid = [...document.querySelectorAll('div')].find(d => /grid-template-columns: repeat\(5/.test(d.getAttribute('style') || ''));
  const bn = document.createElement('div');
  bn.className = 'cbn'; bn.id = 'bonusBanner'; bn.setAttribute('role', 'status');
  if (D.dsk) {
    const right = document.createElement('div');
    right.style.cssText = 'display:flex;flex-direction:column;gap:16px;width:616px';
    grid.parentNode.insertBefore(right, grid); right.append(bn, grid);
  } else {
    grid.parentNode.insertBefore(bn, grid);
  }
  const h1 = [...document.querySelectorAll('h1, span')].find(h => /^Thứ .+, \d+\/12$/.test(h.textContent));
  const swap = (day, html) => {
    const b = document.querySelector(`button[aria-label^="${String(day).padStart(2, '0')}/12"]`);
    if (!b) return;
    const t = document.createElement('template'); t.innerHTML = html; b.replaceWith(t.content.firstElementChild);
  };
  function setDay(d) {
    const v = D.days[d]; if (!v) return;
    h1.textContent = v.h1;
    Object.entries(v.tiles).forEach(([k, html]) => swap(+k, html));
    const lab = [...document.querySelectorAll('span')].find(s => s.textContent === 'Ngày');
    if (lab && lab.previousElementSibling) lab.previousElementSibling.textContent = v.cd;
    bn.innerHTML = `${INFO}<div>${TEXT[d]}</div><button type="button" class="act">Đến Quảng trường</button>`;
    document.body.dataset.day = d;
    if (!D.dsk) grow();
  }
  // Mobile: khung 390 × 844 cố định → banner đẩy nút "Mở quà hôm nay" xuống dưới, nên cho khung dài thêm đúng phần banner (trang cuộn như app)
  function grow() {
    const outer = document.body.firstElementChild, inner = outer && outer.firstElementChild;
    if (!outer || !inner) return;
    const gap = parseFloat(getComputedStyle(grid.parentNode).rowGap) || 0;
    const h = 844 + bn.offsetHeight + gap;
    outer.style.height = inner.style.height = h + 'px';
  }
  addEventListener('message', e => { const x = e.data || {}; if ('day' in x) setDay(+x.day); });
  setDay(new URLSearchParams(location.search).get('day') === '14' ? 14 : 12);
  window.CALDAY = { setDay };
})();
