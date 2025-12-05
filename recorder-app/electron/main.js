const { app, BrowserWindow, BrowserView, ipcMain } = require('electron');
const path = require('path');

let mainWindow;
let view;

function createWindow() {
    // 1. Create the browser window (The Control Panel container)
    mainWindow = new BrowserWindow({
        width: 1200,
        height: 800,
        webPreferences: {
            nodeIntegration: true,
            contextIsolation: false, // For simplicity in this internal tool; use preload for strict isolation if needed later
        },
    });

    // Load the Angular app
    // In dev: load from localhost
    // In prod: load from dist
    const startUrl = process.env.ELECTRON_START_URL || 'http://localhost:4200';
    mainWindow.loadURL(startUrl);

    // 2. Create the BrowserView (The Target Website)
    view = new BrowserView({
        webPreferences: {
            preload: path.join(__dirname, 'preload.js'),
            nodeIntegration: false,
            contextIsolation: true,
        },
    });

    mainWindow.setBrowserView(view);

    // Layout: Sidebar (Angular) on Left (300px), BrowserView on Right
    const [width, height] = mainWindow.getSize();
    view.setBounds({ x: 300, y: 0, width: width - 300, height: height });

    view.setAutoResize({ width: true, height: true, horizontal: true, vertical: true });

    view.webContents.setWindowOpenHandler(({ url }) => {
        return {
            action: 'allow',
            overrideBrowserWindowOptions: {
                webPreferences: {
                    preload: path.join(__dirname, 'preload.js'),
                    nodeIntegration: false,
                    contextIsolation: true,
                },
            },
        };
    });

    view.webContents.on('did-create-window', (childWindow) => {
        // Inject listeners into the new popup window
        // Note: The 'preload' option in setWindowOpenHandler above handles the script injection.
        // We just need to ensure we catch IPC messages from this new webContents.

        // Using the same IPC channel 'recorded-event' from the preload will work automatically 
        // because ipcMain listens globally, NOT per webContents.

        // However, we might want to track WHICH window sent the event if we want strict context handling.
        // For this prototype, we treat all flows as linear flattened actions.

        childWindow.webContents.on('did-finish-load', () => {
            mainWindow.webContents.send('new-event', {
                type: 'popup-opened',
                url: childWindow.webContents.getURL(),
                timestamp: Date.now()
            });
        });
    });

    // Initial target (can be empty or specific)
    view.webContents.loadURL('https://example.com');

    setupViewListeners();

    // Open DevTools for debugging
    // mainWindow.webContents.openDevTools();
    // view.webContents.openDevTools();

    // Handle Window Resize
    mainWindow.on('resize', () => {
        const [newWidth, newHeight] = mainWindow.getSize();
        view.setBounds({ x: 300, y: 0, width: newWidth - 300, height: newHeight });
    });
}

// IPC Handlers
ipcMain.on('navigate-to', (event, url) => {
    if (view) {
        view.webContents.loadURL(url);
    }
});

function setupViewListeners() {
    if (!view) return;
    view.webContents.on('did-navigate', (event, url) => {
        mainWindow.webContents.send('new-event', {
            type: 'navigation',
            url: url,
            timestamp: Date.now()
        });
    });

    view.webContents.on('did-navigate-in-page', (event, url) => {
        mainWindow.webContents.send('new-event', {
            type: 'navigation',
            url: url,
            timestamp: Date.now()
        });
    });
}


// Capture events from the BrowserView (via preload) and forward to Angular UI
ipcMain.on('recorded-event', (event, payload) => {
    // Forward to renderer (Angular) to show in the log
    mainWindow.webContents.send('new-event', payload);
});

app.whenReady().then(() => {
    createWindow();

    app.on('activate', () => {
        if (BrowserWindow.getAllWindows().length === 0) {
            createWindow();
        }
    });
});

app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') {
        app.quit();
    }
});
