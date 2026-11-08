import { ArrowsRightLeftIcon, CursorArrowRaysIcon, XMarkIcon } from "@heroicons/react/16/solid";
import { Component, useEffect, useReducer, useRef, useState } from "react";
import { useDarkMode } from "../shared/hooks";
import { readOdooInfo } from "../shared/odooTab";
import { cx, Logo } from "../shared/ui";
import { findTarget } from "./kinds";
import { restorePage, saveLayout, shrinkPage, sidebarWidth } from "./pageLayout";
import { Muted } from "./parts";
import { createPicker } from "./picker";
import ResizeEdge from "./ResizeEdge";
import { TABS } from "./tabs";

const REFRESH_INTERVAL = 1000; // ms

/** options: { theme, dock, width } */
export default function Sidebar({ options, onClose }) {
    const [info] = useState(readOdooInfo); // null when the page is not an Odoo backend
    const supported = info?.isBackend && info.major >= 17;
    const dark = useDarkMode(options.theme);
    const [layout, setLayout] = useState({ dock: options.dock, width: options.width });
    const [tab, setTab] = useState("element");
    const [visitedTabs, setVisitedTabs] = useState(["element"]);
    const [picking, setPicking] = useState(false);
    const [picked, setPicked] = useState(null); // from readTarget()
    const [refreshCount, refresh] = useReducer(count => count + 1, 0);
    const outlinesRef = useRef(); // where the picker draws its outlines
    const pickerRef = useRef();

    useEffect(() => {
        const picker = createPicker(outlinesRef.current, { onPick: showDetails, onActiveChange: setPicking });
        pickerRef.current = picker;
        if (supported) {
            picker.setActive(true);
        }
        return () => picker.destroy();
    }, []);

    useEffect(() => shrinkPage(layout), [layout]);
    useEffect(() => restorePage, []); // when the sidebar closes

    // Odoo doesn't tell when something changes, so read the page again every second.
    // React only updates what changed, so searches, open rows and selected text stay as they are.
    useEffect(() => {
        const timer = setInterval(() => {
            setPicked(current => current && readAgain(current));
            pickerRef.current.reposition();
            refresh();
        }, REFRESH_INTERVAL);
        return () => clearInterval(timer);
    }, []);

    function openTab(id) {
        setTab(id);
        setVisitedTabs(visited => (visited.includes(id) ? visited : [...visited, id]));
    }

    function showDetails(target) {
        setPicked(readTarget(target));
        openTab("element");
    }

    /** Picks an element from a tab, as if the user clicked it on the page. */
    function pickElement(element) {
        const target = findTarget(element);
        if (target) {
            pickerRef.current.select(element);
            showDetails(target);
        }
    }

    function moveDock() {
        const moved = { ...layout, dock: layout.dock === "right" ? "left" : "right" };
        setLayout(moved);
        saveLayout(moved);
    }

    return (
        <div data-mode={dark ? "dark" : ""} className="font-sans text-sm leading-normal antialiased">
            <div ref={outlinesRef} />
            <aside
                style={{ width: sidebarWidth(layout) }}
                className={cx(
                    "fixed inset-y-0 z-[2147483647] flex flex-col border-zinc-200 bg-white text-zinc-900 shadow-xl dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100",
                    layout.dock === "right" ? "right-0 border-l" : "left-0 border-r",
                )}
            >
                <ResizeEdge layout={layout} onResize={width => setLayout({ ...layout, width })} onDone={() => saveLayout(layout)} />
                <header className="flex items-center gap-1 py-2 pl-3.5 pr-2">
                    <Logo className="mr-1.5 size-6" />
                    <h2 className="flex-1 font-semibold">Inspector</h2>
                    {supported && <PickButton picking={picking} onClick={() => pickerRef.current.setActive(!picking)} />}
                    <IconButton title="Move to the other side" icon={ArrowsRightLeftIcon} onClick={moveDock} />
                    <IconButton title="Close" icon={XMarkIcon} onClick={onClose} />
                </header>

                {supported ? (
                    <>
                        <TabBar activeTab={tab} onChange={openTab} />
                        {/* Visited tabs are only hidden, to keep their search, open rows and scroll position. */}
                        {TABS.filter(({ id }) => visitedTabs.includes(id)).map(({ id, Component: Tab }) => (
                            <div key={id} role="tabpanel" hidden={id !== tab} className="flex-1 overflow-y-auto p-3.5">
                                <ErrorMessage refreshCount={refreshCount}>
                                    <Tab
                                        picked={picked}
                                        picking={picking}
                                        onStartPicking={() => pickerRef.current.setActive(true)}
                                        onPickElement={pickElement}
                                    />
                                </ErrorMessage>
                            </div>
                        ))}
                    </>
                ) : (
                    <p className="flex-1 p-3.5 text-[13px] text-zinc-600 dark:text-zinc-300">
                        {info?.isBackend ? `The inspector needs Odoo 17 or newer. This is Odoo ${info.version}.` : "Open an app inside Odoo to use the inspector."}
                    </p>
                )}

                {info && <Footer info={info} />}
            </aside>
        </div>
    );
}

/** Adds `details` or `error` to a target from findTarget(). */
function readTarget(target) {
    try {
        return { ...target, details: target.kind.describe(target.element) };
    } catch (error) {
        return { ...target, error: `This element can't be inspected: ${error.message}` };
    }
}

/** Keeps the last details when the element is no longer on the page. */
function readAgain(picked) {
    const now = picked.element.isConnected ? readTarget(picked) : {};
    return now.details ? { ...now, isGone: false } : { ...picked, isGone: Boolean(picked.details) };
}

/** Shows a message when a tab fails, e.g. while Odoo changes the page, and tries again at the next refresh. */
class ErrorMessage extends Component {
    state = { error: null };

    static getDerivedStateFromError(error) {
        return { error };
    }

    componentDidUpdate(previous) {
        if (this.state.error && previous.refreshCount !== this.props.refreshCount) {
            this.setState({ error: null });
        }
    }

    render() {
        const { error } = this.state;
        return error ? <Muted>Couldn't read the page: {error.message}</Muted> : this.props.children;
    }
}

function PickButton({ picking, onClick }) {
    return (
        <button
            type="button"
            title={picking ? "Stop picking (Esc)" : "Pick an element on the page (or Alt+click it)"}
            aria-pressed={picking}
            onClick={onClick}
            className={cx(
                "mr-1 flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium",
                picking
                    ? "bg-teal-600 text-white hover:bg-teal-700 dark:bg-teal-500 dark:text-zinc-950"
                    : "border border-zinc-200 text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-800",
            )}
        >
            <CursorArrowRaysIcon className="size-3.5" />
            {picking ? "Stop (Esc)" : "Pick"}
        </button>
    );
}

function IconButton({ title, icon: Icon, onClick }) {
    return (
        <button
            type="button"
            title={title}
            onClick={onClick}
            className="grid size-7 place-items-center rounded-md text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-white"
        >
            <Icon className="size-4" />
        </button>
    );
}

function TabBar({ activeTab, onChange }) {
    return (
        <nav role="tablist" className="flex gap-1 border-b border-zinc-200 px-2.5 dark:border-zinc-800">
            {TABS.map(({ id, label }) => (
                <button
                    key={id}
                    role="tab"
                    aria-selected={activeTab === id}
                    onClick={() => onChange(id)}
                    className={cx(
                        "-mb-px border-b-2 px-2.5 py-2 text-[13px]",
                        activeTab === id
                            ? "border-primary-600 text-zinc-900 dark:border-primary-400 dark:text-white"
                            : "border-transparent text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white",
                    )}
                >
                    {label}
                </button>
            ))}
        </nav>
    );
}

/** info: from readOdooInfo(). */
function Footer({ info }) {
    return (
        <footer className="flex flex-wrap items-center gap-x-2 border-t border-zinc-200 px-3.5 py-2 text-[11.5px] text-zinc-500 dark:border-zinc-800 dark:text-zinc-400">
            <span>Odoo {info.version} {info.edition}</span>·<span className="font-mono">{info.db}</span>
            {info.login && <>·<span>{info.login}</span></>}
            {info.debug && <span className="rounded bg-zinc-100 px-1 dark:bg-zinc-800">debug</span>}
        </footer>
    );
}
