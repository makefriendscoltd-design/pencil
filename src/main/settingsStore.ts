import Store from 'electron-store';

interface SettingsSchema {
    penColor: string;
    penWidth: number;
    highlighterColor: string;
    highlighterWidth: number;
    dimOpacity: number;
    spotlightRadius: number;
    serverPort: number;
    lastTool: string;
}

const store = new Store<SettingsSchema>({
    name: 'pencil-settings',
    defaults: {
        penColor: '#ff3b30',
        penWidth: 3,
        highlighterColor: '#ffcc02',
        highlighterWidth: 20,
        dimOpacity: 0.5,
        spotlightRadius: 120,
        serverPort: 38470,
        lastTool: 'pen'
    }
});

export function getSettings(): SettingsSchema {
    return store.store;
}

export function setSettings(settings: Partial<SettingsSchema>): void {
    for (const [key, value] of Object.entries(settings)) {
        store.set(key as keyof SettingsSchema, value);
    }
}

export function getSetting<K extends keyof SettingsSchema>(key: K): SettingsSchema[K] {
    return store.get(key);
}
