import { ScriptGeneratorService } from './script-generator.service';

describe('ScriptGeneratorService', () => {
    let service: ScriptGeneratorService;

    beforeEach(() => {
        service = new ScriptGeneratorService();
    });

    it('should generate a script with initial navigation, events, and lighthouse audits', () => {
        const events = [
            { type: 'navigation', url: 'https://example.com/login', timestamp: 100 },
            { type: 'input', selector: '#username', value: 'admin', timestamp: 200 },
            { type: 'select', selector: '#country', value: 'US', timestamp: 250 },
            { type: 'check', selector: '#terms', timestamp: 270 },
            { type: 'click', selector: '#submit-btn', timestamp: 300 },
            { type: 'popup-opened', url: 'https://example.com/popup', timestamp: 400 }
        ];

        const startUrl = 'https://example.com';
        const script = service.generatePlaywrightScript(events, startUrl, 5, 80);

        // Assertions
        expect(script).toContain("import { test, expect } from '@playwright/test';");

        // Check for launch options at top level
        expect(script).toContain("test.use({\n  launchOptions: {\n      args: ['--remote-debugging-port=9222'],\n  }\n});");

        // Check for threshold usage

        expect(script).toContain("thresholds: { performance: threshold }");

        // Check for Custom Report Generation logic
        expect(script).toContain("await generateCustomReport();");
        expect(script).toContain("async function generateCustomReport() {");
        expect(script).toContain("<title>Performance Summary Report</title>");
        expect(script).toContain("new Chart(ctx, {");

        expect(script).toContain("await page.goto('https://example.com');");

        expect(script).toContain("await runLighthouse(page, 'step-0-initial-audit-home', 80);");

        // Check event mapping
        expect(script).toContain("await page.waitForURL('https://example.com/login');");
        expect(script).toContain("await runLighthouse(page, 'step-1-audit-login', 80);"); // Verify descriptive audit name

        expect(script).toContain("await page.fill('#username', 'admin');");

        // Check new events
        expect(script).toContain("await page.selectOption('#country', 'US');");
        expect(script).toContain("await page.check('#terms');");

        expect(script).toContain("await page.click('#submit-btn');");

        // Check popup handling
        expect(script).toContain("// Popup opened at https://example.com/popup");

        // Check final audit
        expect(script).toContain("await runLighthouse(page, 'step-99-post-interaction', 80);");
    });
});
