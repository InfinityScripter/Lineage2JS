import type NDomLayer from "./ndom";
import type { NDomButton_T } from "./ndom";
import type { CommandChannelInfo_T, CommandChannelMember_T, CommandChannelParty_T } from "../network/game-packets";
import NCFrameCtrl from "./nc-frame-ctrl";
import NCListCtrl from "./nc-list-ctrl";
import { SKIN_SLOTS } from "./skin-textures";

const TEX_PATH = "L2UI_CH3.PartyCommandWnd.";
const WIDTH = 226;
const ROW = 18;
const LABEL_COLOR = 0xffbbbbbb;
const VALUE_COLOR = 0xffb09b79;

export class NCUnionDetailWnd { // UnionDetailWnd.uc: members of one party of the command channel
    public static getTextures() { return [`${TEX_PATH}herochat2_back`, SKIN_SLOTS.smallButton, SKIN_SLOTS.smallButtonDown, ...NCListCtrl.getTextures()]; }
    public readonly element: HTMLDivElement;
    public party: CommandChannelParty_T = null;
    public onMember: (objectId: number) => void = null;
    protected readonly header: HTMLDivElement;
    protected readonly list: NCListCtrl;

    public constructor(protected readonly layer: NDomLayer) {
        const { sysStrings } = layer.getManager().strings;

        this.element = layer.createWindow(400, 400, WIDTH, 251);
        this.element.hidden = true;
        layer.tile(this.element, 0, 0, WIDTH, 251, 0, 0, WIDTH, 251, `${TEX_PATH}herochat2_back`);
        this.header = NCFrameCtrl.createGrip(layer, this.element, 0, 0, WIDTH, 36); // no title bar in the original
        this.list = new NCListCtrl(layer, this.element, 7, 36, 212, 183, [{ width: 165, label: 409, numeric: false }, { width: 47, label: 391, numeric: false, isClass: true }], ROW, 9);
        this.list.onDoubleClick = row => { if (this.onMember) this.onMember(row.id as number); };
        layer.button(this.element, 81, 225, 65, 20, SKIN_SLOTS.smallButton, SKIN_SLOTS.smallButtonDown, null, sysStrings[1364], () => this.setVisible(false));
    }

    public placeOnScreen(_width: number, _height: number) { }
    public isVisible() { return !this.element.hidden; }
    public setVisible(isVisible: boolean) {
        this.element.hidden = !isVisible;
        if (!isVisible) this.list.hide();
    }

    public setParty(party: CommandChannelParty_T) {
        this.party = party;
        this.list.clear();
        this.header.replaceChildren();
        if (!party) return;

        this.layer.text(this.header, this.layer.getManager().strings.sysStrings[408], LABEL_COLOR, undefined, 15, 17);
        this.layer.text(this.header, party.leaderName, VALUE_COLOR, undefined, 69, 17);
    }

    public setMembers(members: CommandChannelMember_T[]) { this.list.setRows(members.map(({ objectId, name, classId }) => ({ id: objectId, classId, cells: [name, String(classId)] })), true); }
}

export class NCUnionWnd { // UnionWnd.uc: parties of the command channel. The channel chat goes to the chat window in Interlude
    public static getTextures() { return [`${TEX_PATH}herochat1_back`, SKIN_SLOTS.smallButton, SKIN_SLOTS.smallButtonDown, ...NCFrameCtrl.getTextures(), ...NCListCtrl.getTextures()]; }
    public readonly element: HTMLDivElement;
    public readonly detail: NCUnionDetailWnd;
    public ownName = "";
    public onUpdate: () => void = null;
    public onLeave: () => void = null;
    public onOust: (name: string) => void = null;
    public onParty: (leaderId: number) => void = null;
    protected readonly header: HTMLDivElement;
    protected readonly list: NCListCtrl;
    protected readonly banButton: NDomButton_T;
    protected readonly leaveButton: NDomButton_T;
    protected info: CommandChannelInfo_T = null;
    protected isInChannel = false;

    public constructor(protected readonly layer: NDomLayer) {
        const { sysStrings } = layer.getManager().strings;
        const button = (x: number, y: number, label: number, onClick: () => void) => layer.button(this.element, x, y, 65, 20, SKIN_SLOTS.smallButton, SKIN_SLOTS.smallButtonDown, null, sysStrings[label], onClick);

        this.detail = new NCUnionDetailWnd(layer);
        this.element = layer.createWindow(200, 200, WIDTH, 271);
        this.element.hidden = true;
        layer.tile(this.element, 0, 20, WIDTH, 251, 0, 0, WIDTH, 251, `${TEX_PATH}herochat1_back`);
        NCFrameCtrl.createDOM(layer, this.element, WIDTH, sysStrings[1494], false, () => this.setVisible(false));
        this.header = layer.createWindow(0, 20, WIDTH, 72, this.element);
        this.list = new NCListCtrl(layer, this.element, 7, 92, 212, 147, [{ width: 165, label: 408, numeric: false }, { width: 47, label: 1036, numeric: true }], ROW, 7);
        this.list.onDoubleClick = () => this.requestParty(true);
        button(155, 70, 1039, () => { if (this.onUpdate) this.onUpdate(); });
        this.banButton = button(10, 244, 681, () => {
            const party = this.getSelected();

            if (party && this.onOust) this.onOust(party.leaderName);
        });
        this.leaveButton = button(81, 244, 1268, () => { if (this.onLeave) this.onLeave(); });
        button(152, 244, 200, () => {
            if (this.detail.isVisible()) this.detail.setVisible(false);
            else this.requestParty(true);
        });
        this.paintHeader();
    }

    public placeOnScreen(_width: number, _height: number) { }
    public isVisible() { return !this.element.hidden; }
    public getIsInChannel() { return this.isInChannel; }
    public setVisible(isVisible: boolean) {
        this.element.hidden = !isVisible;
        this.detail.setVisible(false);
        if (!isVisible) this.list.hide();
    }

    public open() {
        this.isInChannel = true;
        this.setVisible(true);
        this.layer.activate(this.element);
        this.banButton.setEnabled(false);
        this.leaveButton.setEnabled(false);
        if (this.onUpdate) this.onUpdate();
    }

    public closeChannel() {
        this.isInChannel = false;
        this.info = null;
        this.list.clear();
        this.paintHeader();
        this.detail.setParty(null);
        this.setVisible(false);
    }

    public setInfo(info: CommandChannelInfo_T) {
        const searchedId = this.detail.isVisible() ? this.detail.party?.leaderId : null;

        this.info = info;
        this.paintParties();
        this.banButton.setEnabled(info.leaderName === this.ownName);
        this.leaveButton.setEnabled(info.parties.some(({ leaderName }) => leaderName === this.ownName));
        if (!searchedId) return;

        this.list.selectRow(info.parties.findIndex(({ leaderId }) => leaderId === searchedId));
        if (this.getSelected()) this.requestParty(false);
        else this.detail.setVisible(false);
    }

    public setMembers(members: CommandChannelMember_T[]) {
        const party = this.info?.parties.find(({ leaderId }) => leaderId === this.detail.party?.leaderId);

        this.detail.setMembers(members);
        if (!party) return;

        const selected = this.list.getRows().indexOf(this.list.getSelectedRow());

        this.info.memberCount += members.length - party.memberCount;
        party.memberCount = members.length;
        this.paintParties();
        this.list.selectRow(selected);
    }

    protected getSelected() { return this.info?.parties.find(({ leaderId }) => leaderId === this.list.getSelectedRow()?.id); }

    protected requestParty(isShown: boolean) {
        const party = this.getSelected();

        if (!party) return;

        this.detail.setParty(party);
        if (isShown) this.detail.setVisible(true);
        if (this.onParty) this.onParty(party.leaderId);
    }

    protected paintParties() {
        this.list.setRows(this.info.parties.map(({ leaderId, leaderName, memberCount }) => ({ id: leaderId, cells: [leaderName, String(memberCount)] })), true);
        this.paintHeader();
    }

    protected paintHeader() {
        const { sysStrings } = this.layer.getManager().strings;

        this.header.replaceChildren();
        this.layer.text(this.header, sysStrings[1265], LABEL_COLOR, undefined, 14, 14);
        this.layer.text(this.header, sysStrings[1382], LABEL_COLOR, undefined, 14, 29);
        this.layer.text(this.header, sysStrings[this.info?.isLeaderLoot ? 1384 : 1383], VALUE_COLOR, undefined, 110, 29);
        if (!this.info) return;

        this.layer.text(this.header, this.info.leaderName, VALUE_COLOR, undefined, 110, 14);
        this.layer.text(this.header, `${this.info.parties.length}${sysStrings[440]} / ${this.info.memberCount}${sysStrings[1013]}`, LABEL_COLOR, undefined, 15, 55);
    }
}

export default NCUnionWnd;
