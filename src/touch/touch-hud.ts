import { ActionType_T } from "../network/command-parser";
import type NDomLayer from "../nwindow/ndom";
import NWindowStyle from "../nwindow/nwindow-style";
import type { TouchTracker_T } from "./touch-input";
import { getSafeInsets } from "./touch-mode";

const OPTIONS = "option:TouchHud";
const TEX_OUTLINE = "L2UI_CH3.Etc.menu_outline";
const TEX_OUTLINE_DOWN = "L2UI_CH3.Etc.menu_outline_down";
const TEX_TOGGLE = "L2_SkillTime.ToggleEffect.ToggleEffect001";
const TEX_CHAT = "L2UI_CH3.ChatWnd.Chatting_Option1";

const HOLD_TIME = 350;
const REPEAT_TIME = 500;
const STICK_RADIUS = 46;
const LOCK_DISTANCE = 112; // the auto-run mark above the stick
const LOCK_ANGLE = Math.PI / 6;
const STICK_CENTER = 92;
const STICK_DEAD_ZONE = 9;
const ARC_WIDTH = 286;
const ICON_SIZE = 34; // outline of a 32 px game icon

export const TOUCH_SLOT_SCALE = 1.375; // 32 px icon -> 44 CSS px
export const TOUCH_PIVOT = 50; // centre of the attack button from the screen corner, CSS pixels

const defaults = { size: 1, opacity: 0.9, isMirrored: false, cameraSpeed: 0.6, isCameraAssisted: true, hasVibration: true, offsets: {} as Record<string, [number, number]> }; // offsets: buttons moved by the player, CSS pixels

export type TouchOptions_T = typeof defaults;

const PATH_FULLSCREEN = "M3 8V3h5M12 3h5v5M17 12v5h-5M8 17H3v-5";
const PATH_LOCK = "M4 11l6-6 6 6M4 16l6-6 6 6";
const PATH_OPTIONS = "M3 5h14M3 10h14M3 15h14M7 3v4M13 8v4M6 13v4";

type Button_T = { id: string, angle: number, radius: number, size: number, icon?: string, label?: string, path?: string, press: () => void, isRepeated?: boolean };
type Modifier_T = "off" | "once" | "held" | "locked"; // a tap serves the next action, a hold stays on until the next tap, and a second finger works as with a real key

export type TouchHudHost_T = {
    useAction: (id: ActionType_T) => void;
    attack: () => void;
    openOptions: () => void;
    setJoystick: (yaw: number) => void;
    tapWorld: (x: number, y: number) => void;
    toggleChat: () => void;
    toggleMap: () => void;
    place: () => void;
};

export class TouchHud { // Only what a finger cannot do with the original windows: walking, the attack button and the Ctrl/Shift keys.
    public readonly element = document.createElement("div");
    public options: TouchOptions_T = { ...defaults, ...JSON.parse(localStorage.getItem(OPTIONS) ?? "{}") };
    protected readonly zone = document.createElement("div");
    protected readonly stick = document.createElement("div");
    protected readonly knob = document.createElement("div");
    protected readonly lock = document.createElement("div");
    protected readonly radar = document.createElement("div");
    protected readonly modifierStates: Record<"ctrl" | "shift", Modifier_T> = { ctrl: "off", shift: "off" };
    protected readonly heldModifiers = new Map<"ctrl" | "shift", boolean>(); // held by a finger -> served an action
    protected wakeLock: WakeLockSentinel = null;
    protected isAutoRunning = false;
    protected isEditingLayout = false;
    protected readonly buttons = new Map<HTMLElement, Button_T>();

    public constructor(protected readonly layer: NDomLayer, protected readonly host: TouchHudHost_T) {
        this.element.className = "touch-hud";
        this.element.hidden = true;
        this.zone.className = "touch-stick-zone";
        this.stick.className = "touch-stick";
        this.knob.className = "touch-knob";
        this.stick.appendChild(this.knob);
        this.lock.className = "touch-lock";
        this.lock.innerHTML = `<svg viewBox="0 0 20 20"><path d="${PATH_LOCK}"/></svg>`;
        this.stick.appendChild(this.lock);
        this.radar.className = "touch-radar";
        this.element.append(this.zone, this.stick, this.radar);
        document.body.appendChild(this.element);
        document.addEventListener("visibilitychange", () => {
            if (document.hidden) this.stop();
            else void this.keepAwake();
        });
        window.addEventListener("blur", () => this.stop());
    }

    public get modifiers() { return { ctrl: this.modifierStates.ctrl !== "off", shift: this.modifierStates.shift !== "off" }; }

    public releaseModifiers() {
        for (const key of ["ctrl", "shift"] as const) {
            if (this.heldModifiers.has(key)) this.heldModifiers.set(key, true);
            else if (this.modifierStates[key] === "once") this.setModifier(key, "off");
        }
    }

    protected async keepAwake() { // the browser drops the lock itself when the page is hidden
        if (this.element.hidden) {
            const lock = this.wakeLock;

            this.wakeLock = null;
            await lock?.release();
        } else if (!this.wakeLock || this.wakeLock.released) this.wakeLock = await navigator.wakeLock?.request("screen").catch((): WakeLockSentinel => null);
    }

    public stop() { // nobody holds the phone: the hero must not run away
        this.isAutoRunning = false;
        this.moveStick(null, null);
        this.host.setJoystick(null);
        for (const key of ["ctrl", "shift"] as const) this.setModifier(key, "off");
    }

    public async create() {
        const { actions } = this.layer.getManager().strings;
        const icon = (id: ActionType_T) => actions[id]?.icon;

        await this.layer.loadTextures([TEX_OUTLINE, TEX_OUTLINE_DOWN, TEX_TOGGLE, TEX_CHAT, ...[ActionType_T.attack, ActionType_T.targetnext, ActionType_T.Pickup, ActionType_T.sitstand].map(icon)]);

        const action = (id: ActionType_T) => () => this.host.useAction(id);

        this.addButton({ id: "attack", angle: 0, radius: 0, size: 66, icon: icon(ActionType_T.attack), press: () => this.host.attack() });
        this.addButton({ id: "ctrl", angle: -4.9, radius: 212, size: 40, label: "Ctrl", press: null });
        this.addButton({ id: "shift", angle: 6.5, radius: 212, size: 40, label: "Shift", press: null });
        this.addButton({ id: "target", angle: 18.1, radius: 212, size: 40, icon: icon(ActionType_T.targetnext), press: action(ActionType_T.targetnext) });
        this.addButton({ id: "pickup", angle: 30.6, radius: 212, size: 40, icon: icon(ActionType_T.Pickup), press: action(ActionType_T.Pickup), isRepeated: true });
        this.addButton({ id: "sit", angle: 45, radius: 212, size: 40, icon: icon(ActionType_T.sitstand), press: action(ActionType_T.sitstand) });
        this.addButton({ id: "chat", angle: NaN, radius: 0, size: 36, label: "Chat", press: () => this.host.toggleChat() });
        this.addButton({ id: "options", angle: NaN, radius: 0, size: 32, path: PATH_OPTIONS, press: () => this.host.openOptions() });
        if (document.fullscreenEnabled) this.addButton({ id: "fullscreen", angle: NaN, radius: 0, size: 32, path: PATH_FULLSCREEN, press: () => void this.toggleFullscreen() });
        this.place();
    }

    public isVisible() { return !this.element.hidden; }
    public setVisible(isVisible: boolean) {
        this.element.hidden = !isVisible;
        void this.keepAwake();
        if (!isVisible) this.stop();
    }

    public setOptions(options: Partial<TouchOptions_T>) {
        Object.assign(this.options, options);
        localStorage.setItem(OPTIONS, JSON.stringify(this.options));
        this.place();
    }

    public getArcWidth() { return getSafeInsets()[this.options.isMirrored ? "left" : "right"] + ARC_WIDTH * this.options.size; }
    public getStickWidth() { return getSafeInsets()[this.options.isMirrored ? "right" : "left"] + STICK_CENTER * 2 * this.options.size; }

    public place() {
        const insets = getSafeInsets(), { size, isMirrored, opacity } = this.options;
        const side = isMirrored ? "left" : "right", other = isMirrored ? "right" : "left";

        this.element.style.setProperty("--touch-opacity", String(opacity));
        this.zone.style[side] = "auto";
        this.zone.style[other] = "0";
        this.moveStick(null, null);

        for (const [element, button] of this.buttons) {
            if (isNaN(button.angle)) continue;

            const angle = button.angle * Math.PI / 180, center = TOUCH_PIVOT * size;

            const [moveX, moveY] = this.getOffset(button.id);

            element.style[other] = "auto";
            element.style[side] = `${insets[side] + center + (button.radius * Math.cos(angle) - button.size / 2) * size + moveX}px`;
            element.style.bottom = `${insets.bottom / 2 + center + (button.radius * Math.sin(angle) - button.size / 2) * size + moveY}px`;
            element.style.transform = `scale(${size})`;
            element.style.transformOrigin = `${side} bottom`;
        }

        this.placeButton("chat", isMirrored ? innerWidth - this.getStickWidth() + 2 : this.getStickWidth(), innerHeight - 40 - insets.bottom / 2);
    }

    protected async toggleFullscreen() {
        if (document.fullscreenElement) {
            await document.exitFullscreen();
            return;
        }

        await document.documentElement.requestFullscreen({ navigationUI: "hide" });
        await (screen.orientation as any).lock?.("landscape").catch(() => { }); // desktop browsers and tablets may refuse, the game works either way
    }

    public getOffset(id: string): [number, number] { return this.options.offsets[id] ?? [0, 0]; } // from the thumb side and from the bottom

    public isEditing() { return this.isEditingLayout; }
    public setEditing(isEditing: boolean) {
        this.stop();
        this.isEditingLayout = isEditing;
        document.documentElement.classList.toggle("touch-editing", isEditing);
    }

    public placeRadar(left: number, top: number, width: number, height: number) { Object.assign(this.radar.style, { left: `${left}px`, top: `${top}px`, width: `${width}px`, height: `${height}px` }); }

    public placeButton(id: string, left: number, top: number) {
        const element = this.getButton(id);

        if (!element) return;

        const [moveX, moveY] = this.getOffset(id);

        element.style.left = `${left - (this.options.isMirrored ? -moveX : moveX)}px`;
        element.style.top = `${top - moveY}px`;
    }

    protected startEdit(target: Element, startX: number, startY: number): TouchTracker_T {
        const button = this.buttons.get(target.closest<HTMLElement>(".touch-button")), id = button ? button.id : target.closest(".ndom-touch-press") ? "slots" : target === this.zone ? "stick" : null;

        if (!id) return { move: () => { }, end: () => { } };

        const [fromX, fromY] = this.getOffset(id), sign = this.options.isMirrored === (id !== "stick") ? 1 : -1;

        return {
            move: (x, y) => {
                this.options.offsets[id] = [Math.round(fromX + (x - startX) * sign), Math.round(fromY + startY - y)];
                this.host.place();
            },
            end: () => this.setOptions({})
        };
    }

    public start(target: Element, x: number, y: number): TouchTracker_T {
        if (this.isEditingLayout) return this.startEdit(target, x, y);

        const element = target.closest<HTMLElement>(".touch-button"), button = this.buttons.get(element);

        if (target === this.radar) return { move: () => { }, end: (endX, endY, isCancelled) => { if (!isCancelled && Math.hypot(endX - x, endY - y) < STICK_DEAD_ZONE) this.host.toggleMap(); } };
        if (!button) return this.startStick(x, y);

        element.classList.add("is-pressed");
        this.vibrate();
        if (button.id === "ctrl" || button.id === "shift") return this.startModifier(element, button.id);

        const repeat = button.isRepeated ? window.setInterval(button.press, REPEAT_TIME) : 0;

        if (repeat) button.press();

        return {
            move: () => { },
            end: (endX, endY, isCancelled) => {
                element.classList.remove("is-pressed");
                window.clearInterval(repeat);
                if (isCancelled || repeat || Math.hypot(endX - x, endY - y) >= button.size) return;

                button.press();
                if (button.angle || button.id === "attack") this.releaseModifiers();
            }
        };
    }

    protected startModifier(element: HTMLElement, key: "ctrl" | "shift"): TouchTracker_T {
        const wasOn = this.modifierStates[key] !== "off", startTime = performance.now(), hold = window.setTimeout(() => {
            this.vibrate();
            this.setModifier(key, "locked");
        }, HOLD_TIME);

        this.setModifier(key, "held");
        this.heldModifiers.set(key, false);

        return {
            move: () => { },
            end: () => {
                window.clearTimeout(hold);
                element.classList.remove("is-pressed");
                if (this.heldModifiers.get(key)) this.setModifier(key, "off");
                else if (performance.now() - startTime < HOLD_TIME) this.setModifier(key, wasOn ? "off" : "once");
                this.heldModifiers.delete(key);
            }
        };
    }

    protected setModifier(key: "ctrl" | "shift", state: Modifier_T) {
        const element = this.getButton(key);

        this.modifierStates[key] = state;
        element?.classList.toggle("is-on", state !== "off");
        element?.classList.toggle("is-locked", state === "locked");
    }

    public vibrate() { if (this.options.hasVibration) navigator.vibrate?.(8); }

    public stopAutoRun() {
        if (!this.isAutoRunning) return;

        this.isAutoRunning = false;
        this.moveStick(null, null);
        this.host.setJoystick(null);
    }

    protected startStick(startX: number, startY: number): TouchTracker_T {
        const wasRunning = this.isAutoRunning;
        let isMoving = false, isLocked = false;

        this.stopAutoRun();

        return {
            move: (x, y) => {
                const dx = x - startX, dy = y - startY, length = Math.hypot(dx, dy), angle = Math.atan2(dx, -dy), wasLocked = isLocked;

                if (!isMoving && length <= STICK_DEAD_ZONE) return;

                isMoving = true;
                isLocked = length > LOCK_DISTANCE * this.options.size - 24 && Math.abs(angle) < LOCK_ANGLE;
                if (isLocked && !wasLocked) this.vibrate();
                this.moveStick([startX, startY], [dx, dy]);
                this.stick.classList.toggle("is-running", isLocked);
                if (length > STICK_DEAD_ZONE) this.host.setJoystick(isLocked ? 0 : Math.round(angle / Math.PI * 32768));
            },
            end: (_x, _y, isCancelled) => {
                if (isLocked && !isCancelled) {
                    this.isAutoRunning = true;
                    this.moveStick(null, [0, -STICK_RADIUS]);
                    this.stick.classList.add("is-running");
                    return;
                }
                this.moveStick(null, null);
                if (isMoving) this.host.setJoystick(null);
                else if (!isCancelled && !wasRunning) this.host.tapWorld(startX, startY);
            }
        };
    }

    protected moveStick(center: [number, number], offset: [number, number]) {
        const insets = getSafeInsets(), { size, isMirrored } = this.options, rest = STICK_CENTER * size;
        const [moveX, moveY] = this.getOffset("stick");
        const [x, y] = center ?? [isMirrored ? innerWidth - insets.right - rest - moveX : insets.left + rest + moveX, innerHeight - insets.bottom / 2 - rest - moveY];
        const [dx, dy] = offset ?? [0, 0], length = Math.max(1, Math.hypot(dx, dy) / (STICK_RADIUS * size));

        this.stick.classList.toggle("is-active", !!center);
        this.stick.classList.remove("is-running");
        this.stick.style.transform = `translate(${x}px, ${y}px) scale(${size})`;
        this.knob.style.transform = `translate(${dx / length / size}px, ${dy / length / size}px)`;
    }

    protected getButton(id: string) { return [...this.buttons.keys()].find(element => element.dataset.id === id); }

    protected addButton(button: Button_T) {
        const element = document.createElement("div"), face = document.createElement("div");

        element.className = "touch-button";
        element.dataset.id = button.id;
        element.setAttribute("role", "button");
        element.setAttribute("aria-label", button.label ?? button.id);
        element.style.width = element.style.height = `${button.size}px`;
        face.className = "touch-button-face";
        face.style.transform = `scale(${button.size / ICON_SIZE})`;
        element.appendChild(face);

        if (button.path) face.insertAdjacentHTML("beforeend", `<svg viewBox="-7 -7 34 34"><path d="${button.path}"/></svg>`);
        else if (button.icon) this.layer.tile(face, 1, 1, 32, 32, 0, 0, 32, 32, button.icon);
        else {
            const text = this.layer.text(face, button.label, NWindowStyle.LABEL_COLOR);

            text.classList.add("touch-button-label");
        }
        this.layer.tile(face, 0, 0, ICON_SIZE, ICON_SIZE, 0, 0, ICON_SIZE, ICON_SIZE, TEX_OUTLINE);
        this.layer.tile(face, 0, 0, ICON_SIZE, ICON_SIZE, 0, 0, ICON_SIZE, ICON_SIZE, TEX_OUTLINE_DOWN).classList.add("touch-button-down");
        this.layer.tile(face, 1, 1, 32, 32, 0, 0, 32, 32, TEX_TOGGLE).classList.add("touch-button-on");
        this.buttons.set(element, button);
        this.element.appendChild(element);
    }
}

export default TouchHud;
