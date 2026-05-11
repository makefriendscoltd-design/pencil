import express from 'express';
import http from 'http';
import { Server as SocketIOServer } from 'socket.io';
import path from 'path';
import { app } from 'electron';
import fs from 'fs';
import { getLocalIP } from './networkUtils';

let io: SocketIOServer | null = null;
let httpServer: http.Server | null = null;
let currentCanvasState: string = '{}';

export function startServer(port: number): { url: string; io: SocketIOServer } {
    const expressApp = express();
    httpServer = http.createServer(expressApp);
    io = new SocketIOServer(httpServer, {
        cors: { origin: '*' }
    });

    // Serve node_modules libraries for the viewer
    const nodeModulesPath = path.join(app.getAppPath(), 'node_modules');
    expressApp.use('/lib/fabric', express.static(path.join(nodeModulesPath, 'fabric', 'dist')));
    expressApp.use('/lib/socket.io', express.static(path.join(nodeModulesPath, 'socket.io', 'client-dist')));

    // Serve viewer page
    expressApp.get('/', (_req, res) => {
        // In production, viewer.html is in resources
        let viewerPath = path.join(__dirname, 'server', 'viewer.html');
        if (!fs.existsSync(viewerPath)) {
            viewerPath = path.join(app.getAppPath(), 'src', 'main', 'server', 'viewer.html');
        }
        if (!fs.existsSync(viewerPath)) {
            // Try extraResources path
            viewerPath = path.join(process.resourcesPath || '', 'viewer.html');
        }
        if (fs.existsSync(viewerPath)) {
            res.sendFile(viewerPath);
        } else {
            res.send(`
        <!DOCTYPE html>
        <html><body style="background:#111;color:#fff;font-family:sans-serif;display:flex;align-items:center;justify-content:center;height:100vh;margin:0">
        <h1>Pencil Viewer — viewer.html not found</h1>
        </body></html>
      `);
        }
    });

    // Socket.IO connection
    io.on('connection', (socket) => {
        console.log(`[Pencil Server] Viewer connected: ${socket.id}`);

        // Send current state immediately
        socket.emit('canvas-state', currentCanvasState);

        socket.on('disconnect', () => {
            console.log(`[Pencil Server] Viewer disconnected: ${socket.id}`);
        });
    });

    httpServer.listen(port, '0.0.0.0', () => {
        console.log(`[Pencil Server] Running on port ${port}`);
    });

    const ip = getLocalIP();
    const url = `http://${ip}:${port}`;

    return { url, io };
}

export function broadcastCanvasState(jsonState: string): void {
    currentCanvasState = jsonState;
    if (io) {
        io.emit('canvas-state', jsonState);
    }
}

export function stopServer(): void {
    if (httpServer) {
        httpServer.close();
        httpServer = null;
    }
    if (io) {
        io.close();
        io = null;
    }
}
