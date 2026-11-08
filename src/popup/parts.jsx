// Shared by the popup's files.
import { cx } from "../shared/ui";

export function Group({ title, children }) {
    return (
        <section>
            <h2 className="mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">{title}</h2>
            {children}
        </section>
    );
}

export function ItemIcon({ icon: Icon, color }) {
    return (
        <span className={cx("grid size-7 shrink-0 place-items-center rounded-lg", color)}>
            <Icon className="size-4" />
        </span>
    );
}

export function SyncLink() {
    return (
        <a href="https://www.odoo.sh/project" target="_blank" className="text-primary-700 underline dark:text-primary-300">
            odoo.sh/project
        </a>
    );
}
