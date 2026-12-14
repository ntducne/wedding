# MongoDB Backend Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** `/api/wedding` ghi và đọc RSVP, lời chúc, lượt thích trên MongoDB thay cho Apps Script, và có thêm endpoint xuất dữ liệu để Apps Script kéo về Google Sheet (Sheet chỉ để xem).

**Architecture:**
- Hàm Vercel `api/wedding.js` giữ nguyên hợp đồng HTTP với giao diện.
- Phần kiểm tra dữ liệu và phần truy cập DB tách ra `api/_lib/`.
- `apps-script/SyncFromApi.gs` gọi `GET /api/wedding?export=<type>` có Bearer token, rồi ghi đè lên các tab của Sheet.

**Tech Stack:** Node 22, driver `mongodb` 6.x, `node:test` (có sẵn, không thêm thư viện test), Vite 7 (dev middleware), Google Apps Script.

**Spec:** `docs/superpowers/specs/2026-12-14-mongodb-backend-design.md`

## Global Constraints

- Chỉ thêm một dependency runtime là `mongodb`. Không dùng Mongoose.
- Không thêm chuỗi thông báo mới. Chỉ dùng lại các câu đã có trong `api/wedding.js` và `Guestbook.jsx`:
  - `'Dữ liệu không hợp lệ.'`
  - `'Không thể xử lý yêu cầu.'`
  - `'Chưa cấu hình kết nối Google Sheet.'`
  - `'Chỉ hỗ trợ GET và POST.'`
  - `'Không thể tải lời chúc từ Google Sheet. Vui lòng thử lại sau.'`
  - `'Chưa xác nhận được dữ liệu đã lưu. Vui lòng liên hệ cô dâu/chú rể trước khi gửi lại.'`
  - `'Chưa xác nhận được dòng lưu lời chúc.'`
- Mọi biến môi trường chỉ dùng ở server, không có tiền tố `VITE_` (trừ `VITE_INVITATION_SIDE` vốn đã có).
- Token xuất dữ liệu chỉ nhận qua header `Authorization: Bearer <RSVP_TOKEN>`, không bao giờ nhận qua query.
- Tên database lấy từ path của `MONGODB_URI`. Nếu URI không có path thì dùng `wedding`.
- Các giới hạn dữ liệu:
  - Tên: tối đa 100 ký tự.
  - Lời nhắn: tối đa 1000 ký tự.
  - `guests`: số nguyên 1–5 khi `attending === 'yes'`, bằng 0 khi `'no'`.
  - Danh sách lời chúc trả về tối đa 200, mới nhất trước.
- Tên tab trên Sheet: `'Sổ Lưu Bút'`, `'Thích thiệp'`, `'rsvps'`. Tiêu đề cột là tên trường trong DB.
- Commit message chỉ gồm 1 dòng, theo kiểu `feat: ...` hoặc `fix: ...` như lịch sử repo, không có dòng ghi công AI.

## Review Focus

Những lỗi dễ gặp nhất ngoài thực tế. Mỗi dòng đã có test tương ứng trong task được ghi kèm.

1. Hai yêu cầu like cùng lúc từ một IP phải chỉ đếm 1, không trả 502 vì lỗi trùng khoá. → Task 2, `likeReaction concurrent`.
2. `guests` gửi lên dạng chuỗi `"2"` (form gửi chuỗi) phải được nhận là số 2. Chuỗi `"2.5"` hoặc `"abc"` phải bị từ chối. → Task 1.
3. Tên hoặc lời nhắn chỉ toàn khoảng trắng phải bị từ chối. Trường thừa như `_id` hay `$where` không được lọt vào document. → Task 1.
4. Gọi export không có token, sai token, hoặc token đặt trên query phải trả 401. `ipKey` không bao giờ xuất hiện trong dữ liệu xuất. → Task 3.
5. Mất `MONGODB_URI` hoặc DB lỗi khi đang chạy: GET lời chúc trả 503/502 với câu thông báo cũ, không treo request. → Task 3 (`serverSelectionTimeoutMS: 5000`).

---

### Task 1: Kiểm tra dữ liệu đầu vào

**Files:**
- Create: `api/_lib/validate.js`
- Create: `tests/validate.test.js`
- Modify: `package.json` (thêm script `"test": "node --test tests/"`)

**Interfaces:**
- Produces:
  - `RELATIONS: string[]`, đúng 5 giá trị lấy từ `Guestbook.jsx:140-144`.
  - `EMOJIS: string[]`, gồm `['🥂', '💖', '💐', '💍', '🎉', '👑']`.
  - `parseRsvp(data: unknown, invitationSide: 'groom'|'bride') -> { name, attending, side, invitationSide, guests: number, message } | null`
  - `parseWish(data: unknown) -> { name, relation, emoji, message } | null`
  - Cả hai hàm trim chuỗi và chỉ lấy đúng các trường đã liệt kê. `message` của RSVP được phép rỗng. `message` của lời chúc bắt buộc phải có.

- [ ] **Step 1: Viết test thất bại** trong `tests/validate.test.js` dùng `node:test` và `node:assert/strict`:
  - `parseRsvp hợp lệ`:
    - `{ name: ' An ', attending: 'yes', side: 'bride', guests: '2', message: ' hi ', _id: 'x' }` với `'groom'` → `deepEqual` `{ name: 'An', attending: 'yes', side: 'bride', invitationSide: 'groom', guests: 2, message: 'hi' }`.
  - `parseRsvp không đến`:
    - `attending: 'no', guests: '3'` → `guests === 0`.
  - `parseRsvp từ chối`: mỗi trường hợp sau trả `null`:
    - `name: '   '`
    - name dài 101 ký tự
    - `attending: 'maybe'`
    - `side: 'x'`
    - `guests: '0'`, `'6'`, `'2.5'`, `'abc'` khi đến
    - message dài 1001 ký tự
    - `data` là `null`, là mảng, hoặc là chuỗi
  - `parseWish hợp lệ`:
    - `{ name: 'B', relation: 'Bạn cô dâu', emoji: '💖', message: 'Chúc mừng', $where: 1 }` → `deepEqual` bỏ `$where`.
  - `parseWish từ chối`: mỗi trường hợp sau trả `null`:
    - relation lạ
    - emoji lạ
    - message rỗng sau khi trim
    - message dài 1001 ký tự

- [ ] **Step 2: Chạy test và xác nhận thất bại**

  Run: `npm test`
  Expected: FAIL với lỗi `Cannot find module '../api/_lib/validate.js'`.

- [ ] **Step 3: Viết `parseRsvp` và `parseWish`** trong `api/_lib/validate.js`. Số khách lấy bằng `Number(String(guests))` rồi kiểm tra `Number.isInteger`.

- [ ] **Step 4: Chạy test và xác nhận thành công**

  Run: `npm test`
  Expected: tất cả PASS.

- [ ] **Step 5: Commit**

  ```bash
  git add api/_lib/validate.js tests/validate.test.js package.json
  git commit -m "feat: validate rsvp and wish payloads"
  ```

### Task 2: Kết nối và truy cập MongoDB

**Files:**
- Create: `api/_lib/db.js`
- Create: `api/_lib/store.js`
- Create: `tests/store.test.js`
- Modify: `package.json` (thêm `"mongodb": "^6"`), `package-lock.json`, `bun.lock`

**Interfaces:**
- Consumes: output đã kiểm tra từ Task 1.
- Produces:
  - `getDb() -> Promise<Db>`
    - Client được cache ở `globalThis.__weddingMongo`, tạo với `serverSelectionTimeoutMS: 5000`.
    - Lần đầu kết nối thì tạo index:
      - `rsvps { createdAt: 1 }`
      - `wishes { createdAt: -1 }`
      - `reactions { invitationSide: 1, ipKey: 1 }` unique
    - Nếu thiếu `MONGODB_URI` thì throw `Error('MONGODB_URI missing')`.
    - Tên DB lấy từ path của URI. Nếu không có path thì dùng `'wedding'`, không để driver tự dùng `test`.
  - `closeDb() -> Promise<void>`: dùng cho test.
  - `insertRsvp(db, doc) -> Promise<string>` và `insertWish(db, doc) -> Promise<string>`: thêm `createdAt: new Date()` rồi trả về `insertedId` dạng hex.
  - `listWishes(db) -> Promise<{ name, relation, emoji, message, createdAt: string }[]>`: tối đa 200 dòng, `createdAt` giảm dần, `createdAt` dạng ISO.
  - `getReaction(db, side, ipKey) -> Promise<{ liked: boolean, count: number }>`
  - `likeReaction(db, side, ipKey) -> Promise<{ liked: true, count: number }>`: dùng `updateOne({ invitationSide, ipKey }, { $setOnInsert: { createdAt } }, { upsert: true })` và bắt lỗi `code === 11000` (coi như đã like).
  - `exportRows(db, type: 'rsvps'|'wishes'|'reactions') -> Promise<object[]>`
    - `rsvps` trả về `name, attending, side, invitationSide, guests, message, createdAt`, xếp `createdAt` tăng dần.
    - `wishes` trả về `name, relation, emoji, message, createdAt`, xếp `createdAt` tăng dần.
    - `reactions` gom nhóm thành `[{ invitationSide, count }]`, xếp theo `invitationSide`.
    - Không có `_id`, không có `ipKey`. `createdAt` dạng ISO.

- [ ] **Step 1: Chạy Mongo để test**

  ```bash
  docker run -d --rm --name wedding-mongo-test -p 27017:27017 mongo:7
  ```

  Expected: `docker ps` có `wedding-mongo-test`.

- [ ] **Step 2: Viết test thất bại** trong `tests/store.test.js`:
  - Đầu file đặt `process.env.MONGODB_URI = process.env.TEST_MONGODB_URI`. Nếu không có `TEST_MONGODB_URI` thì skip cả file.
  - `before` gọi `dropDatabase`. `after` gọi `closeDb`.
  - `insert và listWishes`: thêm 2 lời chúc → `listWishes` trả về 2 dòng, dòng mới hơn đứng trước, không có `_id`.
  - `likeReaction concurrent`: `Promise.all` gồm 5 lần `likeReaction(db, 'groom', 'a'.repeat(64))` → mọi kết quả `liked === true`. Sau đó `getReaction` trả `{ liked: true, count: 1 }`.
  - `getReaction tách theo bên`: like `'bride'` bằng key `'b'.repeat(64)` → `getReaction(db, 'groom', 'b'.repeat(64))` trả `liked === false`.
  - `exportRows`:
    - `exportRows(db, 'reactions')` `deepEqual` `[{ invitationSide: 'bride', count: 1 }, { invitationSide: 'groom', count: 1 }]`.
    - `exportRows(db, 'rsvps')` không có dòng nào chứa key `_id`.

- [ ] **Step 3: Chạy test và xác nhận thất bại**

  Run: `TEST_MONGODB_URI=mongodb://localhost:27017/wedding_test npm test`
  Expected: FAIL vì chưa có `api/_lib/store.js`.

- [ ] **Step 4: Cài `mongodb`**

  ```bash
  npm install mongodb@^6
  bun install
  ```

  Sau đó viết `db.js` và `store.js` theo đúng các signature ở phần Interfaces.

- [ ] **Step 5: Chạy test và xác nhận thành công**

  Run: `TEST_MONGODB_URI=mongodb://localhost:27017/wedding_test npm test`
  Expected: tất cả PASS.

- [ ] **Step 6: Commit**

  ```bash
  git add api/_lib/db.js api/_lib/store.js tests/store.test.js package.json package-lock.json bun.lock
  git commit -m "feat: add mongodb store"
  ```

### Task 3: Chuyển `api/wedding.js` sang MongoDB và thêm export

**Files:**
- Modify: `api/wedding.js` (viết lại phần gọi Apps Script, giữ `getReactionIp`)
- Modify: `vite.config.js:9` (đổi danh sách key thành `['MONGODB_URI', 'RSVP_TOKEN', 'VITE_INVITATION_SIDE', 'WEDDING_REACTION_KEY']`)
- Modify: `src/components/Guestbook.jsx:47` (kiểm tra `typeof result.id !== 'string'` thay cho `sheet`/`row`, giữ nguyên câu báo lỗi cũ)
- Modify: `.env.example` (bỏ `GOOGLE_SCRIPT_URL=`, thêm dòng trống ở cuối file)
- Create: `tests/wedding.test.js`

**Interfaces:**
- Consumes: Task 1 và Task 2.
- Produces: hợp đồng HTTP mà Task 4 dựa vào.
  - `GET /api/wedding?export=rsvps|wishes|reactions` kèm `Authorization: Bearer <RSVP_TOKEN>` → `200 { ok: true, rows }`.
  - Thiếu hoặc sai token → `401 { message: 'Không thể xử lý yêu cầu.' }`.
  - `type` lạ → `400 'Dữ liệu không hợp lệ.'`.

Bảng route, tất cả đều đặt `Cache-Control: no-store`:

| Yêu cầu | Thành công | Lỗi |
|---|---|---|
| Thiếu `MONGODB_URI` (mọi route) | — | 503 `'Chưa cấu hình kết nối Google Sheet.'` |
| `?reaction=1` | `200 { ok, liked, count }`. Giữ nguyên kiểm tra content-type, IP và HMAC như cũ. Cần `WEDDING_REACTION_KEY`. | 503 như trên nếu thiếu key. 502 `'Không thể xử lý yêu cầu.'` khi DB lỗi. |
| `?export=` | xem phần trên. So token bằng `timingSafeEqual` trên SHA-256 của hai chuỗi. | — |
| `GET` | `200 { ok: true, wishes }` | 502 `'Không thể tải lời chúc từ Google Sheet. Vui lòng thử lại sau.'` |
| `POST action: 'wish'` | `200 { ok: true, id }` | `parseWish` trả null → 400 `'Dữ liệu không hợp lệ.'`. DB lỗi → 502 `'Chưa xác nhận được dữ liệu đã lưu…'` |
| `POST` RSVP | `200 { ok: true, id }` | `parseRsvp` trả null → 400. DB lỗi → 502 cùng câu trên. |
| Method khác | — | 405 như cũ. |

- [ ] **Step 1: Viết test thất bại** trong `tests/wedding.test.js`:
  - Skip nếu không có `TEST_MONGODB_URI`.
  - Gọi `handler(req, res)` với `req = { method, url, headers, body, socket: { remoteAddress: '127.0.0.1' } }` và một `res` giả có `status`, `json`, `setHeader` để ghi lại kết quả.
  - Env test: `RSVP_TOKEN = 't'`, `WEDDING_REACTION_KEY = 'k'`, `VITE_INVITATION_SIDE = 'groom'`.
  - Các test case:
    - `rsvp lưu được`: POST `{ name: 'An', attending: 'yes', side: 'groom', guests: '2' }` → 200, `typeof id === 'string'`.
    - `rsvp sai`: POST với `guests: '9'` → 400 `'Dữ liệu không hợp lệ.'`.
    - `wish rồi list`: POST một lời chúc hợp lệ → 200 có `id`. Sau đó GET → `wishes[0].name` đúng tên vừa gửi.
    - `like hai lần`: hai lần POST `?reaction=1` có `content-type: application/json` → lần hai vẫn `count === 1`.
    - `export cần token`:
      - Không có header → 401.
      - `Bearer sai` → 401.
      - `?export=rsvps&token=t` → 401.
      - `Bearer t` → 200, `rows.length === 1`.
    - `export reactions không lộ ipKey`: `JSON.stringify(rows)` không chứa `'ipKey'`.
    - `thiếu MONGODB_URI`: xoá env, gọi `closeDb()`, gọi GET → 503 với câu cũ. Khôi phục env sau test.

- [ ] **Step 2: Chạy test và xác nhận thất bại**

  Run: `TEST_MONGODB_URI=mongodb://localhost:27017/wedding_test npm test`
  Expected: FAIL. Handler hiện vẫn trả 503 vì thiếu `GOOGLE_SCRIPT_URL`.

- [ ] **Step 3: Sửa các file** theo bảng route ở trên. Bỏ hết `fetch` tới Apps Script và mọi chỗ dùng `GOOGLE_SCRIPT_URL`.

- [ ] **Step 4: Chạy test và xác nhận thành công**

  Run: `TEST_MONGODB_URI=mongodb://localhost:27017/wedding_test npm test`
  Expected: tất cả PASS.

- [ ] **Step 5: Thử qua dev server**
  - Đặt `MONGODB_URI=mongodb://localhost:27017/wedding_dev` trong `.env.local`.
  - Chạy preview `dev` từ `.claude/launch.json`.
  - Trong trình duyệt: gửi RSVP, gửi lời chúc, bấm like.
  - Gọi export:

    ```bash
    curl -s -H 'Authorization: Bearer <RSVP_TOKEN>' 'http://localhost:<port>/api/wedding?export=wishes'
    ```

  Expected: giao diện báo thành công, lời chúc hiện ra trong danh sách chạy ngang, curl trả về dòng vừa gửi.

- [ ] **Step 6: Commit**

  ```bash
  git add api/wedding.js vite.config.js src/components/Guestbook.jsx .env.example tests/wedding.test.js
  git commit -m "feat: store wedding data in mongodb"
  ```

### Task 4: Apps Script kéo dữ liệu về Sheet

**Files:**
- Create: `apps-script/SyncFromApi.gs`
- Delete: `apps-script/Reactions.gs`

**Interfaces:**
- Consumes: hợp đồng export của Task 3.
- Produces:
  - Hằng số `SHEETS` ở đầu file:

    ```js
    const SHEETS = {
      rsvps:     { tab: 'rsvps',       columns: ['name', 'attending', 'side', 'invitationSide', 'guests', 'message', 'createdAt'] },
      wishes:    { tab: 'Sổ Lưu Bút',  columns: ['name', 'relation', 'emoji', 'message', 'createdAt'] },
      reactions: { tab: 'Thích thiệp', columns: ['invitationSide', 'count'] },
    };
    ```

  - Các hàm `onOpen()`, `syncAll()`, `installTrigger()`.

- [ ] **Step 1: Viết `syncAll()`**
  - Đọc `API_URL` và `RSVP_TOKEN` từ `PropertiesService.getScriptProperties()`.
  - Dùng `LockService.getScriptLock().tryLock(0)` để bỏ qua lượt chạy nếu đang có lượt khác chạy.
  - Với mỗi `type` trong `SHEETS`:
    - Gọi `UrlFetchApp.fetch(API_URL + '?export=' + type, { headers: { Authorization: 'Bearer ' + token }, muteHttpExceptions: true })`.
    - Nếu mã khác 200 hoặc `ok !== true` thì `throw`, và không động vào tab nào chưa ghi.
    - Nếu thành công thì tạo tab nếu chưa có, `clearContents()`, rồi dùng một lần `setValues` để ghi `[columns, ...rows]`. Cột `createdAt` được đổi thành `Date` và định dạng theo `Asia/Ho_Chi_Minh`.
    - Cố định hàng 1.

- [ ] **Step 2: Viết `onOpen()` và `installTrigger()`**
  - `onOpen()` thêm menu, có một mục gọi `syncAll`.
    - Tên menu và tên mục dùng chính tên hàm `syncAll`, không tự đặt chữ mới.
  - `installTrigger()`:
    - Xoá các trigger cũ đang trỏ tới `syncAll`.
    - Tạo trigger mới bằng `ScriptApp.newTrigger('syncAll').timeBased().everyMinutes(15).create()`.

- [ ] **Step 3: Thử trên một Sheet thử**
  - Tạo một Google Sheet mới và dán script vào.
  - Đặt Script Properties trỏ tới dev server qua tunnel, hoặc tới bản deploy preview.
  - Chạy `syncAll`, rồi chạy `installTrigger`.

  Expected:
  - Có 3 tab đúng tên, đúng số dòng như kết quả trả về từ curl.
  - Đổi `RSVP_TOKEN` thành sai rồi chạy lại: dữ liệu trên Sheet giữ nguyên, nhật ký thực thi báo lỗi 401.

- [ ] **Step 4: Commit**

  ```bash
  git add apps-script/SyncFromApi.gs
  git rm apps-script/Reactions.gs
  git commit -m "feat: sync sheet from wedding api"
  ```

## Việc bạn tự làm sau khi deploy

- Trên Vercel:
  - Đặt `MONGODB_URI` cho cả hai bản deploy (groom và bride).
  - Xoá `GOOGLE_SCRIPT_URL`.
- Trên MongoDB Atlas: Network Access phải cho phép IP của Vercel. Thường đặt `0.0.0.0/0` vì IP của Vercel thay đổi liên tục.
- Trên Apps Script cũ: gỡ bản deploy cũ.
- Trên Sheet mới: dán `SyncFromApi.gs`, đặt Script Properties, rồi chạy `installTrigger` một lần.

## Sửa đổi sau đợt chạy đầu (2026-12-14)

Thay thế các chỗ tương ứng ở trên:

- Script test trong `package.json`: `"test": "node --test tests/*.test.js"` (`node --test tests/` không chạy được trên Node 22).
- Task 1: `side` chấp nhận thêm `'both'`; tên tối đa 150, lời nhắn tối đa 2000 (thay cho 100/1000). Cập nhật test tương ứng (151 và 2001 ký tự bị từ chối, `side: 'both'` hợp lệ).
- Task 4: `SHEETS` theo mục "Cập nhật sau khi đọc Apps Script cũ" trong spec: tab `RSVP`, tiêu đề tiếng Việt, ánh xạ nhãn, cột `Thời gian gửi` đứng đầu; mọi giá trị chuỗi ghi với tiền tố `'`.

## Đợt 3: like và bắn tim gửi gộp (2026-12-14)

**Interfaces:**
- `api/_lib/store.js`:
  - `getReactions(db, side) -> Promise<{ likes: number, hearts: number }>` (chưa có document thì trả 0/0).
  - `addReactions(db, side, { likes, hearts }) -> Promise<{ likes, hearts }>`: `findOneAndUpdate` với `$inc` và `$set: { updatedAt }`, `upsert: true`, trả về giá trị sau khi cộng.
  - `exportRows(db, 'reactions')` trả `[{ invitationSide, likes, hearts }]` xếp theo `invitationSide`.
  - Bỏ `getReaction`, `likeReaction`. Index của `reactions` đổi thành unique `{ invitationSide: 1 }`.
- `api/_lib/validate.js`: `parseReactionBatch(data) -> { likes, hearts } | null`. Mỗi trường là số nguyên 0–50, thiếu thì coi là 0, tổng phải > 0.
- `/api/wedding?reaction=1`:
  - `GET` trả `200 { ok: true, likes, hearts }`.
  - `POST` (content-type `application/json`) với `{ likes, hearts }` trả `200 { ok: true, likes, hearts }`. Sai dữ liệu trả 400 `'Dữ liệu không hợp lệ.'`, DB lỗi trả 502 `'Không thể xử lý yêu cầu.'`.
  - Không còn cần IP hay `WEDDING_REACTION_KEY`. Bỏ `getReactionIp`.
- `src/reactionQueue.js` (mới):
  - `addReaction(type: 'likes'|'hearts') -> void`: cộng vào hàng chờ, hẹn gửi sau 2000 ms kể từ lần bấm cuối.
  - `flushReactions({ beacon?: boolean }) -> Promise<void>`: gửi gộp; mỗi lần tối đa 50 mỗi loại, phần dư để lần sau. Thất bại thì cộng lại vào hàng chờ và hẹn thử lại sau 10000 ms.
  - `onReactionTotals(listener: ({ likes, hearts }) => void) -> () => void`: báo tổng từ server sau mỗi lần gửi thành công.
  - Tự gắn `pagehide` để gọi `flushReactions({ beacon: true })` (dùng `navigator.sendBeacon` với `Blob` kiểu `application/json`).
- Giao diện:
  - `CineloveWishFooter.jsx`: Like không còn `disabled` khi đã thích. Mỗi lần bấm, số hiện trên nút tăng ngay (cộng phần chưa gửi), rồi gọi `addReaction('likes')`. `is-liked` / `aria-pressed` bật sau lần bấm đầu tiên và lưu `localStorage` key `cl2-liked` như cũ. Bỏ `likeFailed` và dòng báo lỗi.
  - `CineloveV4.jsx`: `shootHearts` gọi thêm `addReaction('hearts')`.
  - `vite.config.js`: bỏ `__WEDDING_REACTIONS_BY_IP__` và `WEDDING_REACTION_KEY`. `.env.example` bỏ `WEDDING_REACTION_KEY=`.
- `apps-script/SyncFromApi.gs`: tab `Thích thiệp` có cột `Bên gửi lời mời`, `likes`, `hearts`.

**Test (viết trước):**
- `tests/validate.test.js`: `parseReactionBatch` nhận `{ likes: 3 }` thành `{ likes: 3, hearts: 0 }`; từ chối `{}`, `{ likes: 0, hearts: 0 }`, `{ likes: 51 }`, `{ likes: -1 }`, `{ likes: 1.5 }`, `{ likes: '2' }`.
- `tests/store.test.js`: 10 lần `addReactions` song song mỗi lần `{ likes: 1, hearts: 2 }` thì `getReactions` trả `{ likes: 10, hearts: 20 }`; hai bên tách riêng; `exportRows('reactions')` đúng dạng.
- `tests/wedding.test.js`: POST `{ likes: 2 }` hai lần thì GET trả `likes === 4`; POST `{ likes: 99 }` trả 400; POST sai content-type trả 400.
- `tests/reactionQueue.test.js` (dùng `mock.timers` của `node:test` và `fetch` giả):
  - 3 lần `addReaction('likes')` liền nhau chỉ gửi 1 request `{ likes: 3, hearts: 0 }` sau 2000 ms.
  - 120 lần bấm thì chia thành các request tối đa 50.
  - `fetch` lỗi thì số chưa gửi được gửi lại ở lần sau.
