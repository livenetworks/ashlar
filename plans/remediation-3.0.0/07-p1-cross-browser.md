# Phase 7 — Cross-Browser Compatibility Review

- **Priority** P2
- **Type** Testing and compatibility

## 1. Objective

Review existing Ashlar functionality against the documented browser minimums and investigate concrete compatibility risks using the existing test infrastructure.

## 2. Review scope

- DOM APIs, event handling, MutationObserver behavior, and Custom Elements lifecycle where used.
- Drag and drop, DataTransfer, focus management, and element positioning.
- IndexedDB operations, Fetch, URL handling, and browser security APIs.
- CSS features used by Ashlar components.

## 3. Validation

1. Run the existing automated tests in the current browser environment.
2. Check compatibility data and platform documentation for the reviewed APIs.
3. Reproduce concrete risks and add targeted regression tests for meaningful issues.
4. Use another engine only when a specific finding requires it. A new automation dependency requires a demonstrated need.

## 4. Deliverables

- Compatibility review and verified findings in [REPORT.md](./REPORT.md#phase-7).
- Targeted fixes and regression tests where necessary.
- Test results and remaining limitations in the report.

## 5. Out of scope

- A multi-browser test matrix or mandatory Firefox and WebKit suites.
- Replacing Puppeteer or introducing browser automation infrastructure without a demonstrated need.
- Testing every component independently in every browser.

## 6. Completion criteria

The review covers browser-sensitive functionality, evaluates concrete risks, and records the fix or disposition of each verified issue.
