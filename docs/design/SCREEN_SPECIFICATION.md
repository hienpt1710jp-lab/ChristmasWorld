# Christmas World – R1 Screen Specification

| | |
|---|---|
| Phiên bản | 1.5 – 09/12/2026 (CHG-025: GL-05 dải thông báo) · 1.4 – 09/12/2026 (gộp CHG-023: ghi chú bản dựng 07/12) · 1.3 – 09/12/2026 (CHG-022: nhiều lượt / ngày) · 1.2 – 09/12/2026 (CHG-021: Quảng trường Phase 2) · 1.1 – 03/12/2026 (CHG-019: đồng bộ thiết kế mới nhất) · gốc 1.0 – 30/11/2026 · hướng A3 Đêm Advent |
| Dùng cho | Claude Code triển khai; đối chiếu `R1_REQUIREMENTS.md` |
| Artboard | Canvas trang 2.3 (WF-…) và 2.4 (UI-…) |
| Quy ước | Token màu / font / spacing: `DESIGN_SYSTEM.md` · Component: `COMPONENT_SPECIFICATION.md` · Breakpoint: `RESPONSIVE_SPECIFICATION.md` |

Microcopy trong ngoặc kép là chữ hiển thị chính xác (tiếng Việt – NFR-006).

> **Nguồn thiết kế hiện hành:** các mục dưới đây là thiết kế mới nhất. Ảnh thiết kế mới (chụp từ bản chạy 03/12/2026): `ui-reference/screens-r1.1/`. Các file `ui-reference/screens/UI-*` và `wireframes/WF-*` của màn nào ghi **Superseded** thì **không dùng làm căn cứ triển khai**. Nội dung, lý do, phạm vi từng đợt thay đổi: `../SYSTEM_CHANGE_SPEC.md`.

---

## SCR-001 · Đăng nhập / Tạo tài khoản (đã thay đổi – CHG-006, CHG-007, CHG-015)

| Mục | Spec |
|---|---|
| Mục đích | Cổng vào duy nhất; **lần đầu dùng một tên chưa có = tự tạo tài khoản**. Phiên được ghi nhớ trên thiết bị |
| Requirement | FR-003, FR-004, UC-002, AC-015 · thay thế FR-001/FR-002, UC-001 (xem `SYSTEM_CHANGE_SPEC.md`) · Must |
| Artboard (hiện hành) | `screens-r1.1/UI-SCR-001-390` · `UI-SCR-001-1440` · `UI-SCR-001-signup-open-390` · `UI-SCR-001-signup-open-1440` · DLG-001 (`screens/UI-DLG-001-390`, không đổi) |
| Layout | Giữ nguyên: mobile hero nền Đêm + sheet trắng bo 28; desktop chia đôi (trái nền Đêm + lưới 25 ô, phải form rộng 400). Tiêu đề "Vào chơi" + "Mỗi ngày một món quà bất ngờ đang chờ bạn." |
| Thành phần | TextField **"Tên"** (tối đa 30, helper **"Không đổi được đâu nhé!"** – chỉ hiện khi đang mở tạo tài khoản) · PasswordField "Mật khẩu" (helper "Tối thiểu 6 ký tự.") · link "Quên mật khẩu?" · Button primary **"Đăng nhập / Tạo tài khoản"**. **Bỏ** divider "Chưa có tài khoản?" và nút "Tạo tài khoản" |
| Biến thể "đóng tạo tài khoản" (`signupOpen = false`) | Nút chỉ ghi **"Đăng nhập"**; ẩn helper của ô Tên. Tên chưa có tài khoản → banner lỗi "Hiện chưa mở tạo tài khoản mới. Nếu bạn đã có tài khoản, hãy kiểm tra lại tên và mật khẩu." Hiện là trạng thái mặc định đang chạy |
| Hành động | Đăng nhập → trang trước khi hết phiên hoặc SCR-004 · Tên mới + hợp lệ (đang mở) → tạo tài khoản, tự đăng nhập → SCR-004 + toast "Chào mừng {tên}!" · "Quên mật khẩu?" → DLG-001 |
| Hiển thị | Chỉ khi chưa đăng nhập; đã có phiên → chuyển thẳng SCR-004. POP-001 hiện đè lên trang này ở lần đầu mở web (xem POP-001) |
| Tương tác | Enter ở ô mật khẩu = submit. Không có ô "Ghi nhớ" (luôn ghi nhớ) |
| Trạng thái | Đang gửi: "Đang vào…" · Sai mật khẩu / tên đã có người dùng: banner "Tên này đã có người dùng hoặc sai mật khẩu. Hãy kiểm tra lại hoặc chọn tên khác.", giữ tên, xóa mật khẩu · Tài khoản bị tắt: "Tài khoản này đã bị tắt. Vui lòng liên hệ ban tổ chức." · Sai quá nhiều lần: "Bạn đã nhập sai quá nhiều lần. Hãy thử lại sau 10 phút." · Tên/mật khẩu không hợp lệ khi tạo mới: lỗi theo trường (tên 2–30 ký tự: chữ, số, khoảng trắng, `.` `_` `-`; mật khẩu ≥ 6) · Mất kết nối: banner "Không kết nối được máy chủ…" + "Thử lại" |

## SCR-002 · Đăng ký — **SUPERSEDED (CHG-006)**

Màn này **đã bị bỏ**. Tạo tài khoản được gộp vào SCR-001 (lần đầu nhập một tên chưa có). Tên đăng nhập = tên hiển thị, không đổi được; ảnh và sở thích là tùy chọn, bổ sung ở SCR-007.

Không dùng làm căn cứ triển khai: `screens/UI-SCR-002-*`, `wireframes/WF-SCR-002`, DLG-007 trên màn này. Route `/register` không còn.

## SCR-003 · Hoàn thiện hồ sơ lần đầu — **SUPERSEDED (CHG-006)**

Màn này **đã bị bỏ**: hồ sơ không còn bắt buộc (kể cả Super Admin), nên không còn cổng chặn. Route `/onboarding` không còn. Không dùng `screens/UI-SCR-003-390`, `wireframes/WF-SCR-003`.

## SCR-004 · Màn hình Lịch (Home)

| Mục | Spec |
|---|---|
| Mục đích | Mở quà hôm nay; xem trạng thái 25 ngày |
| Requirement | FR-010, FR-011, FR-014, FR-016, BR-010, BR-011 (UTC+7), BR-012, BR-021 (Admin / SA cũng mở quà), BR-025, BR-028, AC-003 → AC-007, DQ-04, DQ-05 · Must |
| Artboard (hiện hành) | `screens-r1.1/UI-SCR-004-390` · `UI-SCR-004-1440` · `UI-Menu-390` (menu) · `screens/UI-SCR-004-390-opened` (trạng thái ô, không đổi) |
| Layout | Mobile: AppHeader (logo + avatar) · "Chào {tên}," + "Thứ Năm, 03/12" · dòng **"Event đổi quà 25/12"** (icon đồng hồ) + Countdown (Ngày · Giờ · Phút · Giây) · CalendarGrid 5 × 5 · CTA · chú thích "Ô tối: ngày đã qua · [icon khóa] chưa đến" · cảnh núi tuyết. Desktop: cột trái 420 (lời chào, ngày, câu "Mỗi ngày một món quà bất ngờ. Bỏ lỡ là mất – nhớ mở trước 23:59.", Countdown, CTA, chú giải 4 trạng thái) + lưới 5 × 5 ô 112 px bên phải |
| Trạng thái ô | Xem CalendarTile trong `COMPONENT_SPECIFICATION.md`. Tính theo giờ máy chủ UTC+7 |
| Hành động | Ô hôm nay chưa mở / CTA "Mở quà hôm nay" → OVL-001 → SCR-005 · Ô hôm nay đã mở / CTA "Xem lại quà hôm nay" → SCR-005 không hiệu ứng · Ô đã mở ngày trước → SCR-006 · Ô chưa đến → toast "Mở vào ngày dd/mm – quay lại nhé!" · Ô đã lỡ → toast "Đã lỡ – ô dd/12 không mở bù được" · Ô trước go-live → không phản hồi (disabled) · Ô 25/12 → DLG-003 · Avatar → Menu (Giỏ quà · Cài đặt tài khoản · Quản trị* · Thể lệ đổi quà · Đăng xuất) · Nút giỏ quà trên header → SCR-018 (CHG-027) |
| Hiển thị | CTA ẩn khi hôm nay ngoài khoảng go-live → 24/12. Mục "Quản trị" chỉ Admin / SA, có badge "Kho hết" khi BR-016 xảy ra |
| Tương tác | Ngày 25/12: dòng chào/ghi chú đổi thành **"Chuẩn bị quà và chuẩn bị nhận quà nhé 🎁"**. Qua 00:00 khi đang mở: tự cập nhật ô + toast "Đã sang ngày mới – mở quà hôm nay nhé!" · Ô hôm nay có today-pulse (tắt khi reduce-motion) · Deep link `/?day=dd` mở lại quà đã mở của ngày đó (SCR-006) |
| Trạng thái | Loading: skeleton lưới 5 × 5 · Lỗi: banner "Không tải được lịch." + "Thử lại" · Chưa đặt ngày bắt đầu: banner "Lịch sắp bắt đầu – ban tổ chức đang chuẩn bị quà." + mọi ô (≤ 24) "chưa đến" · Sau 25/12: banner "Mùa Giáng sinh 2026 đã kết thúc. Bạn vẫn xem lại được các món quà đã mở." |

## SCR-005 · Mở quà / Thẻ quà

| Mục | Spec |
|---|---|
| Mục đích | Mở và hiển thị quà hôm nay |
| Requirement | FR-011, FR-013, FR-015, FR-017, UC-004, UC-007, BR-013 → BR-015 (random phía máy chủ, UI không đổi), BR-016, BR-018, BR-019, BR-022, BR-023, BR-026, BR-027 · Must |
| Artboard | `screens/UI-SCR-005-390` · `UI-SCR-005-1440` (khung, không đổi) · **loại quà mới/đổi:** `screens-r1.1/UI-SCR-009-present-1440` · `UI-SCR-009-riddle-1440` · `UI-SCR-009-song-1440` (khung xem trước = đúng GiftCard người chơi thấy) · `screens/UI-SCR-005-types` chỉ còn đúng cho các loại không đổi |
| Layout | Mobile: overlay toàn màn nền Đêm (tuyết, dây đèn) – nút đóng 44 px góc phải, minh họa hộp quà mở, GiftCard. Desktop: modal 520 px, nền tối 78% phủ lên Lịch |
| Luồng | Bấm mở → gọi API (idempotent theo tài khoản + ngày) → OVL-001 (1,4 s, chạm để bỏ qua) → GiftCard. Nếu API trả kết quả đã có (BR-018) → hiện GiftCard, không hiệu ứng |
| GiftCard | Badge loại + "Quà ngày dd/mm" · tiêu đề (display, đỏ) · thân theo loại (12 biến thể – gồm **Quà tặng** mới; câu đố có đáp án; bài hát có trình phát – `COMPONENT_SPECIFICATION.md`) · "Về lịch" |
| Hành động | Đóng (X, "Về lịch", Esc, vuốt xuống mobile) → SCR-004, focus về ô vừa bấm · "Lưu câu trả lời" → toast "Đã lưu câu trả lời" · "Sao chép" → toast "Đã sao chép mã" · "Mở link" → tab mới · bài hát tải lên / URL âm thanh → nút phát ngay trong thẻ (nhạc nền tự tạm dừng) · "Nghe bài hát" (URL ngoài) → tab mới |
| Trạng thái | Đang mở (OVL-001) · Lỗi: banner "Không mở được quà. Quà chưa được tạo, bạn có thể thử lại." + "Thử lại" · Kho hết → thẻ "Chúc may mắn lần sau!" (BR-016) |

## SCR-006 · Xem lại quà

| Mục | Spec |
|---|---|
| Requirement | FR-012, BR-019, BR-023 · **Must (DQ-06)** |
| Artboard | UI-SCR-006-390 · WF-SCR-006 |
| Spec | Dùng lại GiftCard của SCR-005, không OVL-001. Meta "Quà ngày dd/mm · mở lúc hh:mm". Nội dung là bản lưu lúc trúng. Ô trả lời: đã lưu (sửa được đến hết 25/12) hoặc đã khóa. Mã voucher hiện lại đầy đủ |
| Trạng thái | Loading: skeleton thẻ · Lỗi: "Không tải được quà." + "Thử lại" |

## SCR-007 · Cài đặt tài khoản (trước là "Hồ sơ cá nhân" – CHG-006)

| Mục | Spec |
|---|---|
| Requirement | FR-005, FR-009, UC-009 · Should |
| Artboard (hiện hành) | `screens-r1.1/UI-SCR-007-390` · `UI-Menu-390`. **Superseded:** `screens/UI-SCR-007-390`, `wireframes/WF-SCR-007` |
| Layout | Header Đêm: quay lại Lịch, **"Cài đặt tài khoản"**, avatar 72 + tên + vai trò + "Đổi ảnh" · Sheet: **"Thông tin cá nhân (không bắt buộc)"** (Tên đăng nhập – cũng là tên hiển thị, chỉ đọc, "Không đổi được" · Sở thích "(tối đa 5, không bắt buộc)" + bộ đếm "n/5" · Mô tả · "Lưu thay đổi") · **"Đặt lại mật khẩu"** (hiện tại, mới, nhập lại, "Lưu mật khẩu mới") · "Đăng xuất". **Bỏ** ô "Tên hiển thị" |
| Tương tác | Hai phần lưu độc lập. Rời trang khi có thay đổi chưa lưu → DLG-007 (P). Ảnh và sở thích không bắt buộc |
| Trạng thái | "Đã lưu hồ sơ" · "Mật khẩu hiện tại không đúng." · "Đã đổi mật khẩu" · lỗi ảnh như trước (JPG/PNG ≤ 5 MB) |

## SCR-008 · Kho quà online

| Mục | Spec |
|---|---|
| Requirement | FR-020, FR-021, FR-022 (ẩn / hiện, xóa khi chưa ai trúng), FR-023, BR-014, BR-016, BR-017, DQ-02 · Must (cột đã phát / còn lại: Should) |
| Artboard | `screens-r1.1/UI-SCR-008-1440` (hiện hành; có loại "Quà tặng") · `screens/UI-SCR-008-390` (không đổi) · WF-SCR-008 |
| Layout | AdminShell · tiêu đề "Kho quà online" + "{n} quà · {m} đang hiện trong random" · "Thêm quà" · tab lọc "Tất cả / Đang hiện / Đã ẩn / Hết" + tìm theo tiêu đề · DataTable: LOẠI (badge) · TIÊU ĐỀ · ĐÃ PHÁT / CÒN LẠI · TRỌNG SỐ · % ƯỚC TÍNH (số + thanh) · TRẠNG THÁI · HÀNH ĐỘNG (Sửa · Ẩn/Hiện · Xóa) · chú thích công thức % |
| Hành động | "Thêm quà" / Sửa → SCR-009 · Ẩn / Hiện → đổi ngay + toast · Xóa → DLG-008 (chỉ khi đã phát = 0; ngược lại disabled + tooltip "Đã có người trúng – chỉ ẩn được") |
| Hiển thị | Banner "Kho quà đã hết – mọi người đang nhận “Chúc may mắn lần sau”." khi không còn quà hợp lệ |
| Trạng thái | Empty "Chưa có quà nào" + "Thêm quà đầu tiên" · Loading skeleton dòng · Lỗi banner |

## SCR-009 · Thêm / sửa quà

| Mục | Spec |
|---|---|
| Requirement | FR-020, FR-021, FR-026, UC-005, BR-017, BR-019, BR-022, BR-026 · Must |
| Artboard (hiện hành) | `screens-r1.1/UI-SCR-009-present-1440` · `UI-SCR-009-riddle-1440` · `UI-SCR-009-song-1440`. **Superseded:** `screens/UI-SCR-009-1440` |
| Layout | Breadcrumb "← Kho quà" · "Thêm quà" / "Sửa quà" + "Hủy" / "Lưu quà" · Form (trái) + "Xem trước – người trúng sẽ thấy" (phải, 360; ngày hiển thị = ngày hôm nay giờ VN – CHG-010) |
| Trường | Loại quà (12 loại: 11 loại D-020 + **Quà tặng**; khóa khi đã có người trúng) · Trạng thái · Tiêu đề (hiển thị trên thẻ) · Nội dung / URL / Ảnh theo loại (D-069; ảnh JPG / PNG / WebP / GIF ≤ 5 MB, giữ ảnh động – D-071): **Quà tặng** = ảnh tùy chọn + nội dung; **Meme** và Quà tặng có nút tải ảnh; **Câu đố** có thêm ô **"Đáp án (chỉ hiện cho người chơi sau khi họ trả lời)"** (≤ 500 ký tự, tùy chọn); **Bài hát** có ô "URL bài hát (hoặc tải file nhạc bên dưới)" + nút **"Tải file nhạc lên" / "Đổi file nhạc"** + trình nghe thử + helper "MP3, OGG, M4A hoặc WAV, tối đa 20 MB. Người chơi nghe ngay trên web." · Cách trao (SegmentedControl, chỉ voucher / thẻ ĐT) · Danh sách mã (mỗi dòng 1 mã, tự đếm "n mã hợp lệ · n mã trùng") · Số lượng (Không giới hạn / Giới hạn; hiện mã: chỉ đọc = số mã chưa cấp) · Trọng số (số nguyên ≥ 1, hiện "≈ x% ước tính" cập nhật khi gõ) |
| Hiển thị | Admin thường: mã đã lưu che "****29QX", chỉ thêm mã mới · SA: thấy đủ mã · Sửa quà đã có người trúng: banner BR-019 |
| Trạng thái | E1 "Quà “Đường link” cần có URL." · E2 "Đã phát n – số lượng không được nhỏ hơn n." · E3 tăng số lượng quà hiện mã phải nhập thêm mã · "Đang lưu…" · toast "Đã lưu quà – có trong random từ lần mở kế tiếp" |

## SCR-010 · Câu trả lời

| Mục | Spec |
|---|---|
| Requirement | FR-027, UC-008, BR-024, AC-013 · Should |
| Artboard | UI-SCR-010-1440 · WF-SCR-010 |
| Spec | Lọc theo Quà / Loại · nhóm theo quà: badge loại + số câu trả lời + nội dung câu hỏi · danh sách câu trả lời (mới nhất trước, ghi "đã sửa"). SA: avatar + tên. Admin: "Ẩn danh", không avatar |
| Trạng thái | Empty "Chưa có câu trả lời nào." · Loading |

## SCR-011 · Ai trúng quà gì

| Mục | Spec |
|---|---|
| Requirement | FR-024, BR-020 (Admin thường không thấy), BR-022, DQ-01 · Must ("Đã trao": Should) · chỉ SA |
| Artboard | UI-SCR-011-1440 · WF-SCR-011 |
| Spec | Lọc Ngày / Loại quà + chip "Chỉ quà trao tận tay", "Chưa trao" · DataTable: NGÀY · NGƯỜI TRÚNG · QUÀ · CÁCH TRAO · MÃ (đầy đủ) · ĐÃ TRAO (checkbox, chỉ quà trao tận tay) |
| Tương tác | Tick "Đã trao" → toast "Đã đánh dấu: {người} – {quà}" + "Hoàn tác" 5 s; khi đang lọc "Chưa trao" dòng rời danh sách sau toast |
| Hiển thị | Admin thường mở URL → SCR-014 "Không có quyền" |

## SCR-012 · Người dùng (đã thay đổi – CHG-016)

| Mục | Spec |
|---|---|
| Requirement | FR-006, FR-008, UC-003, UC-006, BR-002, BR-004 · Must / Should · chỉ SA |
| Artboard (hiện hành) | `screens-r1.1/UI-SCR-012-1440` · `UI-DLG-009-deactivate-1440` · `UI-DLG-009-reactivate-1440` · `screens/UI-SCR-012-DLG004` (DLG-004 không đổi). **Superseded:** `screens/UI-SCR-012-1440` |
| Spec | Tìm theo tên / tên đăng nhập · DataTable: NGƯỜI DÙNG (người bị tắt: tên gạch ngang + badge đỏ **"Đã tắt"**) · TÊN ĐĂNG NHẬP · VAI TRÒ (badge) · NGÀY TẠO · HÀNH ĐỘNG ("Đặt lại mật khẩu" · **"Tắt tài khoản" / "Bật lại"** · "Cấp quyền Admin" / "Thu quyền Admin" – ẩn với người đã tắt). Dòng của chính SA và các Super Admin không có nút vai trò / tắt |
| DLG-004 | "Đặt lại mật khẩu" – không đổi (xem `screens/UI-SCR-012-DLG004`) |
| DLG-005 | "Cấp quyền Admin cho {tên}?" – không đổi |
| DLG-009 (mới) | "Tắt tài khoản {tên}?" + "Người này sẽ bị đăng xuất khỏi mọi thiết bị và không đăng nhập được nữa. Lịch sử bốc quà, mã voucher và câu trả lời vẫn được giữ nguyên. Bạn có thể bật lại bất cứ lúc nào." · "Hủy" / "Tắt tài khoản" (primary đỏ). Bật lại: "Bật lại tài khoản {tên}?" + "Người này sẽ đăng nhập và bốc quà lại được bình thường." · "Hủy" / "Bật lại". Toast: "Đã tắt tài khoản {tên}" / "Đã bật lại tài khoản {tên}" |

## SCR-013 · Cài đặt

| Mục | Spec |
|---|---|
| Requirement | FR-028, BR-028, DQ-05 · Must · chỉ SA |
| Artboard | UI-SCR-013-1440 · WF-SCR-013 |
| Spec | Thẻ "Ngày bắt đầu lịch": mô tả BR-028 · chọn ngày 01 → 24/12 (ngày đã qua bị vô hiệu, ghi "(đã qua)" – D-072) · "Lưu" → DLG-006 "Đặt ngày bắt đầu dd/12?" · banner quy tắc đổi ngày · khối **"Giờ máy chủ"**: ngày giờ Việt Nam hiện tại + nhắc bật đồng bộ giờ cho máy chủ (D-073, T-02) |
| Trạng thái | Chưa đặt: banner cảnh báo · Đã khóa: "Lịch đã bắt đầu từ dd/12 – không thể đổi." |

## SCR-014 · Trang lỗi chung (Proposed)

| Mục | Spec |
|---|---|
| Artboard | UI-SCR-014-390 · WF-SCR-014 |
| Spec | Nền Đêm + cảnh núi; ô minh họa "đóng băng" nghiêng; tiêu đề display; mô tả; nút vàng. Biến thể: "Không có quyền" → "Về Kho quà" · "Không tìm thấy trang" → "Về Lịch" · "Không kết nối được máy chủ" → "Thử lại" |

## POP-001 · Thông báo mùa đổi quà (mới – DQ-07)

| Mục | Spec |
|---|---|
| Mục đích | Thông báo thể lệ đổi quà vật lý của ban tổ chức, hiện **ngay khi mở web, trước cả đăng nhập** (CHG-005) |
| Requirement | Ngoài R1 – yêu cầu trực tiếp của PO (30/11). Nội dung khác cơ chế Gift Pool đã chốt nhưng **PO quyết định bỏ qua: chỉ là màn thông báo**, không đổi ô 25/12 / đếm ngược |
| Artboard (hiện hành) | `screens-r1.1/UI-POP-001-390` · `UI-POP-001-390-full` · `UI-POP-001-1440`. **Superseded:** `screens/UI-POP-001-*` (nội dung chữ cũ) |
| Layout | Mobile: bottom sheet cao gần hết màn (cách đỉnh 36), header Đêm 230 (dây đèn, 3 ô minh họa mũ len – cây thông – hộp quà, tiêu đề trắng 20 px đậm) · thân cuộn · chân dính đáy. Desktop: modal 980, header 190, thân 2 cột (trái: câu dẫn, đoạn giới thiệu, lời chúc · phải: Thể lệ, Lưu ý) |
| Nội dung | **Chữ đã được BTC chỉnh ngày 02–03/12 (xem ảnh hiện hành; thể lệ Santa, loại "Quà tặng"; đã bỏ câu "Nhớ giấu kín danh tính…")**. Cấu trúc như ban đầu: tiêu đề · câu dẫn (display đỏ) · đoạn giới thiệu (in đậm "1 món quà trị giá không quá 100.000 VNĐ") · "THỂ LỆ THAM GIA" dạng dòng thời gian 24/12/2026 → 25/12/2026 · "MỘT VÀI LƯU Ý NHỎ" 3 thẻ (ví, hộp quà, trái tim) · lời chúc trong khung viền vàng nét đứt. Emoji thay bằng icon SVG (quy ước DS); 3 emoji cảm xúc trong câu được bỏ |
| Hành động | "Đã hiểu, vào mở quà thôi" · nút X · Esc · chạm nền tối (desktop) → đóng, focus về CTA "Mở quà hôm nay" |
| Hiển thị | **Lần đầu mỗi trình duyệt mở web, ở mọi trang (kể cả SCR-001, chưa cần đăng nhập)**; lưu "đã xem" ở trình duyệt (`localStorage cw-notice-seen`) + phiên bản nội dung; người đã đăng nhập còn được lưu ở server (không hiện lại ở thiết bị khác). Đổi nội dung (tăng phiên bản) → hiện lại 1 lần. Xem lại: menu tài khoản → "Thể lệ đổi quà" |
| a11y | `role="dialog" aria-modal="true" aria-labelledby`; bẫy focus; nội dung cuộn được bằng bàn phím; danh sách dùng `ol` / `ul` |
| Nhạc nền | Nút chính ghi **"Đã hiểu, vào mở quà thôi"**; thao tác đầu tiên trên trang (kể cả bấm nút này) → bắt đầu phát nhạc (GL-04) |

## POP-002 · Popup thông báo (mới – CHG-028)

| Mục | Spec |
|---|---|
| Mục đích | Báo tin mới trong mùa – chủ yếu chức năng mới, ngoài ra tin vui / nhắc nhở – ngay trên màn Lịch |
| Requirement | FR-043, BR-051 → BR-053, AC-042 → AC-045 · D-099, D-100 · Should · release cùng GL-05, SCR-018 (`winner_ticker`) |
| Prototype | `prototype/announcement/index.html` (desktop 1440 + mobile 390; 3 biến thể; thông báo 2 trang; giảm chuyển động) |
| Khi nào hiện | Xem BR-051, BR-052: đã đăng nhập, ở SCR-004, lịch tải xong + 600 ms, thông báo còn hạn và chưa xem; tối đa 1 / lượt vào; nhường POP-001, OVL-001, SCR-005 / 006, deep link `/?day=`, DLG-003 |
| Layout – desktop | Nền Đêm mờ 72% + blur 3. Hộp 520 px, bo 24, giấy #FBF4E4, viền vàng 40%. **Hero** cao 212: nền theo màu chủ đề, **dây đèn** chạy ngang mép trên (bóng vàng / đỏ / xanh lá / xanh băng), minh họa giữa (≤ 236 × 172), mép dưới lượn sóng màu giấy; **nhãn** góc trái trên (pill 28, sao 4 cánh + chữ in hoa); **nút X** 44 góc phải trên. **Thân** (đệm 32): nhãn nhỏ in hoa đỏ "{loại} · dd/12" · tiêu đề Dancing Script 40 · đoạn văn 16/1.6 · 0–4 gạch đầu dòng (ô icon 26 bo 8). **Chân**: chấm trang (trái, nếu > 1 trang) · "Đóng" (ghost) · nút chính đỏ 48. (Không có dòng chú thích "chỉ hiện một lần" – PO bỏ 09/12) |
| Layout – mobile | Bottom sheet full width, bo trên 24, cao tối đa 92vh (thân cuộn); vạch kéo trên hero; hero 178; tiêu đề 34; nút chính full width, "Đóng" bên dưới, chấm trang trên cùng; đệm đáy theo safe-area |
| Biến thể (theo từng thông báo) | **Màu:** `night` navy + sao, tiêu đề navy (chức năng mới) · `festive` đỏ sọc vàng chéo (tin vui, sự kiện) · `snow` xanh băng + bông tuyết, nút X / nhãn navy (nhắc nhở). **Minh họa:** giỏ quà · xe tuần lộc + trăng · hộp quà lớn · tờ lịch 25 · hoặc ảnh riêng (webp ≤ 200 KB, 1040 × 424, bắt buộc alt). **Nhãn:** "Mới" / "Tin vui" / "Nhắc nhẹ". **Trang:** 1–3. **Nút:** chính + "Đóng", hoặc chỉ nút chính (vd. "Đã hiểu") |
| Hành động | Nút chính: chưa trang cuối → "Tiếp ›"; trang cuối → nhãn riêng, có đích (`to`) thì đóng rồi chuyển trang (vd. `/gifts`). "Đóng" / X / Esc → đóng. Bấm nền tối **không** đóng. Chấm trang / mũi tên trái phải → lật trang (hiệu ứng trượt 240 ms). Mọi cách đóng → ghi "đã xem" (BR-053) |
| Trong lúc mở | Dải GL-05 tạm dừng, chạy lại khi đóng; nhạc nền giữ nguyên; trang dưới không cuộn |
| Chuyển động | Desktop: hiện dần + nảy nhẹ 420 ms; mobile: trượt lên 360 ms. Giảm chuyển động: chỉ hiện dần, tuần lộc đứng yên |
| a11y | `role="dialog" aria-modal="true"`, `aria-labelledby` tiêu đề, `aria-describedby` đoạn văn; mở → focus vào hộp thoại (đọc tiêu đề), Tab vòng trong popup; đóng → focus về chỗ cũ; nhiều trang: `aria-label` "Trang i / n" |
| Thông báo đầu tiên (đợt `winner_ticker` – chỉ phát hành thông báo này) | `2026-12-10-gio-qua` · night · nhãn "Mới" · 2 trang, **không có gạch đầu dòng**. Trang 1 – minh họa giỏ quà · "TÍNH NĂNG MỚI · 10/12" · tiêu đề **"Giỏ quà đã mở"** · đoạn: "Mọi món quà bạn nhận mùa Giáng sinh này giờ nằm gọn trong một chiếc giỏ – xem lại lúc nào lòng đau lúc đó, vì bạn đã trượt quá nhiều" + **icon mặt hề** (SVG 26 px: mặt kem, tóc xù đỏ / xanh, mũi đỏ, mũ chóp vàng; `aria-label` "mặt hề") · nút "Tiếp ›". Trang 2 – minh họa xe tuần lộc + trăng · tiêu đề **"Tuần lộc đưa tin"** · đoạn: "Tuần lộc đã chạy hết công suất, ông già Noel đã phát hết công lực. Còn may mắn có tìm đến hay không thì phải xem nhân phẩm." + **icon mặt hề** · nút "Mở Giỏ quà ›" → `/gifts`. Mẫu "Tin vui" / "Nhắc nhẹ" trong prototype chỉ minh họa biến thể, không phát hành |

## GL-04 · Nhạc nền + nút bật / tắt (mới – DQ-08)

| Mục | Spec |
|---|---|
| Mục đích | Website luôn có nhạc Giáng sinh; người dùng tự bật / tắt |
| Requirement | Yêu cầu trực tiếp của PO (30/11) – BA bổ sung FR |
| Artboard | UI-MUSIC-states · UI-SCR-004-390-music · có mặt trên mọi header UI |
| Vị trí nút | Người tham gia: header, ngay trái avatar (mobile 44, desktop 48) · Đăng nhập: góc phải hero (mobile) / góc phải panel Đêm (desktop) · Cài đặt tài khoản: phải tiêu đề (SCR-002 / SCR-003 đã bỏ – CHG-006) · Quản trị: hàng "Nhạc nền" + switch cuối sidebar; mobile: icon trên thanh trên. Không đặt trong overlay thẻ quà |
| Trạng thái | Đang phát: viền vàng (nền tối) / xanh (nền sáng) + cột sóng nhạc · Đã tắt: nốt nhạc gạch chéo · Focus: vòng ngoài 2 px. `aria-pressed`, `aria-label` "Tắt nhạc nền" / "Bật nhạc nền" |
| Hành vi | Mặc định BẬT. Trình duyệt chặn tự phát → phát ở lần chạm / phím đầu tiên trên trang, toast lần đầu "Đang phát nhạc Giáng sinh · Tắt nhạc". Nhớ lựa chọn trên thiết bị (localStorage), đã tắt thì không tự bật. Nhạc liên tục khi chuyển màn (một trình phát trong app shell – SPA). Âm lượng 40%, fade in 1,5 s / out 0,5 s, playlist lặp. P: tạm dừng khi bấm "Nghe bài hát" ở thẻ quà |
| Nội dung nhạc | Playlist = các file trong `data/music` theo tên; BTC thay file bất cứ lúc nào (không build lại). Việc đổi bài **không** ghi vào changelog / change request |
| Hành vi bổ sung (CHG-002) | Tự phát khi mở web; nếu bị chặn, thử lại ở mỗi chạm / click / phím / touch đến khi phát được rồi mới gỡ; nút bật/tắt khi đang "bật" mà chưa phát → phát ngay (không tắt) |
| Kỹ thuật | File nhạc (MP3 / OGG, 128 kbps) do BTC thả vào thư mục `data/music/` (phục vụ tại `/music/…`, không cần build lại, không nằm trong repo), không stream từ Internet (LAN). Chưa có file → nút tự ẩn. Nhạc phải có giấy phép phù hợp (CC0 / royalty-free) – BTC cung cấp |

## Phase 2 – Quảng trường Giáng sinh (CHG-021, duyệt 09/12/2026)

Nguồn chuẩn: prototype `prototype/christmas-plaza.html` (16 trạng thái, desktop + mobile) và `PLAZA_DESIGN_SPEC.md` (cảnh, camera, timing, token). Ảnh: `ui-reference/screens-p2/`.

## SCR-004 · Bổ sung Phase 2

| Mục | Spec |
|---|---|
| Điều hướng | Desktop: tab ở header **"Lịch Advent" · "Quảng trường"** (pill, tab đang chọn nền vàng). Mobile: thanh tab dưới **"Lịch Advent" · "Quảng trường" · "Điều ước"** |
| Banner | Khi hôm nay chưa nhận lượt thưởng (01 → 24/12): "Viết một lời chúc ở Quảng trường để nhận +1 lượt mở quà hôm nay" + nút "Đến Quảng trường" |
| Lượt thưởng | Đã nhận, chưa dùng: CTA "Mở thêm 1 quà · lượt thưởng" → OVL-001 → SCR-005 (thẻ ghi "Lượt thưởng"). Đã dùng: ô hôm nay hiện 2 quà khi xem lại |
| Requirement | FR-036, FR-039, BR-036, BR-037 |

## Nhiều lượt mở quà / ngày (CHG-022)

Áp dụng khi tổng lượt hôm nay > 1 (`DAILY_DRAW_LIMIT` > 1 hoặc có lượt thưởng). Khi chỉ có 1 lượt, mọi màn giữ như R1.

| Màn / phần | Spec |
|---|---|
| SCR-004 ô "Hôm nay" | Dưới nhãn "Hôm nay": huy hiệu vàng **"Còn N lượt"** khi còn lượt. Mở hết: trạng thái "đã mở" + huy hiệu nhỏ **"×N"** (số quà của ngày) góc trên phải. Ô các ngày trước có nhiều quà cũng hiện "×N" |
| SCR-004 CTA | Chưa mở lượt nào: "Mở quà hôm nay" · đã mở, còn lượt cơ bản: **"Mở tiếp · còn N lượt"** · chỉ còn lượt thưởng: "Mở thêm 1 quà · lượt thưởng" · hết lượt: "Xem lại quà hôm nay" |
| SCR-005 Thẻ quà | Nhãn nhỏ trên thẻ: "Lượt i / N" (lượt thưởng: "Lượt thưởng"). Chân thẻ: nút chính **"Mở tiếp · còn N lượt"** khi còn lượt (đi thẳng OVL-001), nút phụ "Về Lịch" |
| SCR-006 Xem lại quà | Bấm ô ngày có nhiều quà → thẻ quà như SCR-005, mở **quà mới nhất trước**; thanh "‹ Quà i / n ›" + chấm trang dưới thẻ (mobile vuốt ngang, desktop nút ‹ › và phím ← →); mỗi thẻ có nhãn "Lượt i" / "Lượt thưởng". Ô lịch: icon loại của quà mới nhất + huy hiệu "×N" (PO chọn 09/12 – D-096) |
| Hết lượt | Gọi mở khi đã hết: toast "Hôm nay bạn đã mở hết lượt. Hẹn gặp lại ngày mai!" (mã `DAILY_LIMIT_REACHED`), làm mới trạng thái ô |
| SCR-011 Ai trúng quà gì | Thêm cột "Lượt" (1, 2, …, "Thưởng"); mỗi lượt một dòng |
| Requirement | FR-039, FR-040, BR-010, BR-036, BR-041 → BR-043, AC-029 → AC-031 |

## SCR-015 · Quảng trường Giáng sinh (mới)

| Mục | Spec |
|---|---|
| Mục đích | Không gian chung: đi dạo, ngắm cây thông, đọc và gửi điều ước |
| Requirement | FR-034 → FR-038, BR-033 → BR-040 · D-081 → D-087 |
| Artboard | `screens-p2/P2-s01/s02/s03/s05/s15/s16-1440` · `P2-s04/s15-390` · canvas "Phase 2 · Quảng trường (CHG-021)" |
| Layout | Cảnh 2.5D toàn màn (bầu trời, nhà phủ tuyết 2 cạnh sau, quảng trường đá lát, Cây thông chung ở giữa, Hòm thư bên phải-trước, ghế, quầy trang trí, cột đèn, cây thông nhỏ, người tuyết, tuyết rơi). Header: logo · tab · chip thưởng · nút nhạc (GL-04) · avatar. Desktop: panel **Địa điểm** góc trái dưới ("Quảng trường Giáng sinh · n điều ước đang lấp lánh", Cây thông chung, Hòm thư Giáng sinh, Bộ sưu tập điều ước, gợi ý W A S D). Mobile: hàng chip đi nhanh (Cây thông · Hòm thư) + nút bật D-pad + thanh tab |
| Đi lại | Click / chạm mặt đất → nhân vật tìm đường (đường chấm vàng + vòng đích); W A S D / mũi tên; D-pad mobile. Nhãn "Bạn" trên đầu. Ô con trỏ vàng = đi được, đỏ = vật cản (desktop) |
| Địa điểm | **Cây thông chung**: đến gần → Prompt "n điều ước đang lấp lánh…" · "Viết điều ước" / **"Ngắm cây"** (phím E). **Hòm thư Giáng sinh**: đến gần → Prompt (nội dung theo trạng thái thưởng; chữ "mặc định ẩn danh, hoặc ghi tên bạn muốn" – CHG-024; dòng Hòm thư ở panel Địa điểm: "Viết lời chúc · mặc định ẩn danh") · "Để sau" / **"Viết lời chúc"**; click hòm thư = đi tới rồi mở SCR-016. Ghế, quầy quà, quầy ca cao: chỉ trang trí (D-087) |
| Ngắm cây | Camera phóng vào cây, thanh trên "Cây thông chung · n điều ước · nhấn vào một vật trang trí để đọc" + "Rời cây". Hover vật trang trí: phóng 1.5×, quầng vàng, nhãn "Đọc điều ước". Chọn → DLG-010 |
| Trạng thái | Lần đầu: thẻ chào "Chào mừng tới Quảng trường Giáng sinh" + hướng dẫn + "Bắt đầu dạo" · Cây trống: thẻ "Cây thông đang chờ điều ước đầu tiên" + "Viết điều ước đầu tiên" · Đang tải: "Đang thắp đèn quảng trường…" + thanh % · Lỗi: "Quảng trường chưa sáng đèn" + "Thử lại" / "Về Lịch Advent" + mã lỗi `PLAZA_LOAD_FAILED` |
| Chip thưởng | Chưa nhận: viền vàng + chấm đỏ "Chia sẻ để nhận +1 lượt" → mở SCR-016 · Đã nhận: "Đã nhận +1 lượt hôm nay" → toast. Mobile: icon quà + "+1" / "Đã nhận" |
| Từ 25/12 | Chỉ xem (BR-039): ẩn Prompt Hòm thư và chip thưởng; thẻ "Quảng trường mở để ngắm – cảm ơn mọi điều ước mùa này" (P) |

## SCR-016 · Chia sẻ Giáng sinh của bạn (mới)

| Mục | Spec |
|---|---|
| Requirement | FR-035, FR-036, BR-033, BR-034, BR-036, BR-040 · D-093 (CHG-024) |
| Artboard | `P2-s06/s07/s08/s09/s14-1440` · `P2-s06-390` – **lệch (CHG-024):** artboard còn vẽ khối "Luôn ẩn danh" cố định; bản chạy là khối "Người chúc" bên dưới, chưa vẽ lại |
| Layout | Desktop: modal 580 trên nền mờ; Mobile: toàn màn. Lá thư giấy kem, viền sọc thư hàng không (đỏ · trắng · xanh noel), tem cây thông + dấu bưu điện "09·12". Tiêu đề script **"Chia sẻ Giáng sinh của bạn"**; câu dẫn "Một lời chúc, một điều ước, một tâm sự nhỏ — hay bất cứ điều gì bạn muốn gửi. Nó sẽ hoá thành vật trang trí trên Cây thông chung." |
| Nội dung | Textarea dòng kẻ, placeholder "Viết một lời chúc, một điều ước, một tâm sự nhỏ… hay bất cứ điều gì bạn muốn chia sẻ." · bộ đếm "n/300" (đỏ khi > 300) · khối **"Người chúc"** (CHG-024, D-093): hai lựa chọn radio – **"Ẩn danh"** (icon mặt nạ, "Không ai thấy tên bạn — kể cả Admin.", **mặc định mỗi lần mở form**, không nhớ lần trước) và **"Hiện tên"** (icon người, "Ghi tên bạn muốn mọi người thấy."). Chọn "Hiện tên" → ô nhập một dòng, placeholder "Tên bạn muốn hiện (vd: Santa, Team Dev…)", bộ đếm "n/30" (đếm theo giá trị sẽ lưu), dòng xem trước **"Sẽ hiện: «Tên»"** (để trống: "Chưa nhập tên — lời chúc sẽ hiện là «Ẩn danh»."), chú thích "Tên do bạn tự nhập, không gắn với tài khoản. Không sửa / xóa được sau khi gửi." Hai lựa chọn xếp ngang (desktop) / dọc (mobile 375 px). Nút "Tìm hiểu thêm về người chúc" (mở 3 ý) · dòng thưởng · "Để sau" / **"Treo lên cây"** (nút đỏ) |
| Dòng thưởng | Chưa nhận: "Lời chúc đầu tiên hôm nay: +1 lượt mở quà" (đỏ) · Đã nhận: "Hôm nay bạn đã nhận +1 lượt — vẫn gửi tiếp được, không cộng thêm lượt." (xám) |
| Kiểm tra | Trống: "Hãy viết vài chữ trước khi treo lên cây nhé." · < 5: "Viết thêm một chút nhé — tối thiểu 5 ký tự." · > 300: "Dài quá rồi — tối đa 300 ký tự (đang có n). Rút gọn một chút nhé." · nhập cho có (CHG-031, BR-033): "🚨 Phát hiện nội dung có dấu hiệu nhập cho có. Yêu cầu thêm chút tâm huyết!" Viền đỏ, focus lại ô chữ · Tên (chỉ khi "Hiện tên"): > 30: "Tên dài quá rồi — tối đa 30 ký tự (đang có n)." · có xuống dòng / ký tự điều khiển: "Tên chỉ viết trên một dòng thôi nhé." – lỗi hiện **ngay khi nhập**, dòng xem trước ẩn đi, bấm gửi thì focus về ô tên, không lưu |
| Gửi | Nút → spinner "Đang treo…". Lỗi mạng: "Chưa gửi được — lời chúc của bạn vẫn còn nguyên ở đây. Thử lại nhé." (giữ nội dung). Nháp giữ cục bộ khi đóng |
| Thành công | Hoạt ảnh (≈ 3 s, timing ở PLAZA_DESIGN_SPEC §9) → thẻ thành công: "Điều ước đã lên cây!" + "Lời chúc của bạn vừa hoá thành {một quả châu / một ngôi sao / một chiếc tất Giáng sinh / một chiếc chuông / một lá thư nhỏ} trên Cây thông chung — mọi người sẽ thấy nó, {ẩn danh. / với tên **{Tên}**.}" Có thưởng: vé vàng "+1 lượt mở quà hôm nay · Dùng ở Lịch Advent trước 23:59 hôm nay" + "Mở quà ở Lịch Advent" / "Ở lại ngắm cây". Đã nhận: "Hôm nay bạn đã nhận lượt thưởng chia sẻ rồi…" + "Viết thêm lời chúc" / "Ở lại ngắm cây" |

## DLG-010 · Đọc điều ước (mới)

| Mục | Spec |
|---|---|
| Requirement | FR-037, BR-034 · D-093 (CHG-024) |
| Artboard | `P2-s10/s11/s12-1440` · `P2-s12-390` – **lệch (CHG-024):** artboard còn ghi "Ẩn danh" cố định, chưa vẽ lại |
| Layout | Desktop: thẻ treo (gift tag) giấy kem 340, lỗ xỏ + dây vàng nối về vật trang trí, tự đặt bên phải / trái. Mobile: bottom sheet |
| Nội dung | Icon vật trang trí trong tròn navy · **tên người chúc** (icon người) hoặc **"Ẩn danh"** (icon mặt nạ) khi bài không ghi tên / bài cũ · "{Dạng} · dd/12 · hh:mm" · nội dung 17px · "‹" "i / n" "›" (mới nhất trước) · nút đóng |
| Hành vi | Desktop: click vật trang trí = chọn + mở thẻ; vật khác mờ 42%. Mobile: chạm 1 = chọn + thẻ xem trước 2 dòng ("Đọc điều ước"; dòng nhỏ "{tên hoặc Ẩn danh} · dd/mm · hh:mm"); chạm 2 = mở. Đóng: ×, Esc, chạm ra ngoài |

## SCR-017 · Bộ sưu tập điều ước (mới)

| Mục | Spec |
|---|---|
| Requirement | FR-038, BR-038 · D-093 (CHG-024) |
| Artboard | `P2-s13-1440` · `P2-s13-390` – **lệch (CHG-024):** artboard còn ghi "tất cả đều ẩn danh" và "Ẩn danh" ở mọi thẻ, chưa vẽ lại |
| Layout | Desktop: panel phải 430 dưới header. Mobile: sheet gần toàn màn. Tiêu đề script "Bộ sưu tập điều ước" · "n điều ước" · ô "Tìm điều ước hoặc tên…" (tìm cả nội dung và tên người chúc) · "Mới nhất" / "Ngẫu nhiên" · chip lọc: Tất cả, Quả châu, Ngôi sao, Tất Giáng sinh, Chuông, Lá thư · thẻ giấy (icon, nội dung, "{tên người chúc hoặc Ẩn danh} · dd/12 · hh:mm", **"Xem trên cây"**) |
| Trạng thái | Rỗng: "Chưa có điều ước nào" + "Viết điều ước đầu tiên" · Không khớp: "Không tìm thấy điều ước phù hợp" · Tìm không dấu vẫn khớp, khớp cả theo tên người chúc (bài ẩn danh chỉ khớp theo nội dung) |
| Vào từ | Desktop: panel Địa điểm → "Bộ sưu tập điều ước" · Mobile: tab "Điều ước" |

## GL-05 · Dải thông báo trúng quà (mới – CHG-025)

| Mục | Spec |
|---|---|
| Mục đích | Tạo không khí và nhắc người chưa bốc quà; chúc mừng người đã trúng |
| Requirement | FR-041, BR-044 → BR-047, AC-034 → AC-037 · D-094, D-095 |
| Prototype | `prototype/winner-ticker/index.html` (desktop 1440 + mobile 390, 7 tình huống) |
| Vị trí | SCR-004, **cố định chân màn hình**, full width. Desktop cao 42, mobile cao 40. Có thanh tab dưới (CHG-021) thì nằm ngay trên thanh tab. Trang có khoảng đệm dưới bằng chiều cao dải để không che nút "Mở quà hôm nay" |
| Hình | Nền navy 88% (mờ 2 đầu), viền vàng 24% trên / dưới. Hai tuần lộc (con đầu mũi đỏ phát sáng, chân phi) kéo xe đỏ của ông già Noel (bao quà xanh), dây vàng nối tới **dải băng giấy** cắt đuôi én chứa câu; vài tia sao phía sau |
| Chuyển động | Chạy phải → trái: desktop ~72 px/giây, mobile ~55 px/giây; hết một lượt thì đổi người (A) rồi chạy lại. Rê chuột / focus: dừng. Nút tròn 34 (vùng bấm 46) ở cuối dải: "Tạm dừng dải thông báo" / "Chạy tiếp dải thông báo" |
| Câu – chưa bốc / "Chúc may mắn" | "**{A}** đã trúng **{quà}**. Còn bạn thì sao, lại chờ may mắn đến à?" + icon mặt cười đểu (SVG vàng 20 px). Dải băng giấy kem #FBF4E4, tên xanh noel 700, quà đỏ 700 |
| Câu – đã trúng | "Chúc mừng bạn đã bốc trúng **{quà}** nhé. Ngày mai lại bốc quà tiếp nè!" – dải băng vàng. Còn lượt: "…nhé. Hôm nay còn N lượt – bốc tiếp nè!" |
| Câu – hôm nay chưa ai trúng | "Hôm qua **{A}** đã trúng **{quà}**. Còn bạn thì sao, lại chờ may mắn đến à?" (không phải hôm qua: "Ngày dd/12, **{A}** đã trúng…") |
| Câu – chưa có ai trúng | "Quà hôm nay vẫn đang chờ người may mắn đầu tiên. Bạn thử vận may chưa?" |
| Giảm chuyển động | Không chạy; xe thu nhỏ bên trái, câu xuống tối đa 3 dòng (dải cao lên), không có nút dừng |
| Trợ năng | `role=region` "Thông báo quà hôm nay"; phần chạy `aria-hidden`, câu hiện tại đọc qua đoạn ẩn; không dùng `aria-live` |
| Ẩn | Trước ngày bắt đầu lịch, từ 25/12, `WINNER_TICKER_ENABLED=false`, lỗi tải dữ liệu (không báo lỗi) |

## SCR-018 · Giỏ quà (mới – CHG-027)

| Mục | Spec |
|---|---|
| Mục đích | Xem lại một lượt mọi quà mình đã nhận trong mùa; lấy lại mã voucher / thẻ nhanh |
| Requirement | FR-042, BR-048 → BR-050, AC-038 → AC-041 · D-097, D-098 · Should · release cùng GL-05 (`winner_ticker`) |
| Prototype | `prototype/gift-basket/index.html` (desktop 1440 + mobile 390; có quà / giỏ trống; mở thẻ; sao chép mã) |
| Route / lối vào | `/gifts`. Header (mọi màn người tham gia): **nút giỏ quà** 44 px cạnh nút nhạc, huy hiệu đỏ = số món quà (không tính "Chúc may mắn"; ẩn khi 0), `aria-label` "Giỏ quà – n món"; đang ở SCR-018 thì nút ở trạng thái chọn (`aria-current="page"`). Menu tài khoản: mục "Giỏ quà" đứng đầu |
| Layout – desktop | Header · link "‹ Về Lịch" · hero: tiêu đề "Giỏ quà của bạn" (Dancing Script) + câu "Tất cả quà bạn đã nhận mùa Giáng sinh này, mới nhất ở trên. Bấm vào một món để xem lại." + 3 số liệu (n món quà · n chờ nhận tận tay · n lời chúc may mắn); minh họa giỏ mây đầy quà (SVG) bên phải · tab · hàng chip lọc · lưới thẻ `auto-fill minmax(300px, 1fr)` (3 cột ở 1440), khoảng cách 16 |
| Layout – mobile | Giỏ minh họa (≤ 220 px) trên tiêu đề, căn giữa; số liệu 3 ô ngang; chip lọc cuộn ngang; thẻ 1 cột |
| Tab | "Quà (n)" · "Lời chúc may mắn (n)" (Chúc may mắn + quà dự phòng khi hết kho). Ở tab "Lời chúc may mắn" ẩn chip lọc |
| Lọc (tab Quà) | Tất cả · Voucher & thẻ · Quà tặng · Giải trí · Câu đố & thử thách · Thẻ ước. Chip 40 px, viền #748CAE, chọn = nền vàng |
| Thẻ quà (GiftTagCard) | Giấy kem, góc trái bo nhỏ + lỗ xỏ dây (gift tag); icon loại 52 px nền navy; tên loại 13 px; tiêu đề 19/700 đỏ; mô tả tối đa 2 dòng; tem ngày góc phải "dd" (Caveat Brush 34 đỏ) + "/12" + thứ; chân thẻ (gạch đứt): ô mã + "Sao chép" (nếu có mã) · chip trạng thái · "Xem quà" (đỏ, phải). Thẻ ước: nền vàng nhạt + viền chỉ khâu vàng + chip "Hiếm · tối đa 1 thẻ" |
| Mã voucher / thẻ | **Hiện ngay trên thẻ** (D-098): ô cao 30, viền vàng nét đứt, nền #FFF8E4, chữ đơn cách 14/700, icon chìa khóa; nút "Sao chép" (gạch chân, vùng bấm ≥ 44) → "Đã chép" 1,6 s; trình duyệt chặn clipboard → "Chép thủ công" và bôi đen mã. Bấm "Sao chép" không mở thẻ |
| Chip trạng thái | "Chờ nhận tận tay" (vàng, đồng hồ) / "Đã trao" (xanh, tick) – theo FR-029 · "Đã trả lời" / "Chưa trả lời" · "Có trình phát" (bài hát) · "Lượt 2" / "Lượt thưởng" khi có CHG-022 |
| Hành động | Bấm thẻ / Enter → GiftCard xem lại (như SCR-006, mã đầy đủ + "Sao chép"); đóng → về đúng vị trí cuộn, focus về thẻ vừa mở · "‹ Về Lịch" → SCR-004 |
| Trạng thái | Đang tải: skeleton 6 thẻ · Lỗi: "Không tải được giỏ quà." + "Thử lại" · Giỏ trống: giỏ rỗng + "Giỏ quà đang trống" + "Mở quà hôm nay để món đầu tiên rơi vào giỏ nhé!" + nút "Mở quà hôm nay" (→ SCR-004) · Lọc không có kết quả: "Chưa có quà loại này." + "Xem tất cả" |
| Quyền | Chỉ chủ tài khoản (BR-048). Admin / SA cũng chỉ thấy giỏ của chính mình |
| Trợ năng | Thẻ là `button` có `aria-label` "{loại}: {tiêu đề}, ngày dd/12"; tab dùng `role=tablist`; số liệu đọc thành câu |

## Dialog & overlay

| ID | Dạng (mobile → desktop) | Nội dung chính | Artboard |
|---|---|---|---|
| DLG-001 | Bottom sheet → dialog | "Quên mật khẩu?" · "Liên hệ ban tổ chức để đặt lại mật khẩu…" · "Đã hiểu" | UI-DLG-001-390 |
| DLG-002 | Toast (2,5 s) | "Mở vào ngày dd/mm – quay lại nhé!" · "Đã lỡ – ô dd/12 không mở bù được" | UI-DLG-002-390 |
| DLG-003 | Dialog | Ô 25 · "Ngày Giáng sinh" · "Đúng 11:11 ngày 25/12 hệ thống ghép quà…" · Countdown · "Đóng" | UI-DLG-003-390 |
| Menu | Bottom sheet → dropdown | Avatar + tên + vai trò · Giỏ quà (CHG-027) · Cài đặt tài khoản · Quản trị (badge "Kho hết") · Thể lệ đổi quà · Đăng xuất | `screens-r1.1/UI-Menu-390` (hiện hành) |
| OVL-001 | Overlay | Hộp quà rung → nắp bật → thẻ trồi; "Chạm để bỏ qua" | WF-SCR-005 |
| DLG-004 / 005 / 009 | Dialog | Xem SCR-012 (DLG-009 Tắt / bật tài khoản – mới) | `screens/UI-SCR-012-DLG004` · `screens-r1.1/UI-DLG-009-*` |
| DLG-006 / 007 / 008 | Dialog | Xác nhận đổi ngày · rời trang chưa lưu (còn dùng ở SCR-007, SCR-009) · xóa quà | WF-SCR-013 / 002 / 008 |

## Ghi chú bản dựng (CHG-023, 07/12/2026)

Những chỗ bản chạy khác hoặc bổ sung so với spec 1.0 và chưa nằm trong CHG-019 (đã sửa vào các mục trên). Mã D-0xx: [`DECISION_LOG.md`](../DECISION_LOG.md).

| Màn | Khác biệt | Nguồn |
|---|---|---|
| SCR-004 | Thêm deep link `/?day=dd` mở lại quà đã mở của ngày đó | Bổ sung khi dựng |
| SCR-009 | Ảnh quà nhận thêm WebP và GIF động (≤ 5 MB) | D-071 |
| SCR-013 | Không chọn được ngày đã qua; thêm khối "Giờ máy chủ" | D-072, D-073, T-02 |
| GL-04 | Nút nhạc tự ẩn khi chưa có file nhạc; file đặt ở `data/music/` | D-068 |
| Quản trị < 1280 | Thanh trên + drawer (chọn phương án "drawer" trong `RESPONSIVE_SPECIFICATION.md` mục 3, không dùng rail icon 72) | RESPONSIVE_SPECIFICATION |

Các màn **chưa đối chiếu trực quan** với bản chạy: SCR-010, SCR-011, SCR-014, upload ảnh meme thật, màn 390 của SCR-008 / 009 / 012 (xem `DESIGN_VALIDATION_REPORT.md` mục 6 và `SYSTEM_CHANGE_SPEC.md` mục 13).
