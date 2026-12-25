import NCFrameCtrl from "./nc-frame-ctrl";
import NCListCtrl from "./nc-list-ctrl";
import NDomLayer, { NDOM_EDIT_TEXTURES, type NDomButton_T, type NDomEdit_T } from "./ndom";
import type { PartyWaitingList_T } from "../network/game-packets";
import { SKIN_SLOTS } from "./skin-textures";
import SysString_T from "./sys-string";
import NWindowStyle from "./nwindow-style";

const TEX_BACK = "L2UI_CH3.PartyMatchWnd.PartyMatch4_Back";
const TEX_BUTTON = SKIN_SLOTS.smallButton;
const TEX_BUTTON_DOWN = SKIN_SLOTS.smallButtonDown;
const MAX_LEVEL = 80;

export function getLevelRange(level: number, dash = " ~ ") { // PartyMatchWndCommon.uc GetAmbiguousLevelString
    if (level < 10) return `1${dash}9`;

    const start = Math.min(70, Math.trunc(level / 10) * 10);

    return `${start}${dash}${start === 70 ? MAX_LEVEL : start + 9}`;
}

/** Players who wait for a party, PartyMatchOutWaitListWnd of the Interlude client. */
export class NCPartyWaitWnd {
    public static getTextures() { return [TEX_BACK, TEX_BUTTON, TEX_BUTTON_DOWN, ...NCFrameCtrl.getTextures(), ...NCListCtrl.getTextures(), ...NDOM_EDIT_TEXTURES]; }
    public readonly element: HTMLDivElement;
    public readonly table: NCListCtrl;
    public onRequest: (page: number, minLevel: number, maxLevel: number) => void = null;
    public onWhisper: (name: string) => void = null;
    public onInvite: (name: string, level: number) => void = null;
    protected readonly minimum: NDomEdit_T;
    protected readonly maximum: NDomEdit_T;
    protected readonly pages: HTMLDivElement;
    protected readonly previous: NDomButton_T;
    protected readonly next: NDomButton_T;
    protected readonly invite: NDomButton_T;
    protected players: PartyWaitingList_T["players"] = [];
    protected page = 1;

    public constructor(protected readonly layer: NDomLayer) {
        const manager = layer.getManager();
        const button = (x: number, y: number, label: SysString_T, onClick: () => void) => layer.button(this.element, x, y, 66, 21, TEX_BUTTON, TEX_BUTTON_DOWN, null, manager.getSysString(label), onClick);
        const label = (id: SysString_T, right: number, y: number) => {
            const text = manager.getSysString(id);

            layer.text(this.element, text, NWindowStyle.DEFAULT_COLOR, undefined, right - layer.measureText(text), y);
        };

        this.element = layer.createWindow(550, 76, 246, 486);
        this.element.hidden = true;
        layer.tile(this.element, 0, 20, 246, 466, 0, 0, 246, 466, TEX_BACK);
        NCFrameCtrl.createDOM(layer, this.element, 246, manager.getSysString(SysString_T.PartyWaitingList), true, () => this.setVisible(false));
        label(SysString_T.Min, 91, 51);
        label(SysString_T.Max, 151, 51);
        this.minimum = layer.edit(this.element, 95, 48, 26, 17, false, 0, true);
        this.maximum = layer.edit(this.element, 155, 48, 26, 17, false, 0, true);
        this.setLevels(1, MAX_LEVEL);
        layer.button(this.element, 188, 45, 47, 21, TEX_BUTTON, TEX_BUTTON_DOWN, null, manager.getSysString(SysString_T.Search), () => this.request(1));
        this.table = new NCListCtrl(layer, this.element, 7, 78, 232, 272, [{ width: 125, label: SysString_T.CharacterName, numeric: false }, { width: 41, label: SysString_T.ClassAbbreviation, numeric: true, isClass: true }, { width: 66, label: SysString_T.MemberLevel, numeric: true }]);
        this.table.onDoubleClick = row => { if (this.onWhisper) this.onWhisper(row.cells[0]); };
        this.previous = button(20, 358, SysString_T.PreviousPage, () => this.request(this.page - 1));
        this.pages = layer.createWindow(90, 361, 66, 15, this.element);
        this.next = button(160, 358, SysString_T.NextPage, () => this.request(this.page + 1));
        button(20, 382, SysString_T.WhisperTo, () => this.withSelected(this.onWhisper));
        this.invite = button(90, 382, SysString_T.InviteToRoom, () => this.withSelected(name => { if (this.onInvite) this.onInvite(name, this.players.find(player => player.name === name).level); }));
        button(160, 382, SysString_T.ListUpdate, () => this.request(this.page));
        button(90, 427, SysString_T.CloseWindow, () => this.setVisible(false));
    }

    public placeOnScreen(_width: number, _height: number) {}
    public isVisible() { return !this.element.hidden; }
    public setVisible(visible: boolean) {
        this.element.hidden = !visible;
        if (!visible) this.table.hide();
    }
    public setLevels(minLevel: number, maxLevel: number) {
        this.minimum.setValue(String(minLevel));
        this.maximum.setValue(String(maxLevel));
    }
    public open(canInvite: boolean) {
        this.invite.setEnabled(canInvite);
        this.request(1);
        this.setVisible(true);
        this.layer.activate(this.element);
    }
    public show(list: PartyWaitingList_T) {
        const pages = Math.trunc(list.total / 64) + 1, text = `${this.page}/${pages}`;

        this.players = list.players;
        this.table.setRows(list.players.map(player => ({ id: player.name, classId: player.classId, cells: [player.name, String(player.classId), getLevelRange(player.level, "~")] })), true);
        this.pages.replaceChildren();
        this.layer.text(this.pages, text, NWindowStyle.DEFAULT_COLOR, undefined, Math.trunc((66 - this.layer.measureText(text)) / 2), 2);
        this.previous.setEnabled(this.page > 1);
        this.next.setEnabled(this.page < pages);
    }
    protected request(page: number) {
        this.page = page;
        if (this.onRequest) this.onRequest(page, Math.trunc(Number(this.minimum.getValue())) || 1, Math.trunc(Number(this.maximum.getValue())) || MAX_LEVEL);
    }
    protected withSelected(action: (name: string) => void) {
        const row = this.table.getSelectedRow();

        if (row && action) action(row.cells[0]);
    }
}

export default NCPartyWaitWnd;
