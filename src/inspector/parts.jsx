// Shared by the inspector tabs.
import { CopyButton, cx } from "../shared/ui";

/** aside: buttons at the right of the title. */
export function Section({ title, aside, children }) {
    return (
        <section>
            <header className="mb-1.5 flex min-h-7 items-center gap-2 border-b border-zinc-200 pb-1 dark:border-zinc-700">
                <h3 className="flex-1 text-[13px] font-semibold text-zinc-800 dark:text-zinc-100">{title}</h3>
                {aside}
            </header>
            {children}
        </section>
    );
}

export function Code({ children }) {
    return <code className="rounded bg-zinc-100 px-1 font-mono text-[12px] text-zinc-900 [overflow-wrap:anywhere] dark:bg-zinc-800 dark:text-zinc-100">{children}</code>;
}

/** rows: [[label, value, "text"?]] */
export function Rows({ rows }) {
    return (
        <dl className="grid grid-cols-[110px_1fr] text-[13px]">
            {rows.map(([label, value, type]) => (
                <div key={label} className="contents">
                    <dt className="border-b border-dashed border-zinc-200 py-1.5 text-zinc-500 dark:border-zinc-700 dark:text-zinc-400">{label}</dt>
                    <dd className="min-w-0 border-b border-dashed border-zinc-200 py-1.5 dark:border-zinc-700">
                        {type === "text" ? value : <Code>{value}</Code>}
                    </dd>
                </div>
            ))}
        </dl>
    );
}

function YesNo({ value }) {
    if (value === undefined) {
        return <span className="rounded bg-zinc-100 px-1.5 text-[11px] text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400">depends on record</span>;
    }
    return (
        <span className={cx("rounded px-1.5 text-[11px] font-medium", value ? "bg-amber-100 text-amber-800 dark:bg-amber-900/50 dark:text-amber-200" : "bg-zinc-100 text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400")}>
            {value ? "Yes" : "No"}
        </span>
    );
}

function Expression({ condition }) {
    return (
        <div className="min-w-0 space-y-1">
            <Code>{condition.expression}</Code>
            {condition.variables.length > 0 && (
                <div className="flex flex-wrap gap-1">
                    {condition.variables.map(([name, value]) => (
                        <span key={name} className="rounded bg-teal-50 px-1.5 font-mono text-[11px] text-teal-800 dark:bg-teal-900/40 dark:text-teal-200">
                            {name} = {JSON.stringify(value) ?? "undefined"}
                        </span>
                    ))}
                </div>
            )}
        </div>
    );
}

/** conditions: from explainConditions(). */
export function Conditions({ conditions }) {
    return (
        <div className="divide-y divide-dashed divide-zinc-200 text-[13px] dark:divide-zinc-700">
            {conditions.map(condition => (
                <div key={condition.attribute} className="grid grid-cols-[110px_1fr] gap-y-1 py-1.5">
                    <div className="flex items-start gap-1.5 text-zinc-500 dark:text-zinc-400">{condition.attribute.replace("_", " ")}</div>
                    {condition.expression === null ? (
                        <div className="text-zinc-400 dark:text-zinc-500">not set</div>
                    ) : (
                        <div className="flex min-w-0 items-start gap-2">
                            <YesNo value={condition.result} />
                            <Expression condition={condition} />
                        </div>
                    )}
                </div>
            ))}
        </div>
    );
}

export function Snippet({ title, code }) {
    return (
        <div className="overflow-hidden rounded-lg border border-zinc-200 bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-800/60">
            <div className="flex items-center border-b border-zinc-200 py-0.5 pl-2.5 pr-1 text-[11px] text-zinc-500 dark:border-zinc-700 dark:text-zinc-400">
                <span className="flex-1">{title}</span>
                <CopyButton text={code} />
            </div>
            <pre className="overflow-x-auto p-2.5 font-mono text-[12px] leading-relaxed text-zinc-800 dark:text-zinc-100">{code}</pre>
        </div>
    );
}

export function SearchInput({ value, onChange, placeholder }) {
    return (
        <input
            type="search"
            value={value}
            onChange={event => onChange(event.target.value)}
            placeholder={placeholder}
            className="w-full rounded-lg border-zinc-200 bg-white px-2.5 py-1.5 text-[13px] placeholder:text-zinc-400 focus:border-primary-500 focus:ring-primary-100 dark:border-zinc-700 dark:bg-zinc-900 dark:focus:border-primary-400 dark:focus:ring-primary-900"
        />
    );
}

/** For a Section's `aside`. */
export function ActionButton({ onClick, children, icon: Icon, title }) {
    return (
        <button
            type="button"
            title={title}
            onClick={onClick}
            className="flex shrink-0 items-center gap-1 rounded-md px-1.5 py-0.5 text-xs font-medium text-primary-700 hover:bg-primary-50 dark:text-primary-300 dark:hover:bg-primary-900/40"
        >
            {children}
            {Icon && <Icon className="size-3.5" />}
        </button>
    );
}

export function Muted({ children }) {
    return <p className="text-xs text-zinc-500 dark:text-zinc-400">{children}</p>;
}
