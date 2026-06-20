# Testing Pyramid Shopping Cart Application

This repository contains a React-TypeScript shopping cart application build with Vite. It features a complete test suite spanning all three layers of the Testing Pyramid: **Unit**, **Integration**, and **End-to-End (E2E)**.

## How to Run the Project

### Local Development
1. Install dependencies:
   ```bash
   npm install
   ```
2. Start the dev server:
   ```bash
   npm run dev
   ```

### Run Tests
- **Unit Tests**:
  ```bash
  npx vitest run --dir tests/unit/
  ```
- **Integration Tests**:
  ```bash
  npx vitest run --dir tests/integration/
  ```
- **E2E Tests**:
  ```bash
  npx playwright test
  ```
- **Coverage Report**:
  ```bash
  npx vitest run --coverage
  ```

### Docker
1. Start the application in a production-ready container:
   ```bash
   docker-compose up --build
   ```
2. Verify the application is healthy:
   ```bash
   docker-compose ps
   ```
   The application will be served at `http://localhost:3000`.

---

## Experiment Results and Benchmarking

### 1. Defect Detection Experiment

We deliberately injected 5 different bugs into the application and ran the entire test suite to observe which layers caught which issues.

| Bug Description | Caught by Unit? | Caught by Integration? | Caught by E2E? |
| :--- | :--- | :--- | :--- |
| **Logic Bug**: Quantity initialized to 0 instead of 1 when adding items to cart | Yes | Yes | Yes |
| **UI State Bug**: Hardcoded cart count of 0 in the Header component | No | Yes | Yes |
| **API Integration Bug**: A 500ms API latency on discount code application without awaiting it | No | Yes | Yes |
| **CSS/Layout Bug**: Overlay and button z-index overlapping (checkout button unclickable) | No | No | Yes |
| **Browser API Bug**: Persistent local storage key typo ("my-crat" vs "my-cart") | No | Yes | Yes |

### 2. Testing Layers Summary

Here is the final benchmarking summary comparing the cost and effectiveness metrics of each testing layer.

| Metric | Unit (5 tests) | Integration (5 tests) | E2E (5 tests) |
| :--- | :---: | :---: | :---: |
| **Total Execution Time (s)** | 7.75s | 10.61s | 14.42s |
| **Lines of Test Code** | 47 lines | 112 lines | 62 lines |
| **Statement Coverage %** | 12.38% (overall) | 84.07% (overall) | N/A |
| **Bugs Caught (out of 5)** | 1 | 4 | 5 |
| **Flaky Test Rate (%)** | 0% | 0% | 0% |
| **Can Test Page Refresh?** | No | No | Yes |
| **Can Test Browser Rendering?** | No | No | Yes |

---

## CI/CD Strategy Justification

The continuous integration strategy implemented in `.github/workflows/ci.yml` divides the tests into two execution tracks: running the unit and integration tests on every Pull Request (PR) to `main`, and running the E2E tests only upon a merge or push directly to `main`. 

This split is heavily justified by the trade-offs documented in our experiments. Unit and integration tests run fast (taking ~7.7s and ~10.6s respectively), require minimal external setup, and collectively catch 4 out of the 5 injected bugs (including state, logic, and async integration issues). Running these tests on PRs gives developers near-instant feedback during the active review cycle without slowing down the team's velocity or clogging the CI runners.

In contrast, Playwright E2E tests provide the ultimate safety net, catching 100% of the defects—including tricky visual layout and z-index issues that unit or jsdom-based integration tests cannot detect. However, they are slower (~14.4s in isolation, and significantly longer on remote CI nodes due to browser engine installation and startup times). Reserving E2E tests for the final post-merge push to `main` keeps PR cycles light and fast, while maintaining a robust, automated gatekeeper to prevent regressions from reaching production.
