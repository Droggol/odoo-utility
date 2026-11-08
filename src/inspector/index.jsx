// shared/odooTab.js adds this file to the Odoo page, where it can read Odoo's JavaScript.
// The Shadow DOM keeps Odoo's CSS and ours apart.
import { createRoot } from "react-dom/client";
import font from "../fonts/Lexend_Deca/LexendDeca-VariableFont_wght.ttf?inline";
import css from "../styles/inspector.css?inline";
import Sidebar from "./Sidebar";

function createInspector() {
    const host = document.createElement("odoo-utility-inspector");
    const shadow = host.attachShadow({ mode: "open" });
    shadow.innerHTML = `<style>${css}</style><div></div>`;
    const root = createRoot(shadow.lastChild);
    let open = false;
    // A font must be added to the page: @font-face doesn't work inside a Shadow DOM.
    document.fonts.add(new FontFace("Lexend Deca", `url(${font})`, { weight: "100 900" }));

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
