import type NDomLayer from "./ndom";
import { FontType_T } from "./nwindow-canvas";
import NWindowStyle from "./nwindow-style";

export type ScreenMessage_T = { text: string, position: number, isSmall: boolean, seconds: number, hasFade: boolean, color?: number };

const FADE_SECONDS = 0.5;
const SIDES = ["left", "center", "right"];

export class NCScreenMessageWnd { // Interlude ExShowScreenMessage: a big line over the world. Positions 1..8: three on top, three in the middle, bottom centre and bottom right.
    public readonly element: HTMLDivElement;
    protected message: ScreenMessage_T = null;
    protected elapsed = 0;

    public constructor(protected readonly layer: NDomLayer) {
        this.element = layer.createWindow(0, 0, 0, 0);
        this.element.classList.add("ndom-opaque");
        this.element.hidden = true;
        Object.assign(this.element.style, { pointerEvents: "none", overflow: "visible", whiteSpace: "pre-line", textShadow: "0 0 3px #000, 1px 1px 2px #000, 2px 2px 2px #000" });
    }

    public show(message: ScreenMessage_T) {
        const { canvas } = this.layer.getManager(), size = message.isSmall ? 18 : 26;

        this.message = message;
        this.elapsed = 0;
        this.element.textContent = message.text;
        this.element.style.color = NWindowStyle.cssColor(message.color ?? NWindowStyle.DEFAULT_COLOR);
        Object.assign(this.element.style, { font: canvas.getFont(FontType_T.LARGE).css, fontSize: `${size}px`, lineHeight: `${Math.round(size * 1.3)}px`, textAlign: message.position === 7 ? "center" : message.position === 8 ? "right" : SIDES[(message.position - 1) % 3] });
        this.element.hidden = !message.text;
        this.placeOnScreen(canvas.width, canvas.height);
        this.tick(0);
    }

    public clear() {
        this.message = null;
        this.element.hidden = true;
    }

    public placeOnScreen(width: number, height: number) {
        if (!this.message) return;

        const margin = Math.trunc(width * 0.05), row = Math.trunc((this.message.position - 1) / 3);

        this.layer.place(this.element, margin, Math.trunc(height * [0.2, 0.42, 0.7][row]), width - margin * 2);
    }

    public tick(deltaSeconds: number) {
        if (!this.message) return;

        this.elapsed += deltaSeconds;
        if (this.elapsed >= this.message.seconds) this.clear();
        else this.element.style.opacity = this.message.hasFade ? String(Math.min(1, this.elapsed / FADE_SECONDS, (this.message.seconds - this.elapsed) / FADE_SECONDS)) : "1";
    }
}

export default NCScreenMessageWnd;
