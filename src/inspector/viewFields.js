// Reads the fields of a form, list or kanban view, for the View tab.
// A field used twice in the view is listed twice, because each one can have its own attributes.
//
// Returns [{ id, name, label, details, conditions, isHidden, isReadonly, isRequired, element }]:
//   details     [[label, value]]
//   conditions  from explainConditions()
//   is...       also true when it depends on the row or card
//   element     the field on the page, or null
import { fieldType } from "./kinds/helpers";
import { Classes, allComponents, explainConditions, findComponent, firstNode, plain, toJson } from "./odoo";

// view type: [renderer class, function that reads its fields]
const READERS = {
    form: [Classes.FormRenderer, getFormFields],
    list: [Classes.ListRenderer, getListFields],
    kanban: [Classes.KanbanRenderer, getKanbanFields],
};

/** Null for other views (calendar, pivot...). */
export function getViewFields(view) {
    const [getRendererClass, getFields] = READERS[view.props.type] || [];
    const renderer = getRendererClass && findComponent(getRendererClass(), view);
    return renderer ? getFields(renderer) : null;
}

function getFormFields(form) {
    const { archInfo, record } = form.props;
    const fieldComponents = [...allComponents(form)].filter(c => c instanceof Classes.Field());
    return Object.entries(archInfo.fieldNodes).map(([id, fieldInfo]) => {
        const { name, invisible, readonly, required } = fieldInfo;
        const component = fieldComponents.find(c => c.props.fieldInfo === fieldInfo);
        return describe({
            id,
            fieldInfo,
            definition: record.fields[name],
            value: toJson(plain(record.data[name])),
            conditions: explainConditions({ invisible, readonly, required }, record.evalContextWithVirtualIds),
            element: component && firstNode(component),
        });
    });
}

/** There is no single record, so no values, and some conditions depend on the row. */
function getListFields(renderer) {
    const { archInfo, list } = renderer.props;
    return Object.entries(archInfo.fieldNodes).map(([id, fieldInfo]) => {
        const { name, column_invisible, invisible, readonly, required } = fieldInfo;
        return describe({
            id,
            fieldInfo,
            definition: list.fields[name],
            conditions: explainConditions({ column_invisible, invisible, readonly, required }, list.evalContext),
            element: firstNode(renderer)?.querySelector(`th[data-name="${name}"]`),
        });
    });
}

/** Like a list. Every card has the same fields, so `element` is the one on the first card. */
function getKanbanFields(renderer) {
    const { archInfo, list } = renderer.props;
    const fieldComponents = [...allComponents(renderer)].filter(c => c instanceof Classes.Field());
    const cardTemplates = Object.values(archInfo.templateDocs);
    return Object.entries(archInfo.fieldNodes).map(([id, fieldInfo]) => {
        const { name, invisible, readonly, required } = fieldInfo;
        const isOnCard = cardTemplates.some(template => template.querySelector(`field[field_id="${id}"]`));
        // Fields without a widget are plain text on the card, not a component.
        const component = fieldComponents.find(c => c.props.fieldInfo === fieldInfo);
        return describe({
            id,
            fieldInfo,
            definition: list.fields[name],
            note: !isOnCard && "Loaded, but not shown on the card",
            conditions: explainConditions({ invisible, readonly, required }, list.evalContext),
            element: component && firstNode(component),
        });
    });
}

function describe({ id, fieldInfo, definition = {}, value, note, conditions, element }) {
    const resultOf = attribute => conditions.find(c => c.attribute === attribute)?.result;
    return {
        id,
        name: fieldInfo.name,
        label: fieldInfo.string || definition.string || "",
        details: [
            ["Type", fieldType(definition)],
            ["Widget", fieldInfo.widget],
            ["Value", value],
            ["Note", note, "text"],
        ].filter(([, text]) => text),
        conditions: conditions.map(tidy),
        // undefined means it depends on the row, which counts too.
        isHidden: resultOf("invisible") !== false || resultOf("column_invisible") === true,
        isReadonly: resultOf("readonly") !== false,
        isRequired: resultOf("required") !== false,
        element: element?.isConnected ? element : null,
    };
}

function tidy(condition) {
    if (["False", "false", "0"].includes(condition.expression)) {
        return { ...condition, expression: null }; // shown as "not set"
    }
    if (condition.result === undefined) {
        return { ...condition, variables: [] }; // depends on the row
    }
    return condition;
}
