import NCFrameCtrl from "./nc-frame-ctrl";
import type NDomLayer from "./ndom";
import type { NDomButton_T } from "./ndom";
import type { InventoryEntry_T } from "./nc-inventory-wnd";
import NWindowStyle from "./nwindow-style";
import SysString_T from "./sys-string";
import SystemMessage_T from "./system-message";

const WIDTH = 266, HEIGHT = 244;
const TEX_BACK = "L2UI_ch3.RefineryWnd.RefineWnd_back";
const TEX_BACK_PATTERN = "L2UI_ch3.RefineryWnd.RefineWnd_back_pattern";
const TEX_SLOT_ITEM = "L2UI_ch3.RefineryWnd.RefineSlot_Item";
const TEX_SLOT_MINERAL = "L2UI_ch3.RefineryWnd.RefineSlot_Mineral";
const TEX_SLOT_GEMSTONE = "L2UI_ch3.RefineryWnd.RefineSlot_Jemstone";
const TEX_WAITING = "L2UI_ch3.RefineryWnd.refineslot1";
const TEX_FILLED = "L2UI_ch3.RefineryWnd.refineslot2";
const TEX_GAUGE_BACK = "L2UI_ch3.RefineryWnd.refinegage_back";
const TEX_GAUGE = "L2UI_ch3.RefineryWnd.refinegage";
const TEX_BUTTON = "L2UI_CH3.Button.smallbutton2";
const TEX_BUTTON_DOWN = "L2UI_CH3.Button.smallbutton2_down";
const arrLoading = Array.from({ length: 48 }, (_, i) => `L2UI_ch3.RefineEffect.refineloading_${String(i + 1).padStart(2, "0")}`);
const arrResults = [1, 2, 3].map(grade => Array.from({ length: 50 }, (_, i) => `L2UI_ch3.RefineEffect.refinegrade${grade}_${String(i).padStart(2, "0")}`));
const arrResultSounds = ["smelting_finalB", "smelting_finalC", "smelting_finalD", "smelting_finalD"];
const REFINE_TIME = 1900, CANCEL_TIME = 2000; // progress bars of interface.xdat

type RefineBox_T = { element: HTMLDivElement, icon: HTMLDivElement, highlight: HTMLDivElement, item: InventoryEntry_T, x: number, y: number };

abstract class NCSmeltingWnd { // the parts RefineryWnd.uc and UnrefineryWnd.uc share
    public static getTextures() { return [TEX_BACK, TEX_BACK_PATTERN, TEX_SLOT_ITEM, TEX_SLOT_MINERAL, TEX_SLOT_GEMSTONE, TEX_WAITING, TEX_FILLED, TEX_GAUGE_BACK, TEX_GAUGE, TEX_BUTTON, TEX_BUTTON_DOWN, ...NCFrameCtrl.getTextures()]; }
    public readonly element: HTMLDivElement;
    public onTooltip: (item: InventoryEntry_T, button: HTMLElement, isDetailed: boolean) => void = null;
    public onHideTooltip: () => void = null;
    protected readonly pattern: HTMLDivElement;
    protected readonly instruction: HTMLDivElement;
    protected readonly label: HTMLDivElement;
    protected readonly amount: HTMLDivElement;
    protected readonly gauge: HTMLDivElement;
    protected readonly effect: HTMLDivElement;
    protected readonly start: NDomButton_T;
    protected readonly close: NDomButton_T;
    protected animation = 0;

    public constructor(protected readonly layer: NDomLayer, title: SysString_T, labelId: SysString_T, buttonId: SysString_T) {
        const manager = layer.getManager();

        this.element = layer.createWindow(0, 0, WIDTH, HEIGHT);
        this.element.hidden = true;
        this.element.tabIndex = -1;
        layer.tile(this.element, 0, 20, WIDTH, HEIGHT - 20, 0, 0, WIDTH, HEIGHT - 20, TEX_BACK);
        this.pattern = layer.tile(this.element, 7, 32, 254, 140, 0, 0, 254, 140, TEX_BACK_PATTERN);
        NCFrameCtrl.createDOM(layer, this.element, WIDTH, manager.getSysString(title), false, () => this.setVisible(false));
        this.instruction = document.createElement("div");
        this.element.appendChild(this.instruction);
        this.label = layer.text(this.element, manager.getSysString(labelId), NWindowStyle.DEFAULT_COLOR, undefined, 38, 183);
        this.amount = layer.text(this.element, "", NWindowStyle.DEFAULT_COLOR, undefined, 113, 183);
        layer.tile(this.element, 8, 200, 250, 5, 0, 0, 1, 5, TEX_GAUGE_BACK);
        this.gauge = layer.tile(this.element, 8, 200, 250, 5, 0, 0, 1, 5, TEX_GAUGE);
        this.effect = document.createElement("div");
        this.effect.style.pointerEvents = "none";
        this.start = layer.button(this.element, 56, 215, 65, 20, TEX_BUTTON, TEX_BUTTON_DOWN, null, manager.getSysString(buttonId), () => this.onStart());
        this.close = layer.button(this.element, 136, 215, 65, 20, TEX_BUTTON, TEX_BUTTON_DOWN, null, manager.getSysString(SysString_T.Close), () => this.setVisible(false));
    }

    protected abstract onStart(): void;
    protected abstract reset(): void;

    public placeOnScreen(width: number, height: number) { this.layer.place(this.element, Math.trunc((width - WIDTH) * 0.5), Math.trunc((height - HEIGHT) * 0.5)); }
    public isVisible() { return !this.element.hidden; }
    public setVisible(visible: boolean) {
        if (visible === this.isVisible()) return;

        this.element.hidden = !visible;
        this.reset();
        if (visible) this.layer.activate(this.element);
        else {
            this.playSound("smelting_dragout");
            if (this.onHideTooltip) this.onHideTooltip();
        }
    }

    protected playSound(name: string) { this.layer.getManager().playSmeltingSound(name); }

    protected createBox(x: number, y: number, texture: string): RefineBox_T {
        const element = this.layer.createWindow(x, y, 34, 34, this.element);
        const box: RefineBox_T = { element, icon: null, highlight: null, item: null, x, y };

        if (texture) this.layer.tile(element, 0, 0, 34, 34, 0, 0, 34, 34, texture);
        box.icon = this.layer.tile(element, 1, 1, 32, 32, 0, 0, 32, 32, TEX_FILLED);
        box.highlight = this.layer.tile(element, 0, -9, 40, 45, 0, 0, 40, 45, TEX_WAITING);
        box.highlight.style.pointerEvents = "none";
        element.addEventListener("mouseenter", () => { if (box.item && this.onTooltip) this.onTooltip(box.item, element, true); });
        element.addEventListener("mouseleave", () => { if (this.onHideTooltip) this.onHideTooltip(); });

        return box;
    }

    protected setBox(box: RefineBox_T, item: InventoryEntry_T, isWaiting = false) {
        box.item = item;
        box.icon.hidden = !item;
        box.highlight.hidden = !item && !isWaiting;
        if (item) this.layer.setTile(box.icon, 32, 32, 0, 0, 32, 32, item.icon);
        if (!box.highlight.hidden) this.layer.setTile(box.highlight, 40, 45, 0, 0, 40, 45, item ? TEX_FILLED : TEX_WAITING);
        box.element.style.transition = box.element.style.transform = "";
        box.element.hidden = false;
        if (item) box.element.setAttribute("aria-label", item.name);
        else box.element.removeAttribute("aria-label");
    }

    protected setInstruction(text: string) {
        this.instruction.replaceChildren();
        if (text) this.layer.wrappedText(this.instruction, 14, 132, NWindowStyle.DEFAULT_COLOR, text, 238);
    }

    protected setAmount(text: string) {
        this.layer.renderText(this.amount, text, NWindowStyle.DEFAULT_COLOR);
        this.amount.style.left = `${227 - parseFloat(this.amount.style.width)}px`;
    }

    protected stop() {
        cancelAnimationFrame(this.animation);
        this.effect.remove();
        this.gauge.hidden = true;
    }

    protected play(tracks: string[][], x: number, y: number, size: number, time: number, hasGauge: boolean, onEnd: () => void) {
        this.stop();
        this.effect.replaceChildren();
        this.element.appendChild(this.effect);
        const tiles = tracks.map(track => this.layer.tile(this.effect, x, y, size, size, 0, 0, size, size, track[0])), begin = performance.now();
        const tick = (now: number) => {
            const part = Math.max(0, now - begin) / time;

            if (part >= 1) {
                this.stop();
                onEnd();
                return;
            }

            tiles.forEach((tile, i) => this.layer.setTile(tile, size, size, 0, 0, size, size, tracks[i][Math.trunc(part * tracks[i].length)]));
            if (hasGauge) this.layer.placeTile(this.gauge, 8, 200, Math.trunc(250 * part), 5, 0, 0, 1, 5, TEX_GAUGE);
            this.animation = requestAnimationFrame(tick);
        };

        this.animation = requestAnimationFrame(tick);
    }

    protected format(id: SystemMessage_T, ...params: string[]) { return this.layer.getManager().getSystemMessage(id).replace(/\$[sc](\d)/g, (_match, index) => params[Number(index) - 1] ?? ""); }
}

export class NCRefineryWnd extends NCSmeltingWnd {
    public onConfirm: (objectIds: number[], count?: number) => void = null; // the last object is the one to check
    public onQuantity: (item: InventoryEntry_T, onResult: (count: number) => void) => void = null;
    public onRefine: (objectIds: number[], count: number) => void = null;
    protected readonly boxes = [this.createBox(77, 51, TEX_SLOT_ITEM), this.createBox(157, 51, TEX_SLOT_MINERAL), this.createBox(117, 91, TEX_SLOT_GEMSTONE)];
    protected readonly result = this.createBox(116, 80, null);
    protected dropped: InventoryEntry_T = null;
    protected step = 0;
    protected gemstoneCount = 0;

    public constructor(layer: NDomLayer) { super(layer, SysString_T.Augment, SysString_T.GemstonesNeeded, SysString_T.Augment); }

    public async show() {
        this.setVisible(true);
        await this.layer.loadTextures([...arrLoading, ...arrResults.flat()]);
    }

    public dropItem(item: InventoryEntry_T, target: Element) {
        const box = this.boxes[this.step];

        if (!box?.element.contains(target)) return;

        const ids = [...this.boxes.slice(0, this.step).map(entry => entry.item.objectId), item.objectId];

        this.dropped = item;
        if (this.step < 2) this.onConfirm(ids);
        else this.onQuantity(item, count => { if (this.step === 2 && this.dropped === item) this.onConfirm(ids, count); });
    }

    public confirmTarget(objectId: number) { if (this.step === 0) this.accept(objectId, SystemMessage_T.SelectAugmentationCatalyst); }

    public confirmRefiner(objectId: number, gemstoneId: number, count: number) {
        if (this.step !== 1 || !this.accept(objectId, null)) return;

        const name = this.layer.getManager().strings.itemNames[gemstoneId];

        this.setInstruction(this.format(SystemMessage_T.RequiresGemstones, name, String(count)));
        this.layer.renderText(this.label, name, NWindowStyle.DEFAULT_COLOR);
        this.setAmount(String(count));
    }

    public confirmGemstone(objectId: number, count: number) {
        if (this.step !== 2 || !this.accept(objectId, SystemMessage_T.PressAugmentToBegin)) return;

        this.gemstoneCount = count;
        this.start.setEnabled(true);
    }

    public setResult(isDone: boolean, augmentationId: number, quality: number) {
        if (!this.isVisible()) return;
        if (!isDone) { this.setVisible(false); return; }

        const item = { ...this.boxes[0].item, augmentationId }, grade = Math.min(4, Math.max(1, quality));

        this.setBox(this.result, item);
        this.setInstruction(this.layer.getManager().getSystemMessage(SystemMessage_T.AugmentationSuccessful));
        this.close.setEnabled(true);
        this.pattern.hidden = false;
        this.pattern.animate([{ opacity: 0 }, { opacity: 1 }], 1000);
        this.playSound(arrResultSounds[grade - 1]);
        this.play(grade === 4 ? arrResults : [arrResults[grade - 1]], 69, 33, 128, REFINE_TIME, false, () => {});
    }

    protected accept(objectId: number, messageId: SystemMessage_T) {
        if (!this.isVisible() || this.dropped?.objectId !== objectId) return false;

        this.setBox(this.boxes[this.step++], this.dropped);
        if (this.boxes[this.step]) this.setBox(this.boxes[this.step], null, true);
        if (messageId) this.setInstruction(this.layer.getManager().getSystemMessage(messageId));
        this.playSound("Smelting_dragin");

        return true;
    }

    protected onStart() {
        this.start.setEnabled(false);
        this.close.setEnabled(false);
        this.setInstruction("");
        this.playSound("smelting_loding");
        for (const box of this.boxes) {
            box.highlight.hidden = true;
            box.element.style.transition = "transform 1.5s linear";
            box.element.style.transform = `translate(${this.result.x - box.x}px, ${this.result.y - box.y}px)`;
        }
        this.step = 4;
        this.play([arrLoading], 5, -30, 256, REFINE_TIME, true, () => {
            for (const box of this.boxes) box.element.hidden = true;
            this.close.setEnabled(true); // the server does not answer when an item is gone
            this.onRefine(this.boxes.map(box => box.item.objectId), this.gemstoneCount);
        });
    }

    protected reset() {
        const manager = this.layer.getManager();

        this.stop();
        this.step = 0;
        this.dropped = null;
        this.pattern.hidden = true;
        this.boxes.forEach((box, i) => this.setBox(box, null, i === 0));
        this.setBox(this.result, null);
        this.result.element.hidden = true;
        this.layer.renderText(this.label, manager.getSysString(SysString_T.GemstonesNeeded), NWindowStyle.DEFAULT_COLOR);
        this.setAmount("");
        this.setInstruction(manager.getSystemMessage(SystemMessage_T.SelectAugmentationTarget));
        this.start.setEnabled(false);
        this.close.setEnabled(true);
    }
}

export class NCUnrefineryWnd extends NCSmeltingWnd {
    public onConfirm: (objectId: number) => void = null;
    public onRemove: (objectId: number) => void = null;
    protected readonly box = this.createBox(116, 80, TEX_SLOT_ITEM);
    protected dropped: InventoryEntry_T = null;

    public constructor(layer: NDomLayer) { super(layer, SysString_T.RemoveAugmentation, SysString_T.RemovalFee, SysString_T.Remove); }

    public async show() {
        this.setVisible(true);
        await this.layer.loadTextures(arrResults[0]);
    }

    public dropItem(item: InventoryEntry_T, target: Element) {
        if (this.box.item || !this.box.element.contains(target)) return;

        this.dropped = item;
        this.onConfirm(item.objectId);
    }

    public confirmItem(objectId: number, price: number, adena: number) {
        const manager = this.layer.getManager();

        if (!this.isVisible() || this.dropped?.objectId !== objectId) return;

        this.setBox(this.box, this.dropped);
        this.setAmount(`${price.toLocaleString("en-US")} ${manager.getSysString(SysString_T.AdenaUnit)}`);
        this.setInstruction(adena < price ? manager.getSystemMessage(SystemMessage_T.NotEnoughAdena) : "");
        this.start.setEnabled(adena >= price);
        this.playSound("Smelting_dragin");
    }

    public setResult(isDone: boolean) {
        if (!this.isVisible()) return;
        if (!isDone) { this.setVisible(false); return; }

        const item = { ...this.box.item, augmentationId: 0 };

        this.setBox(this.box, item);
        this.setInstruction(this.format(SystemMessage_T.AugmentationRemoved, item.name));
        this.close.setEnabled(true);
        this.playSound("smelting_finalA");
    }

    protected onStart() {
        this.start.setEnabled(false);
        this.close.setEnabled(false);
        this.setInstruction("");
        this.playSound("smelting_loding");
        this.play([arrResults[0]], 69, 33, 128, CANCEL_TIME, true, () => { this.close.setEnabled(true); this.onRemove(this.box.item.objectId); });
    }

    protected reset() {
        this.stop();
        this.dropped = null;
        this.pattern.hidden = true;
        this.setBox(this.box, null, true);
        this.setAmount("");
        this.setInstruction(this.layer.getManager().getSystemMessage(SystemMessage_T.SelectAugmentationRemoval));
        this.start.setEnabled(false);
        this.close.setEnabled(true);
    }
}
