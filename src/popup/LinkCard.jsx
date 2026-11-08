import { CARD, cx, ItemIcon } from "../shared/ui";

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
                    className={cx("rounded-md px-1.5 py-0.5 text-[11.5px] hover:brightness-95 dark:hover:brightness-125", link.color)}
                >
                    {title}
                </a>
            ))}
        </div>
    );
}
