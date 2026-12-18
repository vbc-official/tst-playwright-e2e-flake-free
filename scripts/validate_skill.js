#!/usr/bin/env node
"use strict";

const fs = require("fs");
const path = require("path");

const SKILL_SPEC = {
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

function buildTemplate() {
  const tpl = {};
  for (const item of SKILL_SPEC.inputsRequired) {
    tpl[item.field] = "";
  }
  return tpl;
}

function validateInput(payload) {
  const present = [];
  const missing = [];
  for (const item of SKILL_SPEC.inputsRequired) {
    const val = payload[item.field];
    if (val === undefined || val === null || String(val).trim() === "") missing.push(item.field);
    else present.push(item.field);
  }
  const total = SKILL_SPEC.inputsRequired.length;
  const score = total > 0 ? Math.round((present.length / total) * 1000) / 10 : 100;
  return { slug: SKILL_SPEC.slug, ready: missing.length === 0, readinessPercent: score, presentFields: present, missingFields: missing };
}

function renderFullPlaybook(payload) {
  const val = validateInput(payload || {});
  const out = [
    `# Playbook: [${SKILL_SPEC.id}] ${SKILL_SPEC.title}`,
    `Ready: ${val.ready} (${val.readinessPercent}%)`,
    "",
    "## Steps",
  ];
  SKILL_SPEC.workflowSteps.forEach((s, i) => {
    out.push(`${i + 1}. ${s.stepTitle}`);
    s.actions.forEach((a) => out.push(`   - ${a}`));
  });
  out.push("", "## Rules");
  SKILL_SPEC.rules.forEach((r) => out.push(`- ${r}`));
  return out.join("\n");
}

function main() {
  const args = process.argv.slice(2);
  const tplIdx = args.indexOf("--template");
  if (tplIdx !== -1 && args[tplIdx + 1]) {
    const target = path.resolve(args[tplIdx + 1]);
    fs.writeFileSync(target, JSON.stringify(buildTemplate(), null, 2) + "\n", "utf8");
    console.log("Created template:", target);
    return;
  }
  const valIdx = args.indexOf("--validate");
  if (valIdx !== -1 && args[valIdx + 1]) {
    const result = validateInput(JSON.parse(fs.readFileSync(path.resolve(args[valIdx + 1]), "utf8")));
    console.log(JSON.stringify(result, null, 2));
    if (!result.ready) process.exitCode = 2;
    return;
  }
  if (args.includes("--checklist")) {
    SKILL_SPEC.checklist.forEach((item, i) => console.log(`${i + 1}. [ ] ${item}`));
    return;
  }
  console.log(JSON.stringify({
    id: SKILL_SPEC.id,
    slug: SKILL_SPEC.slug,
    title: SKILL_SPEC.title,
    category: SKILL_SPEC.category,
    requiredFields: SKILL_SPEC.inputsRequired.map((x) => x.field),
  }, null, 2));
}

if (require.main === module) {
  main();
}

module.exports = { SKILL_SPEC, buildTemplate, validateInput };
