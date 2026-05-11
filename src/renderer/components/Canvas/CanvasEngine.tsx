import React, { useRef, useEffect, useCallback, forwardRef, useImperativeHandle } from 'react';
import * as fabric from 'fabric';
import { ToolType } from '../types';

interface CanvasEngineProps {
    activeTool: ToolType;
    penColor: string;
    penWidth: number;
    highlighterColor: string;
    highlighterWidth: number;
    onStateChange: (json: string) => void;
    onBeforeAction: (json: string) => void;
}

export interface CanvasEngineRef {
    getCanvas: () => fabric.Canvas | null;
    getJSON: () => string;
    loadJSON: (json: string) => void;
    clearAll: () => void;
    pasteImage: (dataUrl: string) => void;
}

const CanvasEngine = forwardRef<CanvasEngineRef, CanvasEngineProps>(
    ({ activeTool, penColor, penWidth, highlighterColor, highlighterWidth, onStateChange, onBeforeAction }, ref) => {
        const canvasRef = useRef<HTMLCanvasElement>(null);
        const fabricRef = useRef<fabric.Canvas | null>(null);
        const isDrawingShape = useRef(false);
        const shapeStartPoint = useRef<{ x: number; y: number } | null>(null);
        const activeShape = useRef<fabric.Object | null>(null);
        const activeToolRef = useRef<ToolType>(activeTool);

        // Keep activeToolRef in sync
        useEffect(() => {
            activeToolRef.current = activeTool;
        }, [activeTool]);

        // Initialize fabric canvas
        useEffect(() => {
            if (!canvasRef.current) return;

            const canvas = new fabric.Canvas(canvasRef.current, {
                width: window.innerWidth,
                height: window.innerHeight,
                backgroundColor: 'transparent',
                selection: true,
                preserveObjectStacking: true
            });

            fabricRef.current = canvas;

            const handleResize = () => {
                canvas.setDimensions({
                    width: window.innerWidth,
                    height: window.innerHeight
                });
                canvas.renderAll();
            };
            window.addEventListener('resize', handleResize);

            const emitChange = () => {
                const json = JSON.stringify(canvas.toJSON(['id']));
                onStateChange(json);
            };

            canvas.on('object:modified', emitChange);
            canvas.on('object:added', emitChange);
            canvas.on('object:removed', emitChange);
            canvas.on('path:created', emitChange);

            return () => {
                window.removeEventListener('resize', handleResize);
                canvas.dispose();
                fabricRef.current = null;
            };
        }, []);

        const saveBeforeAction = useCallback(() => {
            const canvas = fabricRef.current;
            if (!canvas) return;
            const json = JSON.stringify(canvas.toJSON(['id']));
            onBeforeAction(json);
        }, [onBeforeAction]);

        // ========== Stable event handlers using refs to avoid stale closures ==========

        const penColorRef = useRef(penColor);
        const penWidthRef = useRef(penWidth);
        useEffect(() => { penColorRef.current = penColor; }, [penColor]);
        useEffect(() => { penWidthRef.current = penWidth; }, [penWidth]);

        const handleMouseDown = useCallback((e: fabric.TEvent) => {
            const canvas = fabricRef.current;
            if (!canvas || !e.pointer) return;
            const tool = activeToolRef.current;
            const color = penColorRef.current;
            const width = penWidthRef.current;

            // Eraser: click to remove object
            if (tool === 'eraser') {
                if (e.target) {
                    saveBeforeAction();
                    canvas.remove(e.target);
                    canvas.renderAll();
                }
                return;
            }

            // Text: click to place text box
            if (tool === 'text') {
                if (e.target && e.target.type === 'i-text') return;
                saveBeforeAction();
                const text = new fabric.IText('텍스트 입력', {
                    left: e.pointer.x,
                    top: e.pointer.y,
                    fontSize: 24,
                    fill: color,
                    fontFamily: 'Segoe UI, sans-serif',
                    selectable: true,
                    evented: true
                });
                canvas.add(text);
                canvas.setActiveObject(text);
                text.enterEditing();
                canvas.renderAll();
                return;
            }

            // Shape tools: start drawing
            if (['line', 'arrow', 'rect', 'ellipse'].includes(tool)) {
                saveBeforeAction();
                isDrawingShape.current = true;
                shapeStartPoint.current = { x: e.pointer.x, y: e.pointer.y };

                let shape: fabric.Object;
                const props = {
                    left: e.pointer.x,
                    top: e.pointer.y,
                    stroke: color,
                    strokeWidth: width,
                    fill: 'transparent',
                    selectable: false,
                    evented: false
                };

                switch (tool) {
                    case 'line':
                    case 'arrow':
                        shape = new fabric.Line(
                            [e.pointer.x, e.pointer.y, e.pointer.x, e.pointer.y],
                            { ...props, fill: undefined }
                        );
                        break;
                    case 'rect':
                        shape = new fabric.Rect({ ...props, width: 0, height: 0 });
                        break;
                    case 'ellipse':
                        shape = new fabric.Ellipse({ ...props, rx: 0, ry: 0 });
                        break;
                    default:
                        return;
                }

                canvas.add(shape);
                activeShape.current = shape;
            }
        }, [saveBeforeAction]);

        const handleMouseMove = useCallback((e: fabric.TEvent) => {
            if (!isDrawingShape.current || !shapeStartPoint.current || !activeShape.current || !e.pointer) return;

            const canvas = fabricRef.current;
            if (!canvas) return;

            const start = shapeStartPoint.current;
            const current = e.pointer;
            const tool = activeToolRef.current;

            switch (tool) {
                case 'line':
                case 'arrow':
                    (activeShape.current as fabric.Line).set({ x2: current.x, y2: current.y });
                    break;
                case 'rect': {
                    const left = Math.min(start.x, current.x);
                    const top = Math.min(start.y, current.y);
                    (activeShape.current as fabric.Rect).set({
                        left, top,
                        width: Math.abs(current.x - start.x),
                        height: Math.abs(current.y - start.y)
                    });
                    break;
                }
                case 'ellipse': {
                    const rx = Math.abs(current.x - start.x) / 2;
                    const ry = Math.abs(current.y - start.y) / 2;
                    (activeShape.current as fabric.Ellipse).set({
                        left: Math.min(start.x, current.x),
                        top: Math.min(start.y, current.y),
                        rx, ry
                    });
                    break;
                }
            }
            canvas.renderAll();
        }, []);

        const handleMouseUp = useCallback(() => {
            const canvas = fabricRef.current;
            if (!canvas) return;

            const tool = activeToolRef.current;
            const color = penColorRef.current;

            if (tool === 'arrow' && activeShape.current) {
                const line = activeShape.current as fabric.Line;
                const x1 = line.x1 ?? 0, y1 = line.y1 ?? 0;
                const x2 = line.x2 ?? 0, y2 = line.y2 ?? 0;
                const angle = Math.atan2(y2 - y1, x2 - x1);
                const headLen = 15;

                const arrowHead = new fabric.Polygon(
                    [
                        { x: x2, y: y2 },
                        { x: x2 - headLen * Math.cos(angle - Math.PI / 6), y: y2 - headLen * Math.sin(angle - Math.PI / 6) },
                        { x: x2 - headLen * Math.cos(angle + Math.PI / 6), y: y2 - headLen * Math.sin(angle + Math.PI / 6) }
                    ],
                    { fill: color, stroke: color, strokeWidth: 1, selectable: false, evented: false }
                );
                canvas.add(arrowHead);
            }

            isDrawingShape.current = false;
            shapeStartPoint.current = null;
            activeShape.current = null;
            canvas.renderAll();
        }, []);

        // ========== Tool mode switching (single cleanup point) ==========
        useEffect(() => {
            const canvas = fabricRef.current;
            if (!canvas) return;

            // CLEAN UP: remove all custom event listeners first
            canvas.off('mouse:down', handleMouseDown);
            canvas.off('mouse:move', handleMouseMove);
            canvas.off('mouse:up', handleMouseUp);

            // Reset all modes
            canvas.isDrawingMode = false;
            canvas.selection = false;
            canvas.defaultCursor = 'crosshair';

            switch (activeTool) {
                case 'pen':
                    canvas.isDrawingMode = true;
                    canvas.freeDrawingBrush = new fabric.PencilBrush(canvas);
                    canvas.freeDrawingBrush.color = penColor;
                    canvas.freeDrawingBrush.width = penWidth;
                    break;

                case 'highlighter':
                    canvas.isDrawingMode = true;
                    canvas.freeDrawingBrush = new fabric.PencilBrush(canvas);
                    canvas.freeDrawingBrush.color = highlighterColor + '80';
                    canvas.freeDrawingBrush.width = highlighterWidth;
                    break;

                case 'eraser':
                    canvas.defaultCursor = 'not-allowed';
                    canvas.forEachObject((obj) => { obj.selectable = false; obj.evented = true; });
                    canvas.on('mouse:down', handleMouseDown);
                    break;

                case 'select':
                    canvas.selection = true;
                    canvas.defaultCursor = 'default';
                    canvas.forEachObject((obj) => { obj.selectable = true; obj.evented = true; });
                    break;

                case 'text':
                    canvas.defaultCursor = 'text';
                    canvas.on('mouse:down', handleMouseDown);
                    break;

                case 'line':
                case 'arrow':
                case 'rect':
                case 'ellipse':
                    canvas.on('mouse:down', handleMouseDown);
                    canvas.on('mouse:move', handleMouseMove);
                    canvas.on('mouse:up', handleMouseUp);
                    break;

                case 'image':
                    // Image mode: just set cursor, Ctrl+V handled externally
                    canvas.defaultCursor = 'copy';
                    canvas.selection = true;
                    canvas.forEachObject((obj) => { obj.selectable = true; obj.evented = true; });
                    break;
            }

            // For non-interactive tools, disable object interaction
            if (!['select', 'eraser', 'image'].includes(activeTool)) {
                canvas.forEachObject((obj) => {
                    obj.selectable = false;
                    obj.evented = false;
                });
            }

            // Cleanup on tool change
            return () => {
                canvas.off('mouse:down', handleMouseDown);
                canvas.off('mouse:move', handleMouseMove);
                canvas.off('mouse:up', handleMouseUp);
            };
        }, [activeTool, penColor, penWidth, highlighterColor, highlighterWidth]);

        // Expose canvas methods via ref
        useImperativeHandle(ref, () => ({
            getCanvas: () => fabricRef.current,
            getJSON: () => {
                const canvas = fabricRef.current;
                return canvas ? JSON.stringify(canvas.toJSON(['id'])) : '{}';
            },
            loadJSON: (json: string) => {
                const canvas = fabricRef.current;
                if (!canvas) return;
                canvas.loadFromJSON(json).then(() => {
                    canvas.renderAll();
                });
            },
            clearAll: () => {
                const canvas = fabricRef.current;
                if (!canvas) return;
                canvas.clear();
                canvas.backgroundColor = 'transparent';
                canvas.renderAll();
            },
            pasteImage: (dataUrl: string) => {
                const canvas = fabricRef.current;
                if (!canvas) return;

                fabric.FabricImage.fromURL(dataUrl).then((img) => {
                    const maxW = window.innerWidth * 0.5;
                    const maxH = window.innerHeight * 0.5;
                    const scale = Math.min(1, maxW / (img.width || 1), maxH / (img.height || 1));

                    img.set({
                        left: window.innerWidth / 2 - ((img.width || 0) * scale) / 2,
                        top: window.innerHeight / 2 - ((img.height || 0) * scale) / 2,
                        scaleX: scale,
                        scaleY: scale,
                        selectable: true,
                        evented: true
                    });

                    saveBeforeAction();
                    canvas.add(img);
                    canvas.setActiveObject(img);
                    canvas.renderAll();
                });
            }
        }), [saveBeforeAction]);

        return (
            <div className="canvas-container">
                <canvas ref={canvasRef} />
            </div>
        );
    }
);

CanvasEngine.displayName = 'CanvasEngine';
export default CanvasEngine;
