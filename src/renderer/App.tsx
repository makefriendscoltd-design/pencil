import React, { useState, useRef, useCallback, useEffect } from 'react';
import CanvasEngine, { CanvasEngineRef } from './components/Canvas/CanvasEngine';
import Toolbar from './components/Toolbar/Toolbar';
import DimOverlay, { DimMode } from './components/Overlay/DimOverlay';
import SpotlightOverlay from './components/Overlay/SpotlightOverlay';
import HelpModal from './components/Overlay/HelpModal';
import { useCommandStack } from './hooks/useCommandStack';
import { ToolType, DEFAULT_SETTINGS } from './types';

declare global {
    interface Window {
        pencilAPI: {
            toggleDrawingMode: () => Promise<boolean>;
            getDrawingMode: () => Promise<boolean>;
            onDrawingModeChanged: (callback: (isDrawing: boolean) => void) => void;
            setMouseEventsEnabled: (enabled: boolean) => void;
            onClearAll: (callback: () => void) => void;
            onToggleToolbar: (callback: () => void) => void;
            onToggleDim: (callback: () => void) => void;
            onToggleSpotlight: (callback: () => void) => void;
            onUndo: (callback: () => void) => void;
            onRedo: (callback: () => void) => void;
            sendCanvasState: (jsonState: string) => void;
            getSettings: () => Promise<Record<string, unknown>>;
            setSettings: (settings: Record<string, unknown>) => void;
            getServerUrl: () => Promise<string>;
            quitApp: () => void;
            getDisplays: () => Promise<Array<{ id: number, name: string, bounds: any, isPrimary: boolean }>>;
            setTargetDisplay: (displayId: number) => Promise<boolean>;
        };
    }
}

const App: React.FC = () => {
    const canvasRef = useRef<CanvasEngineRef>(null);
    const commandStack = useCommandStack();

    // Tool state
    const [activeTool, setActiveTool] = useState<ToolType>(DEFAULT_SETTINGS.lastTool);
    const [penColor, setPenColor] = useState(DEFAULT_SETTINGS.penColor);
    const [penWidth, setPenWidth] = useState(DEFAULT_SETTINGS.penWidth);
    const [highlighterColor] = useState(DEFAULT_SETTINGS.highlighterColor);
    const [highlighterWidth] = useState(DEFAULT_SETTINGS.highlighterWidth);

    // Overlay state
    const [dimEnabled, setDimEnabled] = useState(false);
    const [dimOpacity, setDimOpacity] = useState(DEFAULT_SETTINGS.dimOpacity);
    const [dimMode, setDimMode] = useState<DimMode>('dark');
    const [spotlightEnabled, setSpotlightEnabled] = useState(false);
    const [spotlightRadius, setSpotlightRadius] = useState(DEFAULT_SETTINGS.spotlightRadius);

    // UI state
    const [toolbarVisible, setToolbarVisible] = useState(true);
    const [isDrawingMode, setIsDrawingMode] = useState(false); // Start in passthrough
    const [serverUrl, setServerUrl] = useState('');
    const [showHelp, setShowHelp] = useState(false);
    const [displays, setDisplays] = useState<Array<{ id: number, name: string, bounds: any, isPrimary: boolean }>>([]);

    // Load settings and server URL on mount
    useEffect(() => {
        const api = window.pencilAPI;
        if (!api) return;

        api.getSettings().then((settings: Record<string, unknown>) => {
            if (settings.penColor) setPenColor(settings.penColor as string);
            if (settings.penWidth) setPenWidth(settings.penWidth as number);
            if (settings.dimOpacity) setDimOpacity(settings.dimOpacity as number);
            if (settings.spotlightRadius) setSpotlightRadius(settings.spotlightRadius as number);
            if (settings.lastTool) setActiveTool(settings.lastTool as ToolType);
            if (settings.dimMode) setDimMode(settings.dimMode as DimMode);
        }).catch(e => console.error('Failed to load initial settings', e));

        api.getServerUrl().then((url: string) => setServerUrl(url));
        api.getDrawingMode().then((mode: boolean) => setIsDrawingMode(mode));
        api.getDisplays().then((d) => setDisplays(d));
    }, []);

    // Listen to IPC events from main process
    useEffect(() => {
        const api = window.pencilAPI;
        if (!api) return;

        api.onDrawingModeChanged((isDrawing) => setIsDrawingMode(isDrawing));
        api.onClearAll(handleClearAll);
        api.onToggleToolbar(() => setToolbarVisible((v) => !v));
        api.onToggleDim(() => setDimEnabled((v) => !v));
        api.onToggleSpotlight(() => setSpotlightEnabled((v) => !v));
        api.onUndo(handleUndo);
        api.onRedo(handleRedo);
    }, []);

    // Handle Ctrl+V paste
    useEffect(() => {
        const handlePaste = async (e: ClipboardEvent) => {
            if (!isDrawingMode) return; // Only paste in drawing mode
            const items = e.clipboardData?.items;
            if (!items) return;

            for (const item of Array.from(items)) {
                if (item.type.startsWith('image/')) {
                    e.preventDefault();
                    const blob = item.getAsFile();
                    if (!blob) continue;

                    const reader = new FileReader();
                    reader.onload = () => {
                        canvasRef.current?.pasteImage(reader.result as string);
                    };
                    reader.readAsDataURL(blob);
                    break;
                }
            }
        };

        window.addEventListener('paste', handlePaste);
        return () => window.removeEventListener('paste', handlePaste);
    }, [isDrawingMode]);

    // Keyboard shortcuts
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (document.activeElement?.tagName === 'INPUT' || document.activeElement?.tagName === 'TEXTAREA') return;
            if (!isDrawingMode) return; // Only handle shortcuts in drawing mode

            if (e.ctrlKey && e.key === 'z' && !e.shiftKey) { e.preventDefault(); handleUndo(); }
            if (e.ctrlKey && (e.key === 'y' || (e.shiftKey && e.key === 'Z'))) { e.preventDefault(); handleRedo(); }

            if (!e.ctrlKey && !e.altKey && !e.shiftKey) {
                switch (e.key) {
                    case 'v': setActiveTool('select'); break;
                    case 'p': setActiveTool('pen'); break;
                    case 'h': setActiveTool('highlighter'); break;
                    case 'l': setActiveTool('line'); break;
                    case 'a': setActiveTool('arrow'); break;
                    case 'r': setActiveTool('rect'); break;
                    case 'e': setActiveTool('ellipse'); break;
                    case 't': setActiveTool('text'); break;
                    case 'x': setActiveTool('eraser'); break;
                }
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [isDrawingMode]);

    // ===== Toolbar hover: capture mouse in passthrough mode =====
    const handleToolbarMouseEnter = useCallback(() => {
        if (!isDrawingMode) {
            window.pencilAPI?.setMouseEventsEnabled(true);
        }
    }, [isDrawingMode]);

    const handleToolbarMouseLeave = useCallback(() => {
        if (!isDrawingMode) {
            window.pencilAPI?.setMouseEventsEnabled(false);
        }
    }, [isDrawingMode]);

    // Toggle drawing mode from toolbar button
    const handleToggleDrawingMode = useCallback(() => {
        window.pencilAPI?.toggleDrawingMode();
    }, []);

    const handleStateChange = useCallback((json: string) => {
        window.pencilAPI?.sendCanvasState(json);
    }, []);

    const handleBeforeAction = useCallback((json: string) => {
        commandStack.pushState(json);
    }, [commandStack.pushState]);

    const handleUndo = useCallback(() => {
        const currentJson = canvasRef.current?.getJSON() || '{}';
        const prevState = commandStack.undo(currentJson);
        if (prevState) canvasRef.current?.loadJSON(prevState);
    }, [commandStack.undo]);

    const handleRedo = useCallback(() => {
        const currentJson = canvasRef.current?.getJSON() || '{}';
        const nextState = commandStack.redo(currentJson);
        if (nextState) canvasRef.current?.loadJSON(nextState);
    }, [commandStack.redo]);

    const handleClearAll = useCallback(() => {
        const currentJson = canvasRef.current?.getJSON() || '{}';
        commandStack.pushState(currentJson);
        canvasRef.current?.clearAll();
        window.pencilAPI?.sendCanvasState('{}');
    }, [commandStack.pushState]);

    const handleColorChange = useCallback((color: string) => {
        setPenColor(color);
        window.pencilAPI?.setSettings({ penColor: color });
    }, []);

    const handleWidthChange = useCallback((width: number) => {
        setPenWidth(width);
        window.pencilAPI?.setSettings({ penWidth: width });
    }, []);

    const handleDimOpacityChange = useCallback((opacity: number) => {
        setDimOpacity(opacity);
        setDimEnabled(true);
        window.pencilAPI?.setSettings({ dimOpacity: opacity });
    }, []);

    const handleDimModeChange = useCallback((mode: DimMode) => {
        setDimMode(mode);
        window.pencilAPI?.setSettings({ dimMode: mode });
    }, []);

    const handleDimToggle = useCallback(() => {
        setDimEnabled((v) => !v);
    }, []);

    const handleSpotlightRadiusChange = useCallback((radius: number) => {
        setSpotlightRadius(radius);
        setSpotlightEnabled(true);
        window.pencilAPI?.setSettings({ spotlightRadius: radius });
    }, []);

    const handleSpotlightToggle = useCallback(() => {
        setSpotlightEnabled((v) => !v);
    }, []);

    const handleToolChange = useCallback((tool: ToolType) => {
        setActiveTool(tool);
        window.pencilAPI?.setSettings({ lastTool: tool });
    }, []);

    const handleQuit = useCallback(() => {
        window.pencilAPI?.quitApp();
    }, []);

    const handleDisplayChange = useCallback((displayId: number) => {
        window.pencilAPI?.setTargetDisplay(displayId);
        setToolbarVisible(false); // Hide toolbar temporarily to force re-render/avoid ghosts
        setTimeout(() => setToolbarVisible(true), 100);
    }, []);

    return (
        <>
            {/* Dim background overlay */}
            <DimOverlay enabled={dimEnabled && !spotlightEnabled} opacity={dimOpacity} mode={dimMode} />

            {/* Spotlight overlay */}
            <SpotlightOverlay
                enabled={spotlightEnabled}
                radius={spotlightRadius}
                opacity={dimOpacity}
            />

            {/* Main drawing canvas — only interactive in drawing mode */}
            <div style={{ pointerEvents: isDrawingMode ? 'auto' : 'none' }}>
                <CanvasEngine
                    ref={canvasRef}
                    activeTool={activeTool}
                    penColor={penColor}
                    penWidth={penWidth}
                    highlighterColor={highlighterColor}
                    highlighterWidth={highlighterWidth}
                    onStateChange={handleStateChange}
                    onBeforeAction={handleBeforeAction}
                />
            </div>

            {/* Floating toolbar — always interactive via hover capture */}
            <div
                onMouseEnter={handleToolbarMouseEnter}
                onMouseLeave={handleToolbarMouseLeave}
            >
                <Toolbar
                    activeTool={activeTool}
                    onToolChange={handleToolChange}
                    penColor={penColor}
                    onColorChange={handleColorChange}
                    penWidth={penWidth}
                    onWidthChange={handleWidthChange}
                    dimEnabled={dimEnabled}
                    dimOpacity={dimOpacity}
                    dimMode={dimMode}
                    onDimOpacityChange={handleDimOpacityChange}
                    onDimModeChange={handleDimModeChange}
                    onDimToggle={handleDimToggle}
                    spotlightEnabled={spotlightEnabled}
                    spotlightRadius={spotlightRadius}
                    onSpotlightRadiusChange={handleSpotlightRadiusChange}
                    onSpotlightToggle={handleSpotlightToggle}
                    onClearAll={handleClearAll}
                    onUndo={handleUndo}
                    onRedo={handleRedo}
                    canUndo={commandStack.canUndo}
                    canRedo={commandStack.canRedo}
                    isVisible={toolbarVisible}
                    isDrawingMode={isDrawingMode}
                    onToggleDrawingMode={handleToggleDrawingMode}
                    onShowHelp={() => setShowHelp(true)}
                    onQuit={handleQuit}
                    displays={displays}
                    onDisplayChange={handleDisplayChange}
                />
            </div>

            {/* Mode indicator */}
            {!isDrawingMode && toolbarVisible && (
                <div className="mode-indicator passthrough">
                    🖥️ 일반 모드 — Ctrl+Shift+D로 판서 시작
                </div>
            )}
            {isDrawingMode && (
                <div className="mode-indicator drawing">
                    ✏️ 판서 모드 — Ctrl+Shift+D로 일반 복귀
                </div>
            )}

            {/* Status bar */}
            {serverUrl && toolbarVisible && (
                <div
                    className="status-bar"
                    onMouseEnter={handleToolbarMouseEnter}
                    onMouseLeave={handleToolbarMouseLeave}
                >
                    <span className="status-dot" />
                    <span>뷰어: {serverUrl}</span>
                </div>
            )}

            {/* Help Modal */}
            <HelpModal isVisible={showHelp} onClose={() => setShowHelp(false)} />
        </>
    );
};

export default App;
