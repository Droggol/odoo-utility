import { FolderIcon } from "@heroicons/react/16/solid";
import { CARD, cx, ItemIcon, Kbd } from "../shared/ui";
import { Group, SyncLink } from "./parts";

/** results: items from searchItems(). activeItem: the one selected with the arrow keys. */
export default function SearchResults({ results, activeItem, onOpen, query, showProjects }) {
    if (!results.length) {
        return (
            <div className={cx(CARD, "px-6 py-10 text-center")}>
                <FolderIcon className="mx-auto size-6 text-zinc-400" />
                <p className="mt-3 font-medium">No results for “{query}”</p>
                {showProjects && (
                    <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
                        Missing a project? Open <SyncLink /> and click “Sync to Odoo Utility”.
                    </p>
                )}
            </div>
        );
    }
    return (
        <>
            <ResultGroup title="Odoo.sh projects" items={results.filter(item => item.project)} query={query} activeItem={activeItem} onOpen={onOpen} />
            <ResultGroup title="Links" items={results.filter(item => !item.project)} query={query} activeItem={activeItem} onOpen={onOpen} />
        </>
    );
}

function ResultGroup({ title, items, query, activeItem, onOpen }) {
    if (!items.length) {
        return null;
    }
    return (
        <Group title={title}>
            <div className={cx(CARD, "p-1")}>
                {items.map(item => <ResultRow key={item.url} item={item} query={query} active={item === activeItem} onOpen={onOpen} />)}
            </div>
        </Group>
    );
}

export function ResultRow({ item, query, active, onOpen }) {
    return (
        <button
            type="button"
            onClick={() => onOpen(item)}
            ref={element => active && element?.scrollIntoView({ block: "nearest" })}
            className={cx(
                "flex w-full items-center gap-2.5 rounded-lg px-2 py-1.5 text-left hover:bg-zinc-100 dark:hover:bg-zinc-800",
                active && "bg-primary-50 ring-1 ring-inset ring-primary-200 dark:bg-primary-900/30 dark:ring-primary-800",
            )}
        >
            <ItemIcon icon={item.icon} color={item.color} />
            <span className="min-w-0 flex-1">
                <span className="block truncate"><Highlight text={item.title} query={query.trim()} /></span>
                <span className="block truncate text-xs text-zinc-500 dark:text-zinc-400">{item.subtitle}</span>
            </span>
            {active && <Kbd>Enter ↵</Kbd>}
        </button>
    );
}

/** Shows what the user typed in bold. */
function Highlight({ text, query }) {
    const start = text.toLowerCase().indexOf(query.toLowerCase());
    if (start < 0) {
        return text;
    }
    const end = start + query.length;
    return <>{text.slice(0, start)}<b className="text-primary-700 dark:text-primary-300">{text.slice(start, end)}</b>{text.slice(end)}</>;
}
