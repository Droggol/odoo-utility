// A floating button at the side of Odoo's backend that opens the inspector. Drag it to move it.
// Runs on every page, so it stays small: no React.
import { getSettings, saveSettings } from "../shared/settings";

// Only the backend of Odoo 17+ loads this file. The website, portal, login page and Point of Sale don't.
const BACKEND_SCRIPT = 'script[src*="/web.assets_web"]';

// Hidden while the inspector is open, and in the Website app, which shows the website inside the backend.
const PAGE_CSS = "html:has(> odoo-utility-inspector, .o_website_preview) > odoo-utility-button { display: none; }";

const BUTTON_CSS = `
    button {
        position: fixed;
        z-index: 2147483645; /* above Odoo's dialogs */
        display: flex;
        align-items: center;
        height: 36px;
        padding: 0 7px;
        border: 1px solid rgb(255 255 255 / 35%);
        background: #714b67;
        color: #fff;
        font: 500 13px/1 system-ui, sans-serif;
        box-shadow: 0 2px 8px rgb(0 0 0 / 25%);
        opacity: 0.85;
        cursor: pointer;
        touch-action: none;
        user-select: none;
    }
    .right { right: 0; flex-direction: row-reverse; border-right: 0; border-radius: 10px 0 0 10px; }
    .left { left: 0; border-left: 0; border-radius: 0 10px 10px 0; }
    svg { width: 20px; height: 20px; }
    span { max-width: 0; overflow: hidden; white-space: nowrap; }
    button:hover, button:focus-visible { opacity: 1; }
    button:hover span, button:focus-visible span { max-width: 130px; padding: 2px 6px; }
    button:focus-visible { outline: 2px solid #c5a1c0; outline-offset: 2px; }
    button:active { cursor: grabbing; }
    @media (prefers-reduced-motion: no-preference) {
        button, span { transition: opacity 0.15s, max-width 0.2s, padding 0.2s; }
    }
    @media print {
        button { display: none; }
    }`;

// The tools of the logo, see Logo in shared/ui.jsx.
const TOOLS = `
    <svg viewBox="16 16 96 96" fill="none" stroke="#fff" stroke-linecap="round" aria-hidden="true">
        <mask id="notch"><rect width="128" height="128" fill="#fff" stroke="none"/><path d="M89 39 109 19" stroke="#000" stroke-width="16"/></mask>
        <g mask="url(#notch)"><circle cx="87" cy="41" r="21" fill="#fff" stroke="none"/><path d="M33 95 82 46" stroke-width="15"/></g>
        <path d="M32 32 66 66" stroke="#714b67" stroke-width="16"/><path d="M73 73 97 97" stroke="#714b67" stroke-width="29"/>
        <path d="M30 30 66 66" stroke-width="8"/><path d="M73 73 97 97" stroke-width="20"/>
    </svg>`;

function addInspectorButton() {
    const host = document.createElement("odoo-utility-button");
    host.innerHTML = `<style>${PAGE_CSS}</style>`;
    const shadow = host.attachShadow({ mode: "open" }); // keeps Odoo's CSS and ours apart
    shadow.innerHTML = `<style>${BUTTON_CSS}</style><button type="button" title="Open the inspector. Drag to move.">${TOOLS}<span>Inspect</span></button>`;
    const button = shadow.querySelector("button");

    let position; // { inspectorDock, inspectorButtonTop }, see settings.js
    let grabbedAt; // where the mouse went down
    let dragged = false;

    function moveTo({ inspectorDock, inspectorButtonTop }) {
        position = { inspectorDock, inspectorButtonTop };
        button.className = inspectorDock;
        button.style.top = `clamp(4px, ${inspectorButtonTop}% - 18px, 100% - 40px)`;
    }

    async function applySettings() {
        const settings = await getSettings();
        moveTo(settings);
        if (settings.enableInspector && settings.showInspectorButton) {
            document.documentElement.append(host);
        } else {
            host.remove();
        }
    }

    button.addEventListener("pointerdown", event => {
        button.setPointerCapture(event.pointerId); // keep receiving moves outside the button
        grabbedAt = { x: event.clientX, y: event.clientY, top: button.offsetTop + 18 };
        dragged = false;
    });
    button.addEventListener("pointermove", event => {
        if (!button.hasPointerCapture(event.pointerId)) {
            return;
        }
        const movedY = event.clientY - grabbedAt.y;
        dragged ||= Math.hypot(event.clientX - grabbedAt.x, movedY) > 4; // a hand moves a little during a click
        if (dragged) {
            moveTo({
                inspectorDock: event.clientX < window.innerWidth / 2 ? "left" : "right",
                inspectorButtonTop: ((grabbedAt.top + movedY) / window.innerHeight) * 100,
            });
        }
    });
    button.addEventListener("lostpointercapture", () => dragged && saveSettings(position));

    button.addEventListener("click", async event => {
        if (dragged) {
            dragged = false;
            return;
        }
        if (event.detail > 1) {
            return; // the second click of a double click would close the inspector again
        }
        try {
            await chrome.runtime.sendMessage("toggle-inspector"); // to background.js
        } catch {
            shadow.querySelector("span").textContent = "Refresh the page"; // the extension was updated
        }
    });

    applySettings();
    chrome.storage.onChanged.addListener((changes, area) => area === "sync" && applySettings());
}

if (document.querySelector(BACKEND_SCRIPT)) {
    addInspectorButton();
}
