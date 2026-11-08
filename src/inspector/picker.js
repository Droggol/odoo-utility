// While picking: hover shows an outline, click picks, Shift+click picks and continues, Esc stops.
// Alt+click always picks while the sidebar is open.
import { findTarget } from "./kinds";

/**
 * container: where the outlines are drawn, inside the sidebar's Shadow DOM.
 * onPick({ kind, element }) runs on each pick, onActiveChange(active) when picking starts or stops.
 */
export function createPicker(container, { onPick, onActiveChange }) {
    const hoverBox = makeBox("border-teal-500 bg-teal-500/10");
    const selectedBox = makeBox("border-primary-500");
    let active = false;
    let selected = null;

    function makeBox(colors) {
        const box = document.createElement("div");
        box.className = `pointer-events-none fixed z-[2147483646] hidden rounded border-2 ${colors}`;
        container.append(box);
        return box;
    }

    function place(box, element, label) {
        const rect = element.getBoundingClientRect();
        Object.assign(box.style, { left: `${rect.left - 2}px`, top: `${rect.top - 2}px`, width: `${rect.width + 4}px`, height: `${rect.height + 4}px` });
        box.classList.remove("hidden");
        if (label) {
            const position = rect.top < 24 ? "top-full mt-1" : "bottom-full mb-1";
            box.innerHTML = `<span class="absolute -left-0.5 ${position} whitespace-nowrap rounded bg-teal-600 px-1.5 py-0.5 font-mono text-[11px] text-white"></span>`;
            box.firstChild.textContent = label;
        }
    }

    function targetOf(event) {
        const inSidebar = event.composedPath().includes(container.getRootNode().host);
        return inSidebar ? null : findTarget(event.target);
    }

    function onMove(event) {
        const target = active && targetOf(event);
        if (target) {
            place(hoverBox, target.element, target.element.getAttribute("name") || target.element.dataset.name);
        } else {
            hoverBox.classList.add("hidden");
        }
    }

    // Odoo must not react to the click, e.g. open a many2one or run a button.
    function onPress(event) {
        const target = (active || event.altKey) && targetOf(event);
        if (!target) {
            return;
        }
        event.preventDefault();
        event.stopPropagation();
        if (event.type === "click") {
            selected = target.element;
            place(selectedBox, selected);
            onPick(target);
            if (!event.shiftKey) {
                setActive(false);
            }
        }
    }

    function onKey(event) {
        if (event.key === "Escape" && active) {
            event.preventDefault();
            event.stopPropagation(); // Odoo would also close the open dialog
            setActive(false);
        }
    }

    function reposition() {
        if (selected?.isConnected) {
            place(selectedBox, selected);
        } else {
            selectedBox.classList.add("hidden");
        }
    }

    function setActive(value) {
        active = value;
        hoverBox.classList.add("hidden");
        document.documentElement.style.cursor = active ? "crosshair" : "";
        onActiveChange(active);
    }

    const listening = new AbortController(); // listening.abort() removes all the listeners below
    const options = { capture: true, signal: listening.signal }; // capture: run before Odoo's own listeners
    document.addEventListener("mousemove", onMove, options);
    for (const type of ["pointerdown", "pointerup", "mousedown", "mouseup", "click"]) {
        document.addEventListener(type, onPress, options);
    }
    document.addEventListener("keydown", onKey, options);
    document.addEventListener("scroll", reposition, options);
    window.addEventListener("resize", reposition, options);

    return {
        setActive,
        reposition,
        /** Outlines an element picked in the sidebar. */
        select(element) {
            selected = element;
            reposition();
            element?.scrollIntoView({ block: "center", behavior: "smooth" });
        },
        destroy() {
            setActive(false);
            listening.abort();
            hoverBox.remove();
            selectedBox.remove();
        },
    };
}
