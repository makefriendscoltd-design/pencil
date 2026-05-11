import { Tray, Menu, app, nativeImage } from 'electron';
import { toggleDrawingMode, getOverlayWindow, getDrawingMode } from './windowManager';
import path from 'path';

let tray: Tray | null = null;

export function createTray(serverUrl: string): Tray {
    let trayIcon: Electron.NativeImage;

    try {
        const iconPath = path.join(__dirname, '../../resources/icon.png');
        trayIcon = nativeImage.createFromPath(iconPath);
        if (trayIcon.isEmpty()) throw new Error('Empty icon');
    } catch {
        trayIcon = nativeImage.createFromBuffer(
            Buffer.from(
                'iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAAAMElEQVQ4T2P8z8DwHwMNACMDAwMjNQwYNWDUAIpDADcXjIbBaEIiO68QLhg1gHgDAG04FBGwbEizAAAAAElFTkSuQmCC',
                'base64'
            )
        );
    }

    tray = new Tray(trayIcon.resize({ width: 16, height: 16 }));
    tray.setToolTip('Pencil - Screen Annotation');

    const contextMenu = Menu.buildFromTemplate([
        {
            label: `📡 Viewer: ${serverUrl}`,
            enabled: false
        },
        { type: 'separator' },
        {
            label: '✏️ Drawing Mode (Ctrl+Shift+D)',
            type: 'checkbox',
            checked: getDrawingMode(),
            click: () => { toggleDrawingMode(); }
        },
        {
            label: '🗑️ Clear All (Ctrl+Shift+X)',
            click: () => {
                const win = getOverlayWindow();
                if (win) win.webContents.send('clear-all');
            }
        },
        { type: 'separator' },
        {
            label: '❌ Quit Pencil',
            click: () => { app.quit(); }
        }
    ]);

    tray.setContextMenu(contextMenu);
    return tray;
}

export function destroyTray(): void {
    if (tray) {
        tray.destroy();
        tray = null;
    }
}
