import { CARD, cx } from "../shared/ui";
import { Group, SyncLink } from "./parts";
import { ResultRow } from "./SearchResults";

/** The list below the search bar. items: from projectItem(). activeItem: the one selected with the arrow keys. */
export default function RecentProjects({ items, activeItem, onOpen, hasProjects }) {
    return (
        <div
            onMouseDown={event => event.preventDefault()} // keeps the focus in the search bar, or the list closes before the click
            className={cx(CARD, "absolute inset-x-0 top-full z-10 mt-1 p-2 !shadow-lg")}
        >
            <Group title="Recent projects">
                {items.map(item => <ResultRow key={item.url} item={item} query="" active={item === activeItem} onOpen={onOpen} />)}
                {!items.length && (
                    <p className="text-xs text-zinc-500 dark:text-zinc-400">
                        {hasProjects
                            ? "Type a name to find a project. The ones you open are listed here."
                            : <>No projects yet. Open <SyncLink /> and click “Sync to Odoo Utility”.</>}
                    </p>
                )}
            </Group>
        </div>
    );
}
