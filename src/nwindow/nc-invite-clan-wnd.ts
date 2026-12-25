import type NDomLayer from "./ndom";
import type { ClanWndView_T } from "./skin";
import type { PledgeUnit_T } from "../network/game-packets";
import { ACADEMY, MAIN_CLAN } from "./nc-clan-wnd";
import NCComboBox from "./nc-combo-box";
import { SKIN_SLOTS } from "./skin-textures";
import NWindowStyle from "./nwindow-style";

const TEX_BACK = "L2UI_CH3.LoginWnd.logon_back";
const WIDTH = 256, HEIGHT = 120, BOTTOM = 45;

export class NCInviteClanWnd { // InviteClanPopWnd.uc: which unit the invited player joins
    public static getTextures() { return [TEX_BACK, SKIN_SLOTS.button, SKIN_SLOTS.buttonDown, ...NCComboBox.getTextures()]; }
    public readonly element: HTMLDivElement;
    public onInvite: (pledgeType: number) => void = null;

    public constructor(protected readonly layer: NDomLayer, protected readonly clan: ClanWndView_T) {
        this.element = layer.createWindow(0, 0, WIDTH, HEIGHT);
        this.element.hidden = true;
        this.element.dataset.window = "clan-invite";
        this.placeOnScreen(layer.root.clientWidth, layer.root.clientHeight);
    }

    public placeOnScreen(width: number, height: number) { this.layer.place(this.element, Math.trunc((width - WIDTH) / 2), height - HEIGHT - BOTTOM); }
    public setVisible(isVisible: boolean) { this.element.hidden = !isVisible; }

    public show() {
        const layer = this.layer, strings = layer.getManager().strings.sysStrings, label = strings[1427], units = this.getUnits();
        const combo = new NCComboBox(layer, this.element, 63, 38, 128, 19);

        this.element.replaceChildren(combo.element);
        this.element.prepend(layer.tile(this.element, 0, 0, WIDTH, HEIGHT, 0, 0, WIDTH, HEIGHT, TEX_BACK));
        layer.text(this.element, label, NWindowStyle.DEFAULT_COLOR, undefined, Math.trunc((WIDTH - layer.measureText(label)) / 2), 13);
        combo.setItems(units.map(unit => unit.name));
        combo.setSelected(0);
        layer.button(this.element, 53, 70, 76, 23, SKIN_SLOTS.button, SKIN_SLOTS.buttonDown, null, strings[1337], () => { this.setVisible(false); this.onInvite(units[combo.getSelected()].pledgeType); });
        layer.button(this.element, 133, 70, 76, 23, SKIN_SLOTS.button, SKIN_SLOTS.buttonDown, null, strings[1342], () => this.setVisible(false));
        this.setVisible(true);
        layer.activate(this.element);
    }

    protected getUnits(): PledgeUnit_T[] { // a member of a guard or an order invites only to it, to what is below it and to the academy
        const own = this.clan.getOwnUnit();

        return this.clan.getUnits().filter(({ pledgeType }) => own === MAIN_CLAN || pledgeType === ACADEMY || String(pledgeType).length >= String(own).length);
    }
}

export default NCInviteClanWnd;
