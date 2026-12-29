import { MacroManager } from "../macro-manager";
import { MODULE_ID } from "../constants";
import { MimeEntry, StageState } from "../settings";
import {writeWarn} from "../utils/logging";
import { StageDrag } from "./stage-drag";

const { ApplicationV2, HandlebarsApplicationMixin } = foundry.applications.api;

export class TheatreStage extends HandlebarsApplicationMixin(ApplicationV2) {
    private static ensemble: MimeEntry[] = [];
    private static activeMimeId: string | null = null;
    private static isOpening: boolean = false;
    private readonly drag = new StageDrag();

    static override DEFAULT_OPTIONS = {
        id: "theatre-stage",
        tag: "aside",
        window: {
            frame: false,
            resizable: false
        },
        actions: {
            setSpotlight: TheatreStage.#onSetSpotlight,
            removeMime: TheatreStage.#onRemoveMime,
            closeStage: TheatreStage.#onCloseStage
        }
    };

    static override PARTS = {
        stage: {
            template: "modules/echoes-of-history/templates/theatre-stage.hbs"
        }
    };

    public static get isActive(): boolean {
        return this.ensemble?.length > 0;
    }

    public static get currentMimeId(): string | null {
        return TheatreStage.activeMimeId;
    }

    public static updateMimeVisibility(mimeId: string, visible: boolean) {
        const mime = this.ensemble.find(m => m.id === mimeId);
        if (mime) {
            mime.visible = visible;
        }

        const el = document.getElementById(`mime-${mimeId}`);
        if (el) {
            el.style.display = visible ? "" : "none";
        }

        if (game.user?.isGM) {
            this.persistState();
            game.socket?.emit(`module.${MODULE_ID}`, {
                action: "updateMimeVisibility",
                mimeId: mimeId,
                visible: visible
            });
        }
    }

    protected override async _prepareContext(_options: any): Promise<any> {
        return {
            ensemble: (this.constructor as typeof TheatreStage).ensemble,
            activeMimeId: (this.constructor as typeof TheatreStage).activeMimeId,
            isGM: game.user?.isGM,
            isOpening: (this.constructor as typeof TheatreStage).isOpening
        };
    }

    protected override async _onRender(context: any, options: any): Promise<void> {
        await super._onRender(context, options);
        const strip = this.element.querySelector<HTMLElement>(".mimes-ensemble");
        if (strip) this.drag.bind(strip);
    }

    protected override _onClose(options: any): void {
        this.drag.unbind();
        super._onClose(options);
    }

    static async #onSetSpotlight(this: TheatreStage, _event: PointerEvent, target: HTMLElement) {
        if (!game.user?.isGM) {
            return;
        }

        const mimeId = target.dataset.mimeId;
        const oldMimeId = TheatreStage.activeMimeId;

        await this.activateMime(mimeId, oldMimeId)
    }

    static async #onRemoveMime(this: TheatreStage, _event: PointerEvent, target: HTMLElement) {
        const mimeId = target.dataset.mimeId;
        const currentEnsemble = (this.constructor as typeof TheatreStage).ensemble;

        const newEnsemble = currentEnsemble.filter(m => m.id !== mimeId);
        (this.constructor as typeof TheatreStage).ensemble = newEnsemble;
        TheatreStage.persistState();

        if (newEnsemble.length === 0) {
            await this.close();
        } else {
            await this.render({ force: false });
        }
    }

    static async #onCloseStage(this: TheatreStage, _event: PointerEvent, _target: HTMLElement) {
        await TheatreStage.closeConversation(this);
    }

    public static startConversation(nscEntries: MimeEntry[], broadcast: boolean = true) {
        this.ensemble = nscEntries.slice(0, 10);
        this.activeMimeId = null;
        this.isOpening = true;
        this.persistState();
        this.openCurtain(broadcast);
    }

    public static addToConversation(nscEntries: MimeEntry[], broadcast: boolean = true) {
        // Should be okay, we do not have that much mimes.
        if (nscEntries.some(n => this.ensemble.some(e => e.id === n.id))) {
            writeWarn("Ensemble already contains at least one of the new mimes");
            return;
        }

        this.ensemble = [...this.ensemble, ...nscEntries];
        this.persistState();
        this.openCurtain(broadcast);
    }

    private static openCurtain(broadcast: boolean) {
        const hud = (ui as any).theatreStage || new TheatreStage();
        (ui as any).theatreStage = hud;
        hud.render({ force: true }).then(() => {
            setTimeout(() => {
                const el = document.getElementById("theatre-stage");
                if (el) el.classList.remove("is-opening");
            }, 2000);
        })

        if (broadcast && game.user?.isGM) {
            game.socket?.emit(`module.${MODULE_ID}`, {
                action: "openStage",
                ensemble: this.ensemble
            });
        }
    }

    /**
     * Restores the stage after a page reload (F5) from the persisted world state,
     * so the stage stays visible until the GM closes it.
     */
    public static restoreFromSettings() {
        const settings = game.settings as any;
        const state = settings.get(MODULE_ID, "activeStageState") as StageState | null;
        if (!state?.ensemble?.length) {
            return;
        }

        this.ensemble = state.ensemble;
        this.activeMimeId = state.activeMimeId ?? null;
        this.isOpening = false;
        this.openCurtain(false);
    }

    /**
     * Clears the local stage state without persisting or broadcasting (used when the GM closes the stage).
     */
    public static resetLocally() {
        this.ensemble = [];
        this.activeMimeId = null;
    }

    /**
     * Stores the current stage state in a world setting. Only the GM may write world settings.
     */
    private static persistState() {
        if (!game.user?.isGM) {
            return;
        }

        const state: StageState | null = this.ensemble.length > 0
            ? { ensemble: this.ensemble, activeMimeId: this.activeMimeId }
            : null;

        const settings = game.settings as any;
        settings.set(MODULE_ID, "activeStageState", state)
            .catch((err: unknown) => writeWarn("Failed to persist stage state", err));
    }

    public static async closeConversation(instance: TheatreStage) {
        TheatreStage.ensemble = [];
        TheatreStage.activeMimeId = null;
        TheatreStage.persistState();
        if (game.user?.isGM) {
            game.socket?.emit(`module.${MODULE_ID}`, {
                action: "closeStage"
            });
        }
        await instance.close();
    }

    public async activateMime(newActive: string | undefined, oldActive: string | null) {
        TheatreStage.isOpening = false;

        if (TheatreStage.activeMimeId === newActive) {
            TheatreStage.activeMimeId = null;
        } else {
            TheatreStage.activeMimeId = newActive || null;
        }

        this.applySpotlightToDOM(oldActive, TheatreStage.activeMimeId);

        if (!game.user?.isGM) {
            return;
        }

        TheatreStage.persistState();

        if (oldActive) {
            const oldMime = TheatreStage.ensemble.find(m => m.id === oldActive);
            if (oldMime) await MacroManager.execute(oldMime.onExitExecute, oldMime);
        }

        if (TheatreStage.activeMimeId) {
            const newMime = TheatreStage.ensemble.find(m => m.id === TheatreStage.activeMimeId);
            if (newMime) await MacroManager.execute(newMime.onEnterExecute, newMime);
        }

        game.socket?.emit(`module.${MODULE_ID}`, {
            action: "activateMime",
            active: TheatreStage.activeMimeId,
            inactive: oldActive
        });
    }

    private applySpotlightToDOM(oldId: string | null, newId: string | null) {
        if (oldId) {
            const oldEl = document.getElementById(`mime-${oldId}`);
            if (oldEl) {
                oldEl.classList.remove("is-active");
                const frame = oldEl.querySelector<HTMLElement>(".mime-portrait-frame");
                if (frame) {
                    frame.style.transform = "scale(0.9) translateY(0)";
                    frame.style.filter = "grayscale(0.5) brightness(0.6) blur(2px)";
                }
            }
        }
        if (newId) {
            const newEl = document.getElementById(`mime-${newId}`);
            if (newEl) {
                newEl.classList.add("is-active");
                const frame = newEl.querySelector<HTMLElement>(".mime-portrait-frame");
                if (frame) {
                    frame.style.transform = "scale(1.1) translateY(-30px)";
                    frame.style.filter = "grayscale(0) brightness(1.2) blur(0)";
                }
            }
        }
    }
}