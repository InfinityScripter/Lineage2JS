import type NDomLayer from "./ndom";
import type Radar from "../rendering/radar";
import NWindowStyle from "./nwindow-style";

const FADE_IN_SECONDS = 255 / 3 / 60;
const FADE_OUT_SECONDS = 255 / 2 / 60;
const COLOR_SECONDS = 2;
const ZONE_KINDS: Record<number, { text: number, color: [number, number, number] }> = { // RadarWnd.uc OnEvent
    8: { text: 1288, color: [50, 0, 0] },
    9: { text: 1287, color: [50, 0, 0] },
    11: { text: 1286, color: [60, 30, 0] },
    12: { text: 1285, color: [0, 0, 50] },
    13: { text: 1289, color: [30, 30, 30] },
    14: { text: 1290, color: [0, 50, 0] },
    15: { text: 1284, color: [30, 30, 30] }
};

export class NCZoneKindWnd { // Interlude "movingtext": the kind of zone under the compass, shown when it changes.
    public readonly element: HTMLDivElement;
    protected elapsed = 0;

    public constructor(protected readonly layer: NDomLayer) {
        this.element = layer.createWindow(0, 0, 300, 20);
        this.element.classList.add("ndom-opaque");
        this.element.hidden = true;
        Object.assign(this.element.style, { pointerEvents: "none", display: "flex", justifyContent: "center" });
    }

    public show(code: number, radar: Radar) {
        const kind = ZONE_KINDS[code];

        if (!kind) return;

        const manager = this.layer.getManager();

        radar.setColor(kind.color, COLOR_SECONDS);
        this.elapsed = 0;
        this.element.replaceChildren();
        this.layer.text(this.element, manager.getSysString(kind.text), NWindowStyle.DEFAULT_COLOR);
        this.element.style.opacity = "0";
        this.element.hidden = false;
        this.placeOnScreen(manager.canvas.width);
    }

    public clear() { this.element.hidden = true; }

    public placeOnScreen(width: number) { this.layer.place(this.element, width - 212, 86); }

    public tick(deltaSeconds: number) {
        if (this.element.hidden) return;

        this.elapsed += deltaSeconds;
        if (this.elapsed >= FADE_IN_SECONDS + FADE_OUT_SECONDS) this.clear();
        else this.element.style.opacity = String(Math.min(this.elapsed / FADE_IN_SECONDS, 1 - (this.elapsed - FADE_IN_SECONDS) / FADE_OUT_SECONDS));
    }
}

export default NCZoneKindWnd;
