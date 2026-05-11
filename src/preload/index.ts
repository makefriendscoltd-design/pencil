import { contextBridge, ipcRenderer } from 'electron';

export interface PencilAPI {
    // Drawing mode (passthrough ↔ drawing)
    toggleDrawingMode: () => Promise<boolean>;
    getDrawingMode: () => Promise<boolean>;
    onDrawingModeChanged: (callback: (isDrawing: boolean) => void) => void;

    // Toolbar hover: temporarily enable mouse capture in passthrough mode
    setMouseEventsEnabled: (enabled: boolean) => void;

    // Canvas commands from main
    onClearAll: (callback: () => void) => void;
    onToggleToolbar: (callback: () => void) => void;
    onToggleDim: (callback: () => void) => void;
    onToggleSpotlight: (callback: () => void) => void;
    onUndo: (callback: () => void) => void;
    onRedo: (callback: () => void) => void;

    // Canvas state sync to server
    sendCanvasState: (jsonState: string) => void;

    // Settings
    getSettings: () => Promise<Record<string, unknown>>;
    setSettings: (settings: Record<string, unknown>) => void;

    // Server info
    getServerUrl: () => Promise<string>;

    // App controls
    quitApp: () => void;

    // Multi-monitor
    getDisplays: () => Promise<Array<{ id: number, name: string, bounds: any, isPrimary: boolean }>>;
    setTargetDisplay: (displayId: number) => Promise<boolean>;
}

const api: PencilAPI = {
    toggleDrawingMode: () => ipcRenderer.invoke('toggle-drawing-mode'),
    getDrawingMode: () => ipcRenderer.invoke('get-drawing-mode'),
    onDrawingModeChanged: (callback) => {
        ipcRenderer.on('drawing-mode-changed', (_event, isDrawing) => callback(isDrawing));
    },

    setMouseEventsEnabled: (enabled) => {
        ipcRenderer.send('set-mouse-events-enabled', enabled);
    },

    onClearAll: (callback) => {
        ipcRenderer.on('clear-all', () => callback());
    },
    onToggleToolbar: (callback) => {
        ipcRenderer.on('toggle-toolbar', () => callback());
    },
    onToggleDim: (callback) => {
        ipcRenderer.on('toggle-dim', () => callback());
    },
    onToggleSpotlight: (callback) => {
        ipcRenderer.on('toggle-spotlight', () => callback());
    },
    onUndo: (callback) => {
        ipcRenderer.on('undo', () => callback());
    },
    onRedo: (callback) => {
        ipcRenderer.on('redo', () => callback());
    },

    sendCanvasState: (jsonState) => {
        ipcRenderer.send('canvas-state-update', jsonState);
    },

    getSettings: () => ipcRenderer.invoke('get-settings'),
    setSettings: (settings) => {
        ipcRenderer.send('set-settings', settings);
    },

    getServerUrl: () => ipcRenderer.invoke('get-server-url'),

    quitApp: () => ipcRenderer.send('quit-app'),

    getDisplays: () => ipcRenderer.invoke('get-displays'),
    setTargetDisplay: (displayId) => ipcRenderer.invoke('set-target-display', displayId)
};

contextBridge.exposeInMainWorld('pencilAPI', api);
