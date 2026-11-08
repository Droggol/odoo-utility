// Shared by the settings page's files.
import { CARD } from "../shared/ui";

export const SMALL_BUTTON = "rounded-lg border border-zinc-200 px-2.5 py-1 text-xs hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-800";

export function Card({ title, description, children }) {
    return (
        <section className={CARD}>
            <div className="px-5 pb-1 pt-4">
                <h2 className="text-[15px] font-semibold">{title}</h2>
                <p className="mt-0.5 text-zinc-500 dark:text-zinc-400">{description}</p>
            </div>
            <div className="divide-y divide-zinc-200 dark:divide-zinc-800">{children}</div>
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
