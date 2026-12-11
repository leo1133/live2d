# Luồng Hoạt Động & Kiến Trúc Hệ Thống (Live2D Automation Framework)

Tài liệu mô tả tổng quan kiến trúc, luồng thực thi kiểm thử (**UI**, **API**, **E2E**), cơ chế xác thực (Auth/Session Cache), tiêm phụ thuộc (Fixtures) và quy trình CI/CD của project **Surreal Dolls (Live2D Admin) Automation**.

---

## 1. Kiến Trúc Tổng Quan (Architecture Flow)

```mermaid
flowchart TB
    subgraph Config["1. Cấu hình & Môi trường"]
        ENV[".env.dev / .env.staging"]
        PW["playwright.config.js"]
        EP["src/config/endpoint.js"]
        ENV --> PW
        EP --> PW
    end

    subgraph Setup["2. Global Auth Setup"]
        AUTH["tests/auth/admin.setup.js"]
        SESS["tests/auth/ui_session_<env>.json"]
        TOK["tests/auth/api_token_<env>.json"]
        AUTH --> SESS
    end

    subgraph Core["3. Framework Core (src/)"]
        FIX["src/fixtures/baseTest.js\n(loginPage, sidebar, authAPI, authenticatedRequest,\nunauthenticatedRequest, db, discovery)"]
        COMP["src/components/\n(SidebarComponent.js)"]
        POM["src/pages/*Page.js\n(Page Object Model)"]
        API["src/api/*API.js\n(API Object Model)"]
        DATA["src/test-data/*Data.js, menuData.js & csv/"]
        UTIL["src/utils/\n(dataDiscovery, db.helper, csvHelper,\ncrudLifecycleManager, helpers)"]
        FIX --> COMP
        FIX --> POM
        FIX --> API
        FIX --> UTIL
        COMP --> DATA
        POM --> DATA
        API --> DATA
    end

    subgraph Suites["4. Test Suites (tests/)"]
        UI["Admin UI Tests\n(tests/ui/*.ui.spec.js)"]
        APIT["API Tests (Parallel)\n(tests/api/*.api.spec.js)"]
        E2E["E2E Tests\n(tests/e2e/*.e2e.spec.js)"]
    end

    subgraph Output["5. Kết quả & Báo cáo"]
        REP["Playwright HTML Report\n(playwright-report/)"]
        TRACE["Trace & Screenshots\n(test-results/)"]
    end

    PW --> AUTH
    SESS --> UI
    SESS --> E2E
    TOK --> APIT
    FIX --> UI
    FIX --> APIT
    FIX --> E2E
    UI --> REP
    APIT --> REP
    E2E --> REP
    UI -.->|on-first-retry| TRACE
    E2E -.->|on-first-retry| TRACE
```

---

## 2. Luồng Thực Thi Playwright Projects

Khi chạy lệnh kiểm thử (ví dụ `npm run test:dev` hoặc `npm run test:stg`), Playwright nạp biến môi trường theo `ENV` và điều phối 4 project theo thứ tự phụ thuộc trong `playwright.config.js`:

```mermaid
flowchart LR
    CMD["NPM Script / CLI\n(ENV=dev | ENV=staging)"] --> LOAD["Load .env.<ENV>\n& Basic Auth"]
    LOAD --> SETUP["Project 0: setup\n(tests/auth/admin.setup.js)"]

    SETUP -->|dependencies| UI["Project 1: Admin UI Tests - Chrome\n(tests/ui/*.ui.spec.js)\nstorageState: ui_session_<env>.json"]
    SETUP -->|dependencies| E2E["Project 3: E2E Tests\n(tests/e2e/*.e2e.spec.js)\nstorageState: ui_session_<env>.json"]
    LOAD -->|Độc lập, fullyParallel: true| API["Project 2: API Tests\n(tests/api/*.api.spec.js)\nBearer Token Auto-Fetch"]

    UI --> REPORT["HTML & List Reporter"]
    API --> REPORT
    E2E --> REPORT
```

- **UI Tests & E2E Tests**: Phụ thuộc (`dependencies`) vào project `setup`, tái sử dụng cookie/session từ `tests/auth/ui_session_<env>.json`.
- **API Tests**: Chạy độc lập với `fullyParallel: true`, tự động quản lý JWT Bearer token thông qua fixture `authenticatedRequest`.

---

## 3. Luồng Xác Thực & Tối Ưu Cache (Auth Flow)

### 3.1. Luồng UI Session (`tests/auth/admin.setup.js`)

```mermaid
flowchart TD
    START(["Bắt đầu Project setup"]) --> CHECK{"ui_session_<env>.json\ntồn tại & < 2 giờ & JWT\ncòn hạn > 5 phút?"}
    CHECK -->|Có| REUSE["Tái sử dụng session\n(Bỏ qua mở browser login)"]
    CHECK -->|Không| LOGIN["Mở AA000Page (/sign-in)\nĐăng nhập bằng ADMIN_EMAIL/PASSWORD"]
    LOGIN --> VERIFY{"Verify login thành công?"}
    VERIFY -->|Lỗi tạm thời| RETRY["Chờ 1s & Retry Login 1 lần"]
    RETRY --> CLEAN
    VERIFY -->|Thành công| CLEAN["Lọc rác localStorage\n(surreal-resource-*, admin_last_activity_at)\n& đồng bộ cookie expires theo JWT exp"]
    CLEAN --> SAVE["Lưu vào tests/auth/ui_session_<env>.json"]
    REUSE --> DONE(["Sẵn sàng cho UI & E2E Tests"])
    SAVE --> DONE
```

### 3.2. Luồng API Token (`getOrFetchToken` trong `src/fixtures/baseTest.js`)

```mermaid
flowchart TD
    REQ(["Fixture authenticatedRequest"]) --> MEM{"inMemoryToken\ncòn hạn (> 15s)?"}
    MEM -->|Có| RET(["Trả về access_token"])
    MEM -->|Không| FILE{"api_token_<env>.json\ncòn hạn?"}
    FILE -->|Có| RET
    FILE -->|Không| UIFB{"ui_session_<env>.json\ncó cookie access_token hợp lệ?"}
    UIFB -->|Có| SAVE1["Đồng bộ sang api_token_<env>.json"] --> RET
    UIFB -->|Không| REF{"Có refresh_token?"}
    REF -->|Có| CALLREF["POST /refresh-token"]
    CALLREF -->|200 OK| SAVE2["Lưu token mới"] --> RET
    CALLREF -->|Thất bại| FULL
    REF -->|Không| FULL["POST /login\n(Retry 429/502/503/504 tối đa 4 lần\nvới Exponential Backoff + Jitter)"]
    FULL -->|200 OK| SAVE3["Lưu atomic vào api_token_<env>.json"] --> RET
    FULL -->|Lỗi| ERR(["Throw Auto-login failed"])
```

- **CustomApiClient**: Mọi request qua `authenticatedRequest`, `unauthenticatedRequest`, `authAPI` đều được bọc tự động retry tối đa 3 lần khi gặp `429 / 502 / 503 / 504`. Khi gặp `401 / 403`, token trong RAM sẽ bị vô hiệu hóa để lấy mới ở lượt sau mà không xóa file cache của các worker song song.

---

## 4. Luồng Dữ Liệu & Tương Tác Trong Test Case

```mermaid
sequenceDiagram
    participant Spec as Test Spec (.spec.js)
    participant Fix as baseTest.js (Fixtures)
    participant Disc as DataDiscovery
    participant POM as Page Object / API Client
    participant App as Live2D Admin (UI / API)
    participant DB as PostgreSQL (db.helper.js)

    Spec->>Fix: Yêu cầu { page, authenticatedRequest, discovery, db }
    opt Cần Target ID động (Detail / Edit)
        Spec->>Disc: getRandomEntity(endpoint)
        Disc->>App: GET list via authenticatedRequest
        App-->>Disc: Trả về danh sách hợp lệ
        Disc-->>Spec: Trả về entity ngẫu nhiên (không hardcode ID)
    end
    Spec->>POM: Thực hiện thao tác UI / gọi API
    POM->>App: Click / Fill / HTTP Request + waitForResponse
    App-->>POM: UI State / JSON Response
    POM-->>Spec: Kết quả thực thi
    opt Đối chiếu Database (E2E)
        Spec->>DB: Query kiểm tra bản ghi (Auto-skip nếu DB tắt)
        DB-->>Spec: Dữ liệu thực tế trong DB
    end
    Spec->>Spec: Expect Assertions (Schema, UI, DB Sync)
```

---

## 5. Phạm Vi Màn Hình Đang Bao Phủ (Screen Coverage)

Mỗi mã màn hình được tổ chức đồng bộ 5 lớp (`Page`, `API`, `Test Data`, `UI Spec`, `API Spec`, `E2E Spec`):

| Nhóm | Mã màn hình | Lớp thành phần |
| :--- | :--- | :--- |
| **Auth** | `AA000` | `AA000Page`, `AA000API`, `aa000Data`, `tests/{ui,api,e2e}/aa000.*.spec.js` |
| **Admin / User & Gacha** | `AD100`, `AD200`, `AD301`, `AD302`, `AD303` | `AD*Page`, `AD*API`, `ad*Data`, `apiAd*Data`, `tests/{ui,api,e2e}/ad*.*.spec.js` |
| **Module AE** | `AE100` | `AE100Page`, `AE100API`, `ae100Data`, `apiAe100Data`, `tests/{ui,api,e2e}/ae100.*.spec.js` |
| **Module AF** | `AF100`, `AF200`, `AF300`, `AF400`, `AF500` | `AF*Page`, `AF*API`, `af*Data`, `apiAf*Data`, `tests/{ui,api,e2e}/af*.*.spec.js` |
| **Module AQ** | `AQ100`, `AQ201` | `AQ*Page`, `AQ*API`, `aq*Data`, `apiAq*Data`, `tests/{ui,api,e2e}/aq*.*.spec.js` |

---

## 6. Luồng CI/CD Pipeline

```mermaid
flowchart LR
    TRIG["Push / Pull Request"] --> PRE["Pre-flight Health Check\n(Ngắt sớm nếu Backend sập)"]
    PRE -->|OK| DETECT["Detect PR Tests\n(scripts/detect-pr-tests.js)"]
    DETECT --> RUN["Chạy Playwright Test Suite\n(retries: 2 trên CI)"]
    RUN --> ART["Xuất HTML Report\n& Trace Artifacts"]
    ART --> PUB["Deploy Report lên GitHub Pages\n(GitHub Actions) / Lưu Build (Jenkins)"]
```

---

## 7. Luồng Thêm Màn Hình / Cụm Tính Năng Mới (Onboarding Flow)

Khi phát triển thêm màn hình mới (ví dụ `XX100`), thực hiện tuần tự 5 bước chuẩn sau:

```mermaid
flowchart LR
    B1["1. Config & Data\nendpoint.js\nxx100Data.js\nmenuData.js"] --> B2["2. Object Models\nXX100Page.js\nXX100API.js"]
    B2 --> B3["3. Test Specs (3 tầng)\nxx100.api.spec.js\nxx100.ui.spec.js\nxx100.e2e.spec.js"]
    B3 --> B4["4. NPM Scripts\npackage.json"]
    B4 --> B5["5. Run & Verify\nnpm run test:xx100\n& HTML Report"]
```

1. **Config & Data**: Thêm endpoint vào `src/config/endpoint.js`; tạo `src/test-data/xx100Data.js` (và `apiXx100Data.js` nếu có) rồi export tại `src/test-data/index.js`. Nếu màn hình nằm trên Sidebar, **chỉ cần thêm 1 mục vào `MENU_ITEMS` trong `src/test-data/menuData.js`** (không cần sửa `SidebarComponent.js`).
2. **Object Models**: Tạo `src/pages/XX100Page.js` (UI) và/hoặc `src/api/XX100API.js` (API). Tuân thủ Zero Raw Selectors và không viết `expect()` trong Page/Component.
3. **Test Specs**: Tạo kịch bản tương ứng tại `tests/api/`, `tests/ui/`, `tests/e2e/` (import từ `src/fixtures/baseTest.js` để dùng sẵn `sidebar`, `authenticatedRequest`, `discovery`, `db`).
4. **NPM Scripts**: Thêm shortcut chạy nhanh vào `package.json` (`test:xx100`, `:ui`, `:api`, `:e2e`).
5. **Run & Verify**: Chạy `npm run test:xx100`, kiểm tra báo cáo `npm run report` trước khi mở PR.
