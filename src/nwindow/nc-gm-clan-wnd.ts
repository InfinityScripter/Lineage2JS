import NCClanWnd from "./nc-clan-wnd";
import NCFrameCtrl from "./nc-frame-ctrl";
import type NDomLayer from "./ndom";
import { GMCommand_T, type ClanInfo_T, type GMViewPledgeInfo_T, type UserInfo_T } from "../network/game-packets";
import type { GameStrings_T } from "../assets/decode-worker/decode-protocol";

class NCGMClanPage extends NCClanWnd { // the page only shows the clan, all its buttons are off
    public constructor(layer: NDomLayer, parent: HTMLElement) {
        super(layer, parent);
        layer.place(this.element, 0, 20, 256, 335);
        this.element.dataset.window = "gm-clan-page";
    }

    public setClan(clan: ClanInfo_T) {
        const previous = this.clan;

        super.setClan({ ...clan, name: clan.name || (previous ? previous.name : ""), leaderName: clan.leaderName || (previous ? previous.leaderName : "") });
    }

    protected refresh() {
        super.refresh();
        this.buttons.forEach((button, action) => { button.hidden = action === "ownTitle"; button.setEnabled(false); button.setAttribute("aria-disabled", "true"); });
    }
}

export class NCGMClanWnd {
    public static getTextures() { return [...NCFrameCtrl.getTextures(), ...NCClanWnd.getTextures()]; }
    public readonly element: HTMLDivElement;
    public readonly clanWnd: NCGMClanPage;
    public onRequest: (targetName: string, kind: GMCommand_T) => void = null;

    public constructor(protected readonly layer: NDomLayer, parent: HTMLElement = layer.root) {
        this.element = layer.createWindow(layer.root.clientWidth - 209, 100, 256, 355, parent);
        this.element.hidden = true;
        this.element.dataset.window = "gm-clan";
        NCFrameCtrl.createDOM(layer, this.element, 256, "", false, () => this.setVisible(false));
        this.clanWnd = new NCGMClanPage(layer, this.element);
    }

    public placeOnScreen(width: number, _height: number) { this.layer.place(this.element, width - 209, 100); }
    public isVisible() { return !this.element.hidden; }
    public setVisible(visible: boolean) {
        this.element.hidden = !visible;
        this.clanWnd.setVisible(visible);
    }
    public setStatus(status: UserInfo_T) { this.clanWnd.setStatus(status); }
    public setStrings(strings: GameStrings_T) { this.clanWnd.setStrings(strings); }
    public setInfo(info: GMViewPledgeInfo_T) {
        this.clanWnd.setClan(info.clan);
        this.clanWnd.clearMembers();
        info.members.forEach(member => this.clanWnd.addMember(member));
    }
    public toggle(targetName: string) {
        if (this.isVisible()) { this.setVisible(false); return; }

        if (this.onRequest) this.onRequest(targetName, GMCommand_T.Pledge);
        this.setVisible(true);
        this.layer.activate(this.element);
        this.element.focus();
    }
}

export default NCGMClanWnd;
