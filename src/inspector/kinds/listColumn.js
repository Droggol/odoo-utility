import { Classes, componentAt } from "../odoo";
import { describeField } from "./field";

// A column header or a read-only cell of a list, also inside one2many fields.
export default {
    selector: "th[data-name], td.o_data_cell[name]",
    describe(element) {
        const renderer = componentAt(element.closest(".o_list_renderer"), Classes.ListRenderer());
        if (!renderer) {
            return null;
        }
        const { list, archInfo } = renderer.props;
        const name = element.dataset.name || element.getAttribute("name");
        const column = archInfo.columns.find(c => c.name === name);
        const rowId = element.closest("tr")?.dataset.id; // a header has none
        return describeField({
            label: "List column",
            model: list.resModel,
            name,
            record: rowId ? findRecord(list, rowId) : null,
            fieldInfo: column,
            definition: list.fields[name],
            extraConditions: { column_invisible: column?.column_invisible },
        });
    },
};

/** In a grouped list, the records are inside the groups, which can be nested. */
function findRecord(list, id) {
    const record = list.records?.find(r => r.id === id);
    if (record) {
        return record;
    }
    for (const group of list.groups || []) {
        const found = findRecord(group.list, id);
        if (found) {
            return found;
        }
    }
    return null;
}
