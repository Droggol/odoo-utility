// Turns the buttons of reportHtmlButtons.js on or off with an attribute on <html>,
// because that script runs in the page and can't read the settings.
import { DEFAULTS, getSettings } from "../shared/settings";

function apply(enabled) {
    document.documentElement.toggleAttribute("data-odoo-utility-report-html", enabled);
}

getSettings().then(settings => apply(settings.showReportHtml));
chrome.storage.onChanged.addListener((changes, area) => {
    if (area === "sync" && "showReportHtml" in changes) {
        apply(changes.showReportHtml.newValue ?? DEFAULTS.showReportHtml);
    }
});
