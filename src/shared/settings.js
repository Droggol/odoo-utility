// Everything the extension saves.

// Settings and their defaults, synced across the user's browsers.
export const DEFAULTS = {
    theme: "system", // "system" | "light" | "dark"
    showLoginButtons: true,
    builtinLoginUsers: ["admin", "demo", "portal"],
    showOdooShProjects: true,
    showRecentProjects: true,
    showReportHtml: true, // "PDF" and "HTML" buttons in the Print menu
    enableInspector: false,
    askInspector: true, // the popup asks once to turn the inspector on
    inspectorDock: "right", // "left" | "right"
    inspectorWidth: 400, // pixels
    showInspectorButton: true, // the floating button in Odoo's backend
    inspectorButtonTop: 50, // percent of the window's height
};

// Kept on this device only: passwords and long lists.
const LOCAL_DEFAULTS = {
    customLoginUsers: [], // [{ username, password }]
    odooShProjects: { syncedAt: null, list: [] }, // list: [{ name, url, github, version, location }]
    recentProjects: [], // project names, most recent first
};

export async function getSettings() {
    return { ...DEFAULTS, ...(await chrome.storage.sync.get(Object.keys(DEFAULTS))) };
}

export function saveSettings(patch) {
    return chrome.storage.sync.set(patch);
}

export async function getLocal(key) {
    const stored = await chrome.storage.local.get(key);
    return stored[key] ?? LOCAL_DEFAULTS[key];
}

export function setLocal(key, value) {
    return chrome.storage.local.set({ [key]: value });
}
