import { writeWarn } from "./utils/logging";

/**
 * Plays the video of a vision inside the overlay. Every client plays its own copy.
 */
export class VisionVideo {
    private static stopTimer: number | undefined;
    private static unlock: AbortController | null = null;

    public static start(video: HTMLVideoElement, path: string, loop: boolean, sound: boolean) {
        this.cancel();
        video.hidden = false;
        video.loop = loop;
        video.muted = !sound;
        video.volume = this.volume;
        video.src = path;

        video.play().catch(() => {
            if (!sound) {
                writeWarn("Unable to play video", path);
                return;
            }
            // The browser refuses sound before the first click on the page: run muted until then.
            video.muted = true;
            video.play().catch((err: unknown) => writeWarn("Unable to play video", err));
            this.unmuteOnFirstGesture(video);
        });
    }

    /** Stops after the given time, so the picture keeps moving while the overlay fades out. */
    public static stop(video: HTMLVideoElement, delay: number = 0) {
        this.cancel();
        const halt = () => {
            video.pause();
            video.removeAttribute("src");
            video.load();
            video.hidden = true;
        };
        if (delay > 0) {
            this.stopTimer = window.setTimeout(halt, delay);
        } else {
            halt();
        }
    }

    public static applyVolume(video: HTMLVideoElement) {
        video.volume = this.volume;
    }

    /** Follows the player's "Environment" slider. */
    private static get volume(): number {
        const value = Number((game.settings as any).get("core", "globalAmbientVolume"));
        return Number.isFinite(value) ? Math.min(Math.max(value, 0), 1) : 0.5;
    }

    private static unmuteOnFirstGesture(video: HTMLVideoElement) {
        this.unlock = new AbortController();
        const unmute = () => {
            this.unlock?.abort();
            video.muted = false;
        };
        const options = { capture: true, signal: this.unlock.signal };
        window.addEventListener("pointerdown", unmute, options);
        window.addEventListener("keydown", unmute, options);
    }

    private static cancel() {
        window.clearTimeout(this.stopTimer);
        this.unlock?.abort();
        this.unlock = null;
    }
}
