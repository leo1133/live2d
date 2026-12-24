# CẨM NANG HỌC & THỰC HÀNH PLAYWRIGHT AUTOMATION (`live2d`)

> **Đối tượng:** Member mới / người đang học **Automation Test với Playwright**.  
> **Mục tiêu:** Đọc xong tài liệu này, bạn hiểu rõ **từng dòng code chạy theo thứ tự nào**, biết cách **đọc hiểu mọi file trong dự án**, **tự viết được 1 màn hình hoàn chỉnh (UI + API + E2E)** và **tự debug khi test bị fail**.

---

## MỤC LỤC
1. [Tư duy cốt lõi & Luồng chạy thực tế của Playwright](#1-tư-duy-cốt-lõi--luồng-chạy-thực-tế-của-playwright)
2. [Bản đồ thư mục toàn dự án (Mirror Feature-Domain)](#2-bản-đồ-thư-mục-toàn-dự-án)
3. [Giải phẫu 5 lớp code kèm Ví dụ Thực tế (Có So sánh Đúng/Sai)](#3-giải-phẫu-5-lớp-code-kèm-ví-dụ-thực-tế)
4. [Chi tiết 13 Reusable Components (`src/components/`)](#4-chi-tiết-13-reusable-components)
5. [Chi tiết 6 Utilities (`src/utils/`) & Cách dùng `CrudLifecycleManager`](#5-chi-tiết-6-utilities--cách-dùng-crudlifecyclemanager)
6. [Custom Fixtures (`baseTest.js`) & Cơ chế Cache Login](#6-custom-fixtures-basetestjs--cơ-chế-cache-login)
7. [Cẩm nang Debug & Các lỗi người mới hay gặp (Troubleshooting)](#7-cẩm-nang-debug--các-lỗi-người-mới-hay-gặp)
8. [Bài tập thực hành: Tự thêm màn hình mới từ A → Z](#8-bài-tập-thực-hành-tự-thêm-màn-hình-mới)
9. [Từ điển thuật ngữ Automation cho người mới](#9-từ-điển-thuật-ngữ-automation)

---

## 1. Tư duy cốt lõi & Luồng chạy thực tế của Playwright

Khi bạn gõ lệnh:
```bash
npm run test:as100
```
Điều gì xảy ra bên trong máy tính của bạn?

```mermaid
sequenceDiagram
    participant Dev as Bạn (Terminal)
    participant PW as playwright.config.js
    participant Setup as tests/auth/admin.setup.js
    participant Spec as tests/ui|api|e2e/...spec.js
    participant App as Server Dev / Staging

    Dev->>PW: ENV=dev npx playwright test ...
    PW->>PW: 1. Đọc .env.dev (UI_BASE_URL, API_BASE_URL, ADMIN_EMAIL...)
    PW->>Setup: 2. Chạy Project "setup" (nếu chạy UI/E2E)
    Setup->>App: Đăng nhập 1 lần (hoặc dùng lại ui_session_dev.json nếu còn hạn)
    Setup-->>PW: Lưu cookie/session
    PW->>Spec: 3. Mở Chrome (đã có sẵn cookie đăng nhập) hoặc gọi API song song
    Spec->>App: Thực hiện thao tác UI / Request API + Assert expect()
    App-->>Spec: Kết quả
    PW-->>Dev: 4. Xuất báo cáo playwright-report/ (kèm Trace nếu fail)
```

### Tại sao dự án chia làm 3 tầng test?
| Tầng | Mở trình duyệt? | Tốc độ | Mục đích chính |
| :--- | :---: | :---: | :--- |
| **API (`tests/api/`)** | Không | Rất nhanh (chạy song song) | Test status code (`200/400/401/403/422`), schema JSON, boundary, SQLi/XSS |
| **UI (`tests/ui/`)** | Có (Chrome) | Trung bình | Test hiển thị giao diện, điền form, filter, sort, modal, thông báo lỗi |
| **E2E (`tests/e2e/`)** | Có (Chrome) | Chậm hơn | Test luồng nghiệp vụ trọn vẹn: thao tác UI → đối chiếu API → đối chiếu DB |

---

## 2. Bản đồ thư mục toàn dự án

Dự án chia theo **6 Feature Domain**: `login`, `agency`, `user`, `gift`, `gacha`, `sales`.  
Cả 4 thư mục lớn (`api`, `pages`, `test-data`, `tests`) đều có **cùng 1 cấu trúc giống hệt nhau** để bạn tìm file trong 3 giây:

```text
live2d/
├── .env.dev / .env.staging      # Biến môi trường cá nhân (bị .gitignore, không push lên Git)
├── eslint.config.js             # Cấu hình ESLint (AST) chống hardcode toàn dự án (2 rule gốc)
├── playwright.config.js         # Cấu hình Runner, Timeout, Retries, Projects, Basic Auth
├── package.json                 # Các lệnh shortcut npm run test:... & npm run lint:...
├── scripts/
│   ├── eslint-zero-hardcode.js  # Plugin ESLint 2 rule gốc (no-hardcoded-playwright-arg, no-ui-language-literal)
│   ├── check_common_data.js     # Quét trùng lặp message/label giữa các màn (Rule of Two)
│   └── detect-pr-tests.js       # Script CI: đọc git diff để chỉ chạy test của file vừa sửa
│
├── src/
│   ├── config/endpoint.js       # 100% đường dẫn API tập trung (ENDPOINTS.SALES_DASHBOARD...)
│   ├── fixtures/baseTest.js     # Tiêm tự động: authenticatedRequest, sidebar, toast, db, discovery
│   ├── components/              # 13 mảnh UI dùng chung (Sidebar, Table, Pagination, Modal...)
│   ├── utils/                   # 7 công cụ thuần logic (apiMatrixHelper, constants, crudLifecycle, db, csv...)
│   ├── api/                     # API Object Model (login/, agency/, user/, gift/, gacha/, sales/)
│   ├── pages/                   # Page Object Model (login/, agency/, user/, gift/, gacha/, sales/)
│   └── test-data/               # Selectors tĩnh, dữ liệu mẫu, mảng DDT (common/commonMessages.js, login/..sales/, csv/, assets/)
│
└── tests/
    ├── auth/admin.setup.js      # Login 1 lần & cache session UI
    ├── ui/                      # Test UI (login/, agency/, user/, gift/, gacha/, sales/, common/)
    ├── api/                     # Test API (login/, agency/, user/, gift/, gacha/, sales/)
    └── e2e/                     # Test E2E (login/, agency/, user/, gift/, gacha/, sales/)
```

---

## 3. Giải phẫu 5 lớp code kèm Ví dụ Thực tế

Để không bị rối khi mới học, hãy nhớ nguyên tắc **mỗi file chỉ làm ĐÚNG 1 việc**:

### Lớp 1: Test Data (`src/test-data/<domain>/<screen>Data.js` & `src/test-data/common/`)
Chứa **selectors tĩnh**, **routes**, **labels**, **timeouts**, **helper sinh ngày động** và **mảng dữ liệu DDT**.
- **Dữ liệu dùng chung (`src/test-data/common/commonMessages.js`):** Chứa các message hệ thống/validation dùng chung (`CMMSG*` hoặc lặp ở ≥ 2 màn hình). Các file `*Data.js` chỉ cần `import { COMMON_MESSAGES } from "../common/commonMessages.js"` để tái sử dụng, tránh khai báo lặp.
- **Công cụ kiểm tra tự động (ESLint AST):** Cài extension **ESLint** trên VS Code và chạy `npm run lint` trước khi tạo PR. Dự án dùng 2 rule gốc trong `eslint.config.js` (`no-hardcoded-playwright-arg` & `no-ui-language-literal`) để tự động gạch đỏ mọi selector/URL/timeout/text tiếng Nhật bị hardcode trong `src/pages/` và `tests/`, kèm `npm run lint:data` để phát hiện dữ liệu khai báo trùng lặp.
- **API Matrix Helper (`src/utils/apiMatrixHelper.js`):** Dùng cho các file `tests/api/*.api.spec.js` chạy theo ma trận Data-Driven (`parseRawRequestParams`, `hasRawRequestMarker`, `resolveApiAuthMode`), giúp không phải parse regex thủ công hay rẽ nhánh bằng text tiêu đề.

```js
// Ví dụ rút gọn từ src/test-data/sales/as100Data.js
export const as100Data = {
  routes: {
    dashboard: "/sales/analysis-dashboard",
  },
  selectors: {
    userKeywordInput: 'input[name="user_keyword"], input[placeholder*="利用者名"]',
    // Ánh xạ cột ngữ nghĩa -> KHÔNG BAO GIỜ viết .nth(4) mù mờ!
    columns: { startedAt: 0, endedAt: 1, user: 2, storeFee: 20 },
  },
  // Mảng Data-Driven Testing (DDT)
  storeFeeValidationMatrix: [
    { tcId: "AS100-172", platform: "APPLE", rate: 0, valid: true },
    { tcId: "AS100-175", platform: "APPLE", rate: -0.01, valid: false },
  ],
};
```

### Lớp 2: Page Object Model (`src/pages/<domain>/<Screen>Page.js`)
Chứa **locator** và **hành động (click, fill, goto)** của 1 màn hình. **Tuyệt đối không viết `expect()` ở đây!**

```js
// ✅ CÁCH VIẾT ĐÚNG (Compose Components + Parameterized Locators + waitForResponse)
import { as100Data } from "../../test-data/sales/as100Data.js";
import { DataTableComponent, PaginationComponent, ToastComponent } from "../../components/index.js";

export class AS100Page {
  constructor(page) {
    this.page = page;
    // 1. Tái sử dụng Component có sẵn (không viết lại selector phân trang/bảng/toast)
    this.tableComponent = new DataTableComponent(page, as100Data.selectors.columns);
    this.paginationComponent = new PaginationComponent(page);
    this.toastComponent = new ToastComponent(page);

    // 2. Locator riêng của màn hình lấy từ test-data (Zero Raw Selectors)
    this.userKeywordInput = page.locator(as100Data.selectors.userKeywordInput).first();
    this.searchButton = page.getByRole("button", { name: "検索", exact: true }).first();
  }

  // 3. Parameterized Locator (nhận tham số động, không gán cứng)
  getStoreFeeInput(platform) {
    return this.page.locator(`[data-testid="store-fee-input-${platform}"]`).first();
  }

  // 4. Smart Waiting bằng sự kiện mạng (KHÔNG dùng waitForTimeout)
  async searchAndWaitResponse() {
    const responsePromise = this.page.waitForResponse(
      (res) => res.url().includes("/sales-dashboard") && res.request().method() === "GET"
    );
    await this.searchButton.click();
    return responsePromise;
  }
}
```

> ❌ **CÁCH VIẾT SAI (Người mới hay mắc phải):**
> - `await page.locator("div > div:nth-child(3) > input").fill("abc")` → Selector dễ gãy khi FE sửa giao diện.
> - `await page.waitForTimeout(3000)` → Làm test chậm và vẫn fail nếu mạng lag 3.5 giây (flaky).
> - Đặt `expect(this.table).toBeVisible()` bên trong Page Object → Khó tái sử dụng hàm cho ca Negative.

### Lớp 3: API Object Model (`src/api/<domain>/<Screen>API.js`)
Bọc các lệnh gọi HTTP và dùng đường dẫn từ `ENDPOINTS` trong `src/config/endpoint.js`:

```js
import { ENDPOINTS } from "../../config/endpoint.js";

export class AS100API {
  constructor(request) {
    this.request = request;
  }
  async getDashboard(params = {}, headers = {}) {
    return this.request.get(ENDPOINTS.SALES_DASHBOARD.GET_DASHBOARD, { params, headers });
  }
}
```

### Lớp 4: UI & API Test Spec (`tests/ui/...` & `tests/api/...`)
Luôn import `{ test, expect }` từ `baseTest.js` và dùng `HTTP_STATUS_CODE` từ `constants.js`:

```js
// Ví dụ UI Spec với Data-Driven Testing (DDT)
import { test, expect } from "../../../src/fixtures/baseTest.js";
import { HTTP_STATUS_CODE } from "../../../src/utils/constants.js";
import { AS100Page } from "../../../src/pages/sales/AS100Page.js";
import { as100Data } from "../../../src/test-data/sales/as100Data.js";

test.describe("AS100 — Store Fee Validation", () => {
  for (const tc of as100Data.storeFeeValidationMatrix) {
    // Mỗi phần tử trong mảng tự động sinh ra 1 test độc lập!
    // Nếu rate = 0 fail, rate = -0.01 vẫn tiếp tục chạy bình thường.
    test(`[${tc.tcId}] Validate ${tc.platform} with rate="${tc.rate}"`, async ({ page }) => {
      const as100Page = new AS100Page(page);
      await as100Page.goto();
      await as100Page.updateStoreFee(tc.platform, tc.rate);

      if (tc.valid) {
        await expect(as100Page.toastMessage).toBeVisible();
      } else {
        await expect(as100Page.errorAlert).toBeVisible();
      }
    });
  }
});
```

```js
// Ví dụ API Spec dùng authenticatedRequest & HTTP_STATUS_CODE
import { test, expect } from "../../../src/fixtures/baseTest.js";
import { HTTP_STATUS_CODE } from "../../../src/utils/constants.js";
import { AS100API } from "../../../src/api/sales/AS100API.js";

test("[AS100-API-11] Get Sales Dashboard default returns 200", async ({ authenticatedRequest }) => {
  const api = new AS100API(authenticatedRequest);
  const res = await api.getDashboard();
  expect(res.status()).toBe(HTTP_STATUS_CODE.OK); // KHÔNG gõ số trần 200!
});
```

### Lớp 5: E2E Test Spec (`tests/e2e/...`)
Kết hợp cả UI (`page`) + API (`authenticatedRequest`) + DB (`db`):
- Ví dụ: Gọi API lấy trạng thái ban đầu → thao tác trên UI → gọi lại API hoặc query PostgreSQL (`db`) để xác nhận dữ liệu đồng bộ 100%.

---

## 4. Chi tiết 13 Reusable Components (`src/components/`)

Toàn bộ 13 Component đều được export chung tại `src/components/index.js` và dùng selector tập trung ở `src/test-data/common/commonComponentData.js`:

| # | Component | Khi nào dùng? | Ví dụ gọi nhanh |
| :---: | :--- | :--- | :--- |
| 1 | `SidebarComponent` | Click menu bên trái, kiểm tra active/ẩn hiện | `await sidebar.navigateTo("事務所管理", "事務所一覧")` |
| 2 | `BreadcrumbComponent` | Kiểm tra & click đường dẫn đầu trang | `await breadcrumb.clickHome()` |
| 3 | `DataTableComponent` | Lấy header, lấy ô theo tên cột, sort, đếm dòng | `tableComponent.getCell(0, "agencyName")` |
| 4 | `PaginationComponent` | Chuyển trang, check nút `<<前`/`次>>` disabled | `await paginationComponent.goToPage(2)` |
| 5 | `ConfirmModalComponent` | Xác nhận xóa / hủy trong popup dialog | `await confirmModal.confirm()` |
| 6 | `ToastComponent` | Đọc thông báo thành công/lỗi góc màn hình | `await toast.getToastText()` |
| 7 | `DatePickerComponent` | Mở lịch, chọn ngày, điền khoảng ngày | `await datePicker.fillRange(start, end, "2026/11/01", "2026/11/15")` |
| 8 | `DropdownComponent` | Chọn option trong `<select>` hoặc combobox | `await dropdown.selectByLabel(selectLoc, "Vライバー")` |
| 9 | `SearchFilterBarComponent` | Nhập từ khóa, bấm Search chờ API, bấm Clear | `await searchBar.searchAndWaitResponse("/agencies")` |
| 10 | `FileUploadComponent` | Upload file ảnh/audio/3D, check preview | `await fileUpload.uploadFile("src/test-data/assets/test_banner.png")` |
| 11 | `TabBarComponent` | Chuyển tab trên màn Detail (`AD301–303`) | `await tabBar.selectTab("ライバー一覧")` |
| 12 | `CsvExportComponent` | Bấm xuất CSV, chờ tải, kiểm tra UTF-8 BOM | `const { filename, headerLine } = await csvExport.downloadAndRead()` |
| 13 | `MediaPlayerComponent` | Kiểm tra `<video>`/`<audio>` load không lỗi | `const { readyState, hasError } = await media.getPlaybackState()` |

---

## 5. Chi tiết 6 Utilities (`src/utils/`) & Cách dùng `CrudLifecycleManager`

| File | Mục đích | Ví dụ thực tế |
| :--- | :--- | :--- |
| `constants.js` | Hằng số `HTTP_STATUS_CODE`, `METHODS`, `CONTENT_TYPE` | `expect(res.status()).toBe(HTTP_STATUS_CODE.BAD_REQUEST)` |
| `crudLifecycleManager.js` | Tự tạo dữ liệu tạm → test Xem/Sửa/Xóa → tự xóa sạch ở `afterAll` | Xem ví dụ bên dưới |
| `dataDiscovery.js` | Gọi API lấy ngẫu nhiên 1 bản ghi thật đang có trên Dev | `const user = await discovery.getRandomEntity({ endpoint: "/api/v1/user/" })` |
| `csvHelper.js` | Đọc file `.csv` thành mảng object để chạy DDT | `const rows = readCsv("src/test-data/csv/getListUser.csv")` |
| `db.helper.js` | Query PostgreSQL (Read-Only), tự skip nếu local không bật DB | `const row = await db.queryOne("SELECT * FROM users WHERE id = $1", [id])` |
| `helpers.js` | Sinh chuỗi/email/mã duy nhất tránh trùng lặp | `generateUniqueCode("AG")` |

### Tại sao `CrudLifecycleManager` rất quan trọng với người mới?
Khi viết test **Sửa (PUT)** hoặc **Xóa (DELETE)**, **tuyệt đối không được lấy ID dữ liệu thật trên server để xóa** (vì sẽ phá hỏng dữ liệu của người khác).  
`CrudLifecycleManager` giải quyết việc đó theo vòng đời khép kín:
1. `beforeAll`: Tự tạo 1 bản ghi tạm (ví dụ `AutoTest_Agency_1734123456`) và lưu ID vào `createdIds`.
2. Trong các `test()`: Chỉ thao tác Xem / Sửa / Xóa trên đúng ID tạm đó.
3. `afterAll`: Kể cả khi test bị fail giữa chừng, nó vẫn tự gọi API xóa sạch mọi ID tạm trong `createdIds` → **không bao giờ để lại rác trên server**.

---

## 6. Custom Fixtures (`baseTest.js`) & Cơ chế Cache Login

### Tại sao test UI không phải điền form Login lại ở mỗi test case?
- Project `setup` (`tests/auth/admin.setup.js`) chạy **1 lần đầu tiên**, đăng nhập vào `/sign-in`, lọc bỏ rác `localStorage` và lưu cookie vào `tests/auth/ui_session_dev.json`.
- Lần chạy tiếp theo, nếu file session mới lưu < 2 giờ và JWT còn hạn > 5 phút → **bỏ qua hoàn toàn bước mở browser login** (tiết kiệm 5–10 giây mỗi lần chạy!).

### Tại sao test API không phải gọi `/login` ở mỗi test case?
- Fixture `authenticatedRequest` dùng hàm `getOrFetchToken()` kiểm tra theo 4 lớp:
  1. RAM (`inMemoryToken`) → 2. File `api_token_dev.json` → 3. Cookie từ `ui_session_dev.json` → 4. Gọi `refresh_token` → 5. Cuối cùng mới gọi `/login`.
- Mọi request còn được bọc bởi `CustomApiClient`: nếu server trả `429` (Rate Limit) hoặc `502/503/504`, client **tự động chờ (Exponential Backoff + Jitter) và retry** tối đa 3 lần (tổng thời gian chờ tối đa 45s).

---

## 7. Cẩm nang Debug & Các lỗi người mới hay gặp (Troubleshooting)

### 4 lệnh Debug "thần thánh" của Playwright
```bash
# 1. UI Mode (KHUYÊN DÙNG NHẤT cho người mới): Xem live từng bước, time-travel, DOM snapshot
npm run test:ui:dev

# 2. Chạy hiện trình duyệt thật (--headed) cho 1 file cụ thể
ENV=dev npx playwright test tests/ui/sales/as100.ui.spec.js --headed

# 3. Chạy chế độ từng bước với Playwright Inspector (--debug)
ENV=dev npx playwright test tests/ui/sales/as100.ui.spec.js --debug

# 4. Mở báo cáo HTML Report & xem Trace của lần chạy gần nhất
npm run report
```

### 5 lỗi người mới hay gặp nhất & cách tự sửa
| Triệu chứng lỗi | Nguyên nhân phổ biến | Cách khắc phục |
| :--- | :--- | :--- |
| `Thiếu "API_BASE_URL" trong file .env.dev` | Chưa tạo file `.env.dev` | Chạy `cp .env.example .env.dev` và điền URL + tài khoản |
| `Error: strict mode violation: locator(...) resolved to 3 elements` | Selector khớp nhiều hơn 1 phần tử trên trang | Dùng selector cụ thể hơn (theo `role`/`name`) hoặc thêm `.first()` nếu cố ý lấy phần tử đầu |
| `Test timeout of 30000ms exceeded` | Chờ element không tồn tại, sai selector, hoặc trang chưa load xong | Mở `npm run test:ui:dev` xem bước nào bị treo, kiểm tra lại locator trong `test-data/` |
| `401 Unauthorized` liên tục | Token cache bị cũ hoặc sai mật khẩu trong `.env.dev` | Xóa `tests/auth/*.json` rồi chạy lại để tạo session mới |
| Test pass nhưng thực tế chưa chạy assertion | Quên từ khóa **`await`** trước `expect(...)` hoặc `page.click(...)` | Luôn kiểm tra mọi hàm Playwright bất đồng bộ đều có `await` |

---

## 8. Bài tập thực hành: Tự thêm màn hình mới

Hãy thử tự tay thêm một màn hình giả định `XX100` (thuộc cụm `sales`) theo đúng 5 bước chuẩn:
1. Thêm `ENDPOINTS.XX100` vào `src/config/endpoint.js`.
2. Tạo `src/test-data/sales/xx100Data.js` và export trong `src/test-data/index.js`. Nếu có trên Sidebar → thêm 1 dòng vào `src/test-data/common/menuData.js`.
3. Tạo `src/pages/sales/XX100Page.js` (nhúng `DataTableComponent`, `PaginationComponent`...) và `src/api/sales/XX100API.js`.
4. Tạo 3 file spec: `tests/api/sales/xx100.api.spec.js`, `tests/ui/sales/xx100.ui.spec.js`, `tests/e2e/sales/xx100.e2e.spec.js`.
5. Chạy kiểm tra:
   ```bash
   ENV=dev npx playwright test tests/**/xx100.*.spec.js --list
   ENV=dev npx playwright test tests/**/xx100.*.spec.js --headed
   ```

---

## 9. Từ điển thuật ngữ Automation cho người mới

- **POM (Page Object Model)**: Mô hình đóng gói 1 màn hình thành 1 class JS chứa locator và hành động, giúp tách biệt UI với logic test.
- **Component Object Model**: Tách các mảnh UI lặp lại nhiều trang (Sidebar, Table, Modal...) thành class riêng để tái sử dụng.
- **Fixture**: Cơ chế của Playwright tự động khởi tạo và dọn dẹp tài nguyên (`page`, `authenticatedRequest`, `db`...) trước và sau mỗi test.
- **StorageState**: File JSON lưu cookie & `localStorage` của trình duyệt sau khi đăng nhập để tái sử dụng.
- **DDT (Data-Driven Testing)**: Tách dữ liệu kiểm thử ra mảng/CSV và dùng vòng lặp chạy 1 khung test cho nhiều bộ dữ liệu.
- **Flaky Test**: Bài test không ổn định (lúc Pass, lúc Fail dù code không đổi) — thường do dùng `waitForTimeout` hoặc xung đột dữ liệu.
- **Barrel File (`index.js`)**: File trung gian gom export từ nhiều file con trong cùng thư mục để import gọn 1 dòng.
- **Magic Index / Magic Number**: Các con số gán cứng không rõ nghĩa như `.nth(4)` hay `toBe(200)` — cần thay bằng `columns.streamerCount` và `HTTP_STATUS_CODE.OK`.
