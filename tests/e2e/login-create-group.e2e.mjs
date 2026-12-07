// Kịch bản chạy thử E2E trên frontend và backend thật: đăng ký, đăng nhập, tạo nhóm (issue #43).
// Cách chạy và các biến môi trường: xem mục "Chạy thử E2E" trong README.md.
import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
import path from "node:path";
import { after, test } from "node:test";
import { chromium } from "playwright-core";

const FE_URL = trimSlash(process.env.E2E_FE_URL ?? "http://localhost:3000");
const API_URL = trimSlash(process.env.E2E_API_URL ?? "http://localhost:8080");
const BROWSER_CHANNEL = process.env.E2E_BROWSER ?? "chrome";
const HEADED = process.env.E2E_HEADED === "1";
const SCREENSHOT_DIR = path.resolve("test-results", "e2e");
// `pnpm dev` biên dịch từng trang ở lần mở đầu tiên nên cần chờ lâu hơn bản build.
const TIMEOUT_MS = 30_000;

// Dữ liệu mới cho mỗi lần chạy để chạy lại nhiều lần trên cùng CSDL.
const runId = Date.now();
const account = {
  fullName: "Người Thử E2E",
  email: `e2e.${runId}@example.com`,
  password: "MatKhau@123",
};
const groupName = `Nhóm E2E ${runId}`;

let browser;
let context;
let page;
let failedStep = null;
let stepNumber = 0;

function trimSlash(url) {
  return url.replace(/\/+$/, "");
}

async function ensureReachable(name, url, hint) {
  try {
    const response = await fetch(url, { signal: AbortSignal.timeout(TIMEOUT_MS) });
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
  } catch (error) {
    throw new Error(`Không kết nối được ${name} tại ${url} (${error.message}). ${hint}`);
  }
}

/** Các bước phụ thuộc nhau: một bước lỗi thì chụp màn hình và bỏ qua các bước sau. */
function step(name, run) {
  const number = ++stepNumber;
  test(`${number}. ${name}`, async (t) => {
    if (failedStep) {
      t.skip(`bỏ qua vì bước "${failedStep}" bị lỗi`);
      return;
    }
    try {
      await run();
    } catch (error) {
      failedStep = name;
      if (page) {
        const file = path.join(SCREENSHOT_DIR, `buoc-${String(number).padStart(2, "0")}.png`);
        // Chụp không được thì vẫn báo lỗi gốc của bước, không thay bằng lỗi chụp ảnh.
        await page.screenshot({ path: file, fullPage: true }).then(
          () => t.diagnostic(`Ảnh chụp lúc lỗi: ${file}`),
          () => t.diagnostic("Không chụp được màn hình lúc lỗi"),
        );
      }
      throw error;
    }
  });
}

/** Thực hiện `action` và trả về response đầu tiên của API `method pathname`. */
async function waitForApi(method, pathname, action) {
  const [response] = await Promise.all([
    page.waitForResponse(
      (r) => r.request().method() === method && new URL(r.url()).pathname === pathname,
      { timeout: TIMEOUT_MS },
    ),
    action(),
  ]);
  return response;
}

async function fillRegisterForm() {
  await page.goto(`${FE_URL}/register`);
  await page.getByLabel("Họ và tên").fill(account.fullName);
  await page.getByLabel("Email").fill(account.email);
  await page.getByLabel("Mật khẩu", { exact: true }).fill(account.password);
  await page.getByLabel("Xác nhận mật khẩu").fill(account.password);
}

async function fillLoginForm(password) {
  await page.getByLabel("Email").fill(account.email);
  await page.getByLabel("Mật khẩu", { exact: true }).fill(password);
}

const submit = () => page.locator('form button[type="submit"]').click();

after(async () => {
  await browser?.close();
});

// Làm ở bước đầu thay vì hook `before`: lỗi chỉ báo một lần, các bước sau hiện là bỏ qua.
step("Frontend, backend đang chạy và mở được trình duyệt", async () => {
  await ensureReachable("backend", `${API_URL}/api/health`, "Bật backend bằng Docker Compose trước.");
  await ensureReachable("frontend", `${FE_URL}/login`, "Chạy `pnpm dev` trước.");
  await mkdir(SCREENSHOT_DIR, { recursive: true });
  browser = await chromium.launch({ channel: BROWSER_CHANNEL, headless: !HEADED });
  context = await browser.newContext({ viewport: { width: 1280, height: 800 }, locale: "vi-VN" });
  context.setDefaultTimeout(TIMEOUT_MS);
  page = await context.newPage();
});

step("Chưa đăng nhập thì /groups chuyển về /login", async () => {
  await page.goto(`${FE_URL}/groups`);
  await page.waitForURL((url) => url.pathname === "/login");
});

step("Đăng ký tài khoản mới", async () => {
  await fillRegisterForm();
  const response = await waitForApi("POST", "/api/auth/register", submit);
  assert.equal(response.status(), 201);
  await page.waitForURL((url) => url.pathname === "/login" && url.searchParams.has("registered"));
});

step("Đăng ký trùng email thì ô Email báo lỗi", async () => {
  await fillRegisterForm();
  const response = await waitForApi("POST", "/api/auth/register", submit);
  assert.equal(response.status(), 409);
  await page.locator('#email[aria-invalid="true"]').waitFor();
  assert.equal(new URL(page.url()).pathname, "/register");
});

step("Đăng nhập sai mật khẩu thì form báo lỗi", async () => {
  await page.goto(`${FE_URL}/login`);
  await fillLoginForm("SaiMatKhau@1");
  const response = await waitForApi("POST", "/api/auth/login", submit);
  assert.equal(response.status(), 401);
  const alert = page.locator('form [role="alert"]');
  await alert.waitFor();
  assert.notEqual((await alert.innerText()).trim(), "");
  assert.equal(new URL(page.url()).pathname, "/login");
});

step("Đăng nhập đúng thì quay về trang trong next", async () => {
  await page.goto(`${FE_URL}/login?next=/groups`);
  await fillLoginForm(account.password);
  const response = await waitForApi("POST", "/api/auth/login", submit);
  assert.equal(response.status(), 200);
  await page.waitForURL((url) => url.pathname === "/groups");
  await page.getByRole("heading", { name: "Nhóm của tôi" }).waitFor();
});

step("Tạo nhóm từ modal và mở trang nhóm", async () => {
  // Tài khoản mới chưa có nhóm. Chờ danh sách tải xong (trạng thái rỗng cũng có nút "Tạo nhóm")
  // rồi bấm nút ở đầu trang, để không phụ thuộc vào việc bấm trước hay sau khi API trả về.
  await page.getByText("Bạn chưa tham gia nhóm nào.").waitFor();
  await page.getByRole("button", { name: "Tạo nhóm" }).first().click();
  const dialog = page.getByRole("dialog");
  await dialog.getByLabel("Tên nhóm").fill(groupName);
  await dialog.getByLabel("Mô tả nhóm").fill("Nhóm tạo bởi kịch bản E2E");
  const response = await waitForApi("POST", "/api/groups", () =>
    dialog.getByRole("button", { name: "Tạo nhóm" }).click(),
  );
  assert.equal(response.status(), 201);
  const { id } = await response.json();
  await page.waitForURL((url) => url.pathname === `/groups/${id}`);
  await page.getByRole("heading", { name: groupName }).waitFor();
});

step("Danh sách nhóm có nhóm vừa tạo", async () => {
  await page.goto(`${FE_URL}/groups`);
  await page.getByText(groupName).first().waitFor();
});

step("Tải lại trang vẫn giữ phiên", async () => {
  await page.reload();
  await page.getByText(groupName).first().waitFor();
  assert.equal(new URL(page.url()).pathname, "/groups");
});

step("Mở tab mới vẫn giữ phiên", async () => {
  const newTab = await context.newPage();
  try {
    await newTab.goto(`${FE_URL}/groups`);
    await newTab.getByText(groupName).first().waitFor();
    assert.equal(new URL(newTab.url()).pathname, "/groups");
  } finally {
    await newTab.close();
  }
});
