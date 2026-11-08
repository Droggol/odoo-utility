import { ArrowTopRightOnSquareIcon, CursorArrowRaysIcon } from "@heroicons/react/16/solid";
import { CopyButton, cx } from "../../shared/ui";
import { cleanRows } from "../kinds/helpers";
import { call, isAccessError, openRecord, toJson } from "../odoo";
import { ActionButton, Code, Conditions, Muted, Rows, Section } from "../parts";
import { useServerData } from "../useServerData";

// picked: { details, error, isGone } from Sidebar.jsx. See kinds/index.js for what `details` contains.
export default function ElementTab({ picked, picking, onStartPicking }) {
    if (!picked) {
        return <NothingPicked picking={picking} onStartPicking={onStartPicking} />;
    }
    const { details, error, isGone } = picked;
    if (!details) {
        return <Muted>{error || "This element can't be inspected. It may be a custom widget."}</Muted>;
    }
    return (
        <div className="space-y-5">
            {isGone && <Muted>This element is no longer on the page. These are its last details.</Muted>}
            <header className="space-y-1">
                <span className="inline-block rounded bg-primary-100 px-1.5 py-0.5 text-[11px] font-medium uppercase tracking-wider text-primary-800 dark:bg-primary-900/50 dark:text-primary-100">
                    {details.label}
                </span>
                <div className="flex items-center gap-1">
                    <code className="font-mono text-lg [overflow-wrap:anywhere] text-zinc-900 dark:text-white">{details.name}</code>
                    <CopyButton text={details.name} title="Copy name" />
                </div>
                <p className="text-[13px] text-zinc-600 dark:text-zinc-300">
                    {details.subtitle}
                    {details.model && <> · on <Code>{details.model}</Code></>}
                </p>
            </header>

            {details.value !== undefined && <Value json={toJson(details.value)} />}
            {details.conditions?.length > 0 && (
                <Section title="Why hidden or read-only?">
                    <Conditions conditions={details.conditions} />
                </Section>
            )}
            {details.rows?.length > 0 && (
                <Section title="In this view">
                    <Rows rows={details.rows} />
                </Section>
            )}
            {details.selection && <SelectionValues {...details.selection} />}
            {details.serverField && <ServerField {...details.serverField} />}
        </div>
    );
}

function NothingPicked({ picking, onStartPicking }) {
    return (
        <div className="flex flex-col items-center gap-3 px-4 py-10 text-center text-zinc-600 dark:text-zinc-300">
            <span className="grid size-12 place-items-center rounded-2xl bg-teal-50 text-teal-700 dark:bg-teal-900/40 dark:text-teal-300">
                <CursorArrowRaysIcon className="size-6" />
            </span>
            <h3 className="text-[15px] font-medium text-zinc-900 dark:text-white">Pick something on the page</h3>
            <p className="text-[13px]">
                {picking
                    ? "Click a field, button or list column. Press Esc to stop."
                    : "Click “Start picking”, or hold Alt and click a field, button or list column."}
            </p>
            {!picking && (
                <button type="button" onClick={onStartPicking} className="rounded-lg bg-primary-700 px-3 py-1.5 text-sm text-white hover:bg-primary-800 dark:bg-primary-400 dark:text-zinc-950">
                    Start picking
                </button>
            )}
        </div>
    );
}

function Value({ json }) {
    return (
        <div className="flex items-start gap-2 rounded-lg border border-zinc-200 bg-zinc-50 px-2.5 py-2 dark:border-zinc-700 dark:bg-zinc-800/60">
            <span className="pt-0.5 text-[11px] uppercase tracking-wider text-zinc-500">Value</span>
            <code className="min-w-0 flex-1 whitespace-pre-wrap break-words font-mono text-[12px]">{json}</code>
            <CopyButton text={json} title="Copy value" />
        </div>
    );
}

/** options: [[key, label]] */
function SelectionValues({ options, current }) {
    return (
        <Section title="Selection values">
            <div className="divide-y divide-dashed divide-zinc-200 text-[13px] dark:divide-zinc-700">
                {options.map(([key, label]) => (
                    <div key={key} className="group grid grid-cols-[110px_1fr] items-start py-1">
                        <div className={cx("py-0.5 pr-2 [overflow-wrap:anywhere]", key === current ? "font-medium text-teal-800 dark:text-teal-200" : "text-zinc-500 dark:text-zinc-400")}>{label}</div>
                        <div className="flex min-w-0 items-center gap-1">
                            <span className="min-w-0"><Code>{key}</Code></span>
                            <CopyButton text={key} title="Copy value" className="opacity-0 focus-visible:opacity-100 group-hover:opacity-100" />
                            {key === current && (
                                <span className="ml-auto shrink-0 rounded bg-teal-50 px-1.5 text-[11px] font-medium text-teal-800 dark:bg-teal-900/40 dark:text-teal-200">Current</span>
                            )}
                        </div>
                    </div>
                ))}
            </div>
        </Section>
    );
}

// Columns of ir.model.fields that exist in Odoo 17 and newer.
const SERVER_FIELDS = ["modules", "store", "index", "copied", "related"];

/** What only the server knows about a field, e.g. the module that defines it. */
function ServerField({ model, name }) {
    const { loading, error, data } = useServerData(
        () => call("ir.model.fields", "search_read", [], { domain: [["model", "=", model], ["name", "=", name]], fields: SERVER_FIELDS, limit: 1 }),
        [model, name],
    );
    const field = data?.[0];
    return (
        <Section
            title="In the model"
            aside={
                field && <ActionButton icon={ArrowTopRightOnSquareIcon} onClick={() => openRecord("ir.model.fields", field.id)}>Open field</ActionButton>
            }
        >
            {loading && <Muted>Loading…</Muted>}
            {error && <Muted>{isAccessError(error) ? "Only administrators can see where the field is defined." : `Couldn't load: ${error.message}`}</Muted>}
            {data && !field && <Muted>Not a field of {model}.</Muted>}
            {field && (
                <Rows
                    rows={cleanRows([
                        ["Defined in", field.modules || "—"],
                        ["Stored", yesNo(field.store)],
                        ["Indexed", yesNo(field.index)],
                        ["Copied", yesNo(field.copied)],
                        ["Related", field.related],
                    ])}
                />
            )}
        </Section>
    );
}

function yesNo(value) {
    return value ? "Yes" : "No";
}
