// Shared by the settings page's files.
import { CARD, ItemIcon } from "../shared/ui";

export const SMALL_BUTTON = "rounded-lg border border-zinc-200 px-2.5 py-1 text-xs hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-800";

/** icon, color: see ItemIcon. control: the main switch of the section. children: rows for the details. */
export function Card({ icon, color, title, description, control, children }) {
    return (
        <section className={CARD}>
            <div className="flex items-center gap-3 px-5 py-4">
                <ItemIcon icon={icon} color={color} />
                <div className="min-w-0 flex-1">
                    <h2 className="text-[15px] font-semibold">{title}</h2>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400">{description}</p>
                </div>
                {control}
            </div>
            <div className="divide-y divide-zinc-200 border-t border-zinc-200 empty:hidden dark:divide-zinc-800 dark:border-zinc-800">{children}</div>
        </section>
    );
}

export function Row({ title, description, children }) {
    return (
        <div className="flex items-center gap-4 px-5 py-3.5">
            <div className="min-w-0 flex-1">
                <div className="font-medium">{title}</div>
                {description && <div className="text-xs text-zinc-500 dark:text-zinc-400">{description}</div>}
            </div>
            {children}
        </div>
    );
}
