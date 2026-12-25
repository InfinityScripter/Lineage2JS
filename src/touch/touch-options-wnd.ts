import NCFrameCtrl from "../nwindow/nc-frame-ctrl";
import type NDomLayer from "../nwindow/ndom";
import NWindowStyle from "../nwindow/nwindow-style";
import { SKIN_SLOTS } from "../nwindow/skin-textures";
import type { TouchOptions_T } from "./touch-hud";

const TEX_BACK = "L2UI_ch3.NpcWnd.Npc1_back";
const WIDTH = 288;
const HEIGHT = 246;
const EDITOR_HEIGHT = 92;

type Switch_T = { key: "isMirrored" | "isCameraAssisted" | "hasVibration", label: string };
type Range_T = { key: "size" | "opacity" | "cameraSpeed", label: string, step: number, min: number, max: number };

const arrRanges: Range_T[] = [
    { key: "size", label: "Button size", step: 0.1, min: 0.7, max: 1.4 },
    { key: "opacity", label: "Opacity", step: 0.1, min: 0.3, max: 1 },
    { key: "cameraSpeed", label: "Camera speed", step: 0.1, min: 0.2, max: 2 }
];

const arrSwitches: Switch_T[] = [
    { key: "isCameraAssisted", label: "Camera helps in walk and fight" },
    { key: "hasVibration", label: "Vibration" },
    { key: "isMirrored", label: "Left-handed" }
];

export type TouchOptionsHost_T = {
    getOptions: () => TouchOptions_T;
    setOptions: (options: Partial<TouchOptions_T>) => void;
    setEditing: (isEditing: boolean) => void;
    showHelp: () => void;
};

export class TouchOptionsWnd { // Settings of the touch controls in the frame of the original windows.
    public readonly element: HTMLDivElement;
    protected readonly editor: HTMLDivElement;
    protected isLoaded = false;

    public constructor(protected readonly layer: NDomLayer, protected readonly host: TouchOptionsHost_T) {
        this.element = layer.createWindow(0, 0, WIDTH, HEIGHT);
        this.editor = layer.createWindow(0, 0, WIDTH, EDITOR_HEIGHT);
        this.editor.classList.add("touch-editor");
        for (const element of [this.element, this.editor]) {
            element.hidden = true;
            element.classList.add("ndom-opaque");
        }
    }

    public async toggle() {
        if (!this.isLoaded) {
            this.isLoaded = true;
            await this.layer.loadTextures([TEX_BACK, SKIN_SLOTS.smallButton, SKIN_SLOTS.smallButtonDown, SKIN_SLOTS.button, SKIN_SLOTS.buttonDown, SKIN_SLOTS.checkBox, SKIN_SLOTS.checkBoxChecked, ...NCFrameCtrl.getTextures()]);
            this.create();
            this.createEditor();
        }

        this.element.hidden = !this.element.hidden;
        if (!this.element.hidden) this.open(this.element, HEIGHT);
    }

    protected open(element: HTMLElement, height: number) {
        const canvas = this.layer.getManager().canvas;

        element.hidden = false;
        this.layer.place(element, Math.trunc((canvas.width - WIDTH) / 2), Math.trunc((canvas.height - height) / 2));
        this.layer.activate(element);
    }

    protected createEditor() {
        const layer = this.layer, close = () => {
            this.editor.hidden = true;
            this.host.setEditing(false);
        };

        layer.tile(this.editor, 0, 0, WIDTH, EDITOR_HEIGHT, 0, 0, WIDTH, EDITOR_HEIGHT, TEX_BACK);
        layer.text(this.editor, "Drag the buttons and the stick to where your", NWindowStyle.DEFAULT_COLOR, undefined, 14, 14);
        layer.text(this.editor, "thumbs rest. Any slot moves all shortcuts.", NWindowStyle.DEFAULT_COLOR, undefined, 14, 30);
        layer.button(this.editor, 60, 58, 76, 23, SKIN_SLOTS.button, SKIN_SLOTS.buttonDown, null, "Reset", () => this.host.setOptions({ offsets: {} }));
        layer.button(this.editor, 150, 58, 76, 23, SKIN_SLOTS.button, SKIN_SLOTS.buttonDown, null, "OK", close);
    }

    protected create() {
        const layer = this.layer, manager = layer.getManager();

        layer.tile(this.element, 0, 20, WIDTH, HEIGHT - 20, 0, 0, WIDTH, HEIGHT - 20, TEX_BACK);
        NCFrameCtrl.createDOM(layer, this.element, WIDTH, "Touch Controls");

        arrRanges.forEach(({ key, label, step, min, max }, index) => {
            const y = 38 + index * 34;
            const value = layer.text(this.element, "", NWindowStyle.VALUE_COLOR, undefined, 198, y + 5);
            const paint = () => layer.renderText(value, `${Math.round(this.host.getOptions()[key] * 100)}%`, NWindowStyle.VALUE_COLOR);
            const change = (direction: number) => {
                this.host.setOptions({ [key]: Math.round(Math.max(min, Math.min(max, this.host.getOptions()[key] + direction * step)) * 100) / 100 });
                paint();
            };

            layer.text(this.element, label, NWindowStyle.DEFAULT_COLOR, undefined, 20, y + 5);
            layer.button(this.element, 150, y, 38, 21, SKIN_SLOTS.smallButton, SKIN_SLOTS.smallButtonDown, null, "-", () => change(-1));
            layer.button(this.element, 230, y, 38, 21, SKIN_SLOTS.smallButton, SKIN_SLOTS.smallButtonDown, null, "+", () => change(1));
            paint();
        });

        arrSwitches.forEach(({ key, label }, index) => layer.checkbox(this.element, 20, 144 + index * 21, 200, 12, label, isOn => {
            manager.playButtonSound(true);
            this.host.setOptions({ [key]: isOn });
        }, this.host.getOptions()[key]));

        layer.button(this.element, 32, 213, 104, 23, SKIN_SLOTS.button, SKIN_SLOTS.buttonDown, null, "Move buttons", () => {
            this.element.hidden = true;
            this.host.setEditing(true);
            this.open(this.editor, EDITOR_HEIGHT);
        }, null, 76);
        layer.button(this.element, 152, 213, 104, 23, SKIN_SLOTS.button, SKIN_SLOTS.buttonDown, null, "How to play", () => {
            this.element.hidden = true;
            this.host.showHelp();
        }, null, 76);
    }
}

export default TouchOptionsWnd;
