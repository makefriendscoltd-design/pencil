import { useRef, useCallback, useState } from 'react';

interface CommandStackState {
    canUndo: boolean;
    canRedo: boolean;
}

// Store Fabric.js canvas JSON snapshots for undo/redo
export function useCommandStack(maxSize = 50) {
    const undoStack = useRef<string[]>([]);
    const redoStack = useRef<string[]>([]);
    const [state, setState] = useState<CommandStackState>({ canUndo: false, canRedo: false });

    const pushState = useCallback((canvasJSON: string) => {
        undoStack.current.push(canvasJSON);
        if (undoStack.current.length > maxSize) {
            undoStack.current.shift();
        }
        redoStack.current = []; // Clear redo on new action
        setState({ canUndo: undoStack.current.length > 0, canRedo: false });
    }, [maxSize]);

    const undo = useCallback(
        (currentState: string): string | null => {
            if (undoStack.current.length === 0) return null;
            const prev = undoStack.current.pop()!;
            redoStack.current.push(currentState);
            setState({
                canUndo: undoStack.current.length > 0,
                canRedo: true
            });
            return prev;
        },
        []
    );

    const redo = useCallback(
        (currentState: string): string | null => {
            if (redoStack.current.length === 0) return null;
            const next = redoStack.current.pop()!;
            undoStack.current.push(currentState);
            setState({
                canUndo: true,
                canRedo: redoStack.current.length > 0
            });
            return next;
        },
        []
    );

    const clear = useCallback(() => {
        undoStack.current = [];
        redoStack.current = [];
        setState({ canUndo: false, canRedo: false });
    }, []);

    return { pushState, undo, redo, clear, ...state };
}
