import { setLocal } from "./shared/settings";
import { toggleInspector } from "./shared/odooTab";

chrome.commands.onCommand.addListener((command, tab) => {
    if (command === "toggle-inspector" && tab?.id) {
        toggleInspector(tab.id).catch(() => {}); // pages like chrome:// can't be scripted
    }
});

// From the floating button, see content/inspectorButton.js.
chrome.runtime.onMessage.addListener((message, sender) => {
    if (message === "toggle-inspector") {
        toggleInspector(sender.tab.id).catch(() => {});
    }
});

chrome.runtime.onInstalled.addListener(async ({ reason }) => {
    if (reason === "update") {
        await migrateFromV4();
    }
});

/** v4 synced the login password and the Odoo.sh projects. v5 keeps them on this device only. */
async function migrateFromV4() {
    const old = await chrome.storage.sync.get(null);
    const projectKeys = Object.keys(old).filter(key => key.startsWith("__project__"));
    if (projectKeys.length) {
        const list = projectKeys.map(key => old[key]).filter(project => project?.name);
        await setLocal("odooShProjects", { syncedAt: null, list });
    }
    if (old.showCustomLoginButton && old.customLoginButtonUsername) {
        await setLocal("customLoginUsers", [{ username: old.customLoginButtonUsername, password: old.customLoginButtonPassword || "" }]);
    }
    await chrome.storage.sync.remove([
        ...projectKeys,
        "showCustomLoginButton",
        "customLoginButtonUsername",
        "customLoginButtonPassword",
    ]);
}
