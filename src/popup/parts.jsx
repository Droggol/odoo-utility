// Shared by the popup's files.

export function Group({ title, children }) {
    return (
        <section>
            <h2 className="mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">{title}</h2>
            {children}
        </section>
    );
}

export function BottomBar({ children }) {
    return (
        <footer className="flex shrink-0 items-center gap-2.5 border-t border-zinc-200 bg-white px-3.5 py-2 dark:border-zinc-800 dark:bg-zinc-900">
            {children}
        </footer>
    );
}

export function PrimaryButton({ onClick, children }) {
    return (
        <button
            type="button"
            onClick={onClick}
            className="flex shrink-0 items-center gap-1.5 rounded-lg bg-primary-700 px-3 py-1.5 text-white hover:bg-primary-800 dark:bg-primary-400 dark:text-zinc-950 dark:hover:bg-primary-300"
        >
            {children}
        </button>
    );
}

export function SyncLink() {
    return (
        <a href="https://www.odoo.sh/project" target="_blank" className="text-primary-700 underline dark:text-primary-300">
            odoo.sh/project
        </a>
    );
}
