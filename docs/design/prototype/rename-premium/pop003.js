/* POP-003 · Popup chức năng mới đợt 12/12 – prototype (ĐỀ XUẤT – CHG-029, chưa duyệt).
   Phần icon / dây đèn / mép giấy / minh họa giỏ quà + xe tuần lộc chép nguyên từ prototype POP-002 (announcement/cal-*.html).
   Phần mới: minh họa 'mailbox' + 'nametag', trang có PremiumOffer (thẻ ước vào kho, hỏi lại trước khi Đồng ý, Đồng ý không rút lại), chữ trang 1 theo ngày (14/12 = +2 lượt). */
{
const I={
x:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>',
star:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l2.2 6.6L21 11l-6.8 2.4L12 20l-2.2-6.6L3 11l6.8-2.4z"/></svg>',
arrow:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
check:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
key:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="8" cy="12" r="4"/><path d="M12 12h9M18 12v3M21 12v2"/></svg>',
clock:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/></svg>',
basket:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10h18l-2 9.5H5z"/><path d="M7.5 10L12 3.5 16.5 10"/></svg>',
pause:'<svg viewBox="0 0 24 24" fill="currentColor"><rect x="6.5" y="5" width="4" height="14" rx="1"/><rect x="13.5" y="5" width="4" height="14" rx="1"/></svg>',
gift:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"><rect x="3.5" y="9" width="17" height="11" rx="1.5"/><path d="M2.5 9h19M12 9v11M12 9c-2-4-6-4-5-1.5S12 9 12 9s4 0 5-1.5S14 5 12 9z"/></svg>',
info:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 7.8v.2"/></svg>'
};
const garland=(()=>{const pts=[[32,18],[65,21.5],[98,19],[162,18],[195,21.5],[228,19],[292,18],[325,21.5],[358,19],[422,18],[455,21.5],[488,19]],c=['#F2B84B','#E0464B','#5FB98A','#9FD3F0'];
 return `<svg class="an-garland" viewBox="0 0 520 46" aria-hidden="true"><path d="M0 8Q65 34 130 10T260 10T390 10T520 8" fill="none" stroke="var(--anWire,rgba(8,20,38,.7))" stroke-width="1.6"/>${pts.map(([x,y],i)=>`<g transform="translate(${x} ${y})"><circle cy="10" r="9" fill="${c[i%4]}" opacity=".28"/><rect x="-2.2" y="-1" width="4.4" height="4.6" rx="1" fill="#55657A"/><ellipse cy="9.6" rx="4.2" ry="6.2" fill="${c[i%4]}"/><ellipse cx="-1.4" cy="7.4" rx="1.2" ry="2" fill="#fff" opacity=".55"/></g>`).join('')}</svg>`})();
const wave='<svg class="an-wave" viewBox="0 0 520 30" preserveAspectRatio="none" aria-hidden="true"><path d="M0 16C60 4 110 26 175 14S300 2 360 14 470 26 520 10V30H0z" fill="#FBF4E4"/></svg>';
const H={
basket:`<svg class="an-ill" viewBox="0 0 300 230" role="img" aria-label="Giỏ mây đầy quà">
<defs><linearGradient id="anWk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#C08A55"/><stop offset="1" stop-color="#7A5234"/></linearGradient><radialGradient id="anGl"><stop offset="0" stop-color="#FFE7A8" stop-opacity=".55"/><stop offset="1" stop-color="#FFE7A8" stop-opacity="0"/></radialGradient></defs>
<ellipse cx="150" cy="118" rx="150" ry="110" fill="url(#anGl)"/>
<path d="M58 112 C58 22 242 22 242 112" fill="none" stroke="#8A5A3B" stroke-width="12" stroke-linecap="round"/><path d="M58 112 C58 22 242 22 242 112" fill="none" stroke="#C08A55" stroke-width="5" stroke-linecap="round" stroke-dasharray="10 8"/>
<g><rect x="76" y="70" width="58" height="52" rx="4" fill="#D7353B"/><rect x="101" y="70" width="8" height="52" fill="#F2B84B"/><path d="M105 70c-10-14-26-10-20 0M105 70c10-14 26-10 20 0" stroke="#F2B84B" stroke-width="5" fill="none"/></g>
<g><rect x="128" y="54" width="52" height="68" rx="4" fill="#1F7A4F"/><rect x="128" y="80" width="52" height="8" fill="#FFFDF7"/><path d="M154 54c-8-12-22-8-16 0M154 54c8-12 22-8 16 0" stroke="#FFFDF7" stroke-width="4.5" fill="none"/></g>
<g><rect x="174" y="76" width="50" height="46" rx="4" fill="#F2B84B"/><rect x="195" y="76" width="7" height="46" fill="#D7353B"/><rect x="174" y="95" width="50" height="7" fill="#D7353B"/></g>
<path d="M226 60 v-26 a10 10 0 0 1 20 0" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round"/><path d="M226 60 v-26 a10 10 0 0 1 20 0" fill="none" stroke="#D7353B" stroke-width="7" stroke-linecap="round" stroke-dasharray="6 6"/>
<path d="M40 112h220l-22 98a12 12 0 0 1-12 9H74a12 12 0 0 1-12-9z" fill="url(#anWk)"/>
<g stroke="#5E3B28" stroke-width="2" opacity=".55"><path d="M48 136h204M54 160h192M60 184h180"/><path d="M80 112l10 106M110 112l5 106M140 112l2 106M170 112l-2 106M200 112l-5 106M230 112l-10 106"/></g>
<rect x="30" y="102" width="240" height="20" rx="10" fill="#9A6A45"/><rect x="30" y="102" width="240" height="7" rx="3.5" fill="#C08A55"/>
<path d="M150 118c-22 0-30 22-8 22s8-18 8-22c0 4 14 22 8 22s-30-22-8-22z" fill="#D7353B" transform="translate(0,4)"/><circle cx="150" cy="124" r="6" fill="#A8242A"/>
<g fill="#FFE7A8"><path d="M44 52l2.4-6 2.4 6 6 2.4-6 2.4-2.4 6-2.4-6-6-2.4z"/><path d="M262 40l2-5 2 5 5 2-5 2-2 5-2-5-5-2z"/><circle cx="270" cy="80" r="2"/><circle cx="30" cy="84" r="2.4"/></g>
</svg>`,
sleigh:`<div class="an-moon"></div><svg class="an-ill an-sl" viewBox="-6 -2 182 46">
<defs><radialGradient id="anGlow"><stop offset="0" stop-color="#FF6B6B" stop-opacity=".9"/><stop offset="1" stop-color="#FF6B6B" stop-opacity="0"/></radialGradient></defs>
<path d="M33 24 Q52 30 48 22 M73 26 Q100 32 102 25 M33 21 Q70 14 102 22" stroke="#F2B84B" stroke-width="1.3" fill="none" stroke-linecap="round"/>
<g transform="translate(2,9)"><circle cx="-2.6" cy="7.4" r="6" fill="url(#anGlow)"/>
<path d="M2 3l-1-6M1.4 0l-3.4-1.4M4 3l2.4-5.6M5.2-.4l3.4-1" stroke="#E9D2A6" stroke-width="1.3" stroke-linecap="round" fill="none"/>
<path d="M8 15L2.4 8" stroke="#9A6A45" stroke-width="4.4" stroke-linecap="round"/><ellipse cx="1.6" cy="6.6" rx="4.4" ry="3.3" fill="#9A6A45"/><circle cx="-2.6" cy="7.4" r="2" fill="#FF4B4B"/><circle cx="2.4" cy="5.4" r=".8" fill="#14274A"/>
<g class="tk-lg"><path d="M11 21l-4.5 6M15 21.5l-2 7M25 21l3.5 6M29 20l5 5" stroke="#7A5234" stroke-width="2.3" stroke-linecap="round"/></g>
<ellipse cx="19" cy="16" rx="13" ry="6.6" fill="#9A6A45"/><ellipse cx="17" cy="18.6" rx="8" ry="2.6" fill="#C08A60" opacity=".6"/><circle cx="32" cy="13.4" r="2.1" fill="#F5E7CF"/><path d="M5 12.5q4 4 8 1" stroke="#D7353B" stroke-width="2" fill="none"/><circle cx="9" cy="15" r="1.5" fill="#F2B84B"/></g>
<g transform="translate(42,11)">
<path d="M2 3l-1-6M1.4 0l-3.4-1.4M4 3l2.4-5.6M5.2-.4l3.4-1" stroke="#E9D2A6" stroke-width="1.3" stroke-linecap="round" fill="none"/>
<path d="M8 15L2.4 8" stroke="#8A5A3B" stroke-width="4.4" stroke-linecap="round"/><ellipse cx="1.6" cy="6.6" rx="4.4" ry="3.3" fill="#8A5A3B"/><circle cx="-2.4" cy="7.2" r="1.5" fill="#3B2418"/><circle cx="2.4" cy="5.4" r=".8" fill="#14274A"/>
<g class="tk-lg tk-lg2"><path d="M11 21l-4.5 6M15 21.5l-2 7M25 21l3.5 6M29 20l5 5" stroke="#6B4630" stroke-width="2.3" stroke-linecap="round"/></g>
<ellipse cx="19" cy="16" rx="13" ry="6.6" fill="#8A5A3B"/><circle cx="32" cy="13.4" r="2.1" fill="#F5E7CF"/><path d="M5 12.5q4 4 8 1" stroke="#D7353B" stroke-width="2" fill="none"/><circle cx="9" cy="15" r="1.5" fill="#F2B84B"/></g>
<g transform="translate(96,2)">
<path d="M62 35H10Q1 35 1 27" stroke="#F2B84B" stroke-width="2.6" fill="none" stroke-linecap="round"/><path d="M18 30v5M48 30v5" stroke="#F2B84B" stroke-width="2"/>
<ellipse cx="46" cy="14" rx="9" ry="8" fill="#1F7A4F"/><path d="M41 8q5-5 10 0" stroke="#F2B84B" stroke-width="1.6" fill="none"/>
<path d="M26 20c0-7 4-11 8-11s7 4 7 10z" fill="#D7353B"/><circle cx="27" cy="12" r="4.6" fill="#F2F6FA"/><circle cx="27.4" cy="8.6" r="3.2" fill="#F6D7BC"/><path d="M23.6 7.6c1-5 7-6 10-2l4 3-1.6 1.6-3.4-2.4z" fill="#D7353B"/><rect x="23" y="6.6" width="9" height="2.6" rx="1.3" fill="#F2F6FA"/><circle cx="37.8" cy="9.6" r="1.8" fill="#fff"/><circle cx="25.4" cy="8.4" r=".7" fill="#14274A"/>
<path d="M7 19H54Q60 19 58 31H15Q6 31 7 19Z" fill="#D7353B"/><path d="M9 23H56" stroke="#F2B84B" stroke-width="1.4"/><path d="M7 19Q0 15 4 10q3-3 5 0" stroke="#F2B84B" stroke-width="2" fill="none" stroke-linecap="round"/></g>
<path d="M156 26Q166 30 176 24" stroke="#F2B84B" stroke-width="1.2" fill="none" stroke-dasharray="2 2"/>
</svg>`,
gift:`<svg class="an-ill" viewBox="0 0 240 170" role="img" aria-label="Hộp quà lớn thắt nơ vàng"><ellipse cx="120" cy="158" rx="96" ry="9" fill="#000" opacity=".18"/>
<g fill="#FFE3A3"><path d="M36 34l3 8 8 3-8 3-3 8-3-8-8-3 8-3z"/><path d="M206 28l2 6 6 2-6 2-2 6-2-6-6-2 6-2z"/><path d="M212 104l2.4 6.6 6.6 2.4-6.6 2.4-2.4 6.6-2.4-6.6-6.6-2.4 6.6-2.4z"/><path d="M24 100l2 5 5 2-5 2-2 5-2-5-5-2 5-2z"/></g>
<rect x="22" y="114" width="46" height="42" rx="4" fill="#0E2747"/><rect x="41" y="114" width="8" height="42" fill="#F2B84B"/><rect x="18" y="106" width="54" height="12" rx="3" fill="#163A6B"/><rect x="41" y="106" width="8" height="12" fill="#F2B84B"/>
<rect x="176" y="120" width="42" height="36" rx="4" fill="#1F6B4A"/><rect x="193" y="120" width="8" height="36" fill="#FBF4E4"/><rect x="172" y="112" width="50" height="11" rx="3" fill="#27845C"/><rect x="193" y="112" width="8" height="11" fill="#FBF4E4"/>
<rect x="64" y="74" width="112" height="82" rx="6" fill="#FBF4E4"/><rect x="64" y="74" width="112" height="12" fill="#E9D7AE" opacity=".7"/><rect x="56" y="58" width="128" height="22" rx="5" fill="#FFF8E8"/>
<rect x="112" y="58" width="16" height="98" fill="#F2B84B"/><rect x="112" y="58" width="16" height="98" fill="url(#anRb)" opacity=".35"/>
<path d="M120 58c-12-26-46-26-38-6 4 10 24 10 38 6z" fill="#F2B84B"/><path d="M120 58c12-26 46-26 38-6-4 10-24 10-38 6z" fill="#E2A43A"/><path d="M114 60l-10 22M126 60l10 22" stroke="#F2B84B" stroke-width="7" stroke-linecap="round"/><circle cx="120" cy="58" r="7.5" fill="#C9962E"/>
<defs><linearGradient id="anRb" x1="0" x2="1"><stop offset="0" stop-color="#fff"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/></linearGradient></defs></svg>`,
cal:`<svg class="an-ill" viewBox="0 0 240 170" role="img" aria-label="Tờ lịch ngày 25 tháng 12"><g fill="#fff"><circle cx="34" cy="40" r="4"/><circle cx="208" cy="30" r="3"/><circle cx="214" cy="118" r="4.5"/><circle cx="26" cy="122" r="3"/></g>
<g transform="rotate(-5 120 92)"><rect x="66" y="30" width="108" height="122" rx="14" fill="#fff"/><path d="M66 44a14 14 0 0 1 14-14h80a14 14 0 0 1 14 14v20H66z" fill="#D7353B"/><rect x="90" y="18" width="9" height="24" rx="4.5" fill="#14274A"/><rect x="141" y="18" width="9" height="24" rx="4.5" fill="#14274A"/>
<text x="120" y="56" text-anchor="middle" font-family="Be Vietnam Pro,sans-serif" font-weight="700" font-size="12" letter-spacing="2" fill="#fff">THÁNG 12</text><text x="120" y="132" text-anchor="middle" font-family="Caveat Brush,cursive" font-size="66" fill="#A8242A">25</text></g>
<g transform="translate(160 124) rotate(-18)"><path d="M0 0c10-12 26-12 34-2-8-2-10 6-18 4-2 6-10 6-16-2z" fill="#1F6B4A"/><path d="M0 0c-6 14-2 30 10 34-1-8 7-9 6-17 6-2 6-10-2-15z" fill="#27845C"/><circle cx="2" cy="-4" r="5" fill="#D7353B"/><circle cx="10" cy="2" r="5" fill="#E0464B"/><circle cx="-6" cy="4" r="5" fill="#C22E34"/></g></svg>`
};
const CLOWN='<svg class="an-emo" viewBox="-1 -1.5 26 26" role="img" aria-label="mặt hề"><circle cx="4.4" cy="10" r="3.6" fill="#E0464B"/><circle cx="3.4" cy="14" r="2.8" fill="#E0464B"/><circle cx="19.6" cy="10" r="3.6" fill="#3E7BD6"/><circle cx="20.6" cy="14" r="2.8" fill="#3E7BD6"/><circle cx="12" cy="12.6" r="8.4" fill="#FFF8EC" stroke="#14274A" stroke-width="1.1"/><path d="M9.4 4.6L12 .2l2.6 4.4z" fill="#F2B84B" stroke="#14274A" stroke-width=".8" stroke-linejoin="round"/><circle cx="12" cy=".3" r="1" fill="#D7353B"/><path d="M8.8 7.4l.8 1.2-.8 1.2-.8-1.2zM15.2 7.4l.8 1.2-.8 1.2-.8-1.2z" fill="#3E7BD6"/><circle cx="8.8" cy="11" r="1.05" fill="#14274A"/><circle cx="15.2" cy="11" r="1.05" fill="#14274A"/><path d="M7.4 15.4q4.6 5 9.2 0" fill="#fff" stroke="#D7353B" stroke-width="1.5" stroke-linecap="round"/><circle cx="12" cy="13.9" r="2" fill="#D7353B"/><circle cx="11.4" cy="13.3" r=".55" fill="#fff" opacity=".8"/></svg>';

// ---- Icon bổ sung (nét SVG, không emoji) ----
I.dotCheck='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
I.seal='<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 3l2.6 5.4 5.9.8-4.3 4.1 1 5.9L12 16.4l-5.2 2.8 1-5.9-4.3-4.1 5.9-.8z"/></svg>';
I.err='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 7.5v5.5M12 16.4v.1"/></svg>';
I.infoC='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 7.8v.2"/></svg>';
I.starF='<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 3l2.6 5.4 5.9.8-4.3 4.1 1 5.9L12 16.4l-5.2 2.8 1-5.9-4.3-4.1 5.9-.8z"/></svg>';

// ---- Minh họa mới cho hero (cùng phong cách giỏ quà / xe tuần lộc của POP-002) ----
H.mailbox=`<svg class="an-ill" viewBox="0 0 300 230" role="img" aria-label="Hòm thư Giáng sinh nhận lá thư, bên cạnh vé vàng cộng một lượt">
<defs><radialGradient id="mbGl"><stop offset="0" stop-color="#FFE7A8" stop-opacity=".55"/><stop offset="1" stop-color="#FFE7A8" stop-opacity="0"/></radialGradient>
<linearGradient id="mbRed" x1="0" x2="1"><stop offset="0" stop-color="#E0464B"/><stop offset=".62" stop-color="#C22E34"/><stop offset="1" stop-color="#8F1D23"/></linearGradient>
<linearGradient id="mbTk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFEDB8"/><stop offset="1" stop-color="#F2B84B"/></linearGradient>
<pattern id="mbAir" width="18" height="18" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="18" height="18" fill="#FFFDF7"/><rect width="5" height="18" fill="#D7353B"/><rect x="9" width="5" height="18" fill="#1E4A8C"/></pattern></defs>
<ellipse cx="140" cy="122" rx="150" ry="106" fill="url(#mbGl)"/>
<rect x="111" y="150" width="22" height="80" rx="3" fill="#5A3723"/><rect x="111" y="150" width="8" height="80" fill="#8A5A3B"/>
<path d="M68 152V98a54 48 0 0 1 108 0v54z" fill="url(#mbRed)"/>
<path d="M80 152V100a42 38 0 0 1 84 0v52" fill="none" stroke="#A8242A" stroke-width="2.4" opacity=".7"/>
<rect x="62" y="148" width="120" height="11" rx="4" fill="#8F1D23"/>
<path d="M70 95c2-44 102-44 104 0-5-6-11 1-17-2-8-5-13 4-21-1-8-5-14 4-22-1-8-5-14 4-21 0-7-4-12 3-17 4z" fill="#F2F6FA"/>
<circle cx="88" cy="70" r="3" fill="#fff"/><circle cx="150" cy="64" r="2.2" fill="#fff"/>
<circle cx="122" cy="132" r="11.5" fill="#F2B84B"/><path d="M122 123.6l2.5 5.1 5.6.8-4.1 3.9 1 5.6-5-2.7-5 2.7 1-5.6-4.1-3.9 5.6-.8z" fill="#A8242A"/>
<rect x="178" y="100" width="5" height="44" rx="2" fill="#B9862A"/><path d="M183 100h24l-7 7.5 7 7.5h-24z" fill="#F2B84B"/>
<g transform="translate(122 84) rotate(-7)"><rect x="-31" y="-34" width="62" height="44" rx="4" fill="url(#mbAir)"/><rect x="-26" y="-29" width="52" height="34" rx="2" fill="#FFFDF7"/><path d="M-25-27l25 17 25-17" fill="none" stroke="#C9BFA6" stroke-width="1.6" stroke-linejoin="round"/><circle cx="0" cy="-10" r="5.2" fill="#D7353B"/><path d="M-1.6-10.6q1.6-2 3.2 0" stroke="#FBF4E4" stroke-width="1.1" fill="none"/></g><rect x="92" y="104" width="60" height="11" rx="5.5" fill="#4A1013"/><path d="M95 115.5h54" stroke="#E0464B" stroke-width="1.6" stroke-linecap="round"/><path d="M70 70q-10-4-16 2M64 84q-12-2-18 6" stroke="#FFE7A8" stroke-width="2" fill="none" stroke-linecap="round" opacity=".7"/>
<g transform="translate(200 30) rotate(12)"><path d="M0 0h74v14a7 7 0 0 0 0 14v14H0V28a7 7 0 0 0 0-14z" fill="url(#mbTk)" stroke="#B9862A" stroke-width="1.6"/><path d="M22 5v32" stroke="#B9862A" stroke-width="1.4" stroke-dasharray="3 3"/><text x="48" y="28.5" text-anchor="middle" font-family="Be Vietnam Pro,sans-serif" font-weight="700" font-size="20" fill="#7A5410">+1</text></g>
<g fill="#FFE7A8"><path d="M40 60l2.4-6 2.4 6 6 2.4-6 2.4-2.4 6-2.4-6-6-2.4z"/><path d="M262 112l2-5 2 5 5 2-5 2-2 5-2-5-5-2z"/><circle cx="246" cy="22" r="2"/><circle cx="34" cy="120" r="2.4"/><circle cx="196" cy="88" r="1.8"/></g>
</svg>`;
H.nametag=`<svg class="an-ill" viewBox="0 0 300 230" role="img" aria-label="Thẻ tên: tên cũ bị gạch, tên mới viết tay, gắn huy hiệu Premium">
<defs><radialGradient id="ntGl"><stop offset="0" stop-color="#FFE7A8" stop-opacity=".5"/><stop offset="1" stop-color="#FFE7A8" stop-opacity="0"/></radialGradient>
<radialGradient id="ntGold" cx=".38" cy=".32"><stop offset="0" stop-color="#FFF6DA"/><stop offset=".55" stop-color="#F2D58B"/><stop offset="1" stop-color="#E2A43A"/></radialGradient></defs>
<ellipse cx="150" cy="122" rx="150" ry="104" fill="url(#ntGl)"/>
<path d="M58 30c-10 30 22 40 34 66" stroke="#F2B84B" stroke-width="2.6" fill="none" stroke-linecap="round"/>
<g transform="rotate(-7 160 132)">
<path d="M84 100l28-30h138a10 10 0 0 1 10 10v104a10 10 0 0 1-10 10H112l-28-30z" fill="#FBF4E4"/>
<path d="M91 102l24-25h133a6 6 0 0 1 6 6v98a6 6 0 0 1-6 6H115l-24-25z" fill="none" stroke="#E2D3AE" stroke-width="1.6" stroke-dasharray="5 4"/>
<circle cx="104" cy="132" r="8.5" fill="#0E2747" stroke="#F2B84B" stroke-width="3.2"/>
<text x="128" y="98" font-family="Be Vietnam Pro,sans-serif" font-weight="700" font-size="11.5" letter-spacing="2" fill="#A8242A">TÊN MỚI</text>
<text x="128" y="126" font-family="Be Vietnam Pro,sans-serif" font-weight="600" font-size="16" fill="#7C8AA0">Minh Anh</text>
<path d="M126 120.5h74" stroke="#D7353B" stroke-width="2.6" stroke-linecap="round"/>
<text x="124" y="166" font-family="Dancing Script,cursive" font-weight="700" font-size="32" fill="#14274A">Tuyết Nhi</text>
<path d="M126 174q46 6 104-4" stroke="#F2B84B" stroke-width="2" fill="none" stroke-linecap="round"/>
</g>
<g transform="translate(238 64)"><path d="M-13 14l-9 32 11-6 7 10 6-29z" fill="#D7353B"/><path d="M13 14l9 32-11-6-7 10-6-29z" fill="#A8242A"/>
<circle r="25" fill="url(#ntGold)" stroke="#B9862A" stroke-width="2"/><circle r="19" fill="none" stroke="#FFF6DA" stroke-width="1.5" stroke-dasharray="2 3"/>
<path d="M0-11.5l3.3 6.8 7.4.9-5.5 5.1 1.5 7.3L0 4.9l-6.5 3.7 1.5-7.3-5.5-5.1 7.4-.9z" fill="#A8242A"/></g>
<g transform="translate(214 214) rotate(-34)"><rect x="0" y="-5.5" width="72" height="11" rx="2" fill="#D7353B"/><rect x="0" y="-5.5" width="72" height="4" fill="#E0464B"/><rect x="60" y="-5.5" width="12" height="11" fill="#B9862A"/><path d="M0-5.5L-15 0 0 5.5z" fill="#F6D7BC"/><path d="M-9.5-2L-15 0-9.5 2z" fill="#14274A"/></g>
<g fill="#FFE7A8"><path d="M30 92l2.4-6 2.4 6 6 2.4-6 2.4-2.4 6-2.4-6-6-2.4z"/><path d="M276 140l2-5 2 5 5 2-5 2-2 5-2-5-5-2z"/><circle cx="196" cy="22" r="2"/><circle cx="40" cy="176" r="2.4"/></g>
</svg>`;

// ---- POP-003: dữ liệu thông báo (như một file web/src/announcements/2026-12-12-loi-chuc-doi-ten.tsx) ----
// Tin 10/12 (Giỏ quà + Tuần lộc đưa tin) không nhắc lại: đổi `to` của 2026-12-10-gio-qua thành 2026-12-11 → từ 12/12 không hiện nữa.
const NEW_ID='2026-12-12-loi-chuc-doi-ten';
const BONUS_DAY=14; // CHG-029: lời chúc ngày 14/12 được +2 lượt
const PG={
 wish:{key:'wish',hero:'mailbox',kick:'Tính năng mới',date:'12/12',title:'Viết lời chúc, thêm lượt mở quà',
  txt:()=>S.day===BONUS_DAY
   ?'Cây thông Quảng trường đang chờ treo lời chúc của bạn. Ông già Noel sẽ thưởng thêm cho bạn 1 lượt mở quà mỗi ngày – duy nhất hôm nay 14/12 được <b>+2 lượt</b>.'
   :'Cây thông Quảng trường đang chờ treo lời chúc của bạn. Ông già Noel sẽ thưởng thêm cho bạn 1 lượt mở quà mỗi ngày.',
  list:[['star','Mặc định ẩn danh – muốn thì ký tên']]},
 premium:{key:'premium',hero:'nametag',kick:'Tính năng mới',date:'12/12',title:'Đổi tên – đặc quyền Premium',
  txt:()=>'Chán cái tên cũ? Thành viên Premium được đổi tên ngay trong Cài đặt tài khoản.',
  offer:true,pri:'Đổi tên ngay',to:'/profile#ten-hien-thi'}
};

// ---- Trạng thái prototype ----
// saved: lựa chọn đã lưu (null | 'yes' | 'no'). Đồng ý là cuối cùng (không rút lại) – lưu ngay, không hỏi lại (PO 11/12)
const S={day:new URLSearchParams(location.search).get('day')==='14'?14:12,name:'Minh Anh',pg:0,choice:null,saved:null,want:null,saving:false,err:false,fail:false,slow:false};
const pages=()=>[PG.wish,PG.premium];

const root=document.createElement('div');root.className='an-scrim';root.hidden=true;document.body.appendChild(root);
let back=null,paused=[],timer=0;
const tkAnims=()=>document.getAnimations().filter(a=>{const t=a.effect&&a.effect.target;return t&&t.closest&&t.closest('.tk')&&a.playState==='running'});

function offerHTML(){return `<section class="po" aria-labelledby="poK">
 <div class="po-head"><span class="po-seal" aria-hidden="true">${I.seal}</span><div><p class="po-k" id="poK">Điều kiện lên Premium</p><p class="po-t">Tặng hệ thống <b>1 thẻ ước</b> vào kho quà. Ai bốc trúng thẻ, bạn sẽ làm <b>1 điều bất kỳ</b> người đó yêu cầu.</p><p class="po-sub">Thẻ ghi tên hiện tại của bạn – danh tính thật được công bố ngày 25/12.</p></div></div>
 <p class="po-q" id="poQ">Bạn đồng ý chứ?</p>
 <div class="po-opts" role="group" aria-labelledby="poQ">
  <button type="button" class="po-opt yes" data-choice="yes" aria-pressed="false"><span class="po-dot" aria-hidden="true">${I.dotCheck}</span><span>Đồng ý</span></button>
  <button type="button" class="po-opt no" data-choice="no" aria-pressed="false"><span class="po-dot" aria-hidden="true">${I.dotCheck}</span><span>Không đồng ý</span></button>
 </div>
 <div class="po-res" id="poRes" role="status" aria-live="polite"></div>
</section>`}

function paintOffer(){const sec=root.querySelector('.po');if(!sec)return;
 const locked=S.saved==='yes';
 sec.querySelectorAll('.po-opt').forEach(b=>{b.setAttribute('aria-pressed',String(b.dataset.choice===S.choice));
  const off=locked&&b.dataset.choice==='no';b.disabled=off;b.classList.toggle('off',off)});
 const r=sec.querySelector('#poRes');r.className='po-res';
 if(S.saving){r.innerHTML=`<span class="po-spin" aria-hidden="true"></span><span>${S.want==='yes'?'Đang cất thẻ ước vào kho…':'Đang ghi vào sổ…'}</span>`;return}
 if(S.err){r.classList.add('err');r.innerHTML=`${I.err}<span>${S.want==='yes'?'Chưa cất được thẻ ước vào kho.':'Chưa lưu được lựa chọn.'} <button type="button" class="po-retry" data-act="retry">Thử lại</button><small>Không sao – bạn vẫn đổi tên được như thường.</small></span>`;return}
 if(S.saved==='yes'){r.classList.add('ok-yes');r.innerHTML=`${I.starF}<span><b>Đã ký!</b> Chào thành viên Premium. Thẻ ước ghi tên <b>${S.name}</b> đã vào kho quà. Muốn giữ bí mật tới 25/12 thì đổi tên ngay nhé.</span>`;return}
 if(S.saved==='no'){r.classList.add('ok-no');r.innerHTML=`${I.infoC}<span><b>Đã ghi nhận.</b> Không sao, hệ thống rộng lượng lắm: bạn vẫn đổi tên được như thường.</span>`;return}
 r.innerHTML='';
}

// Ngày 14/12: vé trên hòm thư ghi +2
const heroOf=p=>p.hero==='mailbox'&&S.day===BONUS_DAY?H.mailbox.replace('>+1</text>','>+2</text>').replace('vé vàng cộng một lượt','vé vàng cộng hai lượt'):H[p.hero];
function render(focusPri){const ps=pages(),n=ps.length;S.pg=Math.min(S.pg,n-1);const p=ps[S.pg],last=S.pg===n-1;
 const kb=focusPri||root.contains(document.activeElement)&&document.activeElement.classList.contains('an-pri');
 root.innerHTML=`<div class="an t-night${p.offer?' has-offer':''}" role="dialog" aria-modal="true" aria-labelledby="anT" aria-describedby="anD" tabindex="-1">
 <div class="an-hero">${garland}${heroOf(p)}${wave}<span class="an-badge">${I.star}Mới</span><button class="an-x" data-act="x" aria-label="Đóng thông báo">${I.x}</button></div>
 <div class="an-body" role="group" aria-roledescription="trang" aria-label="Trang ${S.pg+1} / ${n}"><p class="an-kick">${p.kick} <span>· ${p.date}</span></p><h2 id="anT">${p.title}</h2><p class="an-txt" id="anD">${p.txt()}</p>${p.list?`<ul class="an-list">${p.list.map(([i,t])=>`<li><i>${I[i]}</i><span>${t}</span></li>`).join('')}</ul>`:''}${p.offer?offerHTML():''}</div>
 <div class="an-foot"><div class="an-dots" role="group" aria-label="Chọn trang">${ps.map((_,i)=>`<button data-pg="${i}" aria-label="Trang ${i+1}"${i===S.pg?' aria-current="true"':''}></button>`).join('')}</div><button class="an-sec" data-act="sec">Đóng</button><button class="an-pri" data-act="pri">${last?p.pri:'Tiếp'}${I.arrow}</button></div></div>`;
 paintOffer();
 (kb?root.querySelector('.an-pri'):root.querySelector('.an')).focus({preventScroll:true});
 tell();
}
function tell(){parent!==window&&parent.postMessage({pop:{open:!root.hidden,pg:S.pg,n:pages().length,choice:S.saved,saving:S.saving,err:S.err}},'*')}

// Bấm là lưu ngay. Đã Đồng ý thì khóa (không đổi sang Không đồng ý).
function choose(c){if(S.saving||S.saved==='yes')return;
 if(c===S.saved&&!S.err){S.choice=c;paintOffer();return}
 save(c)}
function save(c){S.choice=c;S.want=c;S.saving=true;S.err=false;paintOffer();tell();clearTimeout(timer);
 timer=setTimeout(()=>{S.saving=false;if(S.fail){S.err=true;S.choice=S.saved}else{S.saved=c;S.choice=c}paintOffer();tell();
  const f=root.querySelector(S.err?'.po-retry':'.po-opt[aria-pressed=true]');f&&root.contains(document.activeElement)&&f.focus()},S.slow?60000:750)}

function open(){back=document.activeElement;root.hidden=false;render();paused=tkAnims();paused.forEach(a=>a.pause())}
function close(how){if(root.hidden)return;root.hidden=true;root.innerHTML='';if(!S.saved)S.choice=null;
 paused.forEach(a=>{try{a.play()}catch(_){}});paused=[];back&&back.focus&&back.focus({preventScroll:true});
 parent!==window&&parent.postMessage({annClosed:how,marked:[NEW_ID]},'*')}

root.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
 if(b.dataset.pg){S.pg=+b.dataset.pg;render();return}
 if(b.dataset.choice){choose(b.dataset.choice);return}
 const act=b.dataset.act;
 if(act==='retry'){S.fail=false;save(S.want||'no');return}
 if(act==='x'||act==='sec')return close(act);
 if(act==='pri'){const ps=pages();if(S.pg<ps.length-1){S.pg++;render(true)}else close('cta:'+ps[S.pg].to)}});
root.addEventListener('mousedown',e=>{if(e.target===root)e.preventDefault()}); // bấm nền tối không đóng (BR-053)
root.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();close('esc');return}
 if((e.key==='ArrowRight'||e.key==='ArrowLeft')&&!e.target.closest('.an-txt,.po')){const np=S.pg+(e.key==='ArrowRight'?1:-1);if(np>=0&&np<pages().length){S.pg=np;render()}}
 if(e.key==='Tab'){const f=[...root.querySelectorAll('button:not([disabled])')];const i=f.indexOf(document.activeElement);if(e.shiftKey&&i<=0){e.preventDefault();f[f.length-1].focus()}else if(!e.shiftKey&&i===f.length-1){e.preventDefault();f[0].focus()}}});

// Lệnh từ index.html (bảng chọn trạng thái) – chỉ dùng trong prototype
addEventListener('message',e=>{const d=e.data||{};
 if('rm' in d)root.classList.toggle('rm',!!d.rm);
 if('day' in d){S.day=+d.day;if(!root.hidden)render()}
 if(!d.p3)return;const c=d.p3;
 if(c.mode==='none'){close('reset');return}
 if('day' in c)S.day=+c.day;
 if('pg' in c)S.pg=c.pg;
 if('choice' in c){S.saved=c.choice;S.choice=c.choice;S.saving=false;S.err=false;clearTimeout(timer)}
 if(c.saving){S.choice=c.saving;S.want=c.saving;S.saving=true;S.err=false}
 if(c.err){S.saving=false;S.err=true;S.choice=S.saved;S.want=c.err}
 S.fail=!!c.fail;S.slow=!!c.slow;
 if(root.hidden)open();else render()});
window.POP003={open,close,render,S,choose,save};
if(parent===window)setTimeout(open,600);

}
