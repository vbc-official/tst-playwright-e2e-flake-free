#!/usr/bin/env python3
"""Python runner and input validator for tst-playwright-e2e-flake-free."""

import argparse
import json
import sys
from pathlib import Path
from typing import Any, Dict, List

SKILL_SPEC: Dict[str, Any] = json.loads(r"""{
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
}""")


def build_template() -> Dict[str, str]:
    """Create starter JSON keyed by every required field."""
    return {item["field"]: "" for item in SKILL_SPEC["inputsRequired"]}


def validate_payload(payload: Dict[str, Any]) -> Dict[str, Any]:
    """Validate input JSON against required fields."""
    missing: List[str] = []
    present: List[str] = []
    for item in SKILL_SPEC["inputsRequired"]:
        field = item["field"]
        val = payload.get(field)
        if val is None or (isinstance(val, str) and not val.strip()):
            missing.append(field)
        else:
            present.append(field)
    total = len(SKILL_SPEC["inputsRequired"])
    score = round((len(present) / total) * 100, 1) if total else 100.0
    return {
        "skill": SKILL_SPEC["slug"],
        "ready": len(missing) == 0,
        "readinessPercent": score,
        "presentFields": present,
        "missingFields": missing,
    }


def render_runbook(payload: Dict[str, Any]) -> str:
    """Render structured Markdown runbook from supplied inputs."""
    lines = [
        f"# Runbook: [{SKILL_SPEC['id']}] {SKILL_SPEC['title']}",
        f"- Category: {SKILL_SPEC['category']}",
        "",
        "## Provided Inputs",
    ]
    for item in SKILL_SPEC["inputsRequired"]:
        field = item["field"]
        lines.append(f"- **{field}**: {payload.get(field, '<missing>')}")
    lines.append("")
    lines.append("## Workflow Steps")
    for idx, step in enumerate(SKILL_SPEC["workflowSteps"], start=1):
        lines.append(f"{idx}. **{step['stepTitle']}**")
        for act in step["actions"]:
            lines.append(f"   - {act}")
    lines.append("")
    lines.append("## Checklist")
    for chk in SKILL_SPEC["checklist"]:
        lines.append(f"- [ ] {chk}")
    return "\n".join(lines)


def main() -> int:
    parser = argparse.ArgumentParser(description=f"Runner for {SKILL_SPEC['slug']}")
    parser.add_argument("--info", action="store_true")
    parser.add_argument("--checklist", action="store_true")
    parser.add_argument("--template", metavar="FILE")
    parser.add_argument("--validate", metavar="FILE")
    parser.add_argument("--runbook", metavar="FILE")
    args = parser.parse_args()

    if args.template:
        out_path = Path(args.template)
        out_path.write_text(json.dumps(build_template(), indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
        print(f"Wrote starter input template to {out_path}")
        return 0
    if args.validate:
        data = json.loads(Path(args.validate).read_text(encoding="utf-8"))
        report = validate_payload(data)
        print(json.dumps(report, indent=2, ensure_ascii=False))
        return 0 if report["ready"] else 2
    if args.runbook:
        data = json.loads(Path(args.runbook).read_text(encoding="utf-8"))
        print(render_runbook(data))
        return 0
    if args.checklist:
        for idx, chk in enumerate(SKILL_SPEC["checklist"], start=1):
            print(f"{idx}. [ ] {chk}")
        return 0

    print(json.dumps({
        "id": SKILL_SPEC["id"],
        "slug": SKILL_SPEC["slug"],
        "title": SKILL_SPEC["title"],
        "category": SKILL_SPEC["category"],
        "requiredInputCount": len(SKILL_SPEC["inputsRequired"]),
        "workflowStepCount": len(SKILL_SPEC["workflowSteps"]),
    }, indent=2, ensure_ascii=False))
    return 0


if __name__ == "__main__":
    sys.exit(main())
