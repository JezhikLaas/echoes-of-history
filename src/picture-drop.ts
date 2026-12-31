import { MODULE_ID } from "./constants";
import { SidebarEntry } from "./settings";
import { ImagesSidebar } from "./ui/images-sidebar";
import { writeLog } from "./utils/logging";

/** Target as Picture Drop expects it (its scripts/external-targets.mjs). */
export interface VisionDropTarget {
    element: Element;
    allowed: boolean;
    accepts: string[];
    storageKind: string;
    folders: string[];
    apply(path: string, file: File): Promise<void>;
}

/** Makes the sidebar a drop target for files, if the Picture Drop module is active. */
export function registerPictureDrop(): void {
    const api = (game as any).modules?.get("picture-drop")?.api;
    if (!api?.registerTarget) return;
    api.registerTarget({ resolve: resolveVisionTarget });
    writeLog("Registered as drop target of Picture Drop");
}

/**
 * A folder, or an entry inside one, takes the vision into that folder; the rest of
 * the sidebar into the top level. The open stage is for mimes and takes no files.
 */
export function resolveVisionTarget(event: DragEvent): VisionDropTarget | null {
    const hovered = event.target as Element | null;
    const sidebar = hovered?.closest?.(".echoes-of-history-sidebar");
    if (!hovered || !sidebar || hovered.closest(".eoh-open-stage")) return null;

    const entries = ((game.settings as any).get(MODULE_ID, "imageList") || []) as SidebarEntry[];
    const byId = (id: string | null | undefined) => entries.find(e => e.id === id);

    const row = hovered.closest<HTMLElement>(".directory-item");
    const entry = byId(row?.dataset.id);
    const folder = entry?.type === "folder" ? entry : byId(entry?.parentId);
    const folderRow = folder
        ? Array.from(sidebar.querySelectorAll<HTMLElement>(".folder-item")).find(e => e.dataset.id === folder.id)
        : undefined;

    const folders: string[] = [];
    for (let current = folder; current; current = byId(current.parentId)) folders.unshift(current.name);
    const parentId = folder?.id ?? null;

    return {
        element: folderRow ?? sidebar,
        allowed: !!game.user?.isGM,
        accepts: ["image", "video"],
        storageKind: "vision",
        folders,
        apply: async (path: string, file: File) => {
            // The stored name carries a suffix; the dropped one is what the GM knows.
            const name = file.name.replace(/\.[^/.]+$/, "") || file.name;
            const vision = await ImagesSidebar.instance.addVision(path, name, parentId);
            await ImagesSidebar.instance.editEntry(vision.id);
        }
    };
}
