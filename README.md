# Flake-Free End-to-End Browser Testing with Playwright (Kiểm thử E2E trình duyệt không lỗi ngẫu nhiên với Playwright)

> **Category / Danh mục:** Testing, Debugging & Quality | **Repository:** `vbc-official/tst-playwright-e2e-flake-free` | **License:** MIT

- **EN:** Builds reliable, flake-free Playwright end-to-end browser tests using web-first assertions, user-facing locators, isolated browser contexts, and trace-based failure diagnostics.
- **VI:** **Kiểm thử E2E trình duyệt không lỗi ngẫu nhiên với Playwright** - Xây dựng bài test E2E Playwright đáng tin cậy nhờ web-first assertions, locator hướng người dùng, browser context cô lập và chẩn đoán lỗi qua trace.

---

## 1. Overview & Core Capabilities / Tổng quan & Chức năng

This bilingual SEO skill equips AI agents and practitioners with a complete, repeatable execution workflow for **Flake-Free End-to-End Browser Testing with Playwright** (**Kiểm thử E2E trình duyệt không lỗi ngẫu nhiên với Playwright**):
1. **Input Schema Enforcement / Kiểm tra đầu vào:** Validates 4 required input fields before execution begins.
2. **Structured 5-Step Workflow / Quy trình 5 bước chuẩn:** Guides execution from discovery and standards checks through final deliverable generation.
3. **Guardrails & Quality Gate / Kiểm soát chất lượng:** Enforces domain rules, highlights common failure modes, and provides a 4-item verification checklist.

## 2. When to Use & Sample Prompts / Khi nào sử dụng & Câu lệnh mẫu

- Validating critical user journeys (auth, checkout, CRUD flows, navigation) in a real browser.
- Fixing existing Playwright tests that intermittently fail in CI due to timing or selector fragility.
- Setting up Playwright Page Object Models, auth state reuse, and trace artifacts.

**Sample Prompts (EN / VI):**
- *"Use `tst-playwright-e2e-flake-free` to execute Flake-Free End-to-End Browser Testing with Playwright for my current project."*
- *"Áp dụng skill `tst-playwright-e2e-flake-free` (Kiểm thử E2E trình duyệt không lỗi ngẫu nhiên với Playwright) cho dự án hiện tại và xuất checklist nghiệm thu."*
- *"Generate the required input template and verification checklist for Flake-Free End-to-End Browser Testing with Playwright."*

## 3. Core Principles & Standards / Nguyên tắc & Tiêu chuẩn

- Use user-facing locators (`getByRole`, `getByLabel`, `getByTestId`) instead of brittle CSS/XPath chains.
- Rely exclusively on Playwright auto-waiting and web-first assertions (`await expect(locator).toBeVisible()`); never use `waitForTimeout`.
- Isolate every test in its own `BrowserContext` with independent test data so parallel workers never collide.
- Capture traces, screenshots, and video on first retry (`trace: 'on-first-retry'`) for instant CI debugging.

## 4. Required Inputs / Dữ liệu đầu vào

| Input Field | Requirement & Format |
| :--- | :--- |
| **User Journey** | Step-by-step flow, expected UI states, and backend side effects to verify. |
| **Base URL and Env** | Target local dev server or staging URL, ports, and startup command (`webServer`). |
| **Auth Strategy** | How test users authenticate (API login + `storageState` vs UI login flow). |
| **Test Data Strategy** | How unique entities are seeded and cleaned up per test worker. |

**Sample JSON Payload (`input.json`):**
```json
{
  "User Journey": "<Step-by-step flow, expected UI states, and backe>",
  "Base URL and Env": "<Target local dev server or staging URL, ports, a>",
  "Auth Strategy": "<How test users authenticate (API login + `storag>",
  "Test Data Strategy": "<How unique entities are seeded and cleaned up pe>"
}
```

## 5. Step-by-Step Workflow / Quy trình thực hiện từng bước

### Step 1: Configure Isolation and Diagnostics
  - Configure `playwright.config.ts` with `fullyParallel: true`, `retries: process.env.CI ? 2 : 0`, and `trace: 'on-first-retry'`.
  - Set up `webServer` health checks so tests only start once the app is ready to accept traffic.

### Step 2: Author Resilient Locators and Page Helpers
  - Prefer `page.getByRole('button', { name: '...' })`, `getByLabel`, and `getByText` over `.class` or `div > span` selectors.
  - Add explicit `data-testid` attributes only where accessible roles or labels are ambiguous.

### Step 3: Seed State via API and Authenticate Once
  - Authenticate via API or setup project and persist `storageState` for tests that do not test the login UI itself.
  - Generate unique per-test identifiers (e.g., `crypto.randomUUID()`) for created records to avoid parallel collisions.

### Step 4: Replace Imperative Waits with Web-First Assertions
  - Replace `waitForTimeout` and manual `isVisible()` checks with `await expect(locator).toBeVisible()` or `toHaveText()`.
  - Wait on specific network responses (`page.waitForResponse`) when verifying async mutations before asserting UI updates.

### Step 5: Stress-Test Against Flakiness
  - Run the new spec with `--repeat-each=10 --workers=4` locally to expose race conditions before merging.
  - Inspect Playwright Trace Viewer on any failure to verify DOM state, network requests, and console errors.

## 6. Rules, Formulas & Guardrails / Quy tắc & Định mức kiểm soát

- Zero `waitForTimeout` Rule: Arbitrary sleeps are forbidden; always await a DOM state or network response.
- Locator Priority: `getByRole` > `getByLabel` > `getByPlaceholder` > `getByText` > `getByTestId` > CSS.
- Worker Isolation: Tests must pass in any order and with `--workers=1` or `--workers=4`.

## 7. Common Pitfalls & Verification Checklist / Lỗi thường gặp & Checklist nghiệm thu

### Common Pitfalls to Avoid
- [!] Checking `expect(await locator.isVisible()).toBe(true)` which evaluates immediately without auto-waiting.
- [!] Sharing a single mutable test user or database row across parallel test files.
- [!] Mocking away the entire backend in E2E tests, turning them into redundant frontend-only tests.

### Verification Checklist
- [ ] Playwright spec using user-facing locators and web-first assertions.
- [ ] Zero `page.waitForTimeout` calls in the test suite.
- [ ] Configured trace/screenshot capture on retry in `playwright.config.ts`.
- [ ] Verified pass across `--repeat-each=5` with parallel workers.

## 8. Installation & Repository Layout / Hướng dẫn Cài đặt & Cấu trúc Kho

### Quick Install / Cài đặt nhanh
```bash
git clone https://github.com/vbc-official/tst-playwright-e2e-flake-free.git
```

- **Antigravity Plugin:** Copy this repository into `%USERPROFILE%\.gemini\config\plugins\tst-playwright-e2e-flake-free` (Windows) or `~/.gemini/config/plugins/tst-playwright-e2e-flake-free` (macOS/Linux).
- **Standalone Skill (Antigravity / Claude Code / Codex / Cursor / Gemini CLI):** Copy `skills/tst-playwright-e2e-flake-free/` into `.agents/skills/tst-playwright-e2e-flake-free` or `.claude/skills/tst-playwright-e2e-flake-free`.

### Repository Layout / Cấu trúc tệp
```text
tst-playwright-e2e-flake-free/
├── SKILL.md                              # Bilingual EN/VI agent instruction specification
├── skills/tst-playwright-e2e-flake-free/SKILL.md         # Plugin-compatible skill path
├── plugin.json                           # Antigravity plugin manifest
├── README.md                             # Bilingual EN/VI user & SEO guide
└── assets/icon.svg
```

## License / Giấy phép

MIT License - Copyright (c) 2026 Vietnam Enterprise Community Development Co., Ltd. (VBC).
