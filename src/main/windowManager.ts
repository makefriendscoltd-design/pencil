import { BrowserWindow, screen, ipcMain } from 'electron';
import path from 'path';
import { is } from '@electron-toolkit/utils';

let overlayWindow: BrowserWindow | null = null;
let isDrawingMode = false; // Start in passthrough mode

export function createOverlayWindow(): BrowserWindow {
    const primaryDisplay = screen.getPrimaryDisplay();
    const { x, y } = primaryDisplay.bounds;

    overlayWindow = new BrowserWindow({
        x,
        y,
        width: primaryDisplay.bounds.width,
        height: primaryDisplay.bounds.height,
        frame: false,
        transparent: true,
        alwaysOnTop: true,
        skipTaskbar: false,
        resizable: false,
        hasShadow: false,
        focusable: true,
        fullscreenable: true,
        webPreferences: {
            preload: path.join(__dirname, '../preload/index.js'),
            nodeIntegration: false,
            contextIsolation: true,
            sandbox: false
        }
    });

    // Set always on top with floating level
    overlayWindow.setAlwaysOnTop(true, 'floating');

    // Cover full screen including taskbar
    overlayWindow.setBounds({
        x: primaryDisplay.bounds.x,
        y: primaryDisplay.bounds.y,
        width: primaryDisplay.bounds.width,
        height: primaryDisplay.bounds.height
    });

    overlayWindow.setMinimizable(false);

    // *** DEFAULT: Click-through ON (passthrough mode) ***
    // forward: true allows the renderer to still see mouse events for hover detection
    overlayWindow.setIgnoreMouseEvents(true, { forward: true });
    isDrawingMode = false;

    // Load the renderer
    if (is.dev && process.env['ELECTRON_RENDERER_URL']) {
        overlayWindow.loadURL(process.env['ELECTRON_RENDERER_URL']);
    } else {
        overlayWindow.loadFile(path.join(__dirname, '../renderer/index.html'));
    }

    overlayWindow.on('closed', () => {
        overlayWindow = null;
    });

    return overlayWindow;
}

export function getOverlayWindow(): BrowserWindow | null {
    return overlayWindow;
}

/**
 * Toggle between drawing mode and passthrough mode.
 * Drawing mode: overlay captures all mouse events → user can draw
 * Passthrough mode: clicks go through to desktop → user can use PC normally
 */
export function toggleDrawingMode(): boolean {
    if (!overlayWindow) return false;

    isDrawingMode = !isDrawingMode;

    if (isDrawingMode) {
        // Drawing mode: capture mouse events
        overlayWindow.setIgnoreMouseEvents(false);
    } else {
        // Passthrough mode: clicks go through, but forward for hover detection
        overlayWindow.setIgnoreMouseEvents(true, { forward: true });
    }

    overlayWindow.webContents.send('drawing-mode-changed', isDrawingMode);
    return isDrawingMode;
}

/**
 * Temporarily stop ignoring mouse events (when hovering toolbar in passthrough mode)
 */
export function setMouseEventsEnabled(enabled: boolean): void {
    if (!overlayWindow || isDrawingMode) return;
    // Only relevant in passthrough mode
    if (enabled) {
        overlayWindow.setIgnoreMouseEvents(false);
    } else {
        overlayWindow.setIgnoreMouseEvents(true, { forward: true });
    }
}

export function getDrawingMode(): boolean {
    return isDrawingMode;
}

export function getDisplays() {
    return screen.getAllDisplays().map((display, index) => ({
        id: display.id,
        name: `모니터 ${index + 1} (${display.bounds.width}x${display.bounds.height})`,
        bounds: display.bounds,
        isPrimary: display.id === screen.getPrimaryDisplay().id
    }));
}

export function setTargetDisplay(displayId: number): boolean {
    if (!overlayWindow) return false;

    const displays = screen.getAllDisplays();
    const target = displays.find(d => d.id === displayId);

    if (target) {
        overlayWindow.setBounds({
            x: target.bounds.x,
            y: target.bounds.y,
            width: target.bounds.width,
            height: target.bounds.height
        });
        return true;
    }
    return false;
}

export function setupWindowIPC(): void {
    ipcMain.handle('toggle-drawing-mode', () => {
        return toggleDrawingMode();
    });

    ipcMain.handle('get-drawing-mode', () => {
        return isDrawingMode;
    });

    ipcMain.handle('get-displays', () => {
        return getDisplays();
    });

    ipcMain.handle('set-target-display', (_event, displayId: number) => {
        return setTargetDisplay(displayId);
    });

    // Renderer requests to temporarily capture mouse (toolbar hover)
    ipcMain.on('set-mouse-events-enabled', (_event, enabled: boolean) => {
        setMouseEventsEnabled(enabled);
    });
}
