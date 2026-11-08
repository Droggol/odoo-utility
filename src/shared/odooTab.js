// Reads the Odoo page in a browser tab and opens the inspector there.
import { getSettings } from "./settings";

/**
 * Returns null when the page is not an Odoo backend.
 * Runs inside the page, so it can't use anything from outside this function.
 */
export function readOdooInfo() {
    const odoo = window.odoo;
    if (!odoo?.loader?.modules || !odoo.__WOWL_DEBUG__) {
        return null;
    }
    const modules = odoo.loader.modules;
    const session = modules.get("@web/session")?.session || {};
    const env = odoo.__WOWL_DEBUG__.root.env;
    const versionInfo = session.server_version_info || [];
    const major = String(versionInfo[0]).replace("saas~", "");
    return {
        isBackend: Boolean(env.services.action),
        host: location.host,
        major: parseInt(major),
        version: `${major}.${versionInfo[1]}`,
        edition: versionInfo[5] === "e" ? "Enterprise" : "Community",
        db: session.db,
    };
}

export async function readOdooTab(tabId) {
    try {
        const [{ result }] = await chrome.scripting.executeScript({ target: { tabId }, world: "MAIN", func: readOdooInfo });
        return result;
    } catch {
        return null; // browser pages (chrome://, the web store...) can't be scripted
    }
}

/**
 * Saves the sidebar's side and width, sent by saveLayout() in inspector/pageLayout.js.
 * Runs next to the page, where chrome.storage works. It can't use anything from outside this function either.
 */
function saveSidebarLayout() {
    document.addEventListener("odoo-utility:save-layout", event => {
        const { dock, width } = JSON.parse(event.detail);
        // Any page can send this event, so check the values.
        if (["left", "right"].includes(dock) && width >= 320 && width <= 800) {
            chrome.storage.sync.set({ inspectorDock: dock, inspectorWidth: width });
        }
    });
}

export async function toggleInspector(tabId) {
    const { enableInspector, theme, inspectorDock, inspectorWidth } = await getSettings();
    if (!enableInspector) {
        return;
    }
    const run = (details) => chrome.scripting.executeScript({ target: { tabId }, world: "MAIN", ...details });
    const [{ result: loaded }] = await run({ func: () => Boolean(window.__odooUtilityInspector) });
    if (!loaded) {
        await run({ files: ["inspector.js"] });
        await run({ func: saveSidebarLayout, world: "ISOLATED" });
    }
    await run({ func: options => window.__odooUtilityInspector.toggle(options), args: [{ theme, dock: inspectorDock, width: inspectorWidth }] });
}
