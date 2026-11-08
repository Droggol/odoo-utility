import { CursorArrowRaysIcon, GlobeAltIcon } from "@heroicons/react/16/solid";
import { toggleInspector } from "../shared/odooTab";
import { CopyButton } from "../shared/ui";

/** info: from readOdooInfo(). */
export default function CurrentTabCard({ tabId, info }) {
    const details = [
        `Odoo ${info.version} ${info.edition}`,
        `Database: ${info.db}`,
        `User: ${info.login}`,
        `URL: ${info.host}`,
    ].join("\n");

    async function inspect() {
        await toggleInspector(tabId);
        window.close();
    }

    return (
        <div className="flex items-center gap-2.5 rounded-xl border border-primary-200 bg-gradient-to-b from-primary-50 to-white p-2.5 shadow-sm dark:border-primary-900 dark:from-primary-900/40 dark:to-zinc-900">
            <span className="grid size-8 shrink-0 place-items-center rounded-lg border border-zinc-200 bg-white text-primary-700 dark:border-zinc-700 dark:bg-zinc-800 dark:text-primary-300">
                <GlobeAltIcon className="size-4" />
            </span>
            <div className="min-w-0 flex-1">
                <div className="truncate font-medium">{info.host}</div>
                <div className="mt-0.5 flex flex-wrap gap-1 text-[11px]">
                    <Chip>{info.version} {info.edition}</Chip>
                    <Chip mono>{info.db}</Chip>
                    {info.login && <Chip>{info.login}</Chip>}
                    {info.debug && <Chip>debug={info.debug}</Chip>}
                </div>
            </div>
            <CopyButton text={details} title="Copy version, database, user and URL" />
            {info.major >= 17 ? (
                <button
                    type="button"
                    onClick={inspect}
                    className="flex shrink-0 items-center gap-1.5 rounded-lg bg-primary-700 px-3 py-1.5 text-sm text-white hover:bg-primary-800 dark:bg-primary-400 dark:text-zinc-950 dark:hover:bg-primary-300"
                >
                    <CursorArrowRaysIcon className="size-4" /> Inspect
                </button>
            ) : (
                <span className="shrink-0 text-xs text-zinc-500 dark:text-zinc-400" title="The inspector needs Odoo 17 or newer.">Needs Odoo 17+</span>
            )}
        </div>
    );
}

function Chip({ children, mono }) {
    return (
        <span className={`rounded border border-zinc-200 bg-white px-1.5 text-zinc-600 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300 ${mono ? "font-mono" : ""}`}>
            {children}
        </span>
    );
}
