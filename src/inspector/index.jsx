// shared/odooTab.js adds this file to the Odoo page, where it can read Odoo's JavaScript.
// The Shadow DOM keeps Odoo's CSS and ours apart.
import { createRoot } from "react-dom/client";
import css from "../styles/inspector.css?inline";
import Sidebar from "./Sidebar";

function createInspector() {
    const host = document.createElement("odoo-utility-inspector");
    const shadow = host.attachShadow({ mode: "open" });
    shadow.innerHTML = `<style>${css}</style><div></div>`;
    const root = createRoot(shadow.lastChild);
    let open = false;

    function close() {
        open = false;
        root.render(null);
        host.remove();
    }

    return {
        /** options: { theme, dock, width } */
        toggle(options) {
            if (open) {
                return close();
            }
            open = true;
            document.documentElement.append(host);
            root.render(<Sidebar options={options} onClose={close} />);
        },
    };
}

window.__odooUtilityInspector ??= createInspector();
