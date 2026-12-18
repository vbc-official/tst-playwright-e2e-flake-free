---
name: tst-playwright-e2e-flake-free
description: >-
  Use when: Validating critical user journeys (auth, checkout, CRUD flows, navigation) in a real browser. Builds reliable, flake-free Playwright end-to-end browser tests using web-first assertions, user-facing locators, isolated browser contexts, and trace-based failure diagnostics. Produces: Playwright spec using user-facing locators and web-first assertions. | Kích hoạt khi cần: Kiểm thử E2E trình duyệt không lỗi ngẫu nhiên với Playwright - Xây dựng bài test E2E Playwright đáng tin cậy nhờ web-first assertions, locator hướng người dùng, browser context cô lập và chẩn đoán lỗi qua trace..
---

# Flake-Free End-to-End Browser Testing with Playwright (Kiểm thử E2E trình duyệt không lỗi ngẫu nhiên với Playwright)

> **Language Rule / Quy tắc ngôn ngữ:** Respond in the user's language (English or Vietnamese) or bilingually when requested.
> **Category / Danh mục:** Testing, Debugging & Quality | **Repository:** `vbc-official/tst-playwright-e2e-flake-free`
> **VI Summary:** Xây dựng bài test E2E Playwright đáng tin cậy nhờ web-first assertions, locator hướng người dùng, browser context cô lập và chẩn đoán lỗi qua trace.

## 1. When to Use / Khi nào kích hoạt
- Validating critical user journeys (auth, checkout, CRUD flows, navigation) in a real browser.
- Fixing existing Playwright tests that intermittently fail in CI due to timing or selector fragility.
- Setting up Playwright Page Object Models, auth state reuse, and trace artifacts.

## 2. Core Principles & Standards / Nguyên tắc & Tiêu chuẩn
- Use user-facing locators (`getByRole`, `getByLabel`, `getByTestId`) instead of brittle CSS/XPath chains.
- Rely exclusively on Playwright auto-waiting and web-first assertions (`await expect(locator).toBeVisible()`); never use `waitForTimeout`.
- Isolate every test in its own `BrowserContext` with independent test data so parallel workers never collide.
- Capture traces, screenshots, and video on first retry (`trace: 'on-first-retry'`) for instant CI debugging.

## 3. Required Inputs / Dữ liệu đầu vào
| Input Field | Requirement & Format |
| :--- | :--- |
| **User Journey** | Step-by-step flow, expected UI states, and backend side effects to verify. |
| **Base URL and Env** | Target local dev server or staging URL, ports, and startup command (`webServer`). |
| **Auth Strategy** | How test users authenticate (API login + `storageState` vs UI login flow). |
| **Test Data Strategy** | How unique entities are seeded and cleaned up per test worker. |

## 4. Step-by-Step Workflow / Quy trình thực hiện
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

## 5. Rules, Formulas & Guardrails / Quy tắc kiểm soát
- Zero `waitForTimeout` Rule: Arbitrary sleeps are forbidden; always await a DOM state or network response.
- Locator Priority: `getByRole` > `getByLabel` > `getByPlaceholder` > `getByText` > `getByTestId` > CSS.
- Worker Isolation: Tests must pass in any order and with `--workers=1` or `--workers=4`.

## 6. Common Pitfalls & Verification Checklist / Lỗi thường gặp & Checklist nghiệm thu
### Common Pitfalls to Avoid
- [!] Checking `expect(await locator.isVisible()).toBe(true)` which evaluates immediately without auto-waiting.
- [!] Sharing a single mutable test user or database row across parallel test files.
- [!] Mocking away the entire backend in E2E tests, turning them into redundant frontend-only tests.

### Verification Checklist
- [ ] Playwright spec using user-facing locators and web-first assertions.
- [ ] Zero `page.waitForTimeout` calls in the test suite.
- [ ] Configured trace/screenshot capture on retry in `playwright.config.ts`.
- [ ] Verified pass across `--repeat-each=5` with parallel workers.
