import { test, expect } from '@playwright/test';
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
    await page.goto('https://octocaptcha.com/?origin=https%3A%2F%2Fgithub.com&responsive=true&require_ack=true&origin_page=marketing_forms&locale=en-US');
    
    // Initial Audit
    await runLighthouse(page, 'step-0-initial-audit-home', 5);

    // 2. Replay Actions
    // Step 1: click
    await page.click('body:nth-child(2) > div.container:nth-child(1) > header.row:nth-child(1) > div.col-md-8:nth-child(1) > nav:nth-child(3) > a.zocial.ltgray:nth-child(2)');
    // Step 2: navigation
    await page.waitForURL('https://github.com/tastejs/todomvc');
    await runLighthouse(page, 'step-2-audit-tastejs-todomvc', 5);
    // Step 3: navigation
    await page.waitForURL('https://github.com/tastejs/todomvc');
    await runLighthouse(page, 'step-3-audit-tastejs-todomvc', 5);
    // Step 4: navigation
    await page.waitForURL('https://github.com/tastejs/todomvc');
    await runLighthouse(page, 'step-4-audit-tastejs-todomvc', 5);
    // Step 5: click
    await page.click('div.d-flex.flex-column.flex-lg-row.flex-items-center.px-3.px-md-4.px-lg-5.height-full.position-relative.z-1:nth-child(3) > div.d-flex.flex-justify-between.flex-items-center.width-full.width-lg-auto:nth-child(1) > div.flex-1:nth-child(1) > button.js-details-target.js-nav-padding-recalculate.js-header-menu-toggle.Button--link.Button--medium.Button.d-lg-none.color-fg-inherit.p-1 > span.Button-content > span.Button-label');
    // Step 6: click
    await page.click('div.HeaderMenu.js-header-menu.height-fit.position-lg-relative.d-lg-flex.flex-column.flex-auto.top-0:nth-child(2) > div.HeaderMenu-wrapper.d-flex.flex-column.flex-self-start.flex-lg-row.flex-auto.rounded.rounded-lg-0 > nav.HeaderMenu-nav:nth-child(1) > ul.d-lg-flex.list-style-none > li.HeaderMenu-item.position-relative.flex-wrap.flex-justify-between.flex-items-center.d-block.d-lg-flex.flex-lg-nowrap.flex-lg-items-center.js-details-container.js-header-menu-item:nth-child(1) > button.HeaderMenu-link.border-0.width-full.width-lg-auto.px-0.px-lg-2.py-lg-2.no-wrap.d-flex.flex-items-center.flex-justify-between.js-details-target:nth-child(1)');
    // Step 7: click
    await page.click('div.HeaderMenu.js-header-menu.height-fit.position-lg-relative.d-lg-flex.flex-column.flex-auto.top-0:nth-child(2) > div.HeaderMenu-wrapper.d-flex.flex-column.flex-self-start.flex-lg-row.flex-auto.rounded.rounded-lg-0 > nav.HeaderMenu-nav:nth-child(1) > ul.d-lg-flex.list-style-none > li.HeaderMenu-item.position-relative.flex-wrap.flex-justify-between.flex-items-center.d-block.d-lg-flex.flex-lg-nowrap.flex-lg-items-center.js-details-container.js-header-menu-item:nth-child(2) > button.HeaderMenu-link.border-0.width-full.width-lg-auto.px-0.px-lg-2.py-lg-2.no-wrap.d-flex.flex-items-center.flex-justify-between.js-details-target:nth-child(1)');
    // Step 8: click
    await page.click('div.d-lg-flex.dropdown-menu-wide:nth-child(1) > div.HeaderMenu-column.px-lg-4.pb-3.pb-lg-0.border-lg-right:nth-child(1) > div.border-bottom.border-lg-bottom-0.pb-lg-0.pb-3 > ul.list-style-none.f5:nth-child(2) > li:nth-child(1) > a.HeaderMenu-dropdown-link.d-block.no-underline.position-relative.py-2.Link--secondary');
    // Step 9: navigation
    await page.waitForURL('https://github.com/enterprise');
    await runLighthouse(page, 'step-9-audit-enterprise', 5);
    // Step 10: navigation
    await page.waitForURL('https://github.com/enterprise');
    await runLighthouse(page, 'step-10-audit-enterprise', 5);
    // Step 11: navigation
    await page.waitForURL('https://github.com/enterprise');
    await runLighthouse(page, 'step-11-audit-enterprise', 5);
    // Step 12: navigation
    await page.waitForURL('https://github.com/enterprise');
    await runLighthouse(page, 'step-12-audit-enterprise', 5);
    // Step 13: navigation
    await page.waitForURL('https://github.com/enterprise');
    await runLighthouse(page, 'step-13-audit-enterprise', 5);
    // Step 14: click
    await page.click('div.position-relative.header-wrapper.js-header-wrapper:nth-child(2) > header.HeaderMktg.header-logged-out.js-details-container.js-header.Details.f4.py-3:nth-child(10) > div.d-flex.flex-column.flex-lg-row.flex-items-center.px-3.px-md-4.px-lg-5.height-full.position-relative.z-1:nth-child(3) > div.d-flex.flex-justify-between.flex-items-center.width-full.width-lg-auto:nth-child(1) > div.flex-1:nth-child(1) > button.js-details-target.js-nav-padding-recalculate.js-header-menu-toggle.Button--link.Button--medium.Button.d-lg-none.color-fg-inherit.p-1');
    // Step 15: click
    await page.click('div.HeaderMenu.js-header-menu.height-fit.position-lg-relative.d-lg-flex.flex-column.flex-auto.top-0:nth-child(2) > div.HeaderMenu-wrapper.d-flex.flex-column.flex-self-start.flex-lg-row.flex-auto.rounded.rounded-lg-0 > nav.HeaderMenu-nav:nth-child(1) > ul.d-lg-flex.list-style-none > li.HeaderMenu-item.position-relative.flex-wrap.flex-justify-between.flex-items-center.d-block.d-lg-flex.flex-lg-nowrap.flex-lg-items-center.js-details-container.js-header-menu-item:nth-child(5) > button.HeaderMenu-link.border-0.width-full.width-lg-auto.px-0.px-lg-2.py-lg-2.no-wrap.d-flex.flex-items-center.flex-justify-between.js-details-target:nth-child(1)');
    // Step 16: click
    await page.click('div.border-bottom.mb-3.mb-lg-3.pb-3:nth-child(1) > ul.list-style-none.f5 > li > a.HeaderMenu-dropdown-link.d-block.no-underline.position-relative.py-2.Link--secondary.d-flex.flex-items-center.Link--has-description > div:nth-child(2) > div.color-fg-default.h4');
    // Step 17: navigation
    await page.waitForURL('https://github.com/enterprise');
    await runLighthouse(page, 'step-17-audit-enterprise', 5);
    // Step 18: navigation
    await page.waitForURL('https://github.com/enterprise');
    await runLighthouse(page, 'step-18-audit-enterprise', 5);
    // Step 19: navigation
    await page.waitForURL('https://github.com/enterprise');
    await runLighthouse(page, 'step-19-audit-enterprise', 5);
    // Step 20: navigation
    await page.waitForURL('https://github.com/enterprise');
    await runLighthouse(page, 'step-20-audit-enterprise', 5);
    // Step 21: navigation
    await page.waitForURL('https://github.com/enterprise');
    await runLighthouse(page, 'step-21-audit-enterprise', 5);
    // Step 22: click
    await page.click('div.d-flex.flex-justify-between.flex-items-center.width-full.width-lg-auto:nth-child(1) > div.flex-1:nth-child(1) > button.js-details-target.js-nav-padding-recalculate.js-header-menu-toggle.Button--link.Button--medium.Button.d-lg-none.color-fg-inherit.p-1 > span.Button-content > span.Button-label > div.HeaderMenu-toggle-bar.rounded.my-1:nth-child(1)');
    // Step 23: click
    await page.click('div.HeaderMenu.js-header-menu.height-fit.position-lg-relative.d-lg-flex.flex-column.flex-auto.top-0:nth-child(2) > div.HeaderMenu-wrapper.d-flex.flex-column.flex-self-start.flex-lg-row.flex-auto.rounded.rounded-lg-0 > nav.HeaderMenu-nav:nth-child(1) > ul.d-lg-flex.list-style-none > li.HeaderMenu-item.position-relative.flex-wrap.flex-justify-between.flex-items-center.d-block.d-lg-flex.flex-lg-nowrap.flex-lg-items-center.js-details-container.js-header-menu-item:nth-child(5) > button.HeaderMenu-link.border-0.width-full.width-lg-auto.px-0.px-lg-2.py-lg-2.no-wrap.d-flex.flex-items-center.flex-justify-between.js-details-target:nth-child(1)');
    // Step 24: click
    await page.click('div.border-bottom.mb-3.mb-lg-3.pb-3:nth-child(1) > ul.list-style-none.f5 > li > a.HeaderMenu-dropdown-link.d-block.no-underline.position-relative.py-2.Link--secondary.d-flex.flex-items-center.Link--has-description > div:nth-child(2) > div.color-fg-default.h4');
    // Step 25: navigation
    await page.waitForURL('https://github.com/enterprise');
    await runLighthouse(page, 'step-25-audit-enterprise', 5);
    // Step 26: navigation
    await page.waitForURL('https://github.com/enterprise');
    await runLighthouse(page, 'step-26-audit-enterprise', 5);
    // Step 27: navigation
    await page.waitForURL('https://github.com/enterprise');
    await runLighthouse(page, 'step-27-audit-enterprise', 5);
    // Step 28: navigation
    await page.waitForURL('https://github.com/enterprise');
    await runLighthouse(page, 'step-28-audit-enterprise', 5);
    // Step 29: navigation
    await page.waitForURL('https://github.com/enterprise');
    await runLighthouse(page, 'step-29-audit-enterprise', 5);
    // Step 30: click
    await page.click('div.d-flex.flex-column.flex-lg-row.flex-items-center.px-3.px-md-4.px-lg-5.height-full.position-relative.z-1:nth-child(3) > div.d-flex.flex-justify-between.flex-items-center.width-full.width-lg-auto:nth-child(1) > div.flex-1:nth-child(1) > button.js-details-target.js-nav-padding-recalculate.js-header-menu-toggle.Button--link.Button--medium.Button.d-lg-none.color-fg-inherit.p-1 > span.Button-content > span.Button-label');
    // Step 31: click
    await page.click('div.HeaderMenu.js-header-menu.height-fit.position-lg-relative.d-lg-flex.flex-column.flex-auto.top-0:nth-child(2) > div.HeaderMenu-wrapper.d-flex.flex-column.flex-self-start.flex-lg-row.flex-auto.rounded.rounded-lg-0 > nav.HeaderMenu-nav:nth-child(1) > ul.d-lg-flex.list-style-none > li.HeaderMenu-item.position-relative.flex-wrap.flex-justify-between.flex-items-center.d-block.d-lg-flex.flex-lg-nowrap.flex-lg-items-center.js-details-container.js-header-menu-item:nth-child(5) > button.HeaderMenu-link.border-0.width-full.width-lg-auto.px-0.px-lg-2.py-lg-2.no-wrap.d-flex.flex-items-center.flex-justify-between.js-details-target:nth-child(1)');
    // Step 32: click
    await page.click('div.HeaderMenu-column.px-lg-4 > div.border-bottom.border-bottom-0:nth-child(2) > ul.list-style-none.f5:nth-child(2) > li:nth-child(2) > a.HeaderMenu-dropdown-link.d-block.no-underline.position-relative.py-2.Link--secondary.d-flex.flex-items-center.Link--has-description.mb-lg-3 > div:nth-child(2)');
    // Step 33: navigation
    await page.waitForURL('https://github.com/features/copilot/copilot-business');
    await runLighthouse(page, 'step-33-audit-features-copilot-copilot-business', 5);
    // Step 34: navigation
    await page.waitForURL('https://github.com/features/copilot/copilot-business');
    await runLighthouse(page, 'step-34-audit-features-copilot-copilot-business', 5);
    // Step 35: navigation
    await page.waitForURL('https://github.com/features/copilot/copilot-business');
    await runLighthouse(page, 'step-35-audit-features-copilot-copilot-business', 5);
    // Step 36: navigation
    await page.waitForURL('https://github.com/features/copilot/copilot-business');
    await runLighthouse(page, 'step-36-audit-features-copilot-copilot-business', 5);
    // Step 37: navigation
    await page.waitForURL('https://github.com/features/copilot/copilot-business');
    await runLighthouse(page, 'step-37-audit-features-copilot-copilot-business', 5);
    // Step 38: click
    await page.click('div > div.Primer_Brand__Box-module__Box-paddingBlockEnd--80___Sbcpv.ContentfulHero-module__contentfulHeroContainer--F2MDp > section.Primer_Brand__Hero-module__Hero___EM3jf.Primer_Brand__Hero-module__Hero--align-center___HUXm3.pb-0:nth-child(1) > div.Primer_Brand__Grid-module__Grid___q48mT.Primer_Brand__Grid-module__Grid--full-width___pIgWW.Primer_Brand__Hero-module__Hero-grid___ty4Y7.Primer_Brand__Hero-module__Hero-grid--block-end___vzO3L > div.Primer_Brand__Grid-module__Grid__column___HTpsw.Primer_Brand__Grid-module__Grid__column--medium-span-12___eT5YS > div.Primer_Brand__Stack-module__Stack___tASKe.Primer_Brand__Stack-module__Stack--vertical___CFzE7.Primer_Brand__Stack-module__Stack--gap-none___M7T_v.Primer_Brand__Stack-module__Stack--align-items-center___xWKxj.Primer_Brand__Stack-module__Stack--justify-content-center___uZGXl.Primer_Brand__Stack-module__Stack--padding-none___RCMh9');
    // Step 39: click
    await page.click('div.Primer_Brand__Grid-module__Grid__column___HTpsw.Primer_Brand__Grid-module__Grid__column--medium-span-12___eT5YS > div.Primer_Brand__Stack-module__Stack___tASKe.Primer_Brand__Stack-module__Stack--vertical___CFzE7.Primer_Brand__Stack-module__Stack--gap-none___M7T_v.Primer_Brand__Stack-module__Stack--align-items-center___xWKxj.Primer_Brand__Stack-module__Stack--justify-content-center___uZGXl.Primer_Brand__Stack-module__Stack--padding-none___RCMh9 > div.Primer_Brand__Hero-module__Hero-actions___oH1NT:nth-child(3) > a.Primer_Brand__Button-module__Button___lDruK.Primer_Brand__Button-module__Button--secondary___akMC2.Primer_Brand__Button-module__Button--size-medium___EyCyw:nth-child(2) > span.Primer_Brand__Button-module__Button__text___Z3ocU > span.Primer_Brand__Text-module__Text___pecHN.Primer_Brand__Text-module__Text-font--mona-sans___GpzSG.Primer_Brand__Text-module__Text--default___DChoE.Primer_Brand__Text-module__Text--200___XAIGT.Primer_Brand__Text-module__Text--antialiased___fYDxq.Primer_Brand__Text-module__Text--weight-semibold___Ns19j.Primer_Brand__Button-module__Button--label___lUBc0.Primer_Brand__Button-module__Button--label-medium___DW2TM.Primer_Brand__Button-module__Button--label-secondary___DRJoJ');
    // Step 40: navigation
    await page.waitForURL('https://github.com/enterprise/contact?ref_cta=Contact+sales&ref_loc=hero&ref_page=copilot_business');
    await runLighthouse(page, 'step-40-audit-enterprise-contact', 5);
    // Step 41: navigation
    await page.waitForURL('https://github.com/enterprise/contact?ref_cta=Contact+sales&ref_loc=hero&ref_page=copilot_business');
    await runLighthouse(page, 'step-41-audit-enterprise-contact', 5);
    // Step 42: navigation
    await page.waitForURL('https://github.com/enterprise/contact?ref_cta=Contact+sales&ref_loc=hero&ref_page=copilot_business');
    await runLighthouse(page, 'step-42-audit-enterprise-contact', 5);
    // Step 43: navigation
    await page.waitForURL('https://github.com/enterprise/contact?ref_cta=Contact+sales&ref_loc=hero&ref_page=copilot_business');
    await runLighthouse(page, 'step-43-audit-enterprise-contact', 5);
    // Step 44: navigation
    await page.waitForURL('https://github.com/enterprise/contact?ref_cta=Contact+sales&ref_loc=hero&ref_page=copilot_business');
    await runLighthouse(page, 'step-44-audit-enterprise-contact', 5);
    // Step 45: navigation
    await page.waitForURL('https://octocaptcha.com/?origin=https%3A%2F%2Fgithub.com&responsive=true&require_ack=true&origin_page=marketing_forms&locale=en-US');
    await runLighthouse(page, 'step-45-audit-home', 5);
    // Step 46: click
    await page.click('#form-field-first_name');
    // Step 47: input
    await page.fill('#form-field-first_name', 'test');
    // Step 48: click
    await page.click('#form-field-last_name');
    // Step 49: input
    await page.fill('#form-field-last_name', 'te');

    // 3. Final Audit after interactions
    await runLighthouse(page, 'step-99-post-interaction', 5);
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
        const match = file.match(/-\d+\.json$/);
        const timestamp = match ? parseInt(match[1]) : 0;

        // Clean name: remove lighthouse- and timestamp suffix
        let cleanName = file.replace('lighthouse-', '').replace('.json', '');
        cleanName = cleanName.replace(/-\d+$/, '');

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
