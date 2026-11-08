// Adds "PDF" and "HTML" buttons to each report in Odoo's Print menu, to open the report in a new tab. Odoo 17+.
// Runs in the page, because it needs Odoo's JavaScript.
import { allComponents, module, rpc, userContext } from "../inspector/odoo";

const ENABLED = "data-odoo-utility-report-html"; // on <html>, set by reportHtml.js
const DONE = "data-odoo-utility-html"; // on menu items that have the buttons
let scheduled = false;

if (window.odoo?.loader) {
    // The Print menu is filled when it opens, so watch the page for it.
    // Odoo makes many changes in a row: requestAnimationFrame groups them into one addButtons() call.
    new MutationObserver(() => {
        if (!scheduled) {
            scheduled = true;
            requestAnimationFrame(addButtons);
        }
    }).observe(document.body, { childList: true, subtree: true });
}

function addButtons() {
    scheduled = false;
    if (!document.documentElement.hasAttribute(ENABLED)) {
        return;
    }
    const menuItems = [...document.querySelectorAll(`.o-dropdown--menu .o_menu_item:not([${DONE}])`)];
    if (!menuItems.length) {
        return;
    }
    for (const { menu, report } of findReports()) {
        const menuItem = menuItems.find(item => !item.hasAttribute(DONE) && item.textContent.trim() === report.description);
        if (menuItem) {
            menuItem.setAttribute(DONE, "");
            menuItem.append(createButtons(menu, report.action));
        }
    }
}

/** Returns [{ menu, report }]. menu: Odoo's ActionMenus component. */
function findReports() {
    const ActionMenus = module("@web/search/action_menus/action_menus")?.ActionMenus;
    if (!ActionMenus) {
        return [];
    }
    return [...allComponents()]
        .filter(component => component instanceof ActionMenus)
        .flatMap(menu => {
            const printItems = menu.state?.printItems || menu.printItems || []; // Odoo 18+ || Odoo 17
            return printItems.filter(item => item.action).map(report => ({ menu, report }));
        });
}

function createButtons(menu, reportAction) {
    const buttons = document.createElement("span");
    buttons.className = "float-end ms-3";
    buttons.append(createButton("PDF", menu, reportAction), createButton("HTML", menu, reportAction));
    return buttons;
}

/** type: "PDF" or "HTML" */
function createButton(type, menu, reportAction) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "btn btn-light btn-sm ms-1 py-0 px-1 lh-sm";
    button.style.fontSize = "11px";
    button.title = `Open the ${type} version in a new tab`;
    button.textContent = type;
    button.addEventListener("click", async event => {
        event.stopPropagation(); // don't let Odoo download the report
        event.preventDefault();
        const tab = window.open("about:blank", "_blank"); // open it now: after the server call, the browser would block it
        try {
            tab.location = await getUrl(type, menu, reportAction);
        } catch (error) {
            tab.close();
            console.error("Odoo Utility: couldn't open the report", error);
        }
    });
    return button;
}

async function getUrl(type, menu, reportAction) {
    const activeIds = menu.props.getActiveIds();
    const context = {
        ...userContext(),
        ...menu.props.context,
        active_id: activeIds[0],
        active_ids: activeIds,
        active_model: menu.props.resModel,
    };
    // Reading ir.actions.report directly would only work for administrators.
    const action = await rpc("/web/action/load", { action_id: reportAction.id, context });
    const { getReportUrl } = module("@web/webclient/actions/reports/utils");
    // Odoo adds the user's language and companies to HTML URLs only, so make the PDF URL from the HTML URL.
    const url = getReportUrl({ ...action, context }, "html", userContext());
    return type === "PDF" ? url.replace("/report/html/", "/report/pdf/") : url;
}
