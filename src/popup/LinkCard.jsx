import { CARD, cx } from "../shared/ui";
import { ItemIcon } from "./parts";

/** link: an entry of links.js. */
export default function LinkCard({ link }) {
    return (
        <div className={cx(CARD, "flex flex-wrap items-center gap-x-2 gap-y-1.5 p-2", link.wide && "col-span-2")}>
            <a href={link.url} target="_blank" className="flex flex-1 items-center gap-2 font-medium hover:underline">
                <ItemIcon icon={link.icon} color={link.color} />
                {link.title}
            </a>
            {link.subLinks?.map(([title, url]) => (
                <a
                    key={url}
                    href={url}
                    target="_blank"
                    className="rounded-md bg-zinc-100 px-1.5 py-0.5 text-[11.5px] text-zinc-600 hover:bg-primary-100 hover:text-primary-800 dark:bg-zinc-800 dark:text-zinc-300 dark:hover:bg-primary-900/60 dark:hover:text-primary-100"
                >
                    {title}
                </a>
            ))}
        </div>
    );
}
