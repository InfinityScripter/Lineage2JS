import NCFrameCtrl from "../nwindow/nc-frame-ctrl";
import type NDomLayer from "../nwindow/ndom";
import NWindowStyle from "../nwindow/nwindow-style";
import { SKIN_SLOTS } from "../nwindow/skin-textures";

const TEX_BACK = "L2UI_ch3.NpcWnd.Npc1_back";
const WIDTH = 288;
const HEIGHT = 366;
const LINE_HEIGHT = 14;

const arrTopics: [string, string[]][] = [
    ["Walk", ["Drag the stick. Pull it up to the arrows", "to keep running."]],
    ["Camera", ["Drag the view to turn, pinch to zoom."]],
    ["Creatures and people", ["Tap to select, tap again to attack or talk."]],
    ["Sword button", ["Attacks. Without a target it takes the", "nearest monster."]],
    ["Shortcuts", ["Tap to use, swipe to change the page,", "hold to switch auto soulshots."]],
    ["Ctrl and Shift", ["Tap: for the next action. Hold: stays on."]],
    ["Windows", ["Double tap to use or equip, hold for the", "description, hold and move to drag."]]
];

export class TouchHelpWnd { // Shown once, when a player first enters the world with fingers.
    public readonly element: HTMLDivElement;
    protected isLoaded = false;

    public constructor(protected readonly layer: NDomLayer, protected readonly onClose: () => void) {
        this.element = layer.createWindow(0, 0, WIDTH, HEIGHT);
        this.element.hidden = true;
        this.element.classList.add("ndom-opaque");
    }

    public async show() {
        const layer = this.layer;

        if (!this.isLoaded) {
            this.isLoaded = true;
            await layer.loadTextures([TEX_BACK, SKIN_SLOTS.button, SKIN_SLOTS.buttonDown, ...NCFrameCtrl.getTextures()]);
            this.create();
        }

        const { width, height } = layer.getManager().canvas;

        layer.place(this.element, Math.trunc((width - WIDTH) / 2), Math.trunc((height - HEIGHT) / 2));
        this.element.hidden = false;
        layer.activate(this.element);
    }

    protected create() {
        const layer = this.layer;
        let y = 32;

        layer.tile(this.element, 0, 20, WIDTH, HEIGHT - 20, 0, 0, WIDTH, HEIGHT - 20, TEX_BACK);
        NCFrameCtrl.createDOM(layer, this.element, WIDTH, "How to play with fingers");
        for (const [title, lines] of arrTopics) {
            layer.text(this.element, title, NWindowStyle.VALUE_COLOR, undefined, 20, y);
            for (const line of lines) layer.text(this.element, line, NWindowStyle.DEFAULT_COLOR, undefined, 20, y += LINE_HEIGHT);
            y += LINE_HEIGHT + 5;
        }
        layer.button(this.element, 106, HEIGHT - 34, 76, 23, SKIN_SLOTS.button, SKIN_SLOTS.buttonDown, null, "OK", () => {
            this.element.hidden = true;
            this.onClose();
        });
    }
}

export default TouchHelpWnd;
