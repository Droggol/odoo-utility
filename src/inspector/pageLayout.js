// Makes the Odoo page narrower while the sidebar is open, so nothing is behind the sidebar.
// layout: { dock: "left" | "right", width: pixels }
import { setPageWidth } from "./odoo";

const page = document.documentElement;
const pageStyle = document.createElement("style");

/** At most 60% of the window, to keep room for the page. */
export function sidebarWidth(layout) {
    return `min(${layout.width}px, 60vw)`;
}

export function shrinkPage(layout) {
    const width = sidebarWidth(layout);
    const forDock = {
        // Odoo places dialogs, menus and chat windows relative to the window, so they would go behind the sidebar.
        // `contain` makes it relative to the page.
        right: "body { contain: layout; }",
        // Here `contain` would also move what follows the mouse, like a dragged card. So only fix what fills the window.
        left: `html { margin-left: ${width} !important; }
               .modal, .o-FileViewer { left: ${width} !important; width: calc(100vw - ${width}) !important; }`,
    };
    pageStyle.textContent = `
        html, body { width: calc(100vw - ${width}) !important; }
        .o_notification_manager { left: auto !important; } /* Odoo 17 calculates it from the window's width */
        ${forDock[layout.dock]}`;
    document.head.append(pageStyle);
    delete page.clientWidth;
    if (layout.dock === "right") {
        // Odoo 18 keeps its menus inside this width, which is normally the window's.
        Object.defineProperty(page, "clientWidth", { configurable: true, get: () => page.offsetWidth });
    }
    updateOdoo();
    window.addEventListener("resize", updateOdooLater);
    window.dispatchEvent(new Event("resize")); // Odoo then recalculates list columns, open menus...
}

export function restorePage() {
    window.removeEventListener("resize", updateOdooLater);
    pageStyle.remove();
    delete page.clientWidth;
    updateOdoo();
    window.dispatchEvent(new Event("resize"));
}

function updateOdoo() {
    try {
        setPageWidth(pageStyle.isConnected ? page.offsetWidth : null);
    } catch {
        // Not an Odoo page, or a new Odoo version. The sidebar works without it.
    }
}

function updateOdooLater() {
    setTimeout(updateOdoo); // after Odoo measured the window
}

/** The page can't save settings, so saveSidebarLayout() in shared/odooTab.js does it. */
export function saveLayout(layout) {
    document.dispatchEvent(new CustomEvent("odoo-utility:save-layout", { detail: JSON.stringify(layout) }));
}
