import { ChevronRightIcon, FolderIcon } from "@heroicons/react/16/solid";
import { CARD, cx } from "../shared/ui";
import { Group, ItemIcon, SyncLink } from "./parts";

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
            <ResultGroup title="Odoo.sh projects" items={results.filter(item => item.project)} activeItem={activeItem} onOpen={onOpen} />
            <ResultGroup title="Links" items={results.filter(item => !item.project)} activeItem={activeItem} onOpen={onOpen} />
        </>
    );
}

function ResultGroup({ title, items, activeItem, onOpen }) {
    if (!items.length) {
        return null;
    }
    return (
        <Group title={title}>
            <div className={cx(CARD, "p-1")}>
                {items.map(item => <ResultRow key={item.url} item={item} active={item === activeItem} onOpen={onOpen} />)}
            </div>
        </Group>
    );
}

function ResultRow({ item, active, onOpen }) {
    return (
        <button
            type="button"
            onClick={() => onOpen(item)}
            ref={element => active && element?.scrollIntoView({ block: "nearest" })}
            className={cx(
                "group flex w-full items-center gap-2.5 rounded-lg px-2 py-1.5 text-left hover:bg-zinc-100 dark:hover:bg-zinc-800",
                active && "bg-zinc-100 dark:bg-zinc-800",
            )}
        >
            <ItemIcon icon={item.icon} color={item.color} />
            <span className="min-w-0 flex-1">
                <span className="block truncate">{item.title}</span>
                <span className="block truncate text-xs text-zinc-500 dark:text-zinc-400">{item.subtitle}</span>
            </span>
            <ChevronRightIcon className={cx("size-4 text-zinc-400", active ? "visible" : "invisible group-hover:visible")} />
        </button>
    );
}
