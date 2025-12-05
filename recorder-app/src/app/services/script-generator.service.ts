import { Injectable } from '@angular/core';

interface RecordedEvent {
    type: string;
    selector?: string;
    value?: string;
    url?: string;
    timestamp: number;
}

@Injectable({
    providedIn: 'root'
})
export class ScriptGeneratorService {

    generatePlaywrightScript(events: RecordedEvent[], startUrl: string, concurrency: number = 1, threshold: number = 50): string {
        const initialAuditName = `step-0-initial-${this.getAuditNameFromUrl(startUrl)}`;
        let script = `import { test, expect } from '@playwright/test';
import { playAudit } from 'playwright-lighthouse';
import fs from 'fs';
import path from 'path';

// Ensure browser is launched with debugging port for Lighthouse
test.use({
  launchOptions: {
      args: ['--remote-debugging-port=9222'],
  }
});

test.describe('Generated Performance Flow', () => {

  // Cleanup reports before starting
  test.beforeAll(() => {
     const reportDir = path.join(process.cwd(), 'reports');
     if (fs.existsSync(reportDir)) {
         fs.rmSync(reportDir, { recursive: true, force: true });
     }
     fs.mkdirSync(reportDir);
  });

  // Generate Custom Summary Report after all tests
  test.afterAll(async () => {
     await generateCustomReport();
  });

  test('User Journey', async ({ page, browser }) => {
    
    // 1. Initial Navigation
    await page.goto('${startUrl}');
    
    // Initial Audit
    await runLighthouse(page, '${initialAuditName}', ${threshold});

    // 2. Replay Actions
`;

        events.forEach((evt, index) => {
            script += this.processEvent(evt, index, threshold);
        });

        script += `
    // 3. Final Audit after interactions
    await runLighthouse(page, 'step-99-post-interaction', ${threshold});
  });
});

async function runLighthouse(page, name, threshold) {
    try {
        await playAudit({
            page: page,
            thresholds: { performance: threshold },
            port: 9222,
            reports: {
                formats: { json: true, html: true },
                name: "lighthouse-" + name + "-" + Date.now(),
                directory: 'reports'
            }
        });
    } catch (e) {
        console.warn('Lighthouse audit failed', e);
    }
}

// Helper to generate a nice HTML summary with Charts
async function generateCustomReport() {
    const reportDir = path.join(process.cwd(), 'reports');
    const files = fs.readdirSync(reportDir).filter(f => f.endsWith('.json'));
    
    // Parse files to get timestamp for sorting
    const results = files.map(file => {
        const content = fs.readFileSync(path.join(reportDir, file), 'utf-8');
        const json = JSON.parse(content);
        const categories = json.categories || {};
        const score = categories.performance ? categories.performance.score * 100 : 0;
        
        // Extract timestamp from filename: lighthouse-name-TIMESTAMP.json
        const match = file.match(/-\\d+\\.json$/);
        const timestamp = match ? parseInt(match[1]) : 0;

        // Clean name: remove lighthouse- and timestamp suffix
        let cleanName = file.replace('lighthouse-', '').replace('.json', '');
        cleanName = cleanName.replace(/-\\d+$/, '');

        return {
            fileName: file,
            timestamp: timestamp,
            name: cleanName,
            score: score,
            fcp: json.audits['first-contentful-paint'].displayValue,
            lcp: json.audits['largest-contentful-paint'].displayValue,
            cls: json.audits['cumulative-layout-shift'].displayValue
        };
    }).sort((a, b) => a.timestamp - b.timestamp);

    const rows = results.map(r => {
        return "<tr>" +
            "<td>" + r.name + "</td>" +
            "<td>" + r.score.toFixed(0) + "</td>" +
            "<td>" + r.fcp + "</td>" +
            "<td>" + r.lcp + "</td>" +
            "<td>" + r.cls + "</td>" +
            "</tr>";
    }).join("");

    const chartLabels = JSON.stringify(results.map(r => r.name));
    const chartData = JSON.stringify(results.map(r => r.score));

    const htmlContent = 
    "<!DOCTYPE html>" +
    "<html>" +
    "<head>" +
    "<title>Performance Summary Report</title>" +
    "<script src='https://cdn.jsdelivr.net/npm/chart.js'></script>" +
    "<style>" +
    "body { font-family: sans-serif; padding: 20px; }" +
    "table { border-collapse: collapse; width: 100%; margin-top: 20px; }" +
    "th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }" +
    "th { background-color: #f2f2f2; }" +
    ".chart-container { width: 600px; margin: 20px auto; }" +
    "</style>" +
    "</head>" +
    "<body>" +
    "<h2>Performance Summary</h2>" +
    "<div class='chart-container'>" +
    "<canvas id='perfChart'></canvas>" +
    "</div>" +
    "<table>" +
    "<tr>" +
    "<th>Test Name</th>" +
    "<th>Performance Score</th>" +
    "<th>FCP</th>" +
    "<th>LCP</th>" +
    "<th>CLS</th>" +
    "</tr>" +
    rows +
    "</table>" +
    "<script>" +
    "const ctx = document.getElementById('perfChart').getContext('2d');" +
    "new Chart(ctx, {" +
    "type: 'bar'," +
    "data: {" +
    "labels: " + chartLabels + "," +
    "datasets: [{" +
    "label: 'Performance Score'," +
    "data: " + chartData + "," +
    "backgroundColor: 'rgba(54, 162, 235, 0.5)'," +
    "borderColor: 'rgba(54, 162, 235, 1)'," +
    "borderWidth: 1" +
    "}]" +
    "}," +
    "options: {" +
    "scales: {" +
    "y: { beginAtZero: true, max: 100 }" +
    "}" +
    "}" +
    "});" +
    "</script>" +
    "</body>" +
    "</html>";

    fs.writeFileSync(path.join(reportDir, 'summary_report.html'), htmlContent);
    console.log('Custom summary report generated at reports/summary_report.html');
}
`;
        return script;
    }

    private processEvent(evt: RecordedEvent, index: number, threshold: number): string { // Accept threshold
        let line = '';
        const comment = `    // Step ${index + 1}: ${evt.type}\n`;

        switch (evt.type) {
            case 'click':
                line = `    await page.click('${evt.selector}');\n`;
                break;
            case 'input':
                line = `    await page.fill('${evt.selector}', '${evt.value}');\n`;
                break;
            case 'navigation':
                const auditName = this.getAuditNameFromUrl(evt.url || '');
                line = `    await page.waitForURL('${evt.url}');\n    await runLighthouse(page, 'step-${index + 1}-${auditName}', ${threshold});\n`;
                break;
            case 'select':
                line = `    await page.selectOption('${evt.selector}', '${evt.value}');\n`;
                break;
            case 'check':
                line = `    await page.check('${evt.selector}');\n`;
                break;
            case 'uncheck':
                line = `    await page.uncheck('${evt.selector}');\n`;
                break;
            case 'popup-opened':
                line = `    // Popup opened at ${evt.url}. \n    // TODO: Verify popup content or context switch if needed.\n`;
                break;
            default:
                line = `    // Unknown event type: ${evt.type}\n`;
        }

        return comment + line;
    }

    private getAuditNameFromUrl(url: string): string {
        try {
            const urlObj = new URL(url);
            let path = urlObj.pathname.replace(/^\/|\/$/g, '').replace(/\//g, '-');
            if (!path) path = 'home';
            return `audit-${path}`;
        } catch (e) {
            return 'audit-navigation';
        }
    }
}
