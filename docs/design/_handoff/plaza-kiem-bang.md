# Handoff · Quảng trường – Tính năng ẩn "Kiếm băng trong đá"

> **Trạng thái: ĐỀ XUẤT thiết kế, chưa duyệt.** Chưa có mã CR.
> Số CR kế tiếp trong `docs/CHANGE_REQUESTS.md` là **CHG-034**. Mẫu mục CR ở §8 để thêm khi user xác nhận.
> Không ghi Approved hoặc Implemented khi user chưa xác nhận. **Không đổi cổng** (API 3101, web 5180).

## 1. Tóm tắt

- Một tảng đá cắm **thanh kiếm băng** (ý tưởng từ truyền thuyết Vua Arthur) thay chỗ **căn nhà xanh lá** ở góc phải dãy nhà phía sau Quảng trường.
- Không có nhãn, chỉ dẫn hay gợi ý nào dẫn tới tảng đá. Người dùng tự phát hiện.
- Rê chuột vào đá thì đá sáng viền vàng và con trỏ đổi thành bàn tay, giống các điểm tương tác khác.
- Bấm hoặc chạm vào đá: nhân vật tự đi tới cạnh đá, rồi mở popup **"Chúc mừng bạn!"**. Trong popup có ô hoạt hoạ rút kiếm và chém kiếm.
- Bấm vào ô hoạt hoạ sẽ mở một **link** ở tab mới. Link thay được bất kỳ lúc nào.
- Không có API, DB, BR hay mã lỗi mới. Không lưu trạng thái "đã mở khóa". **Lần nào bấm cũng hiện lại popup** (PO chốt 15/12).

## 2. Màn hình

| Mã | Nội dung | File |
|---|---|---|
| SK-01 | Camera mặc định. Đá sát mép phải nhưng thấy trọn kiếm. Ảnh chụp lúc đang rê chuột (viền sáng + con trỏ bàn tay). | `screens-plaza-kiem-bang/SK-01-1440.png` |
| SK-02 | Popup "Chúc mừng bạn!" (DLG-013 đề xuất), ở 1440 và 390 | `SK-02-1440.png`, `SK-02-390.png` |
| SK-03 | Ảnh động của popup (hoạt hoạ 3,6 giây, lặp) | `SK-03-hoat-hoa.webp` |

**Prototype offline:** `docs/design/prototype/plaza-kiem-bang/index.html`.
- Đây là bản sao `christmas-plaza.html`. Font tự host, đường dẫn tương đối.
- Phần thêm mới:
  - `sword-stone.js`: hình tảng đá và kiếm.
  - `sword-secret.js`: popup và hành vi.
  - Một khối `<style>` trong `<head>`.
  - Vài dòng sửa trong script chính, đánh dấu bằng `SwordSecret` và `CWS`.
- Tham số `?at=x,y` để thử vị trí khác.
- Chữ trong prototype đã khớp app hiện tại ("lời chúc" theo CHG-033; chip "+2 lượt" ngày 14/12 theo CHG-029). Đây không phải thay đổi của tính năng này.

## 3. Thay đổi cảnh (`web/src/plaza/scene.ts`)

1. **Bỏ nhà xanh lá** `[16.9,19.2,124,56,'#3F6A5A']` trong dãy `A` (dòng `seed=33;const A=[…]`).
   - Vẫn gọi `house(...)` cho nhà này nhưng **không `add`** kết quả. Như vậy chuỗi ngẫu nhiên `seed` giữ nguyên và cửa sổ sáng/tối của các nhà khác không bị đổi.
   - Prototype:
     ```js
     A.forEach((a,i)=>{const h=house(...a,false);if(a[4]!=='#3F6A5A')add(-50+i*2,h)});
     ```
2. **Bỏ vũng sáng cửa sổ** trước nhà đó: trong `for(let x=3.5;x<22;x+=2.8)` (dòng 58), bỏ `pool(x,2.4,…)` khi `x ≈ 17.5`.
3. **Thêm tảng đá và kiếm** tại ô `(17.4, 1.9)`, thu `0.85`:
   ```js
   add(17.4+1.9, at(17.4,1.9,`<g transform="scale(.85)">${swordStone()}</g>`), ' id="swordG"');
   ```
   - Port `swordStone()` từ `sword-stone.js`.
   - Vị trí này nằm **ngoài vùng đi lại** (`y < 2.55`), nên **không thêm vào `OBS`**. Hàng rào và ranh giới đi lại giữ nguyên.
   - **Không** gắn `data-loc` (để không có nhãn hay pill).
4. Đốm lấp lánh dùng sẵn lớp `tw1`/`tw2` của đèn. Luật giảm chuyển động hiện có trong `plaza.css` (dòng 285) đã tắt chúng.

**Màu:** chỉ dùng token sẵn có:

| Nhóm | Màu |
|---|---|
| Đá lát | `#25385A`, `#46597F`, `#7A90B6` |
| Tuyết | `#EAF1F8`, `#AFC1D7` |
| Băng | ice-200 `#CFE2EF`, snow-50 `#F2F6FA`, line-400 `#748CAE` |
| Chuôi kiếm | noel-700 `#1E4A8C` |
| Viền ấm | glow-warm `#FFC95E` |

## 4. Tương tác

| Thao tác | Kết quả |
|---|---|
| Rê chuột vào đá | `#swordG{cursor:pointer}`. `#swordG:hover>g` dùng cùng filter viền sáng vàng với `[data-loc]:hover .hl`. Ẩn ô con trỏ trên mặt đất (thêm `#swordG` vào `closest(".orn,[data-loc]")` trong `pointermove`). |
| Bấm hoặc chạm vào đá, đang ở xa | Nhân vật đi tới `(17.4, 2.75)`, cạnh đá và trong vùng đi lại. Tới nơi thì mở popup. |
| Bấm hoặc chạm vào đá, đã ở gần (≤ 1,6 ô tính từ tâm đá) | Mở popup ngay. |
| Bàn phím | Đứng cạnh đá, nhấn **E** hoặc **Enter** khi không có prompt địa điểm nào và focus đang ở `body`: mở popup. Không hiện gợi ý phím. |
| Popup đang mở | Nhân vật không di chuyển (bỏ qua WASD/phím mũi tên). Đóng bằng ✕, "Để sau", Esc hoặc bấm ra ngoài. Focus giữ trong popup và trả về chỗ cũ khi đóng. |
| Bấm vào ô hoạt hoạ | Mở `SWORD_LINK_URL` ở **tab mới** (`target="_blank" rel="noopener noreferrer"`). Popup vẫn mở. |

**Gợi ý code:**
- `engine.ts`
  - Thêm `Tap` loại `{ kind: "sword" }`, phát ra trong `pointerup` khi `t.closest("#swordG")`, đặt **trước** nhánh `data-loc`.
  - Cần một cách báo "đã tới nơi" cho đích không phải `LocId`, ví dụ `walkTo(x, y, onDone?)`. Không thêm `"sword"` vào `LocId`, vì `LOCS`/`onNear` sẽ hiện prompt.
- `PlazaPage.tsx`
  - Thêm state `sword` (popup mở hay đóng). `onTap` loại `sword` thì làm như bảng trên.
  - Trong `onKey`: Esc đóng popup trước tiên; E/Enter theo điều kiện ở trên; thêm `sword` vào `blocked`.
- `parts.tsx`
  - Component mới `SwordSecretDialog`, theo cùng kiểu các dialog tối của Quảng trường, dùng `useModalBehavior` (bẫy focus, Esc, trả focus).
  - **Không** dùng `Dialog` của `components/ui.tsx`, vì nó là bottom sheet nền trắng trên mobile.
- **Link:** một hằng duy nhất, ví dụ `SWORD_LINK_URL` trong `web/src/plaza/swordSecret.ts`, có thể cho `VITE_SWORD_LINK_URL` ghi đè. Hiện tạm là `https://www.youtube.com/`.
  - Muốn đổi link **không cần deploy** thì phải thêm cài đặt trong trang admin. Việc này ngoài phạm vi, hỏi PO nếu cần.

## 5. Popup DLG-013 (đề xuất)

**Kích thước:**

| | Desktop | Mobile (`.m`) |
|---|---|---|
| Thẻ | `.card`, rộng **440**, padding 22/24/16, viền `rgba(242,184,75,.5)` | thẻ rộng 100%, padding 20/12/14 |
| Lề scrim | `.scrim` sẵn có | 12 px hai bên, 84 px dưới (chừa thanh tab 64 px) |
| Vị trí | giữa màn hình | **giữa màn hình**, không phải bottom sheet |

**Nội dung, từ trên xuống:**
1. Nút ✕ góc phải trên, 44×44, `aria-label="Đóng"`.
2. Chip "**Tính năng ẩn**": icon ổ khóa mở (SVG) + chữ 13 px, nền `rgba(207,226,239,.12)`.
3. `h2` "**Chúc mừng bạn!**": Dancing Script 38 px, `#FFE3A3`.
4. Đoạn văn hai dòng:
   - Dòng 1: "Bạn đã mở khóa **tính năng ẩn** của Quảng trường." **Không ngắt dòng** (`white-space:nowrap`).
   - Dòng 2: "**Click để rút kiếm.**" Chữ trắng, 600.
   - Cỡ chữ: 15 px ở desktop. Mobile dùng `clamp(12.5px, 3.6vw, 14px)` để dòng 1 vừa ở màn 390 và 360. Màn dưới 350 px mới cho phép ngắt dòng.
5. Ô hoạt hoạ là thẻ `<a>`:
   - Kích thước 220×231, bo góc 24, nền radial `#1E4A8C → #0E2747 → #081A33`, viền `rgba(207,226,239,.35)`.
   - Hover: nhấc lên 2 px, viền chuyển vàng. Focus: outline vàng 3 px.
   - `aria-label="Thanh kiếm băng – mở liên kết trong tab mới"`.
6. Nút "**Để sau**": `.btn.sm.ghost`, đóng popup.

**Hoạt hoạ** (CSS keyframes, 3,6 giây, lặp vô hạn; xem `SK-03-hoat-hoa.webp`):

| Thời điểm | Diễn biến |
|---|---|
| 0–16% | Kiếm rung nhẹ, đá lắc ±1,6 px |
| 16–30% | Rút kiếm lên 64. Vòng băng loé ở miệng đá, vụn đá bay lên. |
| 30–40% | Giơ kiếm, xoay −30° (lấy đà) |
| 40–48% | Chém xoay tới +70°. Vệt băng vẽ theo cung (`stroke-dashoffset`), 5 đốm sáng bung ra. |
| 48–74% | Giữ, rồi trả kiếm về thẳng đứng |
| 74–84% | Cắm kiếm lại vào đá |
| 84–100% | Nghỉ |

- Kiếm dùng phiên bản đủ lưỡi (`icySword(sfx, true)`). Phần lưỡi nằm trong đá bị che bằng `clipPath` cố định theo miệng đá.
- **Giảm chuyển động:** tắt mọi hoạt hoạ. Kiếm đứng yên ở tư thế đã rút (`translate(0,-64px)`), đốm sáng hiện tĩnh, popup không có hiệu ứng trồi lên.

## 6. Ảnh hưởng

- Code: `web/src/plaza/scene.ts`, `engine.ts`, `parts.tsx`, `plaza.css`, `web/src/pages/PlazaPage.tsx`, cùng file hằng link mới.
- Test Vitest nếu có: hành vi bấm đá, phím E/Enter, Esc.
- Tài liệu:
  - `PLAZA_DESIGN_SPEC.md`: vật mới, bỏ nhà xanh lá.
  - `SCREEN_SPECIFICATION.md`: DLG-013.
  - `COMPONENT_SPECIFICATION.md`: SwordSecretDialog.
  - `USER_FLOW.md`: luồng ẩn.
  - `docs/design/ui-reference/README.md`: thêm thư mục `screens-plaza-kiem-bang`.

## 7. Kiểm thử

- [ ] Camera mặc định 1440: đá sát mép phải, thấy trọn kiếm. Nhà xanh lá và vệt sáng trước nhà đã mất. Các nhà khác không đổi.
- [ ] Không có nhãn, pill hay prompt nào cho tảng đá. Rê chuột thì có viền sáng và con trỏ bàn tay.
- [ ] Bấm hoặc chạm từ xa: nhân vật đi tới rồi popup mở. Đứng sẵn cạnh đá thì mở ngay. Lần nào bấm cũng mở.
- [ ] E/Enter cạnh đá mở popup. Tab chỉ đi vòng ✕ → ô kiếm → Để sau. Esc đóng và trả focus. WASD không di chuyển khi popup mở.
- [ ] Ô kiếm mở link ở tab mới. Đổi `SWORD_LINK_URL` thì link đổi theo.
- [ ] Dòng 1 không ngắt dòng ở 1440, 390 và 360.
- [ ] Bật giảm chuyển động: không còn chuyển động, kiếm ở tư thế đã rút.
- [ ] Không có lỗi console, không có request ngoài (ngoài việc người dùng tự bấm link).

## 8. Mẫu mục CR (thêm khi user xác nhận)

```md
## CHG-034 – Quảng trường: tính năng ẩn "Kiếm băng trong đá"
- Trạng thái: **Proposed** (15/12/2026 – đề xuất thiết kế, chưa duyệt) | Người yêu cầu: user (PO)
- Loại: UI/UX + tương tác (cảnh Quảng trường, 1 popup mới DLG-013). Không đổi API, DB, BR, mã lỗi.
- Before: góc phải dãy nhà sau có nhà xanh lá; không có tính năng ẩn.
- After: bỏ nhà xanh lá (và vệt sáng cửa sổ trước nhà), đặt tảng đá cắm kiếm băng ở ô (17,4; 1,9). Không nhãn/gợi ý; rê chuột: viền sáng + con trỏ bàn tay. Bấm/chạm (hoặc E/Enter khi đứng cạnh) → popup "Chúc mừng bạn!" có hoạt hoạ rút/chém kiếm; bấm vào ô hoạt hoạ mở link ở tab mới (link cấu hình được). Lần nào bấm cũng hiện popup.
- Xác nhận của user (chat 14–15/12/2026): vị trí thay nhà xanh lá, đá sát mép phải nhưng thấy trọn kiếm; giữ hàng rào như cũ; không nhãn/gợi ý; có viền sáng + đổi con trỏ; lần nào cũng hiện "Chúc mừng bạn!"; chữ "Bạn đã mở khóa tính năng ẩn của Quảng trường." / "Click để rút kiếm."; bỏ nút kiểu YouTube và dòng hướng dẫn; link thay được bất kỳ lúc nào.
- Ảnh hưởng: xem docs/design/_handoff/plaza-kiem-bang.md §6.
- Impact & rủi ro: link ngoài mở tab mới (noopener); nếu cần đổi link không deploy phải thêm cấu hình admin (ngoài phạm vi). Hoạt hoạ tắt khi giảm chuyển động.
- Kế hoạch kiểm thử / hoàn tác: §7 của handoff; typecheck + Vitest. Hoàn tác = revert commit.
```

## 9. Còn mở

1. Link chính thức (hiện tạm `https://www.youtube.com/`).
2. Mobile: dòng 2 đang là "Click để rút kiếm." đúng theo PO. Có đổi thành "Chạm để rút kiếm." cho khớp cách gọi trên mobile không?

## 10. MANIFEST

```
docs/design/_handoff/plaza-kiem-bang.md
docs/design/prototype/plaza-kiem-bang/index.html
docs/design/prototype/plaza-kiem-bang/sword-stone.js
docs/design/prototype/plaza-kiem-bang/sword-secret.js
docs/design/prototype/plaza-kiem-bang/fonts.css
docs/design/prototype/plaza-kiem-bang/fonts/ (16 woff2 + OFL.txt)
docs/design/ui-reference/screens-plaza-kiem-bang/SK-01-1440.png
docs/design/ui-reference/screens-plaza-kiem-bang/SK-02-1440.png
docs/design/ui-reference/screens-plaza-kiem-bang/SK-02-390.png
docs/design/ui-reference/screens-plaza-kiem-bang/SK-03-hoat-hoa.webp
```
