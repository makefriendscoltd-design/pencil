// Shared type definitions for Pencil app

export type ToolType =
    | 'pen'
    | 'highlighter'
    | 'line'
    | 'arrow'
    | 'rect'
    | 'ellipse'
    | 'text'
    | 'image'
    | 'eraser'
    | 'select';

export interface AppSettings {
    penColor: string;
    penWidth: number;
    highlighterColor: string;
    highlighterWidth: number;
    dimOpacity: number;
    spotlightRadius: number;
    serverPort: number;
    lastTool: ToolType;
}

export const DEFAULT_SETTINGS: AppSettings = {
    penColor: '#ff3b30',
    penWidth: 3,
    highlighterColor: '#ffcc02',
    highlighterWidth: 20,
    dimOpacity: 0.5,
    spotlightRadius: 120,
    serverPort: 38470,
    lastTool: 'pen'
};

export interface CanvasStatePayload {
    json: string; // Fabric.js canvas JSON
    timestamp: number;
}

// IPC channel names
export const IPC = {
    TOGGLE_CLICK_THROUGH: 'toggle-click-through',
    TOGGLE_TOOLBAR: 'toggle-toolbar',
    CLEAR_ALL: 'clear-all',
    TOGGLE_DIM: 'toggle-dim',
    TOGGLE_SPOTLIGHT: 'toggle-spotlight',
    CANVAS_STATE_UPDATE: 'canvas-state-update',
    GET_SETTINGS: 'get-settings',
    SET_SETTINGS: 'set-settings',
    GET_SERVER_URL: 'get-server-url',
    CLICK_THROUGH_STATUS: 'click-through-status',
    UNDO: 'undo',
    REDO: 'redo'
} as const;
