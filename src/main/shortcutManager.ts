import { globalShortcut } from 'electron';
import { getOverlayWindow, toggleDrawingMode } from './windowManager';

export function registerShortcuts(): void {
    const shortcuts: Record<string, () => void> = {
        'Ctrl+Shift+D': () => {
            toggleDrawingMode();
        },
        'Ctrl+Shift+X': () => {
            const win = getOverlayWindow();
            if (win) win.webContents.send('clear-all');
        },
        'Ctrl+Shift+T': () => {
            const win = getOverlayWindow();
            if (win) win.webContents.send('toggle-toolbar');
        },
        'Ctrl+Shift+B': () => {
            const win = getOverlayWindow();
            if (win) win.webContents.send('toggle-dim');
        },
        'Ctrl+Shift+S': () => {
            const win = getOverlayWindow();
            if (win) win.webContents.send('toggle-spotlight');
        }
    };

    for (const [accelerator, handler] of Object.entries(shortcuts)) {
        const success = globalShortcut.register(accelerator, handler);
        if (!success) {
            console.warn(`[Pencil] Failed to register shortcut: ${accelerator}`);
        }
    }
}

export function unregisterShortcuts(): void {
    globalShortcut.unregisterAll();
}
