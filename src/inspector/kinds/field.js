import { Classes, componentAt, explainConditions, isDebugMode, plain } from "../odoo";
import { cleanRows, fieldType } from "./helpers";

// A field in a form, a kanban card or a list row being edited.
export default {
    selector: ".o_field_widget[name]",
    describe(element) {
        const field = componentAt(element, Classes.Field());
        if (!field) {
            return null;
        }
        const { name, record, fieldInfo } = field.props;
        return describeField({ label: "Field", model: record.resModel, name, record, fieldInfo, definition: record.fields[name] });
    },
};

/**
 * Also used for list columns.
 *   record      null for a list header
 *   fieldInfo   the field in the view: widget, invisible, options...
 *   definition  the field in the model: type, string, relation, help...
 */
export function describeField({ label, model, name, record, fieldInfo = {}, definition = {}, extraConditions = {} }) {
    const { invisible, readonly, required } = fieldInfo;
    const component = fieldInfo.field?.component;
    return {
        label,
        name,
        subtitle: `${definition.string || name} · ${fieldType(definition)}`,
        model,
        record,
        value: record ? plain(record.data[name]) : undefined,
        conditions: explainConditions({ ...extraConditions, invisible, readonly, required }, record?.evalContextWithVirtualIds),
        rows: cleanRows([
            ["Widget", fieldInfo.widget],
            ["Context", fieldInfo.context],
            ["Domain", fieldInfo.domain || definition.domain],
            ["Options", fieldInfo.options],
            ["Help", fieldInfo.help || definition.help, "text"],
            ["Component", isDebugMode() && component && `${component.name} (${component.template})`],
        ]),
        selection: definition.selection && { options: definition.selection, current: record?.data[name] },
        serverField: { model, name },
    };
}
