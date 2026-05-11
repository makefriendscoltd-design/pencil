import React, { useState } from 'react';
import { ToolType } from '../../types';
import { DimMode } from '../Overlay/DimOverlay';

interface ToolbarProps {
    activeTool: ToolType;
    onToolChange: (tool: ToolType) => void;
    penColor: string;
    onColorChange: (color: string) => void;
    penWidth: number;
    onWidthChange: (width: number) => void;
    dimEnabled: boolean;
    dimOpacity: number;
    dimMode: DimMode;
    onDimOpacityChange: (opacity: number) => void;
    onDimModeChange: (mode: DimMode) => void;
    onDimToggle: () => void;
    spotlightEnabled: boolean;
    spotlightRadius: number;
    onSpotlightRadiusChange: (radius: number) => void;
    onSpotlightToggle: () => void;
    onClearAll: () => void;
    onUndo: () => void;
    onRedo: () => void;
    canUndo: boolean;
    canRedo: boolean;
    isVisible: boolean;
    isDrawingMode: boolean;
    onToggleDrawingMode: () => void;
    onShowHelp: () => void;
    onQuit: () => void;
    displays?: Array<{ id: number, name: string }>;
    onDisplayChange?: (displayId: number) => void;
}

const COLORS = ['#ff3b30', '#ff9500', '#ffcc02', '#30d158', '#007aff', '#af52de', '#ffffff', '#000000'];

type PopoverType = 'width' | 'dim' | 'spotlight' | 'display' | null;

// SVG Icons for clarity
const Icons = {
    select: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M3 3l7.07 16.97 2.51-7.39 7.39-2.51L3 3z" />
        </svg>
    ),
    pen: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M12 19l7-7 3 3-7 7-3-3z" /><path d="M18 13l-1.5-7.5L2 2l3.5 14.5L13 18l5-5z" />
            <path d="M2 2l7.586 7.586" /><circle cx="11" cy="11" r="2" />
        </svg>
    ),
    highlighter: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M9 11l-6 6v3h9l3-3" /><path d="M22 12l-4.6 4.6a2 2 0 01-2.8 0l-5.2-5.2a2 2 0 010-2.8L14 4" />
        </svg>
    ),
    line: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <line x1="5" y1="19" x2="19" y2="5" />
        </svg>
    ),
    arrow: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <line x1="5" y1="19" x2="19" y2="5" /><polyline points="10 5 19 5 19 14" />
        </svg>
    ),
    rect: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <rect x="3" y="3" width="18" height="18" rx="2" />
        </svg>
    ),
    ellipse: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <ellipse cx="12" cy="12" rx="10" ry="7" />
        </svg>
    ),
    text: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <polyline points="4 7 4 4 20 4 20 7" /><line x1="9" y1="20" x2="15" y2="20" />
            <line x1="12" y1="4" x2="12" y2="20" />
        </svg>
    ),
    image: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <rect x="3" y="3" width="18" height="18" rx="2" /><circle cx="8.5" cy="8.5" r="1.5" />
            <path d="M21 15l-5-5L5 21" />
        </svg>
    ),
    eraser: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M20 20H7L3 16a1 1 0 010-1.4l9.6-9.6a1 1 0 011.4 0l7 7a1 1 0 010 1.4L15 20" />
            <path d="M6 12l6-6" />
        </svg>
    ),
    undo: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M3 7v6h6" /><path d="M21 17a9 9 0 00-9-9 9 9 0 00-6 2.3L3 13" />
        </svg>
    ),
    redo: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M21 7v6h-6" /><path d="M3 17a9 9 0 019-9 9 9 0 016 2.3L21 13" />
        </svg>
    ),
    dim: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="12" cy="12" r="10" /><path d="M12 2a10 10 0 000 20" fill="currentColor" opacity="0.3" />
        </svg>
    ),
    spotlight: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="12" cy="12" r="4" /><path d="M12 2v2" /><path d="M12 20v2" />
            <path d="M4.93 4.93l1.41 1.41" /><path d="M17.66 17.66l1.41 1.41" />
            <path d="M2 12h2" /><path d="M20 12h2" /><path d="M6.34 17.66l-1.41 1.41" />
            <path d="M19.07 4.93l-1.41 1.41" />
        </svg>
    ),
    trash: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M3 6h18" /><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" />
            <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" />
        </svg>
    ),
    width: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <line x1="3" y1="6" x2="21" y2="6" strokeWidth="1" />
            <line x1="3" y1="12" x2="21" y2="12" strokeWidth="3" />
            <line x1="3" y1="18" x2="21" y2="18" strokeWidth="5" />
        </svg>
    ),
    drawMode: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M17 3a2.85 2.85 0 114 4L7.5 20.5 2 22l1.5-5.5L17 3z" />
        </svg>
    ),
    passthrough: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <rect x="2" y="3" width="20" height="14" rx="2" />
            <line x1="8" y1="21" x2="16" y2="21" /><line x1="12" y1="17" x2="12" y2="21" />
        </svg>
    ),
    power: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M18.36 6.64a9 9 0 11-12.73 0" /><line x1="12" y1="2" x2="12" y2="12" />
        </svg>
    ),
    help: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="12" cy="12" r="10" />
            <path d="M9.09 9a3 3 0 015.83 1c0 2-3 3-3 3" />
            <line x1="12" y1="17" x2="12.01" y2="17" />
        </svg>
    ),
    monitor: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <rect x="2" y="3" width="20" height="14" rx="2" />
            <line x1="8" y1="21" x2="16" y2="21" />
            <line x1="12" y1="17" x2="12" y2="21" />
        </svg>
    )
};

const Toolbar: React.FC<ToolbarProps> = ({
    activeTool,
    onToolChange,
    penColor,
    onColorChange,
    penWidth,
    onWidthChange,
    dimEnabled,
    dimOpacity,
    dimMode,
    onDimOpacityChange,
    onDimModeChange,
    onDimToggle,
    spotlightEnabled,
    spotlightRadius,
    onSpotlightRadiusChange,
    onSpotlightToggle,
    onClearAll,
    onUndo,
    onRedo,
    canUndo,
    canRedo,
    isVisible,
    isDrawingMode,
    onToggleDrawingMode,
    onShowHelp,
    onQuit,
    displays = [],
    onDisplayChange,
}) => {
    const [openPopover, setOpenPopover] = useState<PopoverType>(null);

    const togglePopover = (type: PopoverType) => {
        setOpenPopover(openPopover === type ? null : type);
    };

    const ToolBtn: React.FC<{
        tool?: ToolType;
        icon: React.ReactNode;
        label: string;
        onClick?: () => void;
        className?: string;
        disabled?: boolean;
    }> = ({ tool, icon, label, onClick, className = '', disabled }) => (
        <button
            className={`tool-btn ${tool && activeTool === tool ? 'active' : ''} ${className}`}
            title={label}
            disabled={disabled}
            onClick={() => {
                if (onClick) onClick();
                else if (tool) onToolChange(tool);
            }}
            style={{ opacity: disabled ? 0.3 : 1 }}
        >
            <span className="tool-icon">{icon}</span>
            <span className="tool-label">{label}</span>
        </button>
    );

    return (
        <div className={`toolbar ${isVisible ? '' : 'hidden'}`}>
            {/* Drawing mode toggle — most important button */}
            <button
                className={`tool-btn draw-toggle ${isDrawingMode ? 'drawing' : 'passthrough'}`}
                onClick={onToggleDrawingMode}
                title={isDrawingMode ? '일반 모드로 전환 (Ctrl+Shift+D)' : '판서 모드로 전환 (Ctrl+Shift+D)'}
            >
                <span className="tool-icon">{isDrawingMode ? Icons.drawMode : Icons.passthrough}</span>
                <span className="tool-label">{isDrawingMode ? '판서 중' : '일반'}</span>
            </button>
            <div className="toolbar-divider" />

            {/* Select */}
            <ToolBtn tool="select" icon={Icons.select} label="선택" />
            <div className="toolbar-divider" />

            {/* Drawing */}
            <ToolBtn tool="pen" icon={Icons.pen} label="펜" />
            <ToolBtn tool="highlighter" icon={Icons.highlighter} label="형광펜" />
            <div className="toolbar-divider" />

            {/* Shapes */}
            <ToolBtn tool="line" icon={Icons.line} label="직선" />
            <ToolBtn tool="arrow" icon={Icons.arrow} label="화살표" />
            <ToolBtn tool="rect" icon={Icons.rect} label="사각형" />
            <ToolBtn tool="ellipse" icon={Icons.ellipse} label="원" />
            <div className="toolbar-divider" />

            {/* Text & Image */}
            <ToolBtn tool="text" icon={Icons.text} label="텍스트" />
            <ToolBtn tool="image" icon={Icons.image} label="이미지" />
            <div className="toolbar-divider" />

            {/* Colors */}
            <div className="color-picker-group">
                {COLORS.map((c) => (
                    <div
                        key={c}
                        className={`color-swatch ${penColor === c ? 'selected' : ''}`}
                        style={{ backgroundColor: c, border: c === '#000000' ? '1px solid #555' : undefined }}
                        onClick={() => onColorChange(c)}
                    />
                ))}
            </div>
            <div className="toolbar-divider" />

            {/* Stroke width */}
            <div style={{ position: 'relative' }}>
                <ToolBtn icon={Icons.width} label={`굵기 ${penWidth}`} onClick={() => togglePopover('width')} />
                {openPopover === 'width' && (
                    <div className="slider-popover">
                        <label>선 굵기: {penWidth}px</label>
                        <input type="range" min={1} max={30} value={penWidth}
                            onChange={(e) => onWidthChange(Number(e.target.value))} />
                    </div>
                )}
            </div>

            {/* Eraser */}
            <ToolBtn tool="eraser" icon={Icons.eraser} label="지우개" />
            <div className="toolbar-divider" />

            {/* Undo / Redo */}
            <ToolBtn icon={Icons.undo} label="실행취소" onClick={onUndo} disabled={!canUndo} />
            <ToolBtn icon={Icons.redo} label="다시실행" onClick={onRedo} disabled={!canRedo} />
            <div className="toolbar-divider" />

            {/* Dim overlay with mode selector */}
            <div style={{ position: 'relative' }}>
                <ToolBtn
                    icon={Icons.dim}
                    label="배경 딤"
                    onClick={() => togglePopover('dim')}
                    className={dimEnabled ? 'active' : ''}
                />
                {openPopover === 'dim' && (
                    <div className="slider-popover" style={{ minWidth: 220 }}>
                        {dimMode !== 'board' && (
                            <>
                                <label>배경 투명도: {Math.round(dimOpacity * 100)}%</label>
                                <input type="range" min={10} max={90} value={dimOpacity * 100}
                                    onChange={(e) => onDimOpacityChange(Number(e.target.value) / 100)} />
                            </>
                        )}
                        <div className="dim-mode-selector">
                            <button className={`dim-mode-btn ${dimMode === 'dark' ? 'active' : ''}`}
                                onClick={() => { onDimModeChange('dark'); if (!dimEnabled) onDimToggle(); }}>
                                🌑 어둡게
                            </button>
                            <button className={`dim-mode-btn ${dimMode === 'light' ? 'active' : ''}`}
                                onClick={() => { onDimModeChange('light'); if (!dimEnabled) onDimToggle(); }}>
                                ☀️ 밝게
                            </button>
                            <button className={`dim-mode-btn ${dimMode === 'board' ? 'active' : ''}`}
                                onClick={() => { onDimModeChange('board'); if (!dimEnabled) onDimToggle(); }}>
                                🟩 칠판
                            </button>
                        </div>
                        <button
                            className="dim-mode-btn"
                            style={{
                                width: '100%',
                                marginTop: 8,
                                borderColor: dimEnabled ? 'var(--danger)' : 'var(--accent)',
                                color: dimEnabled ? 'var(--danger)' : '#fff',
                                backgroundColor: dimEnabled ? 'transparent' : 'var(--accent)'
                            }}
                            onClick={onDimToggle}
                        >
                            {dimEnabled ? '끄기' : '켜기'}
                        </button>
                    </div>
                )}
            </div>

            {/* Spotlight */}
            <div style={{ position: 'relative' }}>
                <ToolBtn
                    icon={Icons.spotlight}
                    label="스포트라이트"
                    onClick={() => togglePopover('spotlight')}
                    className={spotlightEnabled ? 'active' : ''}
                />
                {openPopover === 'spotlight' && (
                    <div className="slider-popover">
                        <label>스포트라이트 크기: {spotlightRadius}px</label>
                        <input type="range" min={50} max={400} value={spotlightRadius}
                            onChange={(e) => onSpotlightRadiusChange(Number(e.target.value))} />
                        <button
                            className="dim-mode-btn"
                            style={{
                                width: '100%',
                                marginTop: 8,
                                borderColor: spotlightEnabled ? 'var(--danger)' : 'var(--accent)',
                                color: spotlightEnabled ? 'var(--danger)' : '#fff',
                                backgroundColor: spotlightEnabled ? 'transparent' : 'var(--accent)'
                            }}
                            onClick={onSpotlightToggle}
                        >
                            {spotlightEnabled ? '끄기' : '켜기'}
                        </button>
                    </div>
                )}
            </div>
            <div className="toolbar-divider" />

            {/* Display Switcher (only shown if multi-monitor) */}
            {displays && displays.length > 1 && (
                <div style={{ position: 'relative' }}>
                    <ToolBtn icon={Icons.monitor} label="모니터" onClick={() => togglePopover('display')} />
                    {openPopover === 'display' && (
                        <div className="slider-popover" style={{ minWidth: 150, padding: '8px' }}>
                            <label style={{ marginBottom: 8, paddingLeft: 4 }}>대상 모니터 선택</label>
                            {displays.map(d => (
                                <button
                                    key={d.id}
                                    className="dim-mode-btn"
                                    style={{ width: '100%', marginBottom: 4, display: 'block', padding: '6px' }}
                                    onClick={() => onDisplayChange && onDisplayChange(d.id)}
                                >
                                    {d.name}
                                </button>
                            ))}
                        </div>
                    )}
                </div>
            )}
            {displays && displays.length > 1 && <div className="toolbar-divider" />}

            {/* Help */}
            <ToolBtn icon={Icons.help} label="설명서" onClick={onShowHelp} />
            <div className="toolbar-divider" />

            {/* Clear all */}
            <ToolBtn icon={Icons.trash} label="전체삭제" onClick={onClearAll} className="danger" />
            <div className="toolbar-divider" />

            {/* Quit App */}
            <ToolBtn icon={Icons.power} label="종료" onClick={onQuit} className="danger" />
        </div>
    );
};

export default Toolbar;
