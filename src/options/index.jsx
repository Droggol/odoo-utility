import {
    ArrowTopRightOnSquareIcon, CheckIcon, CursorArrowRaysIcon, HeartIcon, PaintBrushIcon, PrinterIcon, PuzzlePieceIcon,
} from "@heroicons/react/16/solid";
import { useRef, useState } from "react";
import { createRoot } from "react-dom/client";

import { useDarkMode, useInspectorShortcut, useSettings } from "../shared/hooks";
import { cx, Kbd, Logo, Segmented, Switch } from "../shared/ui";
import OdooShSection from "./OdooShSection";
import { Card, Row, SMALL_BUTTON } from "./parts";
import QuickLoginSection from "./QuickLoginSection";

import "../styles/tailwind.css";

function Options() {
    const [settings, updateSettings] = useSettings();
    const dark = useDarkMode(settings?.theme);
    const [savedVisible, setSavedVisible] = useState(false);
    const savedTimer = useRef();

    if (!settings) {
        return null;
    }

    function showSaved() {
        setSavedVisible(true);
        clearTimeout(savedTimer.current);
        savedTimer.current = setTimeout(() => setSavedVisible(false), 1200);
    }

    /** E.g. update({ theme: "dark" }). */
    async function update(changes) {
        await updateSettings(changes);
        showSaved();
    }

    return (
        <div data-mode={dark ? "dark" : ""}>
            <div className="min-h-screen bg-zinc-50 text-sm text-zinc-900 dark:bg-zinc-950 dark:text-zinc-100">
                <div className="mx-auto max-w-2xl space-y-5 px-4 py-10">
                    <header className="flex items-center gap-3 pb-1">
                        <Logo className="size-10" turning={savedVisible} />
                        <div className="flex-1">
                            <h1 className="text-lg font-semibold">
                                <span className="text-primary-800 dark:text-primary-400">Odoo</span> Utility
                            </h1>
                            <p className="text-zinc-500 dark:text-zinc-400">Changes are saved automatically.</p>
                        </div>
                        <span className="rounded-md bg-zinc-200/70 px-2 py-0.5 text-xs text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">
                            v{chrome.runtime.getManifest().version}
                        </span>
                    </header>

                    <Card
                        icon={PaintBrushIcon}
                        color="bg-violet-100 text-violet-700 dark:bg-violet-900/50 dark:text-violet-200"
                        title="Theme"
                        description="“System” follows your computer."
                        control={<Segmented value={settings.theme} onChange={theme => update({ theme })} options={[["system", "System"], ["light", "Light"], ["dark", "Dark"]]} />}
                    />
                    <InspectorSection settings={settings} update={update} />
                    <ReportsSection settings={settings} update={update} />
                    <QuickLoginSection settings={settings} update={update} showSaved={showSaved} />
                    <OdooShSection settings={settings} update={update} showSaved={showSaved} />
                    <MoreExtensionsSection />

                    <footer className="flex flex-col items-center gap-2 pt-6">
                        <p className="flex items-center gap-1 text-zinc-600 dark:text-zinc-300">
                            Made with <HeartIcon className="size-4 text-pink-500 motion-safe:animate-beat" aria-label="love" /> by
                        </p>
                        <a href="https://www.droggol.com" target="_blank" title="Droggol Infotech Private Limited">
                            <img src="media/logo_black.svg" className="block w-[70px] dark:hidden" alt="Droggol Infotech Private Limited" />
                            <img src="media/logo_white.svg" className="hidden w-[70px] dark:block" alt="Droggol Infotech Private Limited" />
                        </a>
                    </footer>
                </div>

                <div
                    role="status"
                    className={cx(
                        "fixed bottom-5 right-5 flex items-center gap-2 rounded-lg bg-zinc-900 px-3.5 py-2 text-white shadow-lg transition-all dark:bg-white dark:text-zinc-900",
                        savedVisible ? "opacity-100" : "pointer-events-none translate-y-2 opacity-0",
                    )}
                >
                    <CheckIcon className="size-4" /> Saved
                </div>
            </div>
        </div>
    );
}

function InspectorSection({ settings, update }) {
    const shortcut = useInspectorShortcut();
    return (
        <Card
            icon={CursorArrowRaysIcon}
            color="bg-teal-100 text-teal-700 dark:bg-teal-900/50 dark:text-teal-200"
            title="Inspector"
            description="See the technical details of any field, button or view. Odoo 17 and newer."
            control={<Switch checked={settings.enableInspector} onChange={enableInspector => update({ enableInspector, askInspector: false })} label="Enable inspector" />}
        >
            {settings.enableInspector && (
                <>
                    <Row title="Keyboard shortcut" description="Opens or closes the inspector. Change it in your browser's extension settings.">
                        {shortcut ? <Kbd>{shortcut}</Kbd> : <span className="text-xs text-zinc-500">{shortcut === "" ? "Not set" : ""}</span>}
                    </Row>
                    <Row title="Floating button" description="Shows a button at the side of Odoo's backend to open the inspector. Drag it to move it.">
                        <Switch checked={settings.showInspectorButton} onChange={showInspectorButton => update({ showInspectorButton })} label="Floating button" />
                    </Row>
                    <Row title="Sidebar position" description="The side of the page where the inspector opens.">
                        <Segmented value={settings.inspectorDock} onChange={inspectorDock => update({ inspectorDock })} options={[["left", "Left"], ["right", "Right"]]} />
                    </Row>
                </>
            )}
        </Card>
    );
}

function ReportsSection({ settings, update }) {
    return (
        <Card
            icon={PrinterIcon}
            color="bg-red-100 text-red-700 dark:bg-red-900/50 dark:text-red-200"
            title="Reports"
            description="PDF and HTML buttons in Odoo's Print menu, to open a report in a new tab. Odoo 17 and newer."
            control={<Switch checked={settings.showReportHtml} onChange={showReportHtml => update({ showReportHtml })} label="PDF and HTML buttons" />}
        />
    );
}

const OUR_EXTENSIONS = [
    {
        name: "Odoo Debug",
        description: "Quickly turn Odoo's debug mode on or off.",
        icon: "media/odoo-debug.png",
        url: navigator.userAgent.includes("Firefox")
            ? "https://addons.mozilla.org/firefox/addon/odoo-debug/"
            : "https://chromewebstore.google.com/detail/odoo-debug/hmdmhilocobgohohpdpolmibjklfgkbi",
    },
];

function MoreExtensionsSection() {
    return (
        <Card icon={PuzzlePieceIcon} color="bg-pink-100 text-pink-700 dark:bg-pink-900/50 dark:text-pink-200" title="More from Droggol" description="Our other extensions for Odoo.">
            {OUR_EXTENSIONS.map(extension => (
                <div key={extension.name} className="flex items-center gap-3 px-5 py-3.5">
                    <img src={extension.icon} alt="" className="size-9 shrink-0 rounded-lg" />
                    <div className="min-w-0 flex-1">
                        <div className="font-medium">{extension.name}</div>
                        <div className="text-xs text-zinc-500 dark:text-zinc-400">{extension.description}</div>
                    </div>
                    <a
                        href={extension.url}
                        target="_blank"
                        className={cx(SMALL_BUTTON, "flex shrink-0 items-center gap-1")}
                    >
                        Get it <ArrowTopRightOnSquareIcon className="size-3.5" />
                    </a>
                </div>
            ))}
        </Card>
    );
}

createRoot(document.getElementById("root")).render(<Options />);
