import fs from "node:fs";
import path from "node:path";

export interface SkillInputSpec {
  field: string;
  detail: string;
}

export interface WorkflowStepSpec {
  stepTitle: string;
  actions: string[];
}

export interface SkillSpecification {
  id: string;
  slug: string;
  title: string;
  description: string;
  category: string;
  language: string;
  inputsRequired: SkillInputSpec[];
  workflowSteps: WorkflowStepSpec[];
  rules: string[];
  pitfalls: string[];
  checklist: string[];
}

export interface ValidationSummary {
  slug: string;
  ready: boolean;
  readinessPercent: number;
  presentFields: string[];
  missingFields: string[];
}

export const SKILL_SPEC: SkillSpecification = {
  "id": "103",
  "slug": "tst-playwright-e2e-flake-free",
  "title": "Flake-Free End-to-End Browser Testing with Playwright",
  "description": "Builds reliable, flake-free Playwright end-to-end browser tests using web-first assertions, user-facing locators, isolated browser contexts, and trace-based failure diagnostics.",
  "category": "Testing, Debugging & Quality",
  "language": "en",
  "nd30Compliant": false,
  "inputsRequired": [
    {
      "field": "User Journey",
      "detail": "Step-by-step flow, expected UI states, and backend side effects to verify."
    },
    {
      "field": "Base URL and Env",
      "detail": "Target local dev server or staging URL, ports, and startup command (`webServer`)."
    },
    {
      "field": "Auth Strategy",
      "detail": "How test users authenticate (API login + `storageState` vs UI login flow)."
    },
    {
      "field": "Test Data Strategy",
      "detail": "How unique entities are seeded and cleaned up per test worker."
    }
  ],
  "workflowSteps": [
    {
      "stepTitle": "Configure Isolation and Diagnostics",
      "actions": [
        "Configure `playwright.config.ts` with `fullyParallel: true`, `retries: process.env.CI ? 2 : 0`, and `trace: 'on-first-retry'`.",
        "Set up `webServer` health checks so tests only start once the app is ready to accept traffic."
      ]
    },
    {
      "stepTitle": "Author Resilient Locators and Page Helpers",
      "actions": [
        "Prefer `page.getByRole('button', { name: '...' })`, `getByLabel`, and `getByText` over `.class` or `div > span` selectors.",
        "Add explicit `data-testid` attributes only where accessible roles or labels are ambiguous."
      ]
    },
    {
      "stepTitle": "Seed State via API and Authenticate Once",
      "actions": [
        "Authenticate via API or setup project and persist `storageState` for tests that do not test the login UI itself.",
        "Generate unique per-test identifiers (e.g., `crypto.randomUUID()`) for created records to avoid parallel collisions."
      ]
    },
    {
      "stepTitle": "Replace Imperative Waits with Web-First Assertions",
      "actions": [
        "Replace `waitForTimeout` and manual `isVisible()` checks with `await expect(locator).toBeVisible()` or `toHaveText()`.",
        "Wait on specific network responses (`page.waitForResponse`) when verifying async mutations before asserting UI updates."
      ]
    },
    {
      "stepTitle": "Stress-Test Against Flakiness",
      "actions": [
        "Run the new spec with `--repeat-each=10 --workers=4` locally to expose race conditions before merging.",
        "Inspect Playwright Trace Viewer on any failure to verify DOM state, network requests, and console errors."
      ]
    }
  ],
  "rules": [
    "Zero `waitForTimeout` Rule: Arbitrary sleeps are forbidden; always await a DOM state or network response.",
    "Locator Priority: `getByRole` > `getByLabel` > `getByPlaceholder` > `getByText` > `getByTestId` > CSS.",
    "Worker Isolation: Tests must pass in any order and with `--workers=1` or `--workers=4`."
  ],
  "pitfalls": [
    "Checking `expect(await locator.isVisible()).toBe(true)` which evaluates immediately without auto-waiting.",
    "Sharing a single mutable test user or database row across parallel test files.",
    "Mocking away the entire backend in E2E tests, turning them into redundant frontend-only tests."
  ],
  "checklist": [
    "Playwright spec using user-facing locators and web-first assertions.",
    "Zero `page.waitForTimeout` calls in the test suite.",
    "Configured trace/screenshot capture on retry in `playwright.config.ts`.",
    "Verified pass across `--repeat-each=5` with parallel workers."
  ]
};

export function createInputTemplate(): Record<string, string> {
  const template: Record<string, string> = {};
  for (const item of SKILL_SPEC.inputsRequired) {
    template[item.field] = "";
  }
  return template;
}

export function validateSkillInput(payload: Record<string, unknown>): ValidationSummary {
  const presentFields: string[] = [];
  const missingFields: string[] = [];
  for (const item of SKILL_SPEC.inputsRequired) {
    const raw = payload[item.field];
    const hasValue = raw !== undefined && raw !== null && String(raw).trim().length > 0;
    if (hasValue) presentFields.push(item.field);
    else missingFields.push(item.field);
  }
  const total = SKILL_SPEC.inputsRequired.length;
  const readinessPercent = total > 0 ? Math.round((presentFields.length / total) * 1000) / 10 : 100;
  return { slug: SKILL_SPEC.slug, ready: missingFields.length === 0, readinessPercent, presentFields, missingFields };
}

function runCli(): void {
  const args = process.argv.slice(2);
  if (args.includes("--checklist")) {
    console.log(SKILL_SPEC.checklist.map((item, idx) => `${idx + 1}. [ ] ${item}`).join("\n"));
    return;
  }
  const tplIdx = args.indexOf("--template");
  if (tplIdx !== -1 && args[tplIdx + 1]) {
    const outPath = path.resolve(args[tplIdx + 1]);
    fs.writeFileSync(outPath, JSON.stringify(createInputTemplate(), null, 2) + "\n", "utf8");
    console.log("Wrote template:", outPath);
    return;
  }
  const valIdx = args.indexOf("--validate");
  if (valIdx !== -1 && args[valIdx + 1]) {
    const parsed = JSON.parse(fs.readFileSync(path.resolve(args[valIdx + 1]), "utf8")) as Record<string, unknown>;
    const result = validateSkillInput(parsed);
    console.log(JSON.stringify(result, null, 2));
    if (!result.ready) process.exitCode = 2;
    return;
  }
  console.log(JSON.stringify({
    id: SKILL_SPEC.id,
    slug: SKILL_SPEC.slug,
    title: SKILL_SPEC.title,
    category: SKILL_SPEC.category,
    inputs: SKILL_SPEC.inputsRequired.map((x) => x.field),
  }, null, 2));
}

if (process.argv[1] && process.argv[1].endsWith("skill_runner.ts")) {
  runCli();
}
