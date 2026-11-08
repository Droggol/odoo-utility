import { useEffect, useState } from "react";
import { getLocal, getSettings, saveSettings, setLocal } from "./settings";

/** Returns [settings, update]. settings is null while loading. */
export function useSettings() {
    const [settings, setSettings] = useState(null);
    useEffect(() => {
        getSettings().then(setSettings);
        const onChange = (changes, area) => area === "sync" && getSettings().then(setSettings);
        chrome.storage.onChanged.addListener(onChange);
        return () => chrome.storage.onChanged.removeListener(onChange);
    }, []);
    function update(patch) {
        setSettings(current => ({ ...current, ...patch }));
        return saveSettings(patch);
    }
    return [settings, update];
}

/** Like useSettings, for one value kept on this device (see LOCAL_DEFAULTS in settings.js). */
export function useLocal(key) {
    const [value, setValue] = useState(null);
    useEffect(() => {
        getLocal(key).then(setValue);
    }, [key]);
    function update(newValue) {
        setValue(newValue);
        return setLocal(key, newValue);
    }
    return [value, update];
}

/** The inspector's shortcut, e.g. "Alt+Shift+C". Null while loading, "" when there is none. */
export function useInspectorShortcut() {
    const [shortcut, setShortcut] = useState(null);
    useEffect(() => {
        chrome.commands.getAll().then(commands => {
            const command = commands.find(c => c.name === "toggle-inspector");
            setShortcut(command?.shortcut || "");
        });
    }, []);
    return shortcut;
}

/** "system" follows the computer's theme. */
export function useDarkMode(theme) {
    const query = window.matchMedia("(prefers-color-scheme: dark)");
    const [systemDark, setSystemDark] = useState(query.matches);
    useEffect(() => {
        const onChange = event => setSystemDark(event.matches);
        query.addEventListener("change", onChange);
        return () => query.removeEventListener("change", onChange);
    }, []);
    return theme === "dark" || (theme === "system" && systemDark);
}
