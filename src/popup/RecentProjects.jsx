import { FolderIcon } from "@heroicons/react/16/solid";
import { CARD, cx } from "../shared/ui";
import { projectItem } from "./items";
import { Group, SyncLink } from "./parts";

/** recentNames: project names, most recent first. */
export default function RecentProjects({ projects, recentNames, onOpen }) {
    const recent = recentNames
        .map(name => projects.find(project => project.name === name))
        .filter(Boolean) // a project can be removed from Odoo.sh
        .slice(0, 3);
    return (
        <Group title="Recent projects">
            {recent.length ? (
                <div className="flex gap-1.5">
                    {recent.map(project => <ProjectChip key={project.name} item={projectItem(project)} onOpen={onOpen} />)}
                </div>
            ) : (
                <p className={cx(CARD, "px-3 py-2.5 text-xs text-zinc-500 dark:text-zinc-400")}>
                    {projects.length
                        ? `Use the search above to open ${projects.length === 1 ? "your project" : `one of your ${projects.length} projects`}.`
                        : <>No projects yet. Open <SyncLink /> and click “Sync to Odoo Utility”.</>}
                </p>
            )}
        </Group>
    );
}

function ProjectChip({ item, onOpen }) {
    const { version } = item.project;
    return (
        <button
            type="button"
            onClick={() => onOpen(item)}
            title={[item.title, item.subtitle].filter(Boolean).join(" · ")}
            className={cx(CARD, "flex min-w-0 flex-1 items-center gap-2 px-1.5 py-1 text-left hover:border-primary-300 dark:hover:border-primary-700")}
        >
            <span className={cx("grid size-7 shrink-0 place-items-center rounded-md", item.color)}>
                <FolderIcon className="size-4" />
            </span>
            <span className="min-w-0 leading-tight">
                <span className="block truncate font-medium">{item.title}</span>
                {version && <span className="block text-[11px] text-zinc-500 dark:text-zinc-400">{version}</span>}
            </span>
        </button>
    );
}
