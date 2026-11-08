import { Classes, componentAt, explainConditions } from "../odoo";
import { cleanRows } from "./helpers";

// Header buttons, smart buttons and buttons in list rows.
export default {
    selector: "button[name][type], a[name][type]",
    describe(element) {
        const button = componentAt(element, Classes.ViewButton());
        if (!button) {
            return null;
        }
        const { clickParams = {}, string, title, attrs = {}, record } = button.props;
        const { name, type } = clickParams;
        const model = record?.resModel;
        return {
            label: element.classList.contains("oe_stat_button") ? "Smart button" : "Button",
            name,
            subtitle: [string || title, `type="${type}"`].filter(Boolean).join(" · "),
            model,
            record,
            conditions: explainConditions({ invisible: attrs.invisible }, record?.evalContextWithVirtualIds),
            rows: cleanRows([
                ["Type", type],
                ["Method on", type === "object" && model],
                ["Context", clickParams.context],
                ["Confirm", clickParams.confirm, "text"],
                ["Special", clickParams.special],
            ]),
        };
    },
};
