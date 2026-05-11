import React from 'react';

export type DimMode = 'dark' | 'light' | 'board';

interface DimOverlayProps {
    enabled: boolean;
    opacity: number;
    mode: DimMode;
}

const DimOverlay: React.FC<DimOverlayProps> = ({ enabled, opacity, mode }) => {
    if (!enabled) return null;

    let background: string;
    let backdropFilter = 'none';

    switch (mode) {
        case 'dark':
            background = `rgba(0, 0, 0, ${opacity})`;
            break;
        case 'light':
            background = `rgba(255, 255, 255, ${opacity})`;
            break;
        case 'board':
            background = `rgba(32, 66, 45, 1)`; // Solid chalkboard dark green
            break;
        default:
            background = `rgba(0, 0, 0, ${opacity})`;
            break;
    }

    return (
        <div
            className="dim-overlay"
            style={{
                backgroundColor: background,
                backdropFilter,
                WebkitBackdropFilter: backdropFilter
            }}
        />
    );
};

export default DimOverlay;
