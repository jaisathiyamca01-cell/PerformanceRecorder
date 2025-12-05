/**
 * How to record new User Flows:
 * 
 * 1. Run the Playwright Codegen command:
 *    npx playwright codegen <url>
 * 
 * 2. Perform the actions you want to test in the browser window that opens.
 * 
 * 3. Copy the generated code (clicks, fills, etc.) from the Playwright Inspector window.
 * 
 * 4. Paste the code into the "User Flow" test section in `tests/performance.spec.ts`.
 *    (Inside the `test('Audit User Flow: Interaction', ...)` block)
 * 
 * 5. Add `await page.waitForLoadState('networkidle');` after navigation interactions to ensure stability before the audit.
 */
