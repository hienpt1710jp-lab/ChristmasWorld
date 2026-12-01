# Christmas World – R1 Screen Specification

| | |
|---|---|
| Phiên bản | 1.0 – 30/11/2026 · hướng A3 Đêm Advent |
| Dùng cho | Claude Code triển khai; đối chiếu `R1_REQUIREMENTS.md` |
| Artboard | Canvas trang 2.3 (WF-…) và 2.4 (UI-…) |
| Quy ước | Token màu / font / spacing: `DESIGN_SYSTEM.md` · Component: `COMPONENT_SPECIFICATION.md` · Breakpoint: `RESPONSIVE_SPECIFICATION.md` |

Microcopy trong ngoặc kép là chữ hiển thị chính xác (tiếng Việt – NFR-006).

---

## SCR-001 · Đăng nhập

| Mục | Spec |
|---|---|
| Mục đích | Cổng vào duy nhất cho khách; phiên được ghi nhớ trên thiết bị |
| Requirement | FR-003, FR-004, UC-002, AC-015 · Must |
| Artboard | UI-SCR-001-390 · UI-SCR-001-1440 · UI-DLG-001-390 · WF-SCR-001 |
| Layout | Mobile: hero nền Đêm (dây đèn, 5 ô minh họa nghiêng, logo "Christmas World", "Lịch quà Giáng sinh · 01 → 25/12") + sheet trắng bo 28 chứa form. Desktop: chia đôi – trái nền Đêm + lưới 25 ô minh họa; phải form rộng 400 căn giữa |
| Thành phần | TextField "Tên đăng nhập" · PasswordField "Mật khẩu" (nút hiện / ẩn) · link "Quên mật khẩu?" · Button primary "Đăng nhập" · divider "Chưa có tài khoản?" · Button secondary "Tạo tài khoản" |
| Hành động | Đăng nhập → SA chưa có hồ sơ: SCR-003; còn lại: trang trước khi hết phiên hoặc SCR-004 · "Quên mật khẩu?" → DLG-001 · "Tạo tài khoản" → SCR-002 |
| Hiển thị | Chỉ khi chưa đăng nhập; đã có phiên → chuyển thẳng SCR-004 |
| Tương tác | Enter ở ô mật khẩu = submit. Không có ô "Ghi nhớ" (luôn ghi nhớ) |
| Trạng thái | Đang gửi: nút loading "Đang đăng nhập…" · Lỗi E1: banner "Sai tên đăng nhập hoặc mật khẩu", giữ tên đăng nhập, xóa mật khẩu · Mất kết nối: banner "Không kết nối được máy chủ. Kiểm tra Wi-Fi nội bộ." + "Thử lại" |

## SCR-002 · Đăng ký

| Mục | Spec |
|---|---|
| Mục đích | Tạo tài khoản đủ tên, ảnh, sở thích |
| Requirement | FR-001, FR-002, UC-001, BR-001, BR-002, BR-003, BR-005, BR-006 (ảnh), BR-007 (tag), AC-001, AC-002 · Must |
| Artboard | UI-SCR-002-390-B1/B2/B3 · UI-SCR-002-1440 · WF-SCR-002 |
| Layout | Mobile: header Đêm (nút quay lại, "Tạo tài khoản", stepper 3 đoạn: xong = vàng, hiện tại = trắng) + sheet trắng. Desktop: thẻ 960 trên nền Tuyết – cột trái Đêm 320 (logo, stepper dọc, ô minh họa), cột phải form 1 trang 3 phần |
| B1 · Tài khoản | "Tên đăng nhập" (helper "3–30 ký tự: chữ không dấu, số, dấu . và _") · "Mật khẩu" (≥ 6) · "Nhập lại mật khẩu" · "Tên hiển thị" (helper "Tên mọi người sẽ thấy", ≤ 30) · "Tiếp tục" · "Đã có tài khoản? Đăng nhập" |
| B2 · Ảnh | AvatarUpload 168 px (xem trước đã cắt vuông giữa) · "Chụp ảnh" (`capture="user"`) · "Chọn từ máy" · helper "JPG hoặc PNG, tối đa 5 MB." · "Quay lại" / "Tiếp tục" (disabled khi chưa có ảnh) |
| B3 · Sở thích | "Chọn 1–5 sở thích" + bộ đếm "n/5" · TagChipGroup 17 tag (Phụ lục A) · "Mô tả thêm về sở thích" (≤ 200, không bắt buộc) · "Quay lại" / "Tạo tài khoản" |
| Hành động | "Tạo tài khoản" thành công → tự đăng nhập → SCR-004 + toast "Chào mừng {tên}!" · quay lại B1 → SCR-001 (DLG-007 nếu đã nhập) |
| Tương tác | Kiểm tra trùng tên đăng nhập khi bấm "Tiếp tục" ở B1 (P). Dữ liệu giữ khi chuyển bước. Đủ 5 tag → các tag còn lại disabled |
| Trạng thái | E1 "Tên đăng nhập đã có người dùng. Hãy chọn tên khác." · E2 "Mật khẩu cần tối thiểu 6 ký tự." / "Mật khẩu nhập lại không khớp." · E3 "Ảnh phải là JPG hoặc PNG và nhỏ hơn 5 MB." · E4 "Hãy chọn ít nhất 1 sở thích." · Loading "Đang tạo tài khoản…" · Máy chủ báo trùng tên lúc tạo → quay về B1 + E1 |

## SCR-003 · Hoàn thiện hồ sơ lần đầu

| Mục | Spec |
|---|---|
| Mục đích | Cổng bắt buộc cho Super Admin tạo sẵn (ROLE-02) |
| Requirement | BR-008 · Must |
| Artboard | UI-SCR-003-390 · WF-SCR-003 |
| Layout | Header Đêm: "Hoàn thiện hồ sơ" + "Chào Super Admin! Như mọi người, bạn cần tên, ảnh và sở thích trước khi bắt đầu." · sheet: Tên hiển thị · AvatarUpload 88 + 2 nút · TagChipGroup · Mô tả · "Lưu và vào Lịch" |
| Hiển thị | SA có hồ sơ chưa đủ; mọi URL khác chuyển về đây cho tới khi lưu. Không có "Bỏ qua" |
| Trạng thái | Lỗi như SCR-002 · "Đang lưu…" · Thành công → SCR-004 |

## SCR-004 · Màn hình Lịch (Home)

| Mục | Spec |
|---|---|
| Mục đích | Mở quà hôm nay; xem trạng thái 25 ngày |
| Requirement | FR-010, FR-011, FR-014, FR-016, BR-010, BR-011 (UTC+7), BR-012, BR-021 (Admin / SA cũng mở quà), BR-025, BR-028, AC-003 → AC-007, DQ-04, DQ-05 · Must |
| Artboard | UI-SCR-004-390 · UI-SCR-004-390-opened · UI-SCR-004-1440 · WF-SCR-004 |
| Layout | Mobile: AppHeader (logo + avatar) · "Chào {tên}," + "Thứ Ba, 08/12" · Countdown "Ghép quà lúc 11:11 · 25/12 còn" · CalendarGrid 5 × 5 · CTA · chú thích "Ô tối: ngày đã qua · [icon khóa] chưa đến" · cảnh núi tuyết. Desktop: cột trái 420 (lời chào, ngày, câu "Mỗi ngày một món quà bất ngờ. Bỏ lỡ là mất – nhớ mở trước 23:59.", Countdown, CTA, chú giải 4 trạng thái) + lưới 5 × 5 ô 112 px bên phải |
| Trạng thái ô | Xem CalendarTile trong `COMPONENT_SPECIFICATION.md`. Tính theo giờ máy chủ UTC+7 |
| Hành động | Ô hôm nay chưa mở / CTA "Mở quà hôm nay" → OVL-001 → SCR-005 · Ô hôm nay đã mở / CTA "Xem lại quà hôm nay" → SCR-005 không hiệu ứng · Ô đã mở ngày trước → SCR-006 · Ô chưa đến → toast "Mở vào ngày dd/mm – quay lại nhé!" · Ô đã lỡ → toast "Đã lỡ – ô dd/12 không mở bù được" · Ô trước go-live → không phản hồi (disabled) · Ô 25/12 → DLG-003 · Avatar → Menu (Hồ sơ · Quản trị* · Đăng xuất) |
| Hiển thị | CTA ẩn khi hôm nay ngoài khoảng go-live → 24/12. Mục "Quản trị" chỉ Admin / SA, có badge "Kho hết" khi BR-016 xảy ra |
| Tương tác | Qua 00:00 khi đang mở: tự cập nhật ô + toast "Đã sang ngày mới – mở quà hôm nay nhé!" · Ô hôm nay có today-pulse (tắt khi reduce-motion) |
| Trạng thái | Loading: skeleton lưới 5 × 5 · Lỗi: banner "Không tải được lịch." + "Thử lại" · Chưa đặt ngày bắt đầu: banner "Lịch sắp bắt đầu – ban tổ chức đang chuẩn bị quà." + mọi ô (≤ 24) "chưa đến" · Sau 25/12: banner "Mùa Giáng sinh 2026 đã kết thúc. Bạn vẫn xem lại được các món quà đã mở." |

## SCR-005 · Mở quà / Thẻ quà

| Mục | Spec |
|---|---|
| Mục đích | Mở và hiển thị quà hôm nay |
| Requirement | FR-011, FR-013, FR-015, FR-017, UC-004, UC-007, BR-013 → BR-015 (random phía máy chủ, UI không đổi), BR-016, BR-018, BR-019, BR-022, BR-023, BR-026, BR-027 · Must |
| Artboard | UI-SCR-005-390 · UI-SCR-005-1440 · UI-SCR-005-types · WF-SCR-005 |
| Layout | Mobile: overlay toàn màn nền Đêm (tuyết, dây đèn) – nút đóng 44 px góc phải, minh họa hộp quà mở, GiftCard. Desktop: modal 520 px, nền tối 78% phủ lên Lịch |
| Luồng | Bấm mở → gọi API (idempotent theo tài khoản + ngày) → OVL-001 (1,4 s, chạm để bỏ qua) → GiftCard. Nếu API trả kết quả đã có (BR-018) → hiện GiftCard, không hiệu ứng |
| GiftCard | Badge loại + "Quà ngày dd/mm" · tiêu đề (display, đỏ) · thân theo loại (11 biến thể – `COMPONENT_SPECIFICATION.md`) · "Về lịch" |
| Hành động | Đóng (X, "Về lịch", Esc, vuốt xuống mobile) → SCR-004, focus về ô vừa bấm · "Lưu câu trả lời" → toast "Đã lưu câu trả lời" · "Sao chép" → toast "Đã sao chép mã" · "Mở link" / "Nghe bài hát" → tab mới |
| Trạng thái | Đang mở (OVL-001) · Lỗi: banner "Không mở được quà. Quà chưa được tạo, bạn có thể thử lại." + "Thử lại" · Kho hết → thẻ "Chúc may mắn lần sau!" (BR-016) |

## SCR-006 · Xem lại quà

| Mục | Spec |
|---|---|
| Requirement | FR-012, BR-019, BR-023 · **Must (DQ-06)** |
| Artboard | UI-SCR-006-390 · WF-SCR-006 |
| Spec | Dùng lại GiftCard của SCR-005, không OVL-001. Meta "Quà ngày dd/mm · mở lúc hh:mm". Nội dung là bản lưu lúc trúng. Ô trả lời: đã lưu (sửa được đến hết 25/12) hoặc đã khóa. Mã voucher hiện lại đầy đủ |
| Trạng thái | Loading: skeleton thẻ · Lỗi: "Không tải được quà." + "Thử lại" |

## SCR-007 · Hồ sơ cá nhân

| Mục | Spec |
|---|---|
| Requirement | FR-005, FR-009, UC-009 · Should |
| Artboard | UI-SCR-007-390 · WF-SCR-007 |
| Layout | Header Đêm: quay lại Lịch, "Hồ sơ", avatar 72 + tên + @username + "Đổi ảnh" · Sheet: "Thông tin cá nhân" (Tên hiển thị, Tên đăng nhập chỉ đọc "Không đổi được", Sở thích + bộ đếm, Mô tả, "Lưu thay đổi") · "Đổi mật khẩu" (hiện tại, mới, nhập lại, "Đổi mật khẩu") · "Đăng xuất" |
| Tương tác | Hai phần lưu độc lập. Rời trang khi có thay đổi chưa lưu → DLG-007 (P) |
| Trạng thái | "Đã lưu hồ sơ" · "Mật khẩu hiện tại không đúng." · "Đã đổi mật khẩu" · lỗi ảnh / tag như SCR-002 |

## SCR-008 · Kho quà online

| Mục | Spec |
|---|---|
| Requirement | FR-020, FR-021, FR-022 (ẩn / hiện, xóa khi chưa ai trúng), FR-023, BR-014, BR-016, BR-017, DQ-02 · Must (cột đã phát / còn lại: Should) |
| Artboard | UI-SCR-008-1440 · UI-SCR-008-390 · WF-SCR-008 |
| Layout | AdminShell · tiêu đề "Kho quà online" + "{n} quà · {m} đang hiện trong random" · "Thêm quà" · tab lọc "Tất cả / Đang hiện / Đã ẩn / Hết" + tìm theo tiêu đề · DataTable: LOẠI (badge) · TIÊU ĐỀ · ĐÃ PHÁT / CÒN LẠI · TRỌNG SỐ · % ƯỚC TÍNH (số + thanh) · TRẠNG THÁI · HÀNH ĐỘNG (Sửa · Ẩn/Hiện · Xóa) · chú thích công thức % |
| Hành động | "Thêm quà" / Sửa → SCR-009 · Ẩn / Hiện → đổi ngay + toast · Xóa → DLG-008 (chỉ khi đã phát = 0; ngược lại disabled + tooltip "Đã có người trúng – chỉ ẩn được") |
| Hiển thị | Banner "Kho quà đã hết – mọi người đang nhận “Chúc may mắn lần sau”." khi không còn quà hợp lệ |
| Trạng thái | Empty "Chưa có quà nào" + "Thêm quà đầu tiên" · Loading skeleton dòng · Lỗi banner |

## SCR-009 · Thêm / sửa quà

| Mục | Spec |
|---|---|
| Requirement | FR-020, FR-021, FR-026, UC-005, BR-017, BR-019, BR-022, BR-026 · Must |
| Artboard | UI-SCR-009-1440 · WF-SCR-009 |
| Layout | Breadcrumb "← Kho quà" · "Thêm quà" / "Sửa quà" + "Hủy" / "Lưu quà" · Form (trái) + "Xem trước – người trúng sẽ thấy" (phải, 360) |
| Trường | Loại quà (11 loại D-020; khóa khi đã có người trúng) · Trạng thái · Tiêu đề (hiển thị trên thẻ) · Nội dung / URL / Ảnh theo loại (DQ-08) · Cách trao (SegmentedControl, chỉ voucher / thẻ ĐT) · Danh sách mã (mỗi dòng 1 mã, tự đếm "n mã hợp lệ · n mã trùng") · Số lượng (Không giới hạn / Giới hạn; hiện mã: chỉ đọc = số mã chưa cấp) · Trọng số (số nguyên ≥ 1, hiện "≈ x% ước tính" cập nhật khi gõ) |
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

## SCR-012 · Người dùng

| Mục | Spec |
|---|---|
| Requirement | FR-006, FR-008, UC-003, UC-006, BR-002, BR-004 · Must / Should · chỉ SA |
| Artboard | UI-SCR-012-1440 · UI-SCR-012-DLG004 · WF-SCR-012 |
| Spec | Tìm theo tên / tên đăng nhập · DataTable: NGƯỜI DÙNG · TÊN ĐĂNG NHẬP · VAI TRÒ (badge) · NGÀY TẠO · HÀNH ĐỘNG ("Đặt lại mật khẩu" · "Cấp quyền Admin" / "Thu quyền Admin"). Dòng của chính SA không có nút vai trò. Không có khóa / xóa |
| DLG-004 | "Đặt lại mật khẩu" · người dùng · "Mật khẩu tạm" (≥ 6) · "Tạo ngẫu nhiên" · banner "Sau khi lưu, mật khẩu tạm chỉ hiện một lần…" · "Hủy" / "Lưu mật khẩu tạm" → banner thành công hiện mật khẩu 1 lần + "Đã báo, đóng" |
| DLG-005 | "Cấp quyền Admin cho {tên}?" + mô tả quyền · "Hủy" / "Cấp quyền" (ẩn toàn bộ khi FR-008 chưa phát hành) |

## SCR-013 · Cài đặt

| Mục | Spec |
|---|---|
| Requirement | FR-028, BR-028, DQ-05 · Must · chỉ SA |
| Artboard | UI-SCR-013-1440 · WF-SCR-013 |
| Spec | Thẻ "Ngày bắt đầu lịch": mô tả BR-028 · chọn ngày 01 → 24/12 · "Lưu" → DLG-006 "Đặt ngày bắt đầu dd/12?" · banner quy tắc đổi ngày |
| Trạng thái | Chưa đặt: banner cảnh báo · Đã khóa: "Lịch đã bắt đầu từ dd/12 – không thể đổi." |

## SCR-014 · Trang lỗi chung (Proposed)

| Mục | Spec |
|---|---|
| Artboard | UI-SCR-014-390 · WF-SCR-014 |
| Spec | Nền Đêm + cảnh núi; ô minh họa "đóng băng" nghiêng; tiêu đề display; mô tả; nút vàng. Biến thể: "Không có quyền" → "Về Kho quà" · "Không tìm thấy trang" → "Về Lịch" · "Không kết nối được máy chủ" → "Thử lại" |

## POP-001 · Thông báo mùa đổi quà (mới – DQ-07)

| Mục | Spec |
|---|---|
| Mục đích | Thông báo thể lệ đổi quà vật lý của ban tổ chức, hiện đè lên Màn hình Lịch |
| Requirement | Ngoài R1 – yêu cầu trực tiếp của PO (30/11). Nội dung khác cơ chế Gift Pool đã chốt nhưng **PO quyết định bỏ qua: chỉ là màn thông báo**, không đổi ô 25/12 / đếm ngược |
| Artboard | UI-POP-001-390 · UI-POP-001-390-full · UI-POP-001-1440 |
| Layout | Mobile: bottom sheet cao gần hết màn (cách đỉnh 36), header Đêm 230 (dây đèn, 3 ô minh họa mũ len – cây thông – hộp quà, tiêu đề trắng 20 px đậm) · thân cuộn · chân dính đáy. Desktop: modal 980, header 190, thân 2 cột (trái: câu dẫn, đoạn giới thiệu, lời chúc · phải: Thể lệ, Lưu ý) |
| Nội dung | Giữ nguyên chữ của BTC: tiêu đề · câu dẫn (display đỏ) · đoạn giới thiệu (in đậm "1 món quà trị giá không quá 100.000 VNĐ") · "THỂ LỆ THAM GIA" dạng dòng thời gian 24/12/2026 → 25/12/2026 · "MỘT VÀI LƯU Ý NHỎ" 3 thẻ (ví, hộp quà, trái tim) · lời chúc trong khung viền vàng nét đứt. Emoji thay bằng icon SVG (quy ước DS); 3 emoji cảm xúc trong câu được bỏ |
| Hành động | "Đã hiểu, vào mở quà thôi" · nút X · Esc · chạm nền tối (desktop) → đóng, focus về CTA "Mở quà hôm nay" |
| Hiển thị | Lần đầu mỗi tài khoản vào SCR-004 (sau đăng nhập / đăng ký / hoàn thiện hồ sơ); lưu "đã xem" theo tài khoản + phiên bản nội dung (đổi nội dung → hiện lại 1 lần). Không hiện ở trang đăng nhập và khu Quản trị. Xem lại: menu tài khoản → "Thể lệ đổi quà" |
| a11y | `role="dialog" aria-modal="true" aria-labelledby`; bẫy focus; nội dung cuộn được bằng bàn phím; danh sách dùng `ol` / `ul` |
| Nhạc nền | Bấm "Đã hiểu…" là thao tác đầu tiên → bắt đầu phát nhạc (GL-04) |

## GL-04 · Nhạc nền + nút bật / tắt (mới – DQ-08)

| Mục | Spec |
|---|---|
| Mục đích | Website luôn có nhạc Giáng sinh; người dùng tự bật / tắt |
| Requirement | Yêu cầu trực tiếp của PO (30/11) – BA bổ sung FR |
| Artboard | UI-MUSIC-states · UI-SCR-004-390-music · có mặt trên mọi header UI |
| Vị trí nút | Người tham gia: header, ngay trái avatar (mobile 44, desktop 48) · Đăng nhập: góc phải hero (mobile) / góc phải panel Đêm (desktop) · Đăng ký, Hồ sơ, Hoàn thiện hồ sơ: phải tiêu đề · Quản trị: hàng "Nhạc nền" + switch cuối sidebar; mobile: icon trên thanh trên. Không đặt trong overlay thẻ quà |
| Trạng thái | Đang phát: viền vàng (nền tối) / xanh (nền sáng) + cột sóng nhạc · Đã tắt: nốt nhạc gạch chéo · Focus: vòng ngoài 2 px. `aria-pressed`, `aria-label` "Tắt nhạc nền" / "Bật nhạc nền" |
| Hành vi | Mặc định BẬT. Trình duyệt chặn tự phát → phát ở lần chạm / phím đầu tiên trên trang, toast lần đầu "Đang phát nhạc Giáng sinh · Tắt nhạc". Nhớ lựa chọn trên thiết bị (localStorage), đã tắt thì không tự bật. Nhạc liên tục khi chuyển màn (một trình phát trong app shell – SPA). Âm lượng 40%, fade in 1,5 s / out 0,5 s, playlist lặp. P: tạm dừng khi bấm "Nghe bài hát" ở thẻ quà |
| Kỹ thuật | File nhạc (MP3 / OGG, 128 kbps) đóng gói cùng web, không stream từ Internet (LAN). Nhạc phải có giấy phép phù hợp (CC0 / royalty-free) – BTC cung cấp |

## Dialog & overlay

| ID | Dạng (mobile → desktop) | Nội dung chính | Artboard |
|---|---|---|---|
| DLG-001 | Bottom sheet → dialog | "Quên mật khẩu?" · "Liên hệ ban tổ chức để đặt lại mật khẩu…" · "Đã hiểu" | UI-DLG-001-390 |
| DLG-002 | Toast (2,5 s) | "Mở vào ngày dd/mm – quay lại nhé!" · "Đã lỡ – ô dd/12 không mở bù được" | UI-DLG-002-390 |
| DLG-003 | Dialog | Ô 25 · "Ngày Giáng sinh" · "Đúng 11:11 ngày 25/12 hệ thống ghép quà…" · Countdown · "Đóng" | UI-DLG-003-390 |
| Menu | Bottom sheet → dropdown | Avatar + tên + vai trò · Hồ sơ · Quản trị (badge "Kho hết") · Thể lệ đổi quà · Đăng xuất | UI-Menu-390 |
| OVL-001 | Overlay | Hộp quà rung → nắp bật → thẻ trồi; "Chạm để bỏ qua" | WF-SCR-005 |
| DLG-004 / 005 | Dialog | Xem SCR-012 | UI-SCR-012-DLG004 |
| DLG-006 / 007 / 008 | Dialog | Xác nhận đổi ngày · rời trang chưa lưu · xóa quà | WF-SCR-013 / 002 / 008 |
