// Small UI pieces shared by the popup, settings page and inspector.
import { CheckIcon, DocumentDuplicateIcon } from "@heroicons/react/16/solid";
import { useState } from "react";

export function cx(...classes) {
    return classes.filter(Boolean).join(" ");
}

export const CARD = "rounded-xl border border-zinc-200 bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-900";

/** An icon on a colored square. color: Tailwind classes. */
export function ItemIcon({ icon: Icon, color }) {
    return (
        <span className={cx("grid size-7 shrink-0 place-items-center rounded-lg", color)}>
            <Icon className="size-4" />
        </span>
    );
}

/** Same drawing as media/icon*.png. `turning` turns the two tools once. */
export function Logo({ className = "size-7", turning = false }) {
    const turn = turning && "motion-safe:animate-turn origin-[64px_64px]";
    return (
        <svg viewBox="0 0 128 128" className={cx("shrink-0", className)} aria-hidden="true">
            <defs>
                <mask id="odoo-utility-logo-notch">
                    <rect width="128" height="128" fill="#fff" />
                    <path d="M89 39 109 19" stroke="#000" strokeWidth="16" />
                </mask>
            </defs>
            <rect width="128" height="128" rx="20" fill="#714b67" />
            {/* wrench */}
            <g fill="#fff" stroke="#fff" strokeLinecap="round" mask="url(#odoo-utility-logo-notch)" className={cx(turn)}>
                <circle cx="87" cy="41" r="21" stroke="none" />
                <path d="M33 95 82 46" strokeWidth="15" />
            </g>
            {/* screwdriver */}
            <g fill="none" strokeLinecap="round" className={cx(turn)} style={{ animationDirection: "reverse" }}>
                <path d="M32 32 66 66" stroke="#714b67" strokeWidth="7" />
                <path d="M73 73 97 97" stroke="#714b67" strokeWidth="29" />
                <path d="M30 30 66 66" stroke="#fff" strokeWidth="8" />
                <path d="M73 73 97 97" stroke="#fff" strokeWidth="20" />
            </g>
        </svg>
    );
}

export function Kbd({ children }) {
    return (
        <kbd className="rounded border border-b-2 border-zinc-300 bg-white px-1 font-mono text-[11px] text-zinc-600 dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">
            {children}
        </kbd>
    );
}

export function Switch({ checked, onChange, label }) {
    return (
        <button
            type="button"
            role="switch"
            aria-checked={checked}
            aria-label={label}
            onClick={() => onChange(!checked)}
            className={cx(
                "relative h-5 w-9 shrink-0 rounded-full transition-colors",
                checked ? "bg-primary-700 dark:bg-primary-400" : "bg-zinc-300 dark:bg-zinc-600",
            )}
        >
            <span className={cx("absolute left-0.5 top-0.5 size-4 rounded-full bg-white shadow transition-transform", checked && "translate-x-4")} />
        </button>
    );
}

/** options: [[value, label], ...] */
export function Segmented({ value, options, onChange }) {
    return (
        <div className="inline-flex gap-0.5 rounded-lg border border-zinc-200 bg-zinc-100 p-0.5 dark:border-zinc-700 dark:bg-zinc-800">
            {options.map(([optionValue, label]) => (
                <button
                    key={optionValue}
                    type="button"
                    aria-pressed={value === optionValue}
                    onClick={() => onChange(optionValue)}
                    className={cx(
                        "rounded-md px-2.5 py-1 text-xs",
                        value === optionValue
                            ? "bg-white text-zinc-900 shadow-sm dark:bg-zinc-600 dark:text-white"
                            : "text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white",
                    )}
                >
                    {label}
                </button>
            ))}
        </div>
    );
}

/** E.g. "5 minutes ago" or "yesterday". */
export function timeAgo(timestamp) {
    const format = new Intl.RelativeTimeFormat(undefined, { numeric: "auto" });
    const minutes = Math.round((timestamp - Date.now()) / 60000);
    if (Math.abs(minutes) < 60) {
        return format.format(minutes, "minute");
    }
    const hours = Math.round(minutes / 60);
    return Math.abs(hours) < 24 ? format.format(hours, "hour") : format.format(Math.round(hours / 24), "day");
}

async function copyText(text) {
    try {
        await navigator.clipboard.writeText(text);
    } catch {
        // navigator.clipboard needs https, but a local Odoo often uses http.
        const textarea = document.createElement("textarea");
        textarea.value = text;
        document.body.append(textarea);
        textarea.select();
        document.execCommand("copy");
        textarea.remove();
    }
}

/** Returns [copied, copy]: `copied` is true for a moment after copy(text). */
export function useCopy() {
    const [copied, setCopied] = useState(false);
    async function copy(text) {
        await copyText(text);
        setCopied(true);
        setTimeout(() => setCopied(false), 1200);
    }
    return [copied, copy];
}

export function CopyButton({ text, title = "Copy", className }) {
    const [copied, copy] = useCopy();
    const Icon = copied ? CheckIcon : DocumentDuplicateIcon;
    return (
        <button
            type="button"
            title={copied ? "Copied" : title}
            onClick={() => copy(text)}
            className={cx(
                "inline-grid size-6 shrink-0 place-items-center rounded-md hover:bg-zinc-100 dark:hover:bg-zinc-700",
                copied ? "text-green-600 dark:text-green-400" : "text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200",
                className,
            )}
        >
            <Icon className="size-3.5" />
        </button>
    );
}
