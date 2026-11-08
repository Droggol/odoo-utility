import { CursorArrowRaysIcon } from "@heroicons/react/16/solid";
import { ItemIcon } from "../shared/ui";
import { PURPLE } from "./links";
import { BottomBar, PrimaryButton } from "./parts";

/** Asked once, at the bottom of the popup. onAnswer(true) turns the inspector on. */
export default function InspectorQuestion({ onAnswer }) {
    return (
        <BottomBar>
            <ItemIcon icon={CursorArrowRaysIcon} color={PURPLE} />
            <div className="min-w-0 flex-1">
                <div className="font-medium">Turn on the inspector?</div>
                <div className="text-xs text-zinc-500 dark:text-zinc-400">See details of any field, button or view.</div>
            </div>
            <button
                type="button"
                onClick={() => onAnswer(false)}
                className="shrink-0 rounded-lg px-2.5 py-1.5 text-zinc-600 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-800"
            >
                Keep off
            </button>
            <PrimaryButton onClick={() => onAnswer(true)}>Turn on</PrimaryButton>
        </BottomBar>
    );
}
