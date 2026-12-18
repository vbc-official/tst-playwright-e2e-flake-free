#!/usr/bin/env bash
set -euo pipefail

SKILL_ID="103"
SKILL_SLUG="tst-playwright-e2e-flake-free"
REPO_URL="https://github.com/vbc-official/tst-playwright-e2e-flake-free.git"
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

show_help() {
  cat <<EOF
Usage: bash scripts/quickstart.sh [--info | --inputs | --checklist | --template FILE | --validate FILE | --install DIR]
Skill: [${SKILL_ID}] ${SKILL_SLUG}
EOF
}

show_info() {
  printf 'Skill ID: %s\n' "${SKILL_ID}"
  printf 'Slug:     %s\n' "${SKILL_SLUG}"
  printf 'Repo:     %s\n' "${REPO_URL}"
}

show_inputs() {
  printf 'Required inputs for %s:\n' "${SKILL_SLUG}"
  printf '  - %s: %s\n' "User Journey" "Step-by-step flow, expected UI states, and backend side effects to verify."
  printf '  - %s: %s\n' "Base URL and Env" "Target local dev server or staging URL, ports, and startup command (`webServer`)."
  printf '  - %s: %s\n' "Auth Strategy" "How test users authenticate (API login + `storageState` vs UI login flow)."
  printf '  - %s: %s\n' "Test Data Strategy" "How unique entities are seeded and cleaned up per test worker."
}

show_checklist() {
  printf 'Verification checklist for %s:\n' "${SKILL_SLUG}"
  printf '%s\n' "1. [ ] Playwright spec using user-facing locators and web-first assertions."
  printf '%s\n' "2. [ ] Zero `page.waitForTimeout` calls in the test suite."
  printf '%s\n' "3. [ ] Configured trace/screenshot capture on retry in `playwright.config.ts`."
  printf '%s\n' "4. [ ] Verified pass across `--repeat-each=5` with parallel workers."
}

MODE="${1:---info}"
case "${MODE}" in
  --help|-h) show_help ;;
  --info) show_info ;;
  --inputs) show_inputs ;;
  --checklist) show_checklist ;;
  --template)
    OUT_FILE="${2:-input-template.json}"
    if command -v python >/dev/null 2>&1; then python "${SCRIPT_DIR}/run_skill.py" --template "${OUT_FILE}"; else node "${SCRIPT_DIR}/validate_skill.js" --template "${OUT_FILE}"; fi
    ;;
  --validate)
    IN_FILE="${2:?Missing input JSON file path}"
    if command -v python >/dev/null 2>&1; then python "${SCRIPT_DIR}/run_skill.py" --validate "${IN_FILE}"; else node "${SCRIPT_DIR}/validate_skill.js" --validate "${IN_FILE}"; fi
    ;;
  --install)
    TARGET_DIR="${2:-.agents/skills/${SKILL_SLUG}}"
    git clone "${REPO_URL}" "${TARGET_DIR}"
    ;;
  *)
    show_help
    exit 1
    ;;
esac
