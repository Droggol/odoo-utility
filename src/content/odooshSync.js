// Adds a "Sync to Odoo Utility" button to https://www.odoo.sh/project. It saves the projects for the popup.
import { getSettings, setLocal } from "../shared/settings";

const BUTTON_LABEL = '<i class="fa fa-refresh"></i> Sync to Odoo Utility';

function readProjectsFromPage() {
    return [...document.querySelectorAll("div.o_project_card_container")]
        .map(card => ({
            name: card.querySelector(".o_sh_display_kanban > div.ps-2 > a")?.textContent.trim(),
            url: card.querySelector("a.fw-bold")?.getAttribute("href"),
            github: card.querySelector(".border-top > .col:nth-of-type(3) a")?.getAttribute("href"),
            version: card.querySelector("table tbody tr:nth-of-type(3) td")?.textContent.trim(),
            location: card.querySelector("table tbody tr:nth-of-type(4) td")?.textContent.trim(),
        }))
        .filter(project => project.name);
}

function waitForElement(selector, timeout = 15000) {
    return new Promise((resolve, reject) => {
        const find = () => document.querySelector(selector);
        if (find()) {
            return resolve(find());
        }
        const observer = new MutationObserver(() => {
            if (find()) {
                observer.disconnect();
                resolve(find());
            }
        });
        observer.observe(document.documentElement, { childList: true, subtree: true });
        setTimeout(() => {
            observer.disconnect();
            reject(new Error(`Timed out waiting for ${selector}`));
        }, timeout);
    });
}

async function addSyncButton() {
    if (!(await getSettings()).showOdooShProjects) {
        return;
    }
    const toolbar = await waitForElement("div.o_project_container > div > div.flex-grow-1");
    const button = document.createElement("button");
    button.className = "btn btn-sm btn-link";
    button.title = "Save these projects so you can search them in the Odoo Utility popup";
    button.innerHTML = BUTTON_LABEL;
    button.addEventListener("click", async () => {
        const list = readProjectsFromPage();
        if (list.length) {
            await setLocal("odooShProjects", { syncedAt: Date.now(), list });
            button.innerHTML = `<i class="fa fa-check"></i> Synced ${list.length} ${list.length === 1 ? "project" : "projects"}`;
        } else {
            button.textContent = "No projects found";
        }
        setTimeout(() => {
            button.innerHTML = BUTTON_LABEL;
        }, 1500);
    });
    toolbar.appendChild(button);
}

addSyncButton();
