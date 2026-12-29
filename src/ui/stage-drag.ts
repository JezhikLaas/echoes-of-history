import { MODULE_ID } from "../constants";
import { writeWarn } from "../utils/logging";

export interface StageOffset {
    x: number;
    y: number;
}

/** Pointer travel in pixels before a press counts as a drag instead of a click. */
const DRAG_THRESHOLD = 6;
/** Room the grip above the row needs; it never leaves the window. */
const GRIP_HEIGHT = 40;
/** At least this much of the portraits stays above the lower window edge. */
const MIN_VISIBLE = 96;

/**
 * Lets every user move the whole row of mimes as one block.
 * The position is local to the client; it is never broadcast and does not touch the performance.
 */
export class StageDrag {
    private strip: HTMLElement | null = null;
    private abort: AbortController | null = null;
    private offset: StageOffset = { x: 0, y: 0 };
    private applied: StageOffset = { x: 0, y: 0 };

    /** Attaches the listeners to a freshly rendered strip and restores the saved position. */
    public bind(strip: HTMLElement) {
        this.unbind();
        this.strip = strip;
        this.abort = new AbortController();
        this.offset = StageDrag.load();
        this.applied = { x: 0, y: 0 };

        const { signal } = this.abort;
        strip.addEventListener("pointerdown", event => this.onPointerDown(event), { signal });
        strip.addEventListener("dragstart", event => event.preventDefault(), { signal });
        strip.querySelector(".mimes-grip")?.addEventListener("dblclick", () => this.reset(), { signal });
        // Images change the size of the strip once they arrive.
        strip.addEventListener("load", () => this.apply(), { capture: true, signal });
        window.addEventListener("resize", () => this.apply(), { signal });

        this.apply();
    }

    public unbind() {
        this.abort?.abort();
        this.abort = null;
        this.strip = null;
    }

    private reset() {
        this.offset = { x: 0, y: 0 };
        this.apply();
        this.save();
    }

    /** Moves the strip to the wanted offset, limited to what the current window allows. */
    private apply() {
        const strip = this.strip;
        if (!strip) return;

        const rect = strip.getBoundingClientRect();
        let { x, y } = this.offset;

        if (rect.width > 0 && rect.height > 0) {
            // The rectangle without any offset.
            const left = rect.left - this.applied.x;
            const top = rect.top - this.applied.y;
            // Horizontally the middle of the row (and with it the grip) stays inside the window.
            const centre = left + rect.width / 2;
            x = StageDrag.clamp(x, GRIP_HEIGHT - centre, window.innerWidth - GRIP_HEIGHT - centre);
            y = StageDrag.clamp(y, GRIP_HEIGHT - top, window.innerHeight - MIN_VISIBLE - top);
        }

        this.applied = { x, y };
        strip.style.translate = `${x}px ${y}px`;
    }

    private onPointerDown(event: PointerEvent) {
        const strip = this.strip;
        if (!strip || event.button !== 0) return;

        const start = { x: event.clientX, y: event.clientY };
        const origin = { ...this.applied };
        const gesture = new AbortController();
        let dragging = false;

        const onMove = (move: PointerEvent) => {
            if (move.pointerId !== event.pointerId) return;
            const dx = move.clientX - start.x;
            const dy = move.clientY - start.y;

            if (!dragging) {
                if (Math.hypot(dx, dy) < DRAG_THRESHOLD) return;
                dragging = true;
                strip.classList.add("is-dragging");
            }

            this.offset = { x: origin.x + dx, y: origin.y + dy };
            this.apply();
        };

        const onEnd = (end: PointerEvent) => {
            if (end.pointerId !== event.pointerId) return;
            gesture.abort();
            if (!dragging) return;

            strip.classList.remove("is-dragging");
            this.offset = { ...this.applied };
            this.save();
            StageDrag.swallowNextClick();
        };

        window.addEventListener("pointermove", onMove, { signal: gesture.signal });
        window.addEventListener("pointerup", onEnd, { signal: gesture.signal });
        window.addEventListener("pointercancel", onEnd, { signal: gesture.signal });
    }

    /**
     * The click that follows a drag must not reach the spotlight action, the canvas
     * or a vision lying behind the stage.
     */
    private static swallowNextClick() {
        const swallow = (event: Event) => {
            event.stopPropagation();
            event.preventDefault();
        };
        window.addEventListener("click", swallow, { capture: true, once: true });
        setTimeout(() => window.removeEventListener("click", swallow, { capture: true }), 0);
    }

    private static clamp(value: number, min: number, max: number): number {
        return Math.min(Math.max(value, min), max);
    }

    private static load(): StageOffset {
        const stored = (game.settings as any).get(MODULE_ID, "stagePosition") as Partial<StageOffset> | null;
        return { x: Number(stored?.x) || 0, y: Number(stored?.y) || 0 };
    }

    private save() {
        (game.settings as any).set(MODULE_ID, "stagePosition", { ...this.offset })
            .catch((err: unknown) => writeWarn("Failed to save stage position", err));
    }
}
