import { cx } from "../shared/ui";

const MIN_WIDTH = 320;
const MAX_WIDTH = 800;

/** Drag this edge, or press the arrow keys on it, to change the sidebar's width. */
export default function ResizeEdge({ layout, onResize, onDone }) {
    const { dock, width } = layout;

    function resize(newWidth) {
        onResize(Math.round(Math.min(Math.max(newWidth, MIN_WIDTH), MAX_WIDTH, window.innerWidth * 0.6)));
    }

    function onPointerMove(event) {
        if (event.currentTarget.hasPointerCapture(event.pointerId)) {
            resize(dock === "right" ? window.innerWidth - event.clientX : event.clientX);
        }
    }

    function onKeyDown(event) {
        const direction = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
        if (direction) {
            event.preventDefault();
            resize(width + 20 * direction * (dock === "right" ? -1 : 1));
        }
    }

    return (
        <div
            role="separator"
            aria-orientation="vertical"
            aria-label="Sidebar width"
            aria-valuenow={width}
            aria-valuemin={MIN_WIDTH}
            aria-valuemax={MAX_WIDTH}
            tabIndex={0}
            title="Drag to resize"
            onPointerDown={event => event.currentTarget.setPointerCapture(event.pointerId)} // keep receiving moves outside the edge
            onPointerMove={onPointerMove}
            onLostPointerCapture={onDone}
            onKeyDown={onKeyDown}
            onKeyUp={onDone}
            className={cx(
                "absolute inset-y-0 z-10 w-1.5 cursor-col-resize touch-none select-none outline-none hover:bg-primary-300 focus-visible:bg-primary-300 active:bg-primary-400 dark:hover:bg-primary-700 dark:focus-visible:bg-primary-700",
                dock === "right" ? "-left-1" : "-right-1",
            )}
        />
    );
}
