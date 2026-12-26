# teamsync-frontend

Giao diện web của **TeamSync – Hệ thống hỗ trợ làm việc nhóm trực tuyến** (đồ án môn Nhập môn Công nghệ phần mềm).

Backend nằm ở repo [teamwork-backend](https://github.com/TeamSync-se/teamwork-backend).

## Công nghệ

- Next.js 16 (App Router, Turbopack) + React 19
- TypeScript (strict)
- Tailwind CSS 4
- ESLint (`eslint-config-next`)
- Package manager: **pnpm** (không dùng npm hay yarn trong repo này)

## Yêu cầu

- Node.js 20.9 trở lên (nên dùng bản LTS mới nhất)
- pnpm: `corepack enable` hoặc `npm install -g pnpm`
- Backend đang chạy ở `http://localhost:8080` nếu cần gọi API thật (xem README của repo backend)

## Chạy dự án

```bash
pnpm install
cp .env.example .env.local   # Windows PowerShell: Copy-Item .env.example .env.local
pnpm dev
```

Mở http://localhost:3000.

## Lệnh thường dùng

| Lệnh | Tác dụng |
| --- | --- |
| `pnpm dev` | Chạy server phát triển, tự nạp lại khi sửa code |
| `pnpm lint` | Kiểm tra code bằng ESLint |
| `pnpm build` | Build bản production, đồng thời kiểm tra kiểu TypeScript |
| `pnpm start` | Chạy bản đã build |
| `pnpm e2e` | Chạy thử E2E trên trình duyệt với backend thật (xem mục dưới) |
| `pnpm add <gói>` | Thêm thư viện (phải nêu lý do trong PR) |

Trước khi mở pull request, `pnpm lint` và `pnpm build` phải chạy qua.

## Chạy thử E2E

Kịch bản trong `tests/e2e/` mở trình duyệt và đi qua đăng ký, đăng nhập, tạo nhóm trên frontend và backend thật, đúng như người dùng thao tác. Nên chạy trước buổi họp cuối tuần và sau khi gộp PR chạm tới đăng nhập hay nhóm. Lệnh này không chạy trong CI.

1. Bật backend và CSDL trong thư mục repo backend: `docker compose --profile backend up -d --build --wait` (cần `JWT_SECRET`, xem README của backend).
2. Ở repo này: `pnpm dev`.
3. Mở terminal khác: `pnpm e2e`.

Kịch bản dùng Chrome có sẵn trên máy, không tải thêm trình duyệt. Các biến môi trường tùy chọn:

| Biến | Mặc định | Tác dụng |
| --- | --- | --- |
| `E2E_BROWSER` | `chrome` | Đặt `msedge` nếu máy chỉ có Edge |
| `E2E_HEADED` | (trống) | Đặt `1` để thấy trình duyệt khi chạy |
| `E2E_FE_URL` | `http://localhost:3000` | Địa chỉ frontend |
| `E2E_API_URL` | `http://localhost:8080` | Địa chỉ backend, dùng để kiểm tra backend đã chạy chưa |

`E2E_API_URL` chỉ dùng để kiểm tra backend; trang web vẫn gọi API theo `NEXT_PUBLIC_API_URL` trong `.env.local`. Hai địa chỉ phải trùng nhau, nếu không bước 1 vẫn qua nhưng các bước gọi API sẽ lỗi.

Lệnh `pnpm e2e` ghi thẳng tên từng file kịch bản, vì trên Windows Node 20 không tự mở rộng `*`. Khi thêm kịch bản mới vào `tests/e2e/`, thêm cả tên file vào lệnh `e2e` trong `package.json`.

Một bước lỗi thì ảnh chụp màn hình được lưu ở `test-results/e2e/` và các bước sau được bỏ qua. Mỗi lần chạy tạo thêm một tài khoản và một nhóm, nên chỉ chạy trên CSDL dev.

## Bản deploy chung

Frontend ở nhánh `main` chạy tại https://teamsync-gamma-nine.vercel.app, gọi server test chung của backend ở https://teamsync-backend-test.onrender.com. Đây là môi trường để nhóm test trong lúc phát triển, chưa phải bản thử nghiệm cho người dùng theo PA01 mục 4.5. Dữ liệu ở đây có thể bị xóa bất cứ lúc nào nên chỉ nhập dữ liệu giả, email dạng `ten@example.com`.

- **Người quản lý project Vercel:** Phạm Sang (GitHub `coangsang`), gói Hobby. Cần đổi biến môi trường, xem log hay deploy lại thì báo người này.
- **Người quản lý server test backend:** Đặng Sang (GitHub `sangcotdo2407`).

### Trước khi dùng

Backend ngủ sau 15 phút không có request. Khi đó trang báo "Không kết nối được tới máy chủ", còn Console của trình duyệt có thể báo lỗi CORS dù cấu hình đúng. Mở https://teamsync-backend-test.onrender.com/api/health, tải lại tới khi thấy `{"status":"UP"}` (thường 2–3 phút) rồi thử lại. Trước buổi demo nên mở trước vài phút.

### Biến môi trường

| Nơi đặt | Biến | Ý nghĩa |
| --- | --- | --- |
| Vercel, môi trường Production | `NEXT_PUBLIC_API_URL` | Địa chỉ backend mà trang gọi tới |
| Render (backend) | `CORS_ALLOWED_ORIGINS` | Phải có đúng địa chỉ frontend ở trên, không có `/` ở cuối |

- `NEXT_PUBLIC_API_URL` được ghi vào trang lúc build, nên đổi giá trị xong phải deploy lại.
- Mọi biến `NEXT_PUBLIC_*` đều hiện ra ở trình duyệt. Không đặt khóa bí mật vào các biến này.

### Deploy

- Vercel tự deploy khi có commit mới trên `main`.
- Không thấy bản mới thì vào project trên Vercel, mục **Deployments**, chọn **Create Deployment** và nhập `main` để deploy commit mới nhất.
- Đổi biến môi trường xong thì bấm `…` ở bản mới nhất rồi chọn **Redeploy**. Redeploy build lại đúng commit của bản đó, không lấy code mới.
- Bản preview của từng pull request có địa chỉ khác nên bị CORS chặn. Dùng địa chỉ chính ở trên, hoặc chạy trên máy để thử nhánh của mình.
- Repo phải để public, vì gói Hobby không hỗ trợ repo private của tổ chức ([tài liệu Vercel](https://vercel.com/docs/git)).

## Cấu trúc thư mục

```text
src/
  app/          Route và layout (App Router). Chỉ ghép nối, không chứa nghiệp vụ.
  components/   Thành phần dùng chung giữa nhiều tính năng (ui/, layout/)
  features/     Mỗi tính năng một thư mục: components, api, hooks, types
  lib/          Hàm dùng chung: gọi API, đọc biến môi trường, tiện ích
public/         Tệp tĩnh
docs/           Tài liệu của repo frontend
```

Hiện tại repo mới có `src/app` từ template; các thư mục còn lại được tạo dần theo [docs/roadmap.md](docs/roadmap.md).

## Tài liệu

| Tài liệu | Nội dung |
| --- | --- |
| [docs/git-workflow.md](docs/git-workflow.md) | Quy tắc làm việc với Git và GitHub |
| [docs/conventions.md](docs/conventions.md) | Quy ước viết code và tổ chức thư mục |
| [docs/ai-rules.md](docs/ai-rules.md) | Quy tắc dùng công cụ AI khi làm việc trong repo |
| [docs/roadmap.md](docs/roadmap.md) | Phương hướng phát triển và thứ tự công việc |
| [docs/README.md](docs/README.md) | Mục lục tài liệu và quy tắc viết tài liệu Markdown |
| [AGENTS.md](AGENTS.md) | Chỉ dẫn dành cho công cụ AI (Claude Code đọc qua `CLAUDE.md`) |

Yêu cầu nghiệp vụ (PA01, PA02, `features.md`) nằm ở thư mục `docs/requirements` của repo backend.
