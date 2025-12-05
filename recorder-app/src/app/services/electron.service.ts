import { Injectable } from '@angular/core';

@Injectable({
    providedIn: 'root'
})
export class ElectronService {
    private ipcRenderer: any;

    constructor() {
        if (this.isElectron()) {
            try {
                this.ipcRenderer = (window as any).require('electron').ipcRenderer;
            } catch (e) {
                console.error('Could not load electron ipcRenderer', e);
            }
        } else {
            console.warn('ElectronService: running in browser, IPC disabled');
        }
    }

    isElectron(): boolean {
        return !!(window && (window as any).process && (window as any).process.type);
    }

    send(channel: string, ...args: any[]): void {
        if (this.ipcRenderer) {
            this.ipcRenderer.send(channel, ...args);
        }
    }

    on(channel: string, listener: any): void {
        if (this.ipcRenderer) {
            this.ipcRenderer.on(channel, listener);
        }
    }
}
