import { app, BrowserWindow, ipcMain } from 'electron';
import { electronApp, optimizer } from '@electron-toolkit/utils';
import { createOverlayWindow, setupWindowIPC } from './windowManager';
import { registerShortcuts, unregisterShortcuts } from './shortcutManager';
import { createTray, destroyTray } from './trayManager';
import { startServer, broadcastCanvasState, stopServer } from './server/index';
import { getSettings, setSettings, getSetting } from './settingsStore';

let serverUrl = '';

app.whenReady().then(() => {
    electronApp.setAppUserModelId('com.pencil.app');

    app.on('browser-window-created', (_, window) => {
        optimizer.watchWindowShortcuts(window);
    });

    // Setup IPC handlers
    setupWindowIPC();

    ipcMain.handle('get-settings', () => {
        return getSettings();
    });

    ipcMain.on('set-settings', (_event, settings) => {
        setSettings(settings);
    });

    ipcMain.handle('get-server-url', () => {
        return serverUrl;
    });

    ipcMain.on('canvas-state-update', (_event, jsonState: string) => {
        broadcastCanvasState(jsonState);
    });

    ipcMain.on('quit-app', () => {
        app.quit();
    });

    // Create overlay window
    createOverlayWindow();

    // Register global shortcuts
    registerShortcuts();

    // Start local network server
    const port = getSetting('serverPort');
    const server = startServer(port);
    serverUrl = server.url;
    console.log(`[Pencil] Viewer available at: ${serverUrl}`);

    // Create tray
    createTray(serverUrl);
});

app.on('will-quit', () => {
    unregisterShortcuts();
    destroyTray();
    stopServer();
});

app.on('window-all-closed', () => {
    app.quit();
});
