const { contextBridge, ipcRenderer } = require('electron');

// We need to inject event listeners to capture interactions
// This script runs inside the Target Webview
window.addEventListener('DOMContentLoaded', () => {
    // Basic event listeners
    document.addEventListener('click', (e) => {
        const selector = getSelector(e.target);
        ipcRenderer.send('recorded-event', {
            type: 'click',
            selector: selector,
            timestamp: Date.now()
        });
    }, true); // Capture phase

    // Use 'change' for confident form filling (final committed value)
    document.addEventListener('change', (e) => {
        const selector = getSelector(e.target);
        const tag = e.target.tagName;
        const type = e.target.type;

        // 1. Dropdowns
        if (tag === 'SELECT') {
            ipcRenderer.send('recorded-event', {
                type: 'select',
                selector: selector,
                value: e.target.value,
                timestamp: Date.now()
            });
            return;
        }

        // 2. Checkbox / Radio
        if (tag === 'INPUT' && (type === 'checkbox' || type === 'radio')) {
            ipcRenderer.send('recorded-event', {
                type: e.target.checked ? 'check' : 'uncheck',
                selector: selector,
                value: e.target.value, // value implies "which radio", but check action usually targets selector
                timestamp: Date.now()
            });
            return;
        }

        // 3. Text Inputs
        ipcRenderer.send('recorded-event', {
            type: 'input', // We map 'change' to 'input' for the script generator to use .fill()
            selector: selector,
            value: e.target.value,
            timestamp: Date.now()
        });
    }, true);

    // Optional: Capture 'blur' if 'change' misses some specific custom inputs, 
    // but 'change' is usually best for "user finished typing".

    // We can keeping 'input' but maybe debounce it or just ignore it in favor of 'change'
    // for this prototype to avoid duplicate .fill() commands.
    // For now, let's comment out raw 'input' to reduce noise, as 'change' covers 90% of form cases.
    /*
    document.addEventListener('input', (e) => {
       // ... debounced logic would go here
    }, true);
    */
});

// Helper to generate a unique selector
function getSelector(element) {
    if (element.id) {
        return `#${element.id}`;
    }
    if (element.getAttribute('data-testid')) {
        return `[data-testid="${element.getAttribute('data-testid')}"]`;
    }

    // Path generation for grids/tables
    const path = [];
    let current = element;

    while (current && current.nodeType === Node.ELEMENT_NODE) {
        let selector = current.tagName.toLowerCase();

        if (current.id) {
            selector = `#${current.id}`;
            path.unshift(selector);
            break; // Found a unique ID, stop traversing
        }

        // Add classes if available
        if (current.className && typeof current.className === 'string') {
            const classes = current.className.trim().split(/\s+/).filter(c => c).join('.');
            if (classes) selector += `.${classes}`;
        }

        // Add nth-child if siblings exist
        const parent = current.parentNode;
        if (parent && parent.children.length > 1) {
            const index = Array.from(parent.children).indexOf(current) + 1;
            selector += `:nth-child(${index})`;
        }

        path.unshift(selector);

        // Don't go too high up
        if (current.tagName === 'BODY' || path.length > 5) break;
        current = parent;
    }

    return path.join(' > ');
}

contextBridge.exposeInMainWorld('recorder', {
    // transform/expose APIs if needed
});
