import { ArrowTopRightOnSquareIcon, ChevronRightIcon } from "@heroicons/react/16/solid";
import { useState } from "react";
import { cx } from "../../shared/ui";
import { cleanRows } from "../kinds/helpers";
import { call, currentView, env, isAccessError, openModelFields, openRecord } from "../odoo";
import { ActionButton, Code, Conditions, Muted, Rows, SearchInput, Section } from "../parts";
import { useServerData } from "../useServerData";
import { getViewFields } from "../viewFields";

export default function ViewTab({ onPickElement }) {
    const view = currentView();
    if (!view) {
        return <Muted>There is no view on this page.</Muted>;
    }
    const viewId = view.env.config.viewId;
    const action = env().services.action.currentController?.action;
    const actionIsRecord = action?.type === "ir.actions.act_window" && typeof action.id === "number";
    return (
        <div className="space-y-5">
            <Section
                title="Current view"
                aside={
                    <>
                        {viewId && <ActionButton icon={ArrowTopRightOnSquareIcon} onClick={() => openRecord("ir.ui.view", viewId)}>Edit view</ActionButton>}
                        {actionIsRecord && <ActionButton icon={ArrowTopRightOnSquareIcon} onClick={() => openRecord(action.type, action.id)}>Edit action</ActionButton>}
                    </>
                }
            >
                <Rows
                    rows={cleanRows([
                        ["Model", view.props.resModel],
                        ["View type", view.props.type],
                        ["View ID", viewId && String(viewId)],
                        ["Action", action && `${action.name || ""} ${action.xml_id || action.id || ""}`.trim()],
                        ["Action domain", action?.domain],
                        ["Action context", action?.context],
                    ])}
                />
            </Section>
            {viewId && <InheritedViews viewId={viewId} />}
            {/* The key clears the search for another view, but keeps it for the next record. */}
            <ViewFields key={`${view.props.resModel} ${view.props.type}`} view={view} onPickElement={onPickElement} />
        </div>
    );
}

const FIRST_VIEWS = 5; // before "Show all"

function InheritedViews({ viewId }) {
    const [showAll, setShowAll] = useState(false);
    const { loading, error, data } = useServerData(
        () => Promise.all([
            call("ir.ui.view", "read", [[viewId], ["xml_id"]]),
            call("ir.ui.view", "search_read", [], { domain: [["inherit_id", "=", viewId]], fields: ["xml_id", "name"] }),
        ]),
        [viewId],
    );
    if (loading) {
        return null;
    }
    if (error) {
        return (
            <Muted>
                {isAccessError(error)
                    ? "Only administrators can see the view's external ID and the views that inherit it."
                    : `Couldn't load the inherited views: ${error.message}`}
            </Muted>
        );
    }
    const [[currentView], inheritedViews] = data;
    const count = inheritedViews.length;
    return (
        <Section
            title={`Inherited by ${count} ${count === 1 ? "view" : "views"}`}
            aside={count > FIRST_VIEWS && <ActionButton onClick={() => setShowAll(!showAll)}>{showAll ? "Show less" : "Show all"}</ActionButton>}
        >
            <Muted>
                This view is <Code>{currentView.xml_id || `id ${viewId}`}</Code>
            </Muted>
            <div className="mt-1.5 flex flex-col">
                {inheritedViews.slice(0, showAll ? count : FIRST_VIEWS).map(inherited => (
                    <button
                        key={inherited.id}
                        type="button"
                        onClick={() => openRecord("ir.ui.view", inherited.id)}
                        title={inherited.name}
                        className="truncate rounded px-1.5 py-1 text-left font-mono text-[12px] hover:bg-zinc-100 dark:hover:bg-zinc-800"
                    >
                        {inherited.xml_id || inherited.name}
                    </button>
                ))}
            </div>
        </Section>
    );
}

// [id, label, which fields it keeps]
const FILTERS = [
    ["all", "All", () => true],
    ["hidden", "Hidden", field => field.isHidden],
    ["readonly", "Read-only", field => field.isReadonly],
    ["required", "Required", field => field.isRequired],
];

function ViewFields({ view, onPickElement }) {
    const [query, setQuery] = useState("");
    const [activeFilter, setActiveFilter] = useState("all");
    const fields = getViewFields(view);
    if (!fields) {
        return <Muted>Fields are listed for form, list and kanban views only.</Muted>;
    }
    const text = query.trim().toLowerCase();
    const found = fields.filter(field => `${field.name} ${field.label}`.toLowerCase().includes(text));
    const [, , keeps] = FILTERS.find(([id]) => id === activeFilter);
    const shown = found.filter(keeps);

    return (
        <Section
            title={`Fields in this view (${fields.length})`}
            aside={
                <ActionButton icon={ArrowTopRightOnSquareIcon} title={`All fields of ${view.props.resModel}`} onClick={() => openModelFields(view.props.resModel)}>
                    All model fields
                </ActionButton>
            }
        >
            <SearchInput value={query} onChange={setQuery} placeholder="Search by name or label" />
            <div className="mt-2 flex flex-wrap gap-1">
                {FILTERS.map(([id, label, matches]) => (
                    <button
                        key={id}
                        type="button"
                        onClick={() => setActiveFilter(id)}
                        className={cx(
                            "rounded-full border px-2.5 py-0.5 text-xs",
                            activeFilter === id
                                ? "border-primary-700 bg-primary-700 text-white dark:border-primary-400 dark:bg-primary-400 dark:text-zinc-950"
                                : "border-zinc-200 text-zinc-600 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800",
                        )}
                    >
                        {label} {found.filter(matches).length}
                    </button>
                ))}
            </div>
            <div className="mt-1.5">
                {shown.length ? shown.map(field => <FieldRow key={field.id} field={field} onPickElement={onPickElement} />) : <Muted>No fields found.</Muted>}
            </div>
            <div className="mt-2">
                <Muted>Fields hidden from you by groups="…" are not listed.</Muted>
            </div>
        </Section>
    );
}

function FieldRow({ field, onPickElement }) {
    return (
        <details className="group border-b border-dashed border-zinc-200 py-1.5 dark:border-zinc-700">
            <summary className="flex cursor-pointer list-none items-baseline gap-2">
                <ChevronRightIcon className="size-3 shrink-0 self-center text-zinc-400 transition-transform group-open:rotate-90" />
                {field.element ? (
                    <button
                        type="button"
                        title="Show on the page"
                        onClick={event => {
                            event.preventDefault(); // don't open or close the row
                            onPickElement(field.element);
                        }}
                        className="font-mono text-[12.5px] text-primary-700 underline decoration-primary-300 underline-offset-2 dark:text-primary-300"
                    >
                        {field.name}
                    </button>
                ) : (
                    <code className="font-mono text-[12.5px]">{field.name}</code>
                )}
                <span className="min-w-0 flex-1 truncate text-xs text-zinc-500 dark:text-zinc-400">{field.label}</span>
            </summary>
            <div className="mt-1 pl-5">
                <Rows rows={field.details} />
                <Conditions conditions={field.conditions} />
            </div>
        </details>
    );
}
