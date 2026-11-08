import { CloudIcon } from "@heroicons/react/16/solid";
import { useState } from "react";
import { useLocal } from "../shared/hooks";
import { Switch, timeAgo } from "../shared/ui";
import { Card, Row, SMALL_BUTTON } from "./parts";

export default function OdooShSection({ settings, update, showSaved }) {
    const [projects, setProjects] = useLocal("odooShProjects");

    async function clearProjects() {
        await setProjects({ syncedAt: null, list: [] });
        showSaved();
    }

    return (
        <Card
            icon={CloudIcon}
            color="bg-primary-100 text-primary-700 dark:bg-primary-900/50 dark:text-primary-200"
            title="Odoo.sh"
            description="Find and open your Odoo.sh projects from the popup."
            control={<Switch checked={settings.showOdooShProjects} onChange={showOdooShProjects => update({ showOdooShProjects })} label="Show projects in the popup" />}
        >
            {settings.showOdooShProjects && (
                <Row title="Show recent projects" description="Click the popup's search bar to see the last 5 projects you opened.">
                    <Switch checked={settings.showRecentProjects} onChange={showRecentProjects => update({ showRecentProjects })} label="Show recent projects" />
                </Row>
            )}
            {settings.showOdooShProjects && projects && (
                <SavedProjects count={projects.list.length} syncedAt={projects.syncedAt} onClear={clearProjects} />
            )}
        </Card>
    );
}

function SavedProjects({ count, syncedAt, onClear }) {
    const [confirming, setConfirming] = useState(false);
    return (
        <div className="flex flex-wrap items-center gap-3 border-t border-zinc-200 px-5 py-3.5 dark:border-zinc-800">
            <span className="text-2xl font-semibold tabular-nums">{count}</span>
            <div className="flex-1">
                <div>{count === 1 ? "project" : "projects"} saved</div>
                <div className="text-xs text-zinc-500 dark:text-zinc-400">{syncedAt ? `Last synced ${timeAgo(syncedAt)}` : "Not synced yet"}</div>
            </div>
            <a href="https://www.odoo.sh/project" target="_blank" className={SMALL_BUTTON}>
                Sync on Odoo.sh
            </a>
            {confirming ? (
                <span className="flex items-center gap-2 text-xs text-red-700 dark:text-red-300">
                    Remove all projects?
                    <button
                        type="button"
                        onClick={() => {
                            onClear();
                            setConfirming(false);
                        }}
                        className="rounded-lg bg-red-600 px-2.5 py-1 text-white hover:bg-red-700"
                    >
                        Remove
                    </button>
                    <button type="button" onClick={() => setConfirming(false)} className="rounded-lg border border-zinc-200 px-2.5 py-1 text-zinc-700 dark:border-zinc-700 dark:text-zinc-200">
                        Keep
                    </button>
                </span>
            ) : (
                count > 0 && (
                    <button type="button" onClick={() => setConfirming(true)} className="rounded-lg border border-zinc-200 px-2.5 py-1 text-xs text-red-700 hover:bg-red-50 dark:border-zinc-700 dark:text-red-300 dark:hover:bg-red-900/30">
                        Remove all
                    </button>
                )
            )}
        </div>
    );
}
