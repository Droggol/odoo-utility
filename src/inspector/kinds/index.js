// The kinds of Odoo elements the inspector can read.
// To add one, copy button.js, change `selector` and `describe`, and add it to KINDS.
//
// describe(element) returns:
//   label          "Field", the badge at the top
//   name           "partner_id"
//   subtitle       "Customer · many2one → res.partner"
//   model          "sale.order"
//   record         Odoo record, for the Record tab (optional)
//   value          current value (optional)
//   conditions     "Why hidden or read-only?", from explainConditions()
//   rows           "In this view", from cleanRows()
//   selection      { options, current } (optional)
//   serverField    { model, name }, to load "In the model" from the server (optional)
import button from "./button";
import field from "./field";
import listColumn from "./listColumn";

const KINDS = [field, listColumn, button];

/** The closest element around `node` that can be picked, as { kind, element }, or null. */
export function findTarget(node) {
    let best = null;
    for (const kind of KINDS) {
        const element = node?.closest?.(kind.selector);
        if (element && (!best || best.element.contains(element))) {
            best = { kind, element };
        }
    }
    return best;
}
