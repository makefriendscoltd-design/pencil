import React, { useEffect, useState, useRef } from 'react';

interface SpotlightOverlayProps {
    enabled: boolean;
    radius: number;
    opacity?: number;
}

const SpotlightOverlay: React.FC<SpotlightOverlayProps> = ({ enabled, radius, opacity = 0.65 }) => {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const [mousePos, setMousePos] = useState({ x: window.innerWidth / 2, y: window.innerHeight / 2 });
    const animFrameRef = useRef<number>(0);

    useEffect(() => {
        if (!enabled) return;

        const handleMouseMove = (e: MouseEvent) => {
            setMousePos({ x: e.clientX, y: e.clientY });
        };

        window.addEventListener('mousemove', handleMouseMove);
        return () => window.removeEventListener('mousemove', handleMouseMove);
    }, [enabled]);

    useEffect(() => {
        if (!enabled || !canvasRef.current) return;

        const canvas = canvasRef.current;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;

        const render = () => {
            ctx.clearRect(0, 0, canvas.width, canvas.height);

            // Fill with dark overlay
            ctx.fillStyle = `rgba(0, 0, 0, ${opacity})`;
            ctx.fillRect(0, 0, canvas.width, canvas.height);

            // Cut out spotlight circle with soft edge
            ctx.globalCompositeOperation = 'destination-out';

            const gradient = ctx.createRadialGradient(
                mousePos.x, mousePos.y, radius * 0.5,
                mousePos.x, mousePos.y, radius
            );
            gradient.addColorStop(0, 'rgba(0, 0, 0, 1)');
            gradient.addColorStop(0.7, 'rgba(0, 0, 0, 0.9)');
            gradient.addColorStop(1, 'rgba(0, 0, 0, 0)');

            ctx.fillStyle = gradient;
            ctx.beginPath();
            ctx.arc(mousePos.x, mousePos.y, radius, 0, Math.PI * 2);
            ctx.fill();

            ctx.globalCompositeOperation = 'source-over';
            animFrameRef.current = requestAnimationFrame(render);
        };

        render();

        return () => {
            cancelAnimationFrame(animFrameRef.current);
        };
    }, [enabled, mousePos, radius, opacity]);

    if (!enabled) return null;

    return (
        <canvas
            ref={canvasRef}
            className="spotlight-overlay"
            style={{
                width: '100vw',
                height: '100vh'
            }}
        />
    );
};

export default SpotlightOverlay;
