import "../../style/menu.scss";
import MENU_ICONS from "./menu-icons";
import type NDomLayer from "./ndom";
import SysString_T from "./sys-string";

const TEX_OUTLINE = "L2UI_CH3.Etc.menu_outline";
const arrBack = ["L2UI_CH3.SmallWnd.Smallwindow_back1", "L2UI_CH3.SmallWnd.Smallwindow_back2", "L2UI_CH3.SmallWnd.Smallwindow_back3"];
const arrGrip = ["L2UI_CH3.FrameCtrl.smallbar1", "L2UI_CH3.FrameCtrl.smallbar2", "L2UI_CH3.FrameCtrl.smallbar3"];
export type MenuButton_T = "hunt" | "bots" | "stores" | "shop" | "characterStatus" | "inventory" | "map" | "system";
const arrButtons: { id: MenuButton_T, label: SysString_T | string, texture: string, icon?: string }[] = [
    { id: "hunt", label: "Автоохота (Alt+Q)", texture: TEX_OUTLINE },
    { id: "bots", label: "Боты и фишки (Alt+E)", texture: TEX_OUTLINE }, // our own four stand on the left: the original four keep their places on the screen
    { id: "stores", label: "Лавки рядом (Alt+S)", texture: TEX_OUTLINE, icon: "icon.etc_adena_i00" },
    { id: "shop", label: "GM-шоп", texture: TEX_OUTLINE, icon: "icon.etc_treasure_box_i08" },
    { id: "characterStatus", label: SysString_T.CharacterStatusAltI, texture: "L2UI_CH3.MenuIcon.MenuButton1" },
    { id: "inventory", label: SysString_T.InventoryAltV, texture: "L2UI_CH3.MenuIcon.MenuButton2" },
    { id: "map", label: SysString_T.MapAltM, texture: "L2UI_CH3.MenuIcon.MenuButton3" },
    { id: "system", label: SysString_T.SystemAltX, texture: "L2UI_CH3.MenuIcon.MenuButton4" }
];
const STEP = 37;
const WIDTH = 25 + arrButtons.length * STEP;

export class NCMenuWnd {
    public static getTextures() { return [...arrBack, ...arrGrip, ...arrButtons.flatMap(({ texture, icon }) => [texture, `${texture}_down`, `?${texture}_over`, ...(icon ? [icon] : [])])]; }
    public readonly element: HTMLDivElement;
    public onSelect: (button: MenuButton_T) => void = null;
    protected readonly layer: NDomLayer;
    protected readonly arrButtonElements: HTMLElement[] = [];
    protected isHunting = false;

    public constructor(layer: NDomLayer) {
        this.layer = layer;
        this.element = layer.createWindow(0, 0, WIDTH, 46);
        this.element.classList.add("ndom-opaque"); // NCConsole 0x100617f6 creates NCMenuWnd with style 0x85002; bit 0x80000 skips TransparencyMode.
        this.element.hidden = true;
        this.element.setAttribute("role", "toolbar");
        this.element.setAttribute("aria-label", "Game menu");

        // NCMenuWnd::OnCreate 0x100a9290 / OnDestroy 0x100a9650.
        const grip = layer.createWindow(0, 0, 12, 46, this.element); // NCFrameCtrl grip in the 12px strip left of the back slices (L2.4_20 capture).

        layer.tile(grip, 0, 0, 12, 8, 0, 0, 12, 8, arrGrip[0]);
        layer.tile(grip, 0, 8, 12, 30, 0, 0, 12, 8, arrGrip[1]);
        layer.tile(grip, 0, 38, 12, 8, 0, 0, 12, 8, arrGrip[2]);
        grip.addEventListener("mousedown", event => {
            if (event.button !== 0) return;

            event.preventDefault();
            layer.dragWindow(this.element, event);
        });

        layer.tile(this.element, 12, 0, 16, 46, 0, 0, 16, 46, arrBack[0]);
        layer.tile(this.element, 28, 0, WIDTH - 44, 46, 0, 0, 16, 46, arrBack[1]);
        layer.tile(this.element, WIDTH - 16, 0, 16, 46, 0, 0, 16, 46, arrBack[2]);

        arrButtons.forEach(({ id, texture, icon }, index) => {
            const x = 19 + index * STEP, select = () => { if (this.onSelect) this.onSelect(id); };

            if (id === "hunt" || id === "bots") {
                const picture = document.createElement("div");

                picture.className = `menu-icon menu-icon-${id}`;
                layer.place(picture, x + 1, 7, 32, 32);
                for (const svg of MENU_ICONS[id]) picture.appendChild(document.createElement("div")).style.backgroundImage = `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
                this.element.appendChild(picture);
            }
            if (icon && layer.hasTexture(icon)) layer.tile(this.element, x + 1, 7, 32, 32, 0, 0, 32, 32, icon);
            const button = layer.button(this.element, x, 6, 34, 34, texture, `${texture}_down`, null, null, select, () => { });

            layer.tooltip(this.element, button, () => this.getLabel(index));
            button.addEventListener("mousedown", event => event.preventDefault()); // a click does not take the focus: Enter opens the chat instead of repeating it
            button.tabIndex = 0;
            button.setAttribute("role", "button");
            button.setAttribute("aria-label", this.getLabel(index));
            this.arrButtonElements.push(button);
            button.addEventListener("keydown", event => {
                if (event.repeat || event.key !== "Enter" && event.key !== " ") return;

                event.preventDefault();
                select();
            });
        });
    }

    public placeOnScreen(width: number, height: number) { this.layer.place(this.element, width - WIDTH, height - 46); }
    public updateKeyBindings() { this.arrButtonElements.forEach((button, index) => button.setAttribute("aria-label", this.getLabel(index))); }
    public setHunting(isHunting: boolean) {
        this.isHunting = isHunting;
        this.element.querySelector(".menu-icon-hunt").classList.toggle("active", isHunting);
        this.updateKeyBindings();
    }
    protected getLabel(index: number) {
        const { id, label } = arrButtons[index], manager = this.layer.getManager();

        if (id === "hunt" && this.isHunting) return manager.formatWindowKeyText("Остановить автоохоту (Alt+Q)");

        return typeof label === "string" ? manager.formatWindowKeyText(label) : manager.getSysString(label);
    }
    public setVisible(visible: boolean) { this.element.hidden = !visible; }
}

export default NCMenuWnd;
