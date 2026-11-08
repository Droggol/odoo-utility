// The only file that reads Odoo's internals. When a new Odoo version changes something, fix it here.
// Comments like "Odoo 18+ || Odoo 17" show the differences between versions.
import { readOdooInfo } from "../shared/odooTab";

/** E.g. module("@web/core/user"). Undefined when this Odoo version doesn't have it. */
export function module(name) {
    return window.odoo.loader.modules.get(name);
}

/** E.g. env().services.orm. */
export function env() {
    return window.odoo.__WOWL_DEBUG__.root.env;
}

export function isDebugMode() {
    return Boolean(window.odoo.debug);
}

// Functions, because Odoo may not have loaded its modules yet.
export const Classes = {
    Field: () => module("@web/views/fields/field").Field,
    ViewButton: () => module("@web/views/view_button/view_button").ViewButton,
    ListRenderer: () => module("@web/views/list/list_renderer").ListRenderer,
    FormRenderer: () => module("@web/views/form/form_renderer").FormRenderer,
    KanbanRenderer: () => module("@web/views/kanban/kanban_renderer").KanbanRenderer,
    View: () => module("@web/views/view").View,
};

// ---------------------------------------------------------------- components

function rootNodes() {
    // Odoo 17–19: every app has a `root`.
    const nodes = new Set([...(window.owl?.App?.apps || [])].map(app => app.root).filter(Boolean));
    // Odoo 20+: apps don't give their root, so start from the web client. It contains every view and dialog.
    const webClient = window.odoo.__WOWL_DEBUG__?.root?.__owl__;
    if (webClient) {
        nodes.add(webClient);
    }
    return [...nodes];
}

/** Every OWL component on the page, parents first. `from`: only this component and those inside it. */
export function* allComponents(from) {
    const roots = from ? [from.__owl__] : rootNodes();
    const stack = [...roots].reverse();
    while (stack.length) {
        const node = stack.pop();
        yield node.component;
        stack.push(...Object.values(node.children).reverse());
    }
}

export function firstNode(component) {
    try {
        return component.__owl__.firstNode();
    } catch {
        return null;
    }
}

/** The component of this class that starts at `element`. */
export function componentAt(element, Class) {
    for (const component of allComponents()) {
        if (component instanceof Class && firstNode(component) === element) {
            return component;
        }
    }
    return null;
}

/** The last view opened, so a form in a dialog wins over the page behind it. */
export function currentView() {
    const View = Classes.View();
    const views = [...allComponents()].filter(c => c instanceof View && firstNode(c)?.isConnected);
    return views.at(-1) || null;
}

export function findComponent(Class, under) {
    return [...allComponents(under)].find(c => c instanceof Class) || null;
}

// ---------------------------------------------------------------- page width

let sizeOfWindow; // Odoo's own getSize()

/**
 * Odoo only looks at the window's width, so with the sidebar open it would keep the chatter beside a form that is
 * too narrow for it. This gives Odoo the page's width instead. Null: use the window again.
 */
export function setPageWidth(width) {
    const { utils, SIZES, MEDIAS_BREAKPOINTS } = module("@web/core/ui/ui_utils") || module("@web/core/ui/ui_service"); // Odoo 20+ || Odoo 17–19
    sizeOfWindow ??= utils.getSize;
    utils.getSize = sizeOfWindow;
    if (width !== null) {
        const sizeOfPage = MEDIAS_BREAKPOINTS.findIndex(({ maxWidth }) => !maxWidth || width <= maxWidth);
        // Not below MD, where Odoo switches to its mobile screens.
        utils.getSize = () => Math.min(sizeOfWindow(), Math.max(sizeOfPage, SIZES.MD));
    }

    const { ui } = env().services;
    const size = utils.getSize();
    if (ui.size !== size) {
        const signal = Object.getPrototypeOf(ui).size; // Odoo 20+
        if (signal) {
            signal.set(size);
        } else {
            ui.size = size;
        }
        ui.bus.trigger("resize");
    }
}

// ---------------------------------------------------------------- invisible / readonly / required

const PYTHON_WORDS = new Set(["and", "or", "not", "in", "is", "if", "else", "True", "False", "None"]);

function evaluate(expression, context) {
    try {
        return module("@web/core/py_js/py").evaluateBooleanExpr(expression, context);
    } catch {
        return undefined;
    }
}

/** The names in an expression with their current values: "state in ['sale']" → [["state", "draft"]]. */
function variablesOf(expression, context) {
    const withoutTexts = String(expression).replace(/(["']).*?\1/g, "");
    const names = withoutTexts.match(/[A-Za-z_][\w.]*(?![\w.(])/g) || []; // skips calls like context.get(...)
    return [...new Set(names)]
        .filter(name => !PYTHON_WORDS.has(name))
        .map(name => [name, name.split(".").reduce((value, key) => value?.[key], context)])
        .filter(([, value]) => typeof value !== "function");
}

/**
 * attributes: { invisible: "state != 'draft'", readonly: undefined... }
 * Returns [{ attribute, expression, result, variables }]. expression is null when the attribute is not set.
 * result is undefined when there is no record to compute it, like in a list header.
 */
export function explainConditions(attributes, context) {
    return Object.entries(attributes).map(([attribute, expression]) => {
        if (expression === undefined || expression === null || expression === false || expression === "") {
            return { attribute, expression: null, result: false, variables: [] };
        }
        const text = String(expression);
        return {
            attribute,
            expression: text,
            result: context ? evaluate(text, context) : undefined,
            variables: context ? variablesOf(text, context) : [],
        };
    });
}

// ---------------------------------------------------------------- values and server calls

/** An Odoo value as plain data, ready for JSON. */
export function plain(value) {
    if (value === null || value === undefined || typeof value !== "object") {
        return value ?? null;
    }
    if (Array.isArray(value)) {
        return value.map(plain);
    }
    if (value.currentIds) {
        return value.currentIds; // one2many / many2many
    }
    if (typeof value.toISO === "function") {
        return value.toISO({ suppressMilliseconds: true }); // date / datetime (luxon)
    }
    if ("id" in value) {
        return value.display_name === undefined ? value.id : [value.id, value.display_name]; // many2one in Odoo 18+
    }
    if (value instanceof String) {
        return String(value); // html (Markup)
    }
    return value;
}

export function recordValues(record) {
    return Object.fromEntries(Object.keys(record.data).map(name => [name, plain(record.data[name])]));
}

/** Without functions and repeated objects. Simple lists stay on one line: [7, "Kitchen"]. */
export function toJson(value) {
    const seen = new WeakSet();
    const json = JSON.stringify(
        value,
        (key, v) => {
            if (typeof v === "function") {
                return undefined;
            }
            if (v && typeof v === "object") {
                if (seen.has(v)) {
                    return "[repeated]";
                }
                seen.add(v);
            }
            return v;
        },
        2,
    );
    // Puts a list without inner lists or objects on one line.
    return json?.replace(/\[\n\s*([^[\]{}]*)\n\s*\]/g, (_, items) => `[${items.replace(/\n\s*/g, " ")}]`);
}

/** The user's language, timezone and companies. */
export function userContext() {
    return module("@web/core/user")?.user.context || env().services.user.context; // Odoo 18+ || Odoo 17
}

/** E.g. rpc("/web/action/load", { action_id }). */
export function rpc(route, params) {
    const send = module("@web/core/network/rpc")?.rpc || env().services.rpc; // Odoo 18+ || Odoo 17
    return send(route, params);
}

/** Calls a model method, without Odoo's error dialog when it fails. */
export function call(model, method, args = [], kwargs = {}) {
    const orm = env().services.orm;
    return (orm.silent || orm).call(model, method, args, kwargs);
}

export function isAccessError(error) {
    return error?.data?.name === "odoo.exceptions.AccessError";
}

export function recordUrl(model, id) {
    if (readOdooInfo().major < 18) {
        return `${location.origin}/web#model=${model}&id=${id}&view_type=form`; // Odoo 17
    }
    return `${location.origin}/odoo/${model.includes(".") ? model : `m-${model}`}/${id}`; // Odoo 18+
}

export function openRecord(model, id) {
    return env().services.action.doAction({ type: "ir.actions.act_window", res_model: model, res_id: id, views: [[false, "form"]] });
}

export function openModelFields(model) {
    return env().services.action.doAction({
        type: "ir.actions.act_window",
        name: `Fields of ${model}`,
        res_model: "ir.model.fields",
        domain: [["model", "=", model]],
        views: [[false, "list"], [false, "form"]],
    });
}
