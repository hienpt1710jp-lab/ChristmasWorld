/* Quảng trường · Tính năng ẩn "Kiếm băng trong đá" (đề xuất thiết kế, chưa duyệt)
   - Không có nhãn hay gợi ý nào dẫn tới tảng đá. Rê chuột vào đá: viền sáng vàng + con trỏ bàn tay (như các điểm khác).
   - Lần nào bấm vào đá cũng hiện lại popup "Chúc mừng bạn!" (PO chốt 15/12).
   - Bấm/chạm vào tảng đá → nhân vật tự đi tới cạnh đá → mở popup chúc mừng.
     Nếu đã đứng cạnh đá thì mở ngay. Bàn phím: đứng cạnh đá rồi nhấn E hoặc Enter.
   - Popup có ô hoạt hoạ rút kiếm + chém kiếm; bấm vào ô → mở LINK_URL ở tab mới (link thay được bất kỳ lúc nào).
   Dùng các hàm/biến sẵn có của cảnh qua window.CWS: av, keys, walkTo, closeTag, hideHint, setFocus, noCam. */
(() => {
  const LINK_URL = 'https://www.youtube.com/';   // link đích – thay bằng link bất kỳ, bất kỳ lúc nào
  const SPOT = [window.SWORD_AT[0], 2.75];      // điểm đứng cạnh tảng đá, trong vùng đi lại
  const $ = s => document.querySelector(s);
  let isOpen = false, lastFocus = null;

  // ---- ô hoạt hoạ: tảng đá + thanh kiếm đủ lưỡi + vệt chém + đốm sáng ----
  const S = 't';
  const spark = (x, y, r, d) => `<g transform="translate(${x},${y})"><path class="swp-sp" style="animation-delay:${d}s" d="M0,${-r}L${r * .28},${-r * .28} ${r},0 ${r * .28},${r * .28} 0,${r} ${-r * .28},${r * .28} ${-r},0 ${-r * .28},${-r * .28}Z" fill="#F2F6FA"/></g>`;
  const tile =
    `<svg viewBox="-120 -232 240 252" aria-hidden="true" focusable="false">` +
    `<defs><clipPath id="swpClip" clip-rule="evenodd"><path clip-rule="evenodd" d="M-130,-240H130V30H-130Z M-49,-18L-42,-34 -30,-40 3,-40 38,-38 47,-24 46,-8 36,3 14,9 -14,9 -34,5 -47,-2Z"/></clipPath>` +
    `<radialGradient id="swpBurst"><stop offset="0" stop-color="#F2F6FA" stop-opacity=".9"/><stop offset="1" stop-color="#CFE2EF" stop-opacity="0"/></radialGradient></defs>` +
    `<ellipse cx="0" cy="-150" rx="96" ry="82" fill="url(#ssAura${S})" class="swp-aura"/>` +
    `<g class="swp-stone">${window.swordStone(S, 'stone')}</g>` +
    `<ellipse class="swp-ring" cx="3" cy="-40" rx="34" ry="12" fill="none" stroke="#CFE2EF" stroke-width="3"/>` +
    `<g class="swp-crumb"><path d="M-2,-44l3,-3 3,2 -2,3z" fill="#7A90B6"/><path d="M8,-43l2,-2 3,1 -1,3z" fill="#46597F"/><path d="M-8,-42l2,-2 2,2 -2,2z" fill="#EAF1F8"/></g>` +
    `<path class="swp-trail swp-trail-w" pathLength="100" d="M52.5,-88.1A105,105 0 0 1 -98.7,-143.1" fill="none" stroke="#CFE2EF" stroke-width="16" stroke-linecap="round"/>` +
    `<path class="swp-trail" pathLength="100" d="M52.5,-88.1A105,105 0 0 1 -98.7,-143.1" fill="none" stroke="#F2F6FA" stroke-width="4" stroke-linecap="round"/>` +
    `<g clip-path="url(#swpClip)"><g transform="translate(0,-115)"><g class="swp-sw"><g transform="translate(0,108)">${window.icySword(S, true)}</g></g></g></g>` +
    spark(-96, -150, 9, 0) + spark(-70, -112, 6, .08) + spark(-40, -92, 7, .16) + spark(40, -200, 5, .04) + spark(-104, -110, 5, .12) +
    `</svg>`;

  const ic = {
    unlock: '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="11" width="16" height="10" rx="2.5"/><path d="M8 11V7.5a4 4 0 0 1 7.6-1.7"/><circle cx="12" cy="16" r="1.2" fill="currentColor"/></svg>',
    x: '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>'
  };

  const html =
    `<div class="scrim" id="swScrim" hidden>` +
    `<div class="swp card" id="swp" role="dialog" aria-modal="true" aria-labelledby="swpT" aria-describedby="swpD" tabindex="-1">` +
    `<button class="x" id="swpX" aria-label="Đóng">${ic.x}</button>` +
    `<span class="swp-chip">${ic.unlock}Tính năng ẩn</span>` +
    `<h2 id="swpT">Chúc mừng bạn!</h2>` +
    `<p id="swpD"><span class="swp-l1">Bạn đã mở khóa <b>tính năng ẩn</b> của Quảng trường.</span><span class="swp-cta">Click để rút kiếm.</span></p>` +
    `<a class="swp-tile" id="swpGo" href="${LINK_URL}" target="_blank" rel="noopener noreferrer" aria-label="Thanh kiếm băng – mở liên kết trong tab mới">${tile}</a>` +
    `<button class="btn sm ghost" id="swpLater">Để sau</button>` +
    `</div></div>`;
  document.getElementById('app').insertAdjacentHTML('beforeend', html);

  const C = window.CWS;
  const near = () => Math.hypot(C.av.x - window.SWORD_AT[0], C.av.y - window.SWORD_AT[1]) < 1.6;
  function open() {
    if (isOpen) return;
    isOpen = true; lastFocus = document.activeElement;
    C.keys.clear(); C.av.path = []; C.av.goal = null; $('#pathG').innerHTML = '';
    $('#swScrim').hidden = false; $('#swp').focus();
  }
  function close() {
    if (!isOpen) return;
    isOpen = false; $('#swScrim').hidden = true;
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  function click() {
    C.closeTag(); C.hideHint(); C.setFocus(false); C.noCam();
    if (near()) open(); else C.walkTo(SPOT[0], SPOT[1], { id: 'sword' });
  }
  $('#swpX').onclick = close; $('#swpLater').onclick = close;
  $('#swScrim').addEventListener('click', e => { if (e.target.id === 'swScrim') close(); });
  // giữ focus trong popup
  $('#swp').addEventListener('keydown', e => {
    if (e.key !== 'Tab') return;
    const f = [...$('#swp').querySelectorAll('button,a[href]')], i = f.indexOf(document.activeElement);
    if (e.shiftKey && i <= 0) { f[f.length - 1].focus(); e.preventDefault(); }
    else if (!e.shiftKey && i === f.length - 1) { f[0].focus(); e.preventDefault(); }
  });
  window.SwordSecret = { click, open, close, near, isOpen: () => isOpen, url: LINK_URL };
})();
