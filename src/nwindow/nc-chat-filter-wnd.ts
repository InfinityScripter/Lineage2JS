import type NDomLayer from "./ndom";
import type { NDomCheckBox_T } from "./ndom";
import { SKIN_SLOTS } from "./skin-textures";
import SysString_T from "./sys-string";
import NWindowStyle from "./nwindow-style";

const TEX_BACK = "L2UI_CH3.ChatWnd.Chatting_Back5";
const FILTER_CAPTION = 1995; // "$s1 channel filtering option"

export type ChatFilter_T = { system: boolean, damage: boolean, normal: boolean, shout: boolean, pledge: boolean, party: boolean, market: boolean, tell: boolean, ally: boolean, useitems: boolean, hero: boolean, union: boolean };
export type ChatWindowOptions_T = { systemMsgWnd: boolean, systemMsgWndDamage: boolean, systemMsgWndExpendableItem: boolean, hidesCommander: boolean };
type ControlKey_T = keyof ChatFilter_T | keyof ChatWindowOptions_T;

const CONTROLS: [ControlKey_T, number, number, number, number][] = [ // ChatFilterWnd in interface.xdat: system string, x, y, width
    ["system", 356, 23, 38, 100], ["damage", 357, 34, 57, 80], ["useitems", 796, 133, 57, 92],
    ["normal", 383, 34, 102, 80], ["shout", 359, 34, 119, 80], ["pledge", 360, 34, 136, 80], ["party", 361, 133, 102, 80], ["market", 362, 133, 119, 80], ["tell", 363, 133, 136, 80], ["ally", 592, 34, 153, 80], ["union", 1484, 34, 170, 80], ["hero", 1211, 133, 153, 92],
    ["systemMsgWnd", 1197, 16, 197, 160], ["systemMsgWndDamage", 357, 34, 219, 80], ["systemMsgWndExpendableItem", 796, 133, 219, 92], ["hidesCommander", 1485, 16, 243, 200]
];
const PARENTS: Partial<Record<ControlKey_T, ControlKey_T>> = { damage: "system", useitems: "system", systemMsgWndDamage: "systemMsgWnd", systemMsgWndExpendableItem: "systemMsgWnd" };
const TAB_CHANNELS: ControlKey_T[] = [null, "market", "party", "pledge", "ally"];
const TAB_LABELS = [144, 355, 188, 128, 559];

export const DEFAULT_CHAT_FILTERS: ChatFilter_T[] = [ // SetDefaultFilterValue in ChatWnd.uc
    { system: true, damage: true, normal: true, shout: true, pledge: true, party: true, market: false, tell: true, ally: false, useitems: false, hero: false, union: true },
    { system: true, damage: true, normal: false, shout: true, pledge: false, party: false, market: true, tell: true, ally: false, useitems: false, hero: false, union: false },
    { system: true, damage: true, normal: false, shout: true, pledge: false, party: true, market: false, tell: true, ally: false, useitems: false, hero: false, union: false },
    { system: true, damage: true, normal: false, shout: true, pledge: true, party: false, market: false, tell: true, ally: false, useitems: false, hero: false, union: false },
    { system: true, damage: true, normal: false, shout: true, pledge: false, party: false, market: false, tell: true, ally: true, useitems: false, hero: false, union: false }
];

export class NCChatFilterWnd { // ChatFilterWnd.uc
    public static getTextures() { return [TEX_BACK, SKIN_SLOTS.button, SKIN_SLOTS.buttonDown, SKIN_SLOTS.checkBox, SKIN_SLOTS.checkBoxChecked]; }
    public readonly element: HTMLDivElement;
    public onApply: (index: number, filter: ChatFilter_T, options: ChatWindowOptions_T) => void = null;
    protected readonly controls = new Map<ControlKey_T, NDomCheckBox_T>();
    protected readonly caption: HTMLDivElement;
    protected selected = 0;

    public constructor(protected readonly layer: NDomLayer) {
        const manager = layer.getManager();

        this.element = layer.createWindow(0, 0, 256, 300);
        this.element.hidden = true;
        layer.tile(this.element, 0, 0, 256, 300, 0, 0, 256, 300, TEX_BACK);
        this.caption = layer.createWindow(0, 0, 256, 32, this.element);
        layer.text(this.element, manager.getSysString(358), NWindowStyle.DEFAULT_COLOR, undefined, 23, 83);
        for (const [key, label, x, y, width] of CONTROLS) {
            const control = layer.checkbox(this.element, x, y, width, 12, manager.getSysString(label), () => this.updateControls());

            control.tabIndex = 0;
            control.addEventListener("keydown", event => {
                if (event.repeat || event.key !== " " && event.key !== "Enter" || control.getAttribute("aria-disabled") === "true") return;

                event.preventDefault();
                control.setChecked(!control.getChecked());
                this.updateControls();
            });
            this.controls.set(key, control);
        }
        layer.button(this.element, 51, 264, 76, 23, SKIN_SLOTS.button, SKIN_SLOTS.buttonDown, null, manager.getSysString(SysString_T.OK), () => {
            const values = Object.fromEntries([...this.controls].map(([key, control]) => [key, control.getChecked()])) as ChatFilter_T & ChatWindowOptions_T;
            const { systemMsgWnd, systemMsgWndDamage, systemMsgWndExpendableItem, hidesCommander, ...filter } = values;

            if (this.onApply) this.onApply(this.selected, filter, { systemMsgWnd, systemMsgWndDamage, systemMsgWndExpendableItem, hidesCommander });
            this.setVisible(false);
        });
        layer.button(this.element, 131, 264, 76, 23, SKIN_SLOTS.button, SKIN_SLOTS.buttonDown, null, manager.getSysString(SysString_T.Cancel), () => this.setVisible(false));
    }

    public placeOnScreen(_width: number, _height: number) { }
    public isVisible() { return !this.element.hidden; }
    public setVisible(isVisible: boolean) {
        this.element.hidden = !isVisible;
        if (isVisible) this.layer.activate(this.element.parentElement);
    }

    public show(index: number, filter: ChatFilter_T, options: ChatWindowOptions_T) {
        const manager = this.layer.getManager(), values = { ...filter, ...options };

        this.selected = index;
        this.caption.replaceChildren();
        this.layer.text(this.caption, manager.strings.systemMessages[FILTER_CAPTION].replace("$s1", manager.getSysString(TAB_LABELS[index])), NWindowStyle.DEFAULT_COLOR, undefined, 19, 17);
        for (const [key, control] of this.controls) control.setChecked(values[key]);
        this.updateControls();
        this.setVisible(true);
    }

    protected updateControls() {
        for (const [key, control] of this.controls) {
            const isDisabled = key === TAB_CHANNELS[this.selected] || !!PARENTS[key] && !this.controls.get(PARENTS[key]).getChecked();

            control.setAttribute("aria-disabled", String(isDisabled));
            control.style.pointerEvents = isDisabled ? "none" : "";
            control.style.opacity = isDisabled ? "0.5" : "";
        }
    }
}

export default NCChatFilterWnd;
