import { AdjustmentsHorizontalIcon, MagnifyingGlassIcon } from "@heroicons/react/16/solid";
import { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";

import { useDarkMode, useLocal, useSettings } from "../shared/hooks";
import { readOdooTab } from "../shared/odooTab";
import { CARD, cx, Logo } from "../shared/ui";
import CurrentTabBar from "./CurrentTabBar";
import { projectItem, searchItems } from "./items";
import InspectorQuestion from "./InspectorQuestion";
import LinkCard from "./LinkCard";
import { LINKS } from "./links";
import { Group } from "./parts";
import RecentProjects from "./RecentProjects";
import SearchResults from "./SearchResults";

import "../styles/tailwind.css";

function Popup() {
    const [settings, update] = useSettings();
    const dark = useDarkMode(settings?.theme);
    const [savedProjects] = useLocal("odooShProjects");
    const [recentNames, setRecentNames] = useLocal("recentProjects");
    const [tab, setTab] = useState(null); // { id, info }
    const [query, setQuery] = useState("");
    const [showRecent, setShowRecent] = useState(false); // the list below the search bar
    const [activeIndex, setActiveIndex] = useState(0); // selected with the arrow keys

    useEffect(() => {
        async function readCurrentTab() {
            const [{ id }] = await chrome.tabs.query({ active: true, currentWindow: true });
            setTab({ id, info: await readOdooTab(id) });
        }
        readCurrentTab();
    }, []);

    if (!settings || !savedProjects || !recentNames) {
        return null; // still loading
    }

    const odoo = tab?.info?.isBackend ? tab.info : null; // the Odoo in the current tab
    const askInspector = settings.askInspector && !settings.enableInspector && odoo?.major >= 17;
    const showProjects = settings.showOdooShProjects;
    const projects = showProjects ? savedProjects.list : [];
    const text = query.trim().toLowerCase();
    const recentProjects = recentNames
        .map(name => projects.find(project => project.name === name))
        .filter(Boolean) // a project can be removed from Odoo.sh
        .map(projectItem);
    const recentOpen = showRecent && !text && showProjects && settings.showRecentProjects;
    let results = [];
    if (text) {
        results = searchItems(text, projects);
    } else if (recentOpen) {
        results = recentProjects;
    }
    const activeItem = results[activeIndex];

    function openItem(item) {
        if (item.project) {
            const { name } = item.project;
            setRecentNames([name, ...recentNames.filter(other => other !== name)].slice(0, 5));
        }
        chrome.tabs.create({ url: item.url });
    }

    function onQueryChange(event) {
        setQuery(event.target.value);
        setActiveIndex(0);
    }

    function onKeyDown(event) {
        if (!results.length) {
            if (event.key === "ArrowDown") {
                setShowRecent(true);
            }
            return;
        }
        const last = results.length - 1;
        if (event.key === "ArrowDown") {
            event.preventDefault(); // don't move the text cursor
            setActiveIndex(activeIndex === last ? 0 : activeIndex + 1);
        } else if (event.key === "ArrowUp") {
            event.preventDefault();
            setActiveIndex(activeIndex === 0 ? last : activeIndex - 1);
        } else if (event.key === "Enter") {
            openItem(activeItem);
        }
    }

    return (
        <div data-mode={dark ? "dark" : ""}>
            <div className="flex max-h-[600px] w-[540px] flex-col bg-zinc-50 text-sm text-zinc-900 dark:bg-zinc-950 dark:text-zinc-100">
                <header className="flex shrink-0 items-center gap-2.5 border-b border-zinc-200 bg-white px-3.5 py-2.5 dark:border-zinc-800 dark:bg-zinc-900">
                    <Logo />
                    <h1 className="flex-1 text-[15px] font-semibold">
                        <span className="text-primary-800 dark:text-primary-400">Odoo</span> Utility
                    </h1>
                    <button
                        type="button"
                        title="Settings"
                        onClick={() => chrome.runtime.openOptionsPage()}
                        className="grid size-8 place-items-center rounded-lg text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-white"
                    >
                        <AdjustmentsHorizontalIcon className="size-4" />
                    </button>
                </header>

                <div className="relative mx-3 my-2 shrink-0">
                    <label className={cx(CARD, "flex items-center gap-2 px-3 focus-within:border-primary-500 focus-within:ring-2 focus-within:ring-primary-100 dark:focus-within:border-primary-400 dark:focus-within:ring-primary-900")}>
                        <MagnifyingGlassIcon className="size-4 text-zinc-400" />
                        <input
                            autoFocus
                            value={query}
                            onChange={onQueryChange}
                            onKeyDown={onKeyDown}
                            onClick={() => setShowRecent(true)}
                            onBlur={() => setShowRecent(false)}
                            placeholder={showProjects ? "Search projects and links" : "Search links"}
                            className="w-full border-0 bg-transparent px-0 py-2.5 text-sm placeholder:text-zinc-400 focus:ring-0"
                        />
                    </label>
                    {recentOpen && <RecentProjects items={recentProjects} activeItem={activeItem} onOpen={openItem} hasProjects={projects.length > 0} />}
                </div>

                <main className="min-h-0 flex-1 space-y-3 overflow-y-auto px-3 pb-3">
                    {text ? (
                        <SearchResults results={results} activeItem={activeItem} onOpen={openItem} query={query} showProjects={showProjects} />
                    ) : (
                        <Group title="Links">
                            <div className="grid grid-cols-2 gap-1.5">
                                {LINKS.map(link => <LinkCard key={link.url} link={link} />)}
                            </div>
                        </Group>
                    )}
                </main>

                {settings.enableInspector && odoo && <CurrentTabBar tabId={tab.id} info={odoo} />}
                {askInspector && <InspectorQuestion onAnswer={enableInspector => update({ enableInspector, askInspector: false })} />}
            </div>
        </div>
    );
}

createRoot(document.getElementById("root")).render(<Popup />);
