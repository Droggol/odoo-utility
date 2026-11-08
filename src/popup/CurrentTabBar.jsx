import { CursorArrowRaysIcon } from "@heroicons/react/16/solid";
import { toggleInspector } from "../shared/odooTab";
import { CopyButton, cx } from "../shared/ui";
import { PURPLE } from "./links";
import { BottomBar, PrimaryButton } from "./parts";

/** The bar at the bottom of the popup. info: from readOdooInfo(). */
export default function CurrentTabBar({ tabId, info }) {
    async function inspect() {
        await toggleInspector(tabId);
        window.close();
    }

    return (
        <BottomBar>
            <span title="Odoo version" className={cx("grid h-8 shrink-0 place-items-center rounded-lg px-2 font-semibold", PURPLE)}>
                {info.version}
            </span>
            <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1">
                    <span title={info.db} className="truncate font-medium">{info.db}</span>
                    <CopyButton text={info.db} title="Copy database name" className="-my-1" />
                </div>
                <div title={info.host} className="truncate text-xs text-zinc-500 dark:text-zinc-400">
                    {info.edition} · {info.host}
                </div>
            </div>
            {info.major >= 17 ? (
                <PrimaryButton onClick={inspect}>
                    <CursorArrowRaysIcon className="size-4" /> Inspect
                </PrimaryButton>
            ) : (
                <span className="shrink-0 text-xs text-zinc-500 dark:text-zinc-400">Inspector needs Odoo 17+</span>
            )}
        </BottomBar>
    );
}
