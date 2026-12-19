# Kiểm tra thông báo trong ứng dụng — FE #21

Hợp đồng chuẩn nằm ở repo backend: [notifications.md](https://github.com/TeamSync-se/teamwork-backend/blob/main/docs/api/notifications.md) và [realtime.md](https://github.com/TeamSync-se/teamwork-backend/blob/main/docs/api/realtime.md).

## Phạm vi

Chuông ở header dùng ba REST API thật và kênh `/user/queue/notifications`. Mở bảng không đánh dấu đã đọc. Nút mở một mục chưa đọc đợi PATCH, rồi đóng bảng và điều hướng. Khi lỗi mạng/máy chủ, người dùng có thể thử lại hoặc mở nội dung mà giữ nguyên trạng thái đã lưu.

Danh sách, bộ lọc, trang và số chưa đọc được quản lý riêng. Tổng số lấy từ REST. Sự kiện STOMP chỉ yêu cầu đồng bộ lại, không cộng số chưa đọc hoặc ghi đè trạng thái đọc bằng payload đến muộn.

`SessionStompClient` dùng chung transport cho chat, thread và thông báo trong một phiên. Mỗi destination có một SUBSCRIBE; nhiều thread trong cùng nhóm được phân phối tới các listener của cùng kênh. Khi backend từ chối SUBSCRIBE, receipt giúp loại đúng kênh lỗi trước khi nối lại. Mất STOMP không chặn REST.

Kênh bị từ chối không tự đăng ký lại khi reconnect. Trạng thái từ chối chỉ tồn tại đến khi các thành phần đang dùng kênh đó đã rời màn hình; lần mở mới có thể kiểm tra quyền lại với backend. Cleanup của lần mở cũ không xóa đăng ký mới. Cảnh báo GET lỗi sau PATCH được bỏ khi các truy vấn thông báo đang dùng đều tải lại thành công, kể cả khi việc hồi phục đến từ STOMP; chỉ một GET thành công chưa đủ để xóa cảnh báo.

QueryClient và transport cùng vòng đời phiên. `saveSession`/`clearSession` thông báo ngay trong tab hiện tại; focus, visibility và kiểm tra cookie định kỳ nhận biết thay đổi từ tab khác/hết hạn. Callback REST/STOMP của phiên cũ không ghi vào phiên mới. Token không nằm trong query key.

## Kiểm tra mã nguồn

```powershell
corepack pnpm lint
corepack pnpm build
node --test tests/session.test.mjs tests/chat-realtime.test.mjs tests/notifications.test.mjs tests/notification-item-recovery.test.mjs tests/stomp-client.test.mjs
git diff --check
```

Các test chat hiện có tiếp tục kiểm tra đồng bộ trang đầu, giữ tin đến trong lúc GET chờ, bỏ trùng, NOT_FOUND và dọn kết nối. Test transport bổ sung việc dùng chung socket, receipt, thay phiên và setup/cleanup của Strict Mode.

## Trình duyệt với fixture HTTP/STOMP

Không cần backend. Đây là kiểm tra giao diện và xử lý kết nối, không thay cho tích hợp Spring Boot.

Terminal thứ nhất:

```powershell
$env:NEXT_PUBLIC_API_URL='http://127.0.0.1:18021'
corepack pnpm build
corepack pnpm exec next start --hostname 127.0.0.1 --port 31221
```

Terminal thứ hai:

```powershell
node --test tests/e2e/notifications.e2e.mjs
node --test tests/e2e/notifications-recovery.e2e.mjs tests/e2e/chat-thread-realtime.e2e.mjs
```

Địa chỉ có thể đổi bằng `E2E_FE_URL`/`E2E_API_URL`; API URL phải khớp giá trị đã build. Test dùng Chrome và cookie fixture, chặn toàn bộ HTTP/WebSocket tới API bằng Playwright. Ảnh nằm trong `test-results/notifications/` (đã được Git bỏ qua).

Các ca bao gồm tải/rỗng/lỗi, phân trang/bộ lọc, huy hiệu, đọc một mục/read-all, lỗi tải lại sau PATCH, điều hướng TASK/MEETING, đích sai, đích trùng URL, bấm đúp, đóng bảng khi đang PATCH, đổi tài khoản khi GET đang chờ, sự kiện trùng/đến muộn, mất/nối lại socket và bề rộng 360px.

`notifications-recovery.e2e.mjs` kiểm tra hồi phục từng phần/toàn bộ của danh sách và số đếm sau PATCH, không làm sống lại cảnh báo cũ ở lỗi mới, đổi tài khoản khi PATCH chờ và STOMP trùng đến đồng thời read-all. `chat-thread-realtime.e2e.mjs` kiểm tra lọc đúng nhóm/loại đích/nhiệm vụ, đổi thread, POST/STOMP về lệch thứ tự, tải bù reconnect, vào lại nhóm sau NOT_FOUND và giữ kênh cá nhân khi rời chat. Unit transport cũng kiểm tra nhiều listener, cleanup cũ và trường hợp chỉ có một kênh bị từ chối.

Các ca hồi phục từng mục kiểm tra 404 rồi được khôi phục quyền qua tải lại thủ công/STOMP, cùng lỗi đọc riêng được read-all hoàn tất. Chỉ GET danh sách bắt đầu sau lỗi mới được mở khóa hoặc xác nhận đã đọc; cache ghi thủ công, GET cũ trả muộn, GET lỗi hoặc không có mục không đủ để gỡ khóa. Lỗi loại đích/ID không hợp lệ được giữ riêng. Unit ở `notification-item-recovery.test.mjs` kiểm tra thứ tự request qua QueryClient thật.

## Tích hợp Spring Boot/PostgreSQL thật

File `tests/e2e/notifications-real.e2e.mjs` mặc định được bỏ qua, chỉ chạy khi đặt `E2E_REAL_NOTIFICATIONS=1`.

Chuẩn bị backend riêng tại `http://127.0.0.1:18021`, cấu hình CORS cho `http://127.0.0.1:31221`. CSDL dùng container kiểm thử tên `teamsync-fe21-test-db`, database `teamsync_fe21`, user `fe21_test`. Test tạo hai tài khoản mới, một nhóm và các nhiệm vụ; thêm membership trực tiếp trong container kiểm thử bằng Docker CLI. Không dùng CSDL làm việc hoặc tài khoản thật.

Frontend chạy như phần fixture, sau đó:

```powershell
$env:E2E_REAL_NOTIFICATIONS='1'
node --test tests/e2e/notifications-real.e2e.mjs
```

Test không chặn HTTP/STOMP: tài khoản Leader tạo nhiệm vụ cho Member, Member nhận sự kiện thật, tải thông báo đã lưu, mở nhiệm vụ để đánh dấu đọc, kiểm tra `readAt` khi PATCH lặp và đánh dấu tất cả. `E2E_DB_CONTAINER` có thể đổi nhưng tên phải bắt đầu `teamsync-fe21-test-`. Dọn container kiểm thử sau khi hoàn tất; test không xóa dữ liệu trên máy người dùng.
