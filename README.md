# Antigravity Performance Testing Tool

A comprehensive tool for recording user flows and executing concurrent performance tests using **Playwright** and **Lighthouse**.

## 🚀 Key Features
*   **Recorder App**: Electron-based desktop app to record user interactions on any website.
*   **Code Generation**: Automatically generates Playwright test scripts from recorded sessions.
*   **Concurrent Testing**: Run performance audits with multiple simulated users (workers) simultaneously.
*   **Aggregated Reporting**: Generates HTML summaries with charts, aggregating metrics (Avg Score, Response Time) across all concurrent users.

## 🛠️ Prerequisites
Ensure you have the following installed:
*   **Node.js** (v18 or higher)
*   **npm** (comes with Node.js)
*   **Google Chrome** (optional, Playwright installs its own browsers)

## 📦 Installation

1.  **Clone the repository** (if you haven't already):
    ```bash
    git clone <repository-url>
    cd Antigravity
    ```

2.  **Install Root Dependencies** (for Playwright & Test Runner):
    ```bash
    npm install
    ```

3.  **Install Recorder App Dependencies** (for the Electron App):
    ```bash
    cd recorder-app
    npm install
    cd ..
    ```

---

## 🏃 Usage

### 1. Record a User Flow
Use the Recorder App to capture your journey and generate a test script.

1.  Start the Recorder:
    ```bash
    cd recorder-app
    npm start
    ```
2.  In the app, enter a **Start URL** (e.g., `https://todomvc.com/examples/angular/`).
3.  Click **Start Recording**.
4.  Interact with the browser window (click, navigate, type).
5.  Click **Stop Recording** in the app.
6.  Click **Generate Script**.
7.  Save the script to the `tests/` directory (e.g., `tests/my-flow.spec.ts`).

### 2. Run a Performance Test
Execute the generated script using Playwright.

**Single User:**
```bash
npx playwright test tests/my-flow.spec.ts
```

**Concurrent Users (e.g., 5 users):**
We have a specialized concurrent test setup `tests/angular-concurrency.spec.ts`.
```bash
npx playwright test tests/angular-concurrency.spec.ts --workers=5
```

### 3. View Reports
After the test completes, a summary report is generated in the `reports/` folder.

*   **File Path**: `reports/summary_report.html`
*   **View Directly**: Double-click the file or run `open reports/summary_report.html` (Mac).
*   **Serve Locally** (Recommended for charts):
    ```bash
    cd reports
    python3 -m http.server 9333
    # Open http://localhost:9333/summary_report.html
    ```

---

## 📂 Project Structure
*   **`recorder-app/`**: Electron application source code.
*   **`tests/`**: Directory where generated Playwright scripts are saved.
*   **`reports/`**: Output directory for Lighthouse summaries (cleaned before each run).
*   **`utils/`**: Helper functions for script generation.

## ❓ Troubleshooting
*   **Port Only**: If you see "Port 9222 is already in use", ensure no other Chrome remote debugging instances are running. The concurrent script handles dynamic ports automatically (9222, 9223, etc.).
*   **Timeouts**: Increase the timeout in `playwright.config.ts` if testing slow applications.
