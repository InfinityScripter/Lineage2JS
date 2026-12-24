import { SHORTCUT_SLOTS_PER_PAGE, SHORTCUT_PAGE_COUNT } from "../network/game-packets";
import NCFrameCtrl from "./nc-frame-ctrl";
import NCTooltip, { type TooltipInfo_T } from "./nc-tooltip";
import { DigitFont_T } from "./nwindow-canvas";
import type NCCoolTimeIcon from "./nc-cool-time-icon";
import type NDomLayer from "./ndom";
import type { NDomButton_T } from "./ndom";
import NWindowStyle from "./nwindow-style";

const TEXT_COLOR = NWindowStyle.DEFAULT_COLOR;
const TEX_BACK = "L2UI_CH3.ShortcutWnd.shortcut_back";
const TEX_BACKV = "L2UI_CH3.ShortcutWnd.shortcut_backv";
const TEX_OUTLINE = "L2UI_CH3.Etc.menu_outline";
const TEX_OUTLINE_DOWN = "L2UI_CH3.Etc.menu_outline_down";
const TEX_TOGGLE = "L2_SkillTime.ToggleEffect.ToggleEffect001";
const TEX_NEXT = "L2UI_CH3.ShortcutWnd.shortcut_next";
const TEX_NEXTV = "L2UI_CH3.ShortcutWnd.shortcut_nextv";
const TEX_PREV = "L2UI_CH3.ShortcutWnd.shortcut_prev";
const TEX_PREVV = "L2UI_CH3.ShortcutWnd.shortcut_prevv";
const TEX_ROTATE = "L2UI_CH3.ShortcutWnd.shortcut_rotate";
const TEX_LOCK = "L2UI_CH3.ShortcutWnd.joypad_lock";
const TEX_UNLOCK = "L2UI_CH3.ShortcutWnd.joypad_unlock";
const TEX_SMALLBAR1 = "L2UI_CH3.FrameCtrl.smallbar1";
const TEX_SMALLBAR2 = "L2UI_CH3.FrameCtrl.smallbar2";
const TEX_SMALLBAR3 = "L2UI_CH3.FrameCtrl.smallbar3";
const TEX_SMALLBAR_H1 = "L2UI_CH3.FrameCtrl.smallbar_h1";
const TEX_SMALLBAR_H2 = "L2UI_CH3.FrameCtrl.smallbar_h2";
const TEX_SMALLBAR_H3 = "L2UI_CH3.FrameCtrl.smallbar_h3";
const TEX_FKEYS = Array.from({ length: SHORTCUT_SLOTS_PER_PAGE }, (_, i) => `L2UI_CH3.ShortcutWnd.shortcut_f${String(i + 1).padStart(2, "0")}`);
const BAR_KEYS = "1234567890-=";
const BAR_CODES = [...Array.from("1234567890", key => `Digit${key}`), "Minus", "Equal"];

const ICON_SIZE = 32;

const SLOT_OFFSETS = [33, 70, 107, 144, 186, 223, 260, 297, 339, 376, 413, 450]; // start 33 (0x10106994), step icon+5 (0x10106e05), +5 after slots 3 and 7 (0x10106dfc)

const RECT_NEXT = [[31, 13, 14, 14], [13, 1, 14, 14]]; // [x, y, w, h] vertical / horizontal: 0x10109377, 0x1010942d, 0x101094e3; relayout 0x10105b4c, 0x10105b28, 0x10105b6e.
const RECT_PREV = [[1, 13, 14, 14], [13, 31, 14, 14]];
const RECT_ROTATE = [[16, 489, 15, 15], [489, 16, 15, 15]];
const RECT_BARS = [[1, 490], [490, 1]]; // our own button next to the rotate one
const RECT_LOCK = [[31, 490], [490, 31]];
const RECT_GRIP = [[0, 0, 46, 12], [0, 0, 12, 46]];

const TOUCH_SIZE = 190;
const TOUCH_PIVOT = 36; // attack button of the touch controls, from the window corner
const TOUCH_RINGS = [[70, 5], [116, 7]]; // [radius, slots] around the thumb
const TOUCH_STEP = 34; // square icons on an arc: neighbours part by a full icon along one axis
const TOUCH_PAGE = [48, 6, 46, 22];
const TOUCH_SLOTS = TOUCH_RINGS.flatMap(([radius, count]) => Array.from({ length: count }, (_, i) => {
    const middle = (count - 1) / 2, along = radius * Math.SQRT1_2 - Math.abs(middle - i) * TOUCH_STEP, across = Math.sqrt(radius * radius - along * along);
    const [x, y] = i <= middle ? [across, along] : [along, across];

    return [Math.round(TOUCH_SIZE - TOUCH_PIVOT - x) - ICON_SIZE / 2, Math.round(TOUCH_SIZE - TOUCH_PIVOT - y) - ICON_SIZE / 2];
}));

export type ShortcutEntry_T = { icon: string, label: string, tooltip: string | TooltipInfo_T, skillKey?: string, skillId?: number, isAutoSoulShot?: boolean, isPluginActive?: boolean, acronym?: string };

export type ShortcutTouch_T = { scale: number, insetX: number, insetY: number, isMirrored: boolean };

type ShortcutSlot_T = { touch: HTMLDivElement, icon: HTMLDivElement, outline: HTMLDivElement, outlineDown: HTMLDivElement, toggle: HTMLDivElement, acronym: HTMLDivElement, coolTime: HTMLDivElement, fkey: HTMLDivElement, digits: HTMLDivElement, seconds: number, coolTexture: string, coolColor: number };

export class NCShortCutWnd { // NCShortCutWnd: NCConsole 0x10061d76 SetWindowPos(W - 46, H/2 - 252, 46, 504); paint 0x10106860.
    public static getTextures(): string[] {
        return [
            TEX_BACK, TEX_BACKV, TEX_OUTLINE, TEX_OUTLINE_DOWN, TEX_TOGGLE, TEX_SMALLBAR1, TEX_SMALLBAR2, TEX_SMALLBAR3, TEX_SMALLBAR_H1, TEX_SMALLBAR_H2, TEX_SMALLBAR_H3, ...TEX_FKEYS,
            ...[TEX_NEXT, TEX_NEXTV, TEX_PREV, TEX_PREVV].flatMap(texture => [texture, `${texture}_down`, `?${texture}_over`]), TEX_ROTATE, `${TEX_ROTATE}_down`, `?${TEX_ROTATE}_over`,
            TEX_LOCK, `${TEX_LOCK}_down`, TEX_UNLOCK, `${TEX_UNLOCK}_down`
        ];
    }

    public readonly element: HTMLDivElement;
    protected readonly back: HTMLDivElement;
    protected readonly arrBars: HTMLDivElement[];
    protected readonly pageDigits: HTMLDivElement;
    protected readonly pageZero: HTMLDivElement;
    protected readonly arrSlots: ShortcutSlot_T[] = [];
    protected readonly grip: HTMLDivElement;
    protected readonly nextButton: NDomButton_T;
    protected readonly prevButton: NDomButton_T;
    protected readonly rotateButton: NDomButton_T;
    protected readonly tooltip = new NCTooltip();
    protected readonly entries: ShortcutEntry_T[] = new Array(SHORTCUT_SLOTS_PER_PAGE * SHORTCUT_PAGE_COUNT).fill(null);
    protected activeSkills = new Set<string>();
    protected hoveredTooltip: HTMLDivElement = null;
    protected isHorizontal = false;
    protected page: number;
    protected readonly name: string;
    protected readonly barsButton: NDomButton_T = null;
    protected readonly lockButton: NDomButton_T = null;
    protected hoveredSlot = -1;
    protected hoveredInfo: ShortcutEntry_T["tooltip"] = null;
    protected pressedSlot = -1;
    protected pressedPage = 0;
    protected isPressed = false;
    protected isDragging = false;
    protected touch: ShortcutTouch_T = null;
    protected readonly touchPage: HTMLDivElement;

    public onUse: (page: number, slot: number, ctrl: boolean, shift: boolean) => void = null;
    public onMove: (page: number, slot: number, targetPage: number, targetSlot: number) => void = null;
    public onDelete: (page: number, slot: number) => void = null;
    public onDrop: (page: number, slot: number, x: number, y: number) => boolean = null;
    public onDrag: (entry: ShortcutEntry_T) => void = null;
    public onDragMove: (x: number, y: number) => void = null;
    public onAutoSoulShot: (page: number, slot: number) => void = null;
    public onToggleBars: () => void = null;

    public constructor(protected readonly layer: NDomLayer, protected readonly coolTimes: Map<number, NCCoolTimeIcon>, protected readonly bar = 0) { // Bar 0 is the original one, the others are our additions to its left.
        this.page = bar;
        this.name = bar ? `ShortCutWnd${bar + 1}` : "ShortCutWnd";
        this.element = layer.createWindow(0, 0, 46, 504);
        this.element.hidden = true;
        this.element.classList.add("ndom-opaque");
        this.back = layer.tile(this.element, 0, 12, 46, 492, 0, 0, 46, 492, TEX_BACKV);
        this.arrBars = [0, 1, 2].map(() => layer.tile(this.element, 0, 0, 8, 12, 0, 0, 8, 12, TEX_SMALLBAR_H3));
        this.pageDigits = layer.digits(this.element, "", TEXT_COLOR, undefined, 0, 0);
        this.pageZero = layer.digits(this.element, "0", TEXT_COLOR, undefined, 0, 0);

        this.touchPage = this.createTouchArea();
        this.touchPage.addEventListener("mousedown", event => {
            if (event.button !== 0) return;

            event.stopPropagation();
            this.layer.getManager().playButtonSound(true);
            if (this.getLocal(event.clientX, event.clientY)[0] < TOUCH_PAGE[0] + TOUCH_PAGE[2] / 2) this.prevPage();
            else this.nextPage();
        });

        for (let i = 0; i < SHORTCUT_SLOTS_PER_PAGE; i++) {
            const touch = this.createTouchArea();
            const icon = layer.tile(this.element, 0, 0, ICON_SIZE, ICON_SIZE, 0, 0, ICON_SIZE, ICON_SIZE, TEX_OUTLINE);
            const outline = layer.tile(this.element, 0, 0, 34, 34, 0, 0, 34, 34, TEX_OUTLINE);
            const outlineDown = layer.tile(this.element, 0, 0, 34, 34, 0, 0, 34, 34, TEX_OUTLINE_DOWN);
            const toggle = layer.tile(this.element, 0, 0, ICON_SIZE, ICON_SIZE, 0, 0, ICON_SIZE, ICON_SIZE, TEX_TOGGLE);
            const acronym = layer.createWindow(0, 0, 0, 0, this.element);
            const coolTime = layer.tile(this.element, 0, 0, ICON_SIZE, ICON_SIZE, 0, 0, ICON_SIZE, ICON_SIZE, TEX_OUTLINE);

            this.arrSlots.push({ touch, icon, outline, outlineDown, toggle, acronym, coolTime, fkey: bar ? layer.text(this.element, `${bar === 2 ? "A" : ""}${BAR_KEYS[i]}`, TEXT_COLOR, undefined, 0, 0) : layer.tile(this.element, 0, 0, 16, 16, 0, 0, 16, 16, TEX_FKEYS[i]), digits: layer.digits(this.element, "", NWindowStyle.COOLDOWN_DIGIT_COLOR, DigitFont_T.LARGE, 0, 0), seconds: 0, coolTexture: null, coolColor: NWindowStyle.NO_TINT });
        }

        this.grip = NCFrameCtrl.createGrip(layer, this.element, 0, 0, 46, 12);
        this.nextButton = layer.button(this.element, 0, 0, 14, 14, TEX_NEXT, `${TEX_NEXT}_down`, null, null, () => this.nextPage());
        this.prevButton = layer.button(this.element, 0, 0, 14, 14, TEX_PREV, `${TEX_PREV}_down`, null, null, () => this.prevPage());
        this.rotateButton = layer.button(this.element, 0, 0, 15, 15, TEX_ROTATE, `${TEX_ROTATE}_down`, null, null, () => this.rotate());
        if (!bar) this.barsButton = layer.button(this.element, 0, 0, 14, 14, TEX_PREV, `${TEX_PREV}_down`, null, null, () => this.onToggleBars?.());
        if (!bar) {
            this.lockButton = layer.button(this.element, 0, 0, 14, 14, TEX_UNLOCK, `${TEX_UNLOCK}_down`, null, null, () => this.toggleLock());
            layer.tooltip(this.element, this.lockButton, "Lock or unlock the skills on all bars");
        }
        this.layoutChildren();
        this.element.addEventListener("mousedown", event => this.onMouseDown(event));
        this.element.addEventListener("mousemove", event => { if (!this.isPressed) this.setHoveredSlot(this.getSlotAtClient(event.clientX, event.clientY)); });
        this.element.addEventListener("mouseleave", () => this.setHoveredSlot(-1));
        this.element.addEventListener("wheel", event => {
            if (!this.touch) return;
            if (event.deltaY > 0) this.nextPage();
            else this.prevPage();
        });
    }

    protected createTouchArea() {
        const area = this.layer.createWindow(0, 0, ICON_SIZE, ICON_SIZE, this.element);

        area.classList.add("ndom-touch-press");
        area.hidden = true;

        return area;
    }

    public setTouchLayout(touch: ShortcutTouch_T) { // The same twelve slots and pages around the right thumb.
        this.touch = touch;
        this.element.classList.toggle("ndom-shortcuts-touch", !!touch);
        this.element.style.transform = touch ? `scale(${touch.scale})` : "";
        this.element.style.transformOrigin = touch && touch.isMirrored ? "0 100%" : "100% 100%";
        this.isHorizontal = false;
        this.layoutChildren();
    }

    public onKeyDown(event: KeyboardEvent) {
        const slot = this.getKeySlot(event);

        if (slot < 0) return false;

        event.preventDefault();

        if (!this.bar && event.altKey) { // interface.xdat: Alt+F1..F10 SetShortcutPage
            if (slot < SHORTCUT_PAGE_COUNT) this.setPage(slot);
            return true;
        }
        if (this.onUse) this.onUse(this.page, slot, event.ctrlKey, event.shiftKey);
        return true;
    }

    protected getKeySlot(event: KeyboardEvent) { // F1-F12, 1-= and Alt+1-= for the three bars
        if (!this.bar) return Array.from(BAR_KEYS, (_, i) => `F${i + 1}`).indexOf(event.key);
        if (event.altKey !== (this.bar === 2) || event.ctrlKey || event.metaKey) return -1;

        return BAR_CODES.indexOf(event.code);
    }

    public isVisible() { return !this.element.hidden; }

    public setVisible(isVisible: boolean) {
        if (!isVisible) {
            this.cancelPress();
            this.setHoveredSlot(-1);
        }
        this.element.hidden = !isVisible;
    }

    protected getX() { return parseFloat(this.element.style.left); }
    protected getY() { return parseFloat(this.element.style.top); }

    public placeOnScreen(screenWidth: number, screenHeight: number) {
        if (this.touch) {
            this.layer.place(this.element, this.touch.isMirrored ? this.touch.insetX : screenWidth - TOUCH_SIZE - this.touch.insetX, screenHeight - TOUCH_SIZE - this.touch.insetY, TOUCH_SIZE, TOUCH_SIZE);
            return;
        }

        const owner = this.layer.getManager().getWindowOwner();
        const saved = owner === null ? null : localStorage.getItem(`wnd:${owner}:${this.name}:horizontal`);
        const horizontal = saved === null ? false : JSON.parse(saved);
        const page = this.bar && owner !== null ? Number(localStorage.getItem(`wnd:${owner}:${this.name}:page`) ?? this.bar) : this.page;

        if (typeof horizontal !== "boolean") throw new Error(`Invalid shortcut orientation.`);
        this.updateLock();
        if (horizontal !== this.isHorizontal) this.rotate(false);
        if (page !== this.page) this.setPage(page);
        if (this.isHorizontal) return;

        this.layer.place(this.element, Math.trunc(screenWidth - 46 * (this.bar + 1)), Math.trunc(screenHeight * 0.5 - 252));
    }

    public getPage() { return this.page; }

    protected getLockKey() { return `wnd:${this.layer.getManager().getWindowOwner()}:ShortCutWnd:locked`; } // ShortcutWnd.uc IsLockShortcutWnd, one lock for all bars
    public isLocked() { return !this.touch && localStorage.getItem(this.getLockKey()) === "true"; }

    protected toggleLock() {
        localStorage.setItem(this.getLockKey(), String(!this.isLocked()));
        this.updateLock();
    }

    protected updateLock() {
        const texture = this.isLocked() ? TEX_LOCK : TEX_UNLOCK;

        this.lockButton?.setTextures(texture, `${texture}_down`);
    }

    public resetLayout() { if (this.isHorizontal) this.rotate(); }

    public hasCoolTime(id: number) {
        return this.isVisible() && this.entries.slice(this.page * SHORTCUT_SLOTS_PER_PAGE, (this.page + 1) * SHORTCUT_SLOTS_PER_PAGE).some(entry => entry && entry.skillId === id);
    }

    public clearSlots() {
        this.entries.fill(null);
        this.setHoveredSlot(-1);
        this.pressedSlot = -1;
        this.update();
    }

    public setSlot(page: number, slot: number, entry: ShortcutEntry_T) {
        this.entries[page * SHORTCUT_SLOTS_PER_PAGE + slot] = entry;

        if (entry) void this.loadIcon(entry.icon);

        this.update();
    }

    public setActiveSkills(skills: Set<string>) {
        this.activeSkills = skills;
        this.update();
    }

    protected async loadIcon(path: string) {
        await this.layer.loadTextures([path]);

        this.update();
    }

    protected nextPage() { // 0x10108c30 / 0x10108ca0 wrap between the first and last page.
        this.setPage(this.page < SHORTCUT_PAGE_COUNT - 1 ? this.page + 1 : 0);
    }

    protected prevPage() {
        this.setPage(this.page > 0 ? this.page - 1 : SHORTCUT_PAGE_COUNT - 1);
    }

    protected setPage(page: number) {
        const owner = this.layer.getManager().getWindowOwner();

        this.page = page;
        if (this.bar && owner !== null) localStorage.setItem(`wnd:${owner}:${this.name}:page`, String(page));
        this.update();
    }

    protected rotate(save = true) { // slot80 0x10106300 -> slot75 0x101058e0: swap w/h around x+W-H, y+H-W, clamped to >= 0.
        const w = this.element.offsetWidth || parseFloat(this.element.style.width);
        const h = this.element.offsetHeight || parseFloat(this.element.style.height);

        this.isHorizontal = !this.isHorizontal;
        this.layer.place(this.element, Math.max(0, this.getX() + w - h), Math.max(0, this.getY() + h - w), h, w);
        this.layoutChildren();

        const owner = this.layer.getManager().getWindowOwner();

        if (save && owner !== null) {
            localStorage.setItem(`wnd:${owner}:${this.name}:horizontal`, JSON.stringify(this.isHorizontal));
            this.layer.saveWindowPosition(this.element);
        }
    }

    protected layoutChildren() {
        const layout = this.isHorizontal ? 1 : 0, layer = this.layer;

        for (const child of [this.grip, this.nextButton, this.prevButton, this.rotateButton, this.barsButton, this.lockButton, this.back, ...this.arrBars]) if (child) child.hidden = !!this.touch;
        for (const area of [this.touchPage, ...this.arrSlots.map(slot => slot.touch)]) area.hidden = !this.touch;
        if (this.touch) {
            layer.place(this.touchPage, ...TOUCH_PAGE as [number, number, number, number]);
            this.arrSlots.forEach((slot, i) => layer.place(slot.touch, ...this.getSlotOrigin(i)));
            this.update();
            return;
        }

        layer.place(this.grip, ...RECT_GRIP[layout] as [number, number, number, number]);
        layer.place(this.nextButton, RECT_NEXT[layout][0], RECT_NEXT[layout][1]);
        layer.place(this.prevButton, RECT_PREV[layout][0], RECT_PREV[layout][1]);
        layer.place(this.rotateButton, RECT_ROTATE[layout][0], RECT_ROTATE[layout][1]);
        if (this.barsButton) layer.place(this.barsButton, ...RECT_BARS[layout] as [number, number]);
        if (this.lockButton) layer.place(this.lockButton, ...RECT_LOCK[layout] as [number, number]);

        for (const [button, texture] of [[this.nextButton, this.isHorizontal ? TEX_NEXTV : TEX_NEXT], [this.prevButton, this.isHorizontal ? TEX_PREVV : TEX_PREV]] as [NDomButton_T, string][]) // The vertical bar shows the left/right arrows (L2.4_20 capture); the "v" up/down pair belongs to the horizontal bar.
            button.setTextures(texture, `${texture}_down`, layer.hasTexture(`${texture}_over`) ? `${texture}_over` : texture);

        if (this.isHorizontal) {
            layer.placeTile(this.back, 12, 0, 492, 46, 0, 0, 492, 46, TEX_BACK);
            layer.placeTile(this.arrBars[0], 0, 0, 12, 8, 0, 0, 12, 8, TEX_SMALLBAR1);
            layer.placeTile(this.arrBars[1], 0, 8, 12, 46 - 16, 0, 0, 12, 8, TEX_SMALLBAR2);
            layer.placeTile(this.arrBars[2], 0, 46 - 8, 12, 8, 0, 0, 12, 8, TEX_SMALLBAR3);
        } else {
            layer.placeTile(this.back, 0, 12, 46, 492, 0, 0, 46, 492, TEX_BACKV);
            layer.placeTile(this.arrBars[0], 0, 0, 8, 12, 0, 0, 8, 12, TEX_SMALLBAR_H3);
            layer.placeTile(this.arrBars[1], 8, 0, 46 - 16, 12, 0, 0, 8, 12, TEX_SMALLBAR_H2);
            layer.placeTile(this.arrBars[2], 46 - 8, 0, 8, 12, 0, 0, 8, 12, TEX_SMALLBAR_H1);
        }

        this.update();
    }

    protected getSlotOrigin(slot: number): [number, number] {
        if (this.touch) {
            const [x, y] = TOUCH_SLOTS[slot];

            return [this.touch.isMirrored ? TOUCH_SIZE - ICON_SIZE - x : x, y];
        }

        return this.isHorizontal ? [SLOT_OFFSETS[slot], 7] : [7, SLOT_OFFSETS[slot]];
    }

    public getSlotAt(x: number, y: number): number { // 0x101060f0: cross axis 6..38, along axis offset..offset+32, both inclusive.
        if (this.touch) return TOUCH_SLOTS.findIndex((_, i) => {
            const [left, top] = this.getSlotOrigin(i);

            return x >= left && x <= left + ICON_SIZE && y >= top && y <= top + ICON_SIZE;
        });

        const across = this.isHorizontal ? y : x, along = this.isHorizontal ? x : y;

        if (across < 6 || across > ICON_SIZE + 6) return -1;

        for (let i = 0; i < SHORTCUT_SLOTS_PER_PAGE; i++)
            if (along >= SLOT_OFFSETS[i] && along <= SLOT_OFFSETS[i] + ICON_SIZE) return i;

        return -1;
    }

    protected getLocal(clientX: number, clientY: number): [number, number] {
        const rect = this.element.getBoundingClientRect(), scale = this.touch ? this.touch.scale : 1;

        return [Math.trunc(this.layer.toUI(clientX - rect.left) / scale), Math.trunc(this.layer.toUI(clientY - rect.top) / scale)];
    }

    public getSlotAtClient(clientX: number, clientY: number) { return this.getSlotAt(...this.getLocal(clientX, clientY)); }

    protected isOwnTarget(target: Element) { return !!target && this.element.contains(target) && ![this.grip, this.nextButton, this.prevButton, this.rotateButton, this.barsButton, this.lockButton].some(child => child?.contains(target)); }

    protected onMouseDown(event: MouseEvent) {
        if (!this.isOwnTarget(event.target as Element)) return;

        if (event.button === 2) {
            const slot = this.getSlotAtClient(event.clientX, event.clientY);

            if (slot >= 0 && this.onAutoSoulShot) this.onAutoSoulShot(this.page, slot);
            return;
        }
        if (event.button !== 0) return;

        event.preventDefault();
        this.pressedSlot = this.getSlotAtClient(event.clientX, event.clientY);
        this.pressedPage = this.page;
        this.isPressed = true;
        this.isDragging = false;
        this.setHoveredSlot(-1);
        this.update();
        this.layer.beginDrag(move => {
            const entry = this.entries[this.pressedPage * SHORTCUT_SLOTS_PER_PAGE + this.pressedSlot];

            if (this.pressedSlot >= 0 && entry && !this.isDragging && !this.isLocked()) {
                this.isDragging = true;
                if (this.onDrag) this.onDrag(entry);
            }
            if (this.isDragging && this.onDragMove) this.onDragMove(this.layer.toUI(move.clientX), this.layer.toUI(move.clientY));
        }, up => this.onMouseUp(up as MouseEvent));
    }

    protected onMouseUp(event: MouseEvent) { // NWindow 0x10107df0: register destination, delete source, then register the old destination.
        const source = this.pressedSlot, page = this.pressedPage;

        this.cancelPress();

        if (!(event instanceof MouseEvent) || event.type !== "mouseup" && event.type !== "pointerup") return;

        const [x, y] = this.getLocal(event.clientX, event.clientY), slot = this.getSlotAt(x, y);
        const target = document.elementFromPoint(event.clientX, event.clientY), isOwn = this.isOwnTarget(target);

        if (source < 0 || !this.entries[page * SHORTCUT_SLOTS_PER_PAGE + source]) return;

        if (slot === source && this.page === page) {
            if (isOwn && this.onUse) this.onUse(page, source, event.ctrlKey, event.shiftKey);
            return;
        }
        if (this.isLocked()) return;

        if (this.onDrop && this.onDrop(page, source, this.layer.toUI(event.clientX), this.layer.toUI(event.clientY))) return;

        if (isOwn) {
            if (slot >= 0 && this.onMove) this.onMove(page, source, this.page, slot);
            return;
        }
        if (target && target.closest(".ndom-edit")) return;

        const width = this.element.offsetWidth, height = this.element.offsetHeight;
        const dx = x < 0 ? x + 30 : x > width ? x - 30 : x, dy = y < 0 ? y + 30 : y > height ? y - 30 : y;

        if ((dx < 0 || dy < 0 || dx > width || dy > height) && this.onDelete) this.onDelete(page, source);
    }

    protected cancelPress() {
        if (!this.isPressed) return;

        this.pressedSlot = -1;
        this.isPressed = false;
        this.isDragging = false;
        if (this.onDrag) this.onDrag(null);
        this.update();
    }

    protected setHoveredSlot(slot: number) { // slot63 0x101097e0: tooltip pass after the children, anchored at the icon corner.
        const entry = slot < 0 ? null : this.entries[this.page * SHORTCUT_SLOTS_PER_PAGE + slot];

        this.hoveredSlot = slot;
        if (!entry || entry.tooltip !== this.hoveredInfo) {
            if (this.hoveredTooltip) this.hoveredTooltip.remove();
            this.hoveredTooltip = null;
            this.hoveredInfo = entry ? entry.tooltip : null;
        }

        if (!this.hoveredInfo) return;

        const rect = this.touch ? this.arrSlots[slot].touch.getBoundingClientRect() : null, [slotX, slotY] = this.getSlotOrigin(slot);
        const x = rect ? this.layer.toUI(rect.left) : this.getX() + slotX, y = rect ? this.layer.toUI(rect.top) : this.getY() + slotY;

        if (this.hoveredTooltip) this.tooltip.placeDOM(this.layer, this.hoveredTooltip, x, y);
        else this.hoveredTooltip = this.tooltip.createDOM(this.layer, this.element, x, y, this.hoveredInfo);
    }

    protected placeSlotTile(element: HTMLDivElement, slot: number, across: number, along: number, size: number, texture: string, color: number = NWindowStyle.NO_TINT) { // offsets from the icon corner
        const [x, y] = this.getSlotOrigin(slot);

        this.layer.placeTile(element, x + (this.isHorizontal ? along : across), y + (this.isHorizontal ? across : along), size, size, 0, 0, size, size, texture, color);
    }

    public renderCoolTimes() {
        for (let i = 0; i < SHORTCUT_SLOTS_PER_PAGE; i++) {
            const slot = this.arrSlots[i], entry = this.entries[this.page * SHORTCUT_SLOTS_PER_PAGE + i];
            const coolTime = entry && this.coolTimes.get(entry.skillId), texture = coolTime && coolTime.texture && this.layer.hasTexture(coolTime.texture) ? coolTime.texture : null, color = coolTime ? coolTime.color : NWindowStyle.NO_TINT;

            this.renderSeconds(slot, i, texture ? coolTime.seconds : 0);
            if (texture === slot.coolTexture && color === slot.coolColor) continue;

            slot.coolTexture = texture;
            slot.coolColor = color;
            slot.coolTime.hidden = !texture;
            if (texture) this.placeSlotTile(slot.coolTime, i, 0, 0, ICON_SIZE, texture, color);
        }
    }

    protected renderSeconds(slot: ShortcutSlot_T, index: number, seconds: number) {
        if (seconds === slot.seconds) return;

        const text = seconds < 100 ? String(seconds) : `${Math.min(99, Math.floor(seconds / 60))}M`, isLong = seconds >= 100, width = text.length * (isLong ? 8 : 11), [x, y] = this.getSlotOrigin(index);

        slot.seconds = seconds;
        slot.digits.hidden = !seconds;
        this.layer.renderDigits(slot.digits, text, NWindowStyle.COOLDOWN_DIGIT_COLOR, isLong ? DigitFont_T.NORMAL : DigitFont_T.LARGE);
        this.layer.place(slot.digits, x + Math.trunc((ICON_SIZE - width) / 2), y + (isLong ? 12 : 9));
    }

    protected update() {
        const layer = this.layer, text = String(this.page + 1);
        const [centerX, digitY, tensX] = this.touch ? [TOUCH_PAGE[0] + 23, TOUCH_PAGE[1] + 7, TOUCH_PAGE[0] + 18] : this.isHorizontal ? [19, 18, 14] : [22, 16, 17]; // 0x10106903 / 0x10106eb7: centred on the SmallFont extent (0x10012960); page 10 is placed per digit.

        this.pageZero.hidden = this.page + 1 < 10;
        if (this.page + 1 < 10) {
            layer.renderDigits(this.pageDigits, text, TEXT_COLOR);
            layer.place(this.pageDigits, centerX - Math.trunc(layer.measureText(text) / 2), digitY);
        } else {
            layer.renderDigits(this.pageDigits, "1", TEXT_COLOR);
            layer.place(this.pageDigits, tensX, digitY);
            layer.place(this.pageZero, tensX + 4, digitY);
        }

        for (let i = 0; i < SHORTCUT_SLOTS_PER_PAGE; i++) {
            const slot = this.arrSlots[i], entry = this.entries[this.page * SHORTCUT_SLOTS_PER_PAGE + i];
            const isPressed = this.isPressed && i === this.pressedSlot;

            slot.icon.hidden = slot.outline.hidden = slot.outlineDown.hidden = slot.toggle.hidden = true;
            slot.acronym.replaceChildren();
            slot.coolTexture = null;
            slot.coolColor = NWindowStyle.NO_TINT;
            slot.coolTime.hidden = slot.digits.hidden = true;
            slot.seconds = 0;
            if (this.bar) layer.place(slot.fkey, this.getSlotOrigin(i)[0] + 1, this.getSlotOrigin(i)[1] - 1);
            else this.placeSlotTile(slot.fkey, i, this.touch ? 8 : -3, this.touch ? 8 : -1, 16, TEX_FKEYS[i]);

            if (!entry) continue;

            slot.fkey.hidden = !!this.touch;
            if (layer.hasTexture(entry.icon)) this.placeSlotTile(slot.icon, i, 0, 0, ICON_SIZE, entry.icon);

            this.placeSlotTile(slot.outline, i, -1, -1, 34, TEX_OUTLINE);

            if (isPressed) this.placeSlotTile(slot.outlineDown, i, -1, -1, 34, TEX_OUTLINE_DOWN);
            if (entry.isAutoSoulShot || entry.isPluginActive || this.activeSkills.has(entry.skillKey)) this.placeSlotTile(slot.toggle, i, 0, 0, ICON_SIZE, TEX_TOGGLE);

            if (entry.acronym) {
                for (let j = 0; j < entry.acronym.length; j++) {
                    const [left, top] = this.getSlotOrigin(i), across = 4 + Math.trunc(j / 2) * 13, along = 4 + j % 2 * 13;

                    layer.text(slot.acronym, entry.acronym[j], TEXT_COLOR, undefined, left + (this.isHorizontal ? along : across), top + (this.isHorizontal ? across : along));
                }
            }
        }

        if (this.hoveredSlot >= 0) this.setHoveredSlot(this.hoveredSlot);
        this.renderCoolTimes();
    }
}

export default NCShortCutWnd;
