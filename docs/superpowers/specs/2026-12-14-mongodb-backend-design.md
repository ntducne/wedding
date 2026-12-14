# Backend MongoDB + Google Sheet chỉ để xem

Ngày: 2026-12-14

## Mục đích

Hiện nay, `api/wedding.js` chuyển mọi yêu cầu (RSVP, lời chúc, lượt thích) sang Google Apps Script, và dữ liệu nằm trên Google Sheet. Ta muốn đổi lại: MongoDB là nơi lưu chính, còn Google Sheet chỉ kéo dữ liệu về để cô dâu chú rể và gia đình xem.

## Mục tiêu

- `api/wedding.js` đọc và ghi thẳng vào MongoDB qua `MONGODB_URI`, không gọi Apps Script nữa.
- Giữ nguyên cách giao diện gọi API: cùng URL, cùng method, cùng dữ liệu gửi lên. Giao diện chỉ phải sửa ở chỗ đang kiểm tra phản hồi lời chúc theo dòng của Sheet.
- Thêm một endpoint chỉ đọc, có token, để xuất dữ liệu cho Sheet.
- Thêm một Apps Script mới trong repo. Script này kéo dữ liệu về Sheet theo lịch, và có nút làm mới trên menu.

## Không làm

- Không sửa dữ liệu từ phía Sheet. Sheet chỉ để xem, mọi thay đổi trên Sheet sẽ bị ghi đè ở lần đồng bộ sau. *(Bạn đã xác nhận.)*
- Không làm trang quản trị riêng.
- Không đổi giao diện thiệp.

## Tính là hỏng nếu

- Khách gửi RSVP hoặc lời chúc, được báo thành công, nhưng dữ liệu không có trong MongoDB.
- Một IP thích được nhiều lần, hoặc số lượt thích bị đếm sai.
- Token xuất dữ liệu bị lộ ra trình duyệt hoặc nằm trên URL.

## Ràng buộc

- Chạy trên Vercel dạng serverless, và chạy cả khi dev qua middleware trong `vite.config.js`.
- Mỗi lần deploy là một bên của thiệp (`VITE_INVITATION_SIDE` = `groom` hoặc `bride`). Cả hai bên dùng chung một database và phân biệt bằng trường `invitationSide`, giống cách làm hiện nay.
- Bắt đầu với dữ liệu mới: không chuyển dữ liệu cũ từ Google Sheet sang MongoDB.
- Không tự thêm chuỗi thông báo mới (theo CLAUDE.md). Chuỗi nào phải đổi thì hỏi bạn trước.

## Các cách đã cân nhắc

1. **Apps Script kéo dữ liệu từ API về Sheet theo lịch** *(đã chọn)*. Token nằm trong Script Properties. Có thể định dạng bảng. Dữ liệu trên Sheet chậm vài phút, hoặc bấm "Làm mới" để cập nhật ngay.
2. Dùng `IMPORTDATA` với một endpoint CSV. Không chọn vì token nằm lộ trên URL và Google làm mới khoảng một tiếng một lần.
3. Backend ghi vào cả MongoDB lẫn Sheet. Không chọn vì phải giữ hai nơi khớp nhau và dễ lệch khi Sheet lỗi.

## Thiết kế

### Kết nối

- Dùng driver chính thức `mongodb`, không dùng Mongoose. *(Mình tự chọn: dữ liệu đơn giản, không cần khai báo schema.)*
- Thêm `api/_lib/db.js` để tạo `MongoClient` và lưu lại trên `globalThis`, để các lần gọi serverless dùng lại một kết nối. Thư mục có dấu `_` sẽ không bị Vercel coi là route.
- Tên database lấy từ phần path của URI. Nếu URI không có, dùng `wedding`.
- Thêm `MONGODB_URI` vào danh sách biến được chép sang `process.env` trong `vite.config.js`.
- Bỏ `GOOGLE_SCRIPT_URL` khỏi code và khỏi `.env.example`.

### Collections

| Collection | Trường | Index |
|---|---|---|
| `rsvps` | `name`, `attending` (`yes`/`no`), `side` (`groom`/`bride`), `invitationSide`, `guests` (số, 1–5 khi `yes`, 0 khi `no`), `message`, `createdAt` | `{ createdAt: 1 }` |
| `wishes` | `name`, `relation`, `emoji`, `message`, `createdAt` | `{ createdAt: -1 }` |
| `reactions` | `invitationSide`, `ipKey` (HMAC hex 64 ký tự), `createdAt` | unique `{ invitationSide: 1, ipKey: 1 }` |

Index được tạo một lần khi kết nối, bằng `createIndex`, có thể chạy lại nhiều lần mà không lỗi.

### API `/api/wedding`, giữ nguyên hợp đồng hiện tại

- `GET` → `{ ok: true, wishes: [{ name, relation, emoji, message, createdAt }] }`, mới nhất trước, tối đa 200.
- `POST` với `action: 'wish'` → kiểm tra dữ liệu, lưu vào `wishes`, trả về `{ ok: true, id }`.
  - Sửa chỗ kiểm tra `sheet`/`row` ở `src/components/Guestbook.jsx` và ở `api/wedding.js` để kiểm tra `ok === true` cùng `id`.
- `POST` không có action → lưu RSVP vào `rsvps`, trả về `{ ok: true, id }`. Giao diện RSVP chỉ xét `response.ok` nên không phải sửa.
- `GET`/`POST ?reaction=1` → vẫn tính HMAC IP như cũ.
  - Khi like: dùng `updateOne(..., { $setOnInsert }, { upsert: true })`. Unique index chặn trùng nếu hai yêu cầu đến cùng lúc.
  - Số lượt thích lấy bằng `countDocuments({ invitationSide })`.
  - Phản hồi `{ ok, liked, count }` giữ nguyên.
- Kiểm tra dữ liệu ở server:
  - Chuỗi được trim, có giới hạn độ dài: tên 100 ký tự, lời nhắn 1000 ký tự.
  - `attending`, `side`, `relation`, `emoji` phải nằm trong danh sách giá trị mà giao diện đang dùng.
  - `guests` là số nguyên 1–5 khi `attending === 'yes'`.
  - *(Các giới hạn này mình tự đặt, vì phần kiểm tra cũ nằm trong Apps Script không có trong repo.)*

### Endpoint xuất dữ liệu

- `GET /api/wedding?export=rsvps|wishes|reactions`, gửi kèm header `Authorization: Bearer <RSVP_TOKEN>`.
- Tận dụng lại `RSVP_TOKEN`, vì nó vốn là khoá bí mật dùng chung giữa server và Apps Script. *(Mình tự chọn.)*
- Thiếu hoặc sai token thì trả về 401.
- Trả về `{ ok: true, rows: [...] }` gồm toàn bộ bản ghi, xếp theo `createdAt` tăng dần. Dữ liệu chỉ vài trăm dòng nên không cần chia trang.
- `reactions` chỉ xuất số lượt thích theo từng bên. Không xuất `ipKey`.
- Đặt header `Cache-Control: no-store`.

### Apps Script `apps-script/SyncFromApi.gs`

- Script Properties gồm `API_URL` (ví dụ `https://<domain>/api/wedding`) và `RSVP_TOKEN`.
- Hàm `syncAll()`:
  - Với mỗi loại dữ liệu, gọi `UrlFetchApp` (bật `muteHttpExceptions`).
  - Nếu phản hồi lỗi thì dừng, giữ nguyên dữ liệu cũ trên Sheet và ghi lại lỗi.
  - Nếu thành công thì xoá vùng dữ liệu cũ rồi ghi lại bằng một lần `setValues`.
  - Ngày giờ được ghi theo múi giờ `Asia/Ho_Chi_Minh`.
- `onOpen()` thêm menu có mục làm mới, gọi `syncAll()`.
- `installTrigger()` tạo trigger chạy `syncAll` 15 phút một lần, và không tạo trùng nếu đã có.
- Có dùng `LockService` để hai lần đồng bộ không chạy chồng lên nhau.
- `apps-script/Reactions.gs` không còn dùng. Xoá khỏi repo, và bạn tự gỡ khỏi bản deploy Apps Script cũ.

### Kiểm tra

Repo chưa có framework test. Builder sẽ kiểm tra bằng dev server với `MONGODB_URI` thật trong `.env.local`, theo các bước:

- Gửi RSVP và lời chúc qua giao diện.
- Gọi `curl` endpoint xuất dữ liệu, cả khi có token và khi không có token.
- Bấm like hai lần, kiểm tra số đếm chỉ tăng một.
- Chạy `syncAll()` trên một Sheet thử.

## Chuỗi hiển thị (đã chốt)

- Giữ nguyên mọi thông báo lỗi hiện có trong `api/wedding.js`, kể cả những câu nhắc "Google Sheet". Không thêm câu mới.
- Câu "Apps Script chưa trả về danh sách lời chúc…" và "Chưa xác nhận được dòng lưu lời chúc…" bị bỏ cùng với nhánh kiểm tra phản hồi Apps Script. Lỗi ghi lời chúc dùng lại câu "Chưa xác nhận được dữ liệu đã lưu…" đã có.
- Tab trên Sheet: dùng lại "Sổ Lưu Bút" và "Thích thiệp". Tab RSVP đặt tên `rsvps` theo collection. Tiêu đề cột dùng tên trường trong DB (`name`, `attending`, ...). *(Mình tự chọn để không tự nghĩ chữ mới. Tên tab và tiêu đề cột được khai báo thành hằng số ở đầu `SyncFromApi.gs`, nên bạn có thể đổi sau.)*

## Phần để builder tự quyết

Cách chia hàm trong `api/wedding.js`, cách viết log lỗi phía server, và cách định dạng cột trên Sheet (độ rộng, cố định hàng tiêu đề).

## Cập nhật sau khi đọc Apps Script cũ (2026-12-14)

Phần này thay thế các chỗ tương ứng ở trên.

- `side` của RSVP chấp nhận `groom`, `bride`, `both` (form có lựa chọn "Bạn chung của cả hai").
- Giới hạn khớp hệ thống cũ: tên tối đa 150 ký tự, lời nhắn/lời chúc tối đa 2000 ký tự.
- Lời chúc không cần duyệt: mọi lời chúc đã lưu đều hiện lên thiệp (bỏ cột "Hiển thị" của Sheet cũ). *(Bạn đã chọn.)*
- Không chạy `SyncFromApi.gs` trên Sheet đang dùng (nó xoá rồi ghi lại các tab). Dùng một Google Sheet mới.
- Sheet mới dùng lại đúng tên tab, tiêu đề cột và nhãn của Apps Script cũ (không đặt chữ mới):
  - Tab `RSVP`: `Thời gian gửi`, `Họ tên`, `Bên khách mời`, `Tham dự`, `Số người`, `Lời chúc`, `Bên gửi lời mời`. Nhãn: `groom` → `Nhà trai`, `bride` → `Nhà gái`, `both` → `Bạn chung`; `yes` → `Có tham dự`, `no` → `Không tham dự`.
  - Tab `Sổ Lưu Bút`: `Thời gian gửi`, `Họ tên`, `Mối quan hệ`, `Lời chúc`, `Biểu tượng`.
  - Tab `Thích thiệp`: `Bên gửi lời mời`, `count`. *(Mình tự chọn: chưa có tiêu đề cũ cho số lượt thích.)*
  - Thời gian định dạng `dd/MM/yyyy HH:mm:ss` theo `Asia/Ho_Chi_Minh`. Mọi chuỗi từ người dùng được ghi với tiền tố `'` để Sheet không hiểu thành công thức, như hàm `safeText` cũ.

## Like và bắn tim: bấm thoải mái, gửi gộp (2026-12-14)

*(Bạn đã duyệt.)* Phần này thay thế mọi chỗ nói "mỗi IP 1 lượt thích" ở trên.

- Nút Like không khoá nữa. Số trên nút là tổng số lần bấm của mọi người, tính riêng cho từng `invitationSide`.
- Nút "💕 Bắn tim" giữ hiệu ứng cũ và có thêm bộ đếm lưu lại. Trên thiệp không hiện số tim, chỉ xem trên Sheet.
- Trình duyệt cộng dồn số lần bấm, gửi sau khoảng 2 giây không bấm thêm, và gửi nốt khi rời trang (`pagehide`, dùng `navigator.sendBeacon`). Gửi lỗi thì giữ lại để gửi lần sau, không báo lỗi cho khách.
- Server nhận mỗi lần tối đa 50 like và 50 tim, cộng bằng `$inc` vào một document cho mỗi bên: `reactions { invitationSide (unique), likes, hearts, updatedAt }`.
- Bỏ HMAC theo IP và biến `WEDDING_REACTION_KEY`.
- Tab `Thích thiệp` trên Sheet: `Bên gửi lời mời`, `likes`, `hearts`.
