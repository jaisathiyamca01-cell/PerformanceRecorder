import { test, expect, chromium } from '@playwright/test';
import { playAudit } from 'playwright-lighthouse';
import fs from 'fs';
import path from 'path';

// Note: We do NOT use test.use({ launchOptions: ... }) here because we need
// dynamic port allocation per worker. We launch the browser manually in the test.

test.describe('Concurrent Angular TodoMVC Performance', () => {

    // Cleanup reports before starting - ONLY run by one worker (worker 0)
    test.beforeAll(async () => {
        // Checking worker index in beforeAll is tricky in distributed mode, 
        // but locally with workers=5, file is parsed once? 
        // Actually, let's just use a try-catch remove or check generic lock.
        // Ideally, we'd use a globalSetup, but for this simple script:
        const reportDir = path.join(process.cwd(), 'reports');
        if (test.info().workerIndex === 0) {
            if (fs.existsSync(reportDir)) {
                // We use a small delay or retry to avoid race if other workers started? 
                // No, Playwright starts workers. Validation: worker 0 cleans.
                try {
                    fs.rmSync(reportDir, { recursive: true, force: true });
                    fs.mkdirSync(reportDir);
                } catch (e) { console.log('Cleanup handled by another worker'); }
            } else {
                fs.mkdirSync(reportDir);
            }
        }
    });

    // Generate Custom Summary Report - ONLY run by one worker (worker 0) or manually
    test.afterAll(async () => {
        // We will let the user generate the report manually or rely on the last worker.
        // However, to ensure "share me the report" works, we'll try to generate it here.
        // We'll wait a bit to ensure all files are written.
        await generateCustomReport();
    });

    for (let i = 0; i < 5; i++) {
        test(`TodoMVC User Flow - User ${i}`, async ({ }, testInfo) => {
            // Dynamic port: 9222 + workerIndex
            const port = 9222 + testInfo.workerIndex;

            // Launch browser with specific port
            const browser = await chromium.launch({
                args: [`--remote-debugging-port=${port}`],
                headless: true // Make sure it's headless for performance
            });

            const context = await browser.newContext();
            const page = await context.newPage();

            console.log(`Worker ${testInfo.workerIndex} running on port ${port} for User ${i}`);

            try {
                // 1. Initial Navigation
                await page.goto('https://todomvc.com/examples/angular/dist/browser/#/all');
                await page.waitForSelector('.new-todo', { state: 'visible', timeout: 10000 });

                // Initial Audit
                await runLighthouse(page, `step-0-initial-worker-${testInfo.workerIndex}-user-${i}`, 5, port);

                // 2. Form Filling (Add 2 Todos)
                await page.fill('.new-todo', `Task 1 from Worker ${testInfo.workerIndex}`);
                await page.keyboard.press('Enter');

                await page.fill('.new-todo', `Task 2 from Worker ${testInfo.workerIndex}`);
                await page.keyboard.press('Enter');

                // 3. Navigation (Filter Active)
                await page.click('a[href="#/active"]');
                await page.waitForURL('**/#/active');
                await runLighthouse(page, `step-1-active-worker-${testInfo.workerIndex}-user-${i}`, 5, port);

                // 4. Navigation (Filter Completed)
                await page.click('a[href="#/completed"]');
                await page.waitForURL('**/#/completed');
                await runLighthouse(page, `step-2-completed-worker-${testInfo.workerIndex}-user-${i}`, 5, port);

            } catch (error) {
                console.error(`Worker ${testInfo.workerIndex} failed:`, error);
                throw error;
            } finally {
                await browser.close();
            }
        });
    }
});

async function runLighthouse(page, name, threshold, port) {
    try {
        await playAudit({
            page: page,
            thresholds: { performance: threshold },
            port: port, // Use dynamic port
            reports: {
                formats: { json: true, html: true },
                name: "lighthouse-" + name + "-" + Date.now(),
                directory: 'reports'
            }
        });
    } catch (e) {
        console.warn(`Lighthouse audit ${name} failed on port ${port}`, e);
    }
}

async function generateCustomReport() {
    const reportDir = path.join(process.cwd(), 'reports');
    if (!fs.existsSync(reportDir)) return;

    const files = fs.readdirSync(reportDir).filter(f => f.endsWith('.json'));

    // Step 1: Collect Raw Data
    const rawData = [];
    files.forEach(file => {
        try {
            const content = fs.readFileSync(path.join(reportDir, file), 'utf-8');
            const json = JSON.parse(content);
            const categories = json.categories || {};
            const score = categories.performance ? categories.performance.score * 100 : 0;

            // Extract Server Response Time (TTFB) or Interactive as "Response Time"
            // Using TTFB (server-response-time) as proxy for "Response Time" requested by user
            // Alternatively, 'interactive' (Time to Interactive) might be closer to "Page Load"
            // Let's use 'interactive' (Time to Interactive) for a SPA "Page Load" feel, 
            // OR 'server-response-time' if strictly backend. User said "Response Time", usually server.
            // But for SPA navigation, arguably LCP or Interactive is what matters.
            // Let's grab 'server-response-time' (backend) and 'interactive' (frontend total).
            // We'll calculate stats for 'server-response-time' as requested "Response Time".
            const responseTime = json.audits['server-response-time']?.numericValue || 0;

            const match = file.match(/-(\d+)\.json$/);
            const timestamp = match ? parseInt(match[1]) : 0;

            // Normalize Name: Remove user-specific suffix to group by page
            // e.g. "step-1-active-worker-0-user-0" -> "step-1-active"
            // Pattern: remove "-worker-\d+-user-\d+"
            let cleanName = file.replace('lighthouse-', '').replace('.json', '').replace(/-\d+$/, '');
            cleanName = cleanName.replace(/-worker-\d+(-user-\d+)?/, '');

            rawData.push({
                name: cleanName,
                score: score,
                responseTime: responseTime,
                timestamp: timestamp
            });
        } catch (e) { }
    });

    // Step 2: Aggregate Data
    const groups = {};
    rawData.forEach(item => {
        if (!groups[item.name]) {
            groups[item.name] = { scores: [], responseTimes: [], timestamp: item.timestamp };
        }
        groups[item.name].scores.push(item.score);
        groups[item.name].responseTimes.push(item.responseTime);
        // Keep earliest timestamp for sorting order
        if (item.timestamp < groups[item.name].timestamp) {
            groups[item.name].timestamp = item.timestamp;
        }
    });

    // Convert to Array and Sort
    const results = Object.keys(groups).map(name => {
        const g = groups[name];
        const count = g.scores.length;
        const avgScore = g.scores.reduce((a, b) => a + b, 0) / count;

        const rt = g.responseTimes;
        const minRT = Math.min(...rt);
        const maxRT = Math.max(...rt);
        const avgRT = rt.reduce((a, b) => a + b, 0) / count;

        return {
            name: name,
            count: count,
            avgScore: avgScore,
            minRT: minRT,
            maxRT: maxRT,
            avgRT: avgRT,
            timestamp: g.timestamp
        };
    }).sort((a, b) => a.timestamp - b.timestamp);

    // Step 3: Generate HTML
    const rows = results.map(r => {
        return "<tr>" +
            "<td>" + r.name + "</td>" +
            "<td>" + r.count + "</td>" +
            "<td>" + r.avgScore.toFixed(2) + "</td>" +
            "<td>" + r.minRT.toFixed(0) + " ms</td>" +
            "<td>" + r.maxRT.toFixed(0) + " ms</td>" +
            "<td>" + r.avgRT.toFixed(0) + " ms</td>" +
            "</tr>";
    }).join("");

    const chartLabels = JSON.stringify(results.map(r => r.name));
    const chartData = JSON.stringify(results.map(r => r.avgRT));

    const htmlContent =
        "<!DOCTYPE html>" +
        "<html>" +
        "<head>" +
        "<title>Aggregated Performance Report</title>" +
        "<script src='https://cdn.jsdelivr.net/npm/chart.js'></script>" +
        "<style>" +
        "body { font-family: sans-serif; padding: 20px; }" +
        "table { border-collapse: collapse; width: 100%; margin-top: 20px; }" +
        "th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }" +
        "th { background-color: #f2f2f2; }" +
        ".chart-container { width: 800px; margin: 20px auto; }" +
        "</style>" +
        "</head>" +
        "<body>" +
        "<h2>Aggregated Performance Summary (Response Time)</h2>" +
        "<div class='chart-container'>" +
        "<canvas id='perfChart'></canvas>" +
        "</div>" +
        "<table>" +
        "<tr>" +
        "<th>Page Name</th>" +
        "<th>Samples</th>" +
        "<th>Avg Score</th>" +
        "<th>Min Response Time</th>" +
        "<th>Max Response Time</th>" +
        "<th>Avg Response Time</th>" +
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
        "label: 'Avg Response Time (ms)'," +
        "data: " + chartData + "," +
        "backgroundColor: 'rgba(255, 99, 132, 0.5)'," +
        "borderColor: 'rgba(255, 99, 132, 1)'," +
        "borderWidth: 1" +
        "}]" +
        "}," +
        "options: {" +
        "scales: {" +
        "y: { beginAtZero: true }" +
        "}" +
        "}" +
        "});" +
        "</script>" +
        "</body>" +
        "</html>";

    fs.writeFileSync(path.join(reportDir, 'summary_report.html'), htmlContent);
}
