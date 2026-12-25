import type { default as NDomLayer, NDomButton_T } from "./ndom";
import NCListCtrl, { getClassIcon, type ListColumn_T, type ListRow_T } from "./nc-list-ctrl";
import NCComboBox from "./nc-combo-box";
import { ClanRelation_T, type ClanInfo_T, type ClanMember_T, type PledgeUnit_T, type UserInfo_T } from "../network/game-packets";
import type { GameStrings_T } from "../assets/decode-worker/decode-protocol";
import { SKIN_SLOTS } from "./skin-textures";
import SysString_T from "./sys-string";
import NWindowStyle from "./nwindow-style";

const TEX_PATH = "L2UI_CH3.BloodHoodWnd.";
const ROW = 19;
const NAME_COLOR = 0xffaaaaaa;
export const CLAN_LABEL_COLOR = 0xffbbbbbb;
export const CLAN_VALUE_COLOR = 0xffaf9878;
const SPONSOR_COLOR = 0xffebcd00;
const CAPTAIN_COLOR = 0xffb09979;

export const MAIN_CLAN = 0;
export const ACADEMY = -1;
export enum ClanRight_T { Invite = 1, Title = 2, Grade = 4, War = 5, Dismiss = 6, Crest = 7, Master = 8 } // bits of ClanAccess in the Interlude server
export const CLAN_UNITS: { type: number, label: number }[] = [ // GetClanTypeFromIndex, GetClanTypeNameFromIndex in ClanWnd.uc
    { type: MAIN_CLAN, label: 1399 }, { type: 100, label: 1400 }, { type: 200, label: 1401 }, { type: 1001, label: 1402 }, { type: 1002, label: 1403 }, { type: 2001, label: 1404 }, { type: 2002, label: 1405 }, { type: ACADEMY, label: 1452 }
];

export type ClanAction_T = "memberInfo" | "ownTitle" | "memberRights" | "community" | "clanInfo" | "penalty" | "leave" | "warInfo" | "declareWar" | "endWar" | "invite" | "editRights" | "editCrest";
const arrButtons: { action: ClanAction_T, label: number, x: number, y: number }[] = [ // ClanWnd in interface.xdat
    { action: "memberInfo", label: 1322, x: 10, y: 230 }, { action: "ownTitle", label: 331, x: 10, y: 230 }, { action: "memberRights", label: 1323, x: 90, y: 230 }, { action: "community", label: 387, x: 170, y: 230 },
    { action: "clanInfo", label: 201, x: 10, y: 253 }, { action: "penalty", label: 1207, x: 90, y: 253 }, { action: "leave", label: 337, x: 170, y: 253 },
    { action: "warInfo", label: 1324, x: 10, y: 280 }, { action: "declareWar", label: 1205, x: 90, y: 280 }, { action: "endWar", label: 1206, x: 170, y: 280 },
    { action: "invite", label: 330, x: 10, y: 303 }, { action: "editRights", label: 1325, x: 90, y: 303 }, { action: "editCrest", label: 1326, x: 170, y: 303 }
];
const arrColumns: ListColumn_T[] = [{ width: 127, label: 50, numeric: false }, { width: 30, label: 537, numeric: true }, { width: 30, label: 391, numeric: false, isClass: true }, { width: 50, label: 346, numeric: false }];

export type ClanRow_T = ListRow_T & { member: ClanMember_T, color: number, isCaptain: boolean };

class ClanMemberList extends NCListCtrl {
    protected paintCell(cell: HTMLElement, row: ClanRow_T, cellIndex: number, column: ListColumn_T) {
        if (!row.member) { if (cellIndex === 0) this.layer.text(cell, row.cells[0], row.color, undefined, 5, 1); return; }

        if (cellIndex === 0) this.layer.text(cell, row.cells[0], row.color, undefined, 5, 1);
        else if (cellIndex === 1) this.layer.text(cell, row.cells[1], row.color === NWindowStyle.WHITE_COLOR ? row.color : NAME_COLOR, undefined, 8, 1);
        else if (cellIndex === 2) this.layer.tile(cell, Math.trunc(column.width / 2) - 5, 1, 11, 11, 0, 0, 11, 11, getClassIcon(row.classId));
        else this.layer.tile(cell, Math.trunc(column.width / 2) - 16, 1, 31, 11, 0, 0, 31, 11, `${TEX_PATH}${row.member.isOnline ? "BloodHood_Logon" : "BloodHood_Logoff"}`);
    }
}

export class NCClanWnd { // ClanWnd.uc
    public static getTextures() { return [...["BloodHood_Back", "BloodHood_Logon", "BloodHood_Logoff"].map(name => `${TEX_PATH}${name}`), SKIN_SLOTS.button, SKIN_SLOTS.buttonDown, ...NCListCtrl.getTextures(), ...NCComboBox.getTextures()]; }
    public readonly element: HTMLDivElement;
    public readonly units = new Map<number, PledgeUnit_T>();
    public onAction: (action: ClanAction_T, selected: ClanRow_T) => void = null;
    public onSelection: (selected: ClanRow_T, isDouble: boolean) => void = null;
    public onChange: () => void = null;
    public onHide: () => void = null;
    public status: UserInfo_T = null;
    public clan: ClanInfo_T = null;
    public shownUnit = MAIN_CLAN;
    protected readonly header: HTMLDivElement;
    protected readonly list: ClanMemberList;
    protected readonly unitBox: NCComboBox;
    protected readonly buttons = new Map<ClanAction_T, NDomButton_T>();
    protected strings: GameStrings_T;
    protected members: ClanMember_T[] = [];
    protected selectedName = "";

    public constructor(protected readonly layer: NDomLayer, parent: HTMLElement) {
        this.strings = layer.getManager().strings;
        this.element = layer.createWindow(0, 66, 256, 335, parent);
        this.element.hidden = true;
        this.element.dataset.window = "clan";
        layer.tile(this.element, 0, 0, 256, 335, 0, 0, 256, 335, `${TEX_PATH}BloodHood_Back`);
        this.header = layer.createWindow(0, 0, 256, 82, this.element);
        this.list = new ClanMemberList(layer, this.element, 10, 82, 237, 137, arrColumns, ROW, 6);
        this.list.onSelection = row => {
            this.selectedName = row ? row.id as string : null;
            if (this.onSelection && row) this.onSelection(row as ClanRow_T, false);
        };
        this.list.onDoubleClick = row => { if (this.onSelection) this.onSelection(row as ClanRow_T, true); };
        this.unitBox = new NCComboBox(layer, this.element, 10, 61, 188, 19);
        this.unitBox.onChange = index => this.showUnit(this.getUnits()[index].pledgeType);
        arrButtons.forEach(({ action, label, x, y }) => {
            const button = layer.button(this.element, x, y, 76, 23, SKIN_SLOTS.button, SKIN_SLOTS.buttonDown, null, this.strings.sysStrings[label], () => { if (this.onAction) this.onAction(action, this.getSelected()); });

            button.dataset.clanAction = action;
            this.buttons.set(action, button);
        });
        this.refresh();
    }

    public setStrings(strings: GameStrings_T) {
        this.strings = strings;
        this.list.setStrings(strings);
        arrButtons.forEach(({ action, label }) => this.buttons.get(action).setLabel(strings.sysStrings[label]));
        this.refresh();
    }

    public getSelected() { return this.list.getSelectedRow() as ClanRow_T; }
    public getMembers(pledgeType: number) { return this.members.filter(member => member.pledgeType === pledgeType); }
    public getUnits() { return CLAN_UNITS.map(({ type }) => this.units.get(type)).filter(unit => unit); }
    public getUnitLabel(pledgeType: number) { return this.strings.sysStrings[CLAN_UNITS.find(({ type }) => type === pledgeType).label]; }
    public getOwnUnit() { return this.members.find(member => this.status && member.name === this.status.name)?.pledgeType ?? MAIN_CLAN; }
    public getLevel() { return this.clan ? this.clan.level : 0; }
    public isLeader() { return !!this.status && !!(this.status.clanRelation & ClanRelation_T.PledgeMaster); }
    public isTitled() { return !!this.status && (this.status.isNoble || this.status.isHero); }
    public hasRight(right: ClanRight_T) { return !!this.status && !!(this.status.pledgePrivileges[right >> 3] & 1 << (right & 7)); }

    public setStatus(status: UserInfo_T) {
        if (this.status && this.status.clanId !== status.clanId) { this.shownUnit = MAIN_CLAN; if (this.onHide) this.onHide(); }
        this.status = status;
        this.changed();
    }

    public setClan(clan: ClanInfo_T) {
        this.clan = clan;
        if (clan && clan.name) this.units.set(MAIN_CLAN, { pledgeType: MAIN_CLAN, name: clan.name, leaderName: clan.leaderName });
        this.changed();
    }

    public setUnit(unit: PledgeUnit_T) { this.units.set(unit.pledgeType, unit); this.changed(); }

    public setVisible(isVisible: boolean) {
        this.element.hidden = !isVisible;
        this.unitBox.setOpen(false);
        if (!isVisible) {
            this.list.hide();
            if (this.onHide) this.onHide();
            return;
        }

        this.selectedName = this.status?.name;
        this.shownUnit = this.getOwnUnit();
        this.showUnit(this.shownUnit);
    }

    public clearMembers(pledgeType: number = null) { // without a unit the whole clan is forgotten: the server sends it anew after every change of ranks, so the shown unit and row stay
        this.members = pledgeType === null ? [] : this.members.filter(member => member.pledgeType !== pledgeType);
        if (pledgeType === null) this.units.clear();
        this.changed();
    }

    public addMember(member: ClanMember_T) {
        const index = this.members.findIndex(({ name }) => name === member.name);

        if (index < 0) this.members.push(member);
        else this.members[index] = member;
        this.changed();
    }

    public updateMember(member: ClanMember_T) { if (this.members.some(({ name }) => name === member.name)) this.addMember(member); }
    public deleteMember(name: string) { this.members = this.members.filter(member => member.name !== name); this.changed(); }

    protected changed() {
        this.refresh();
        if (this.onChange) this.onChange();
    }

    protected refresh() {
        const units = this.getUnits(), sysStrings = this.strings.sysStrings, status = this.status;

        this.unitBox.setItems(units.map(unit => `${this.getUnitLabel(unit.pledgeType)} - ${unit.name}`));
        this.showUnit(this.shownUnit);

        const level = this.getLevel(), hasClan = !!this.clan, isLeader = this.isLeader(), canFight = level > 2 && (isLeader || this.hasRight(ClanRight_T.War)); // resetBtnShowHide
        const enabled: Record<ClanAction_T, boolean> = {
            memberInfo: hasClan, ownTitle: true, memberRights: hasClan, community: hasClan && level > 1, clanInfo: hasClan, penalty: true, leave: hasClan && !isLeader,
            warInfo: level > 2, declareWar: canFight, endWar: canFight, invite: hasClan && (isLeader || this.hasRight(ClanRight_T.Invite)), editRights: hasClan && isLeader, editCrest: level > 2 && (isLeader || this.hasRight(ClanRight_T.Crest))
        };

        this.buttons.forEach((button, action) => { button.setEnabled(enabled[action]); button.setAttribute("aria-disabled", String(!enabled[action])); });
        const isOwnTitle = !!status && status.clanId === 0 && this.isTitled(); // NoblessMenuValidate

        this.buttons.get("ownTitle").hidden = !isOwnTitle;
        this.buttons.get("memberInfo").hidden = isOwnTitle;
        this.paintHeader(sysStrings);
    }

    protected showUnit(pledgeType: number) { // AddToList: an order or a guard begins with its captain, who stays a member of the main clan
        const unit = this.units.get(pledgeType), captain = unit && pledgeType > 0 ? this.members.find(member => member.name === unit.leaderName) : null;
        const rows = this.getMembers(pledgeType).map(member => this.createRow(member, this.status && member.name === this.status.name ? NWindowStyle.WHITE_COLOR : member.hasSponsor ? SPONSOR_COLOR : NAME_COLOR));

        if (captain) rows.unshift({ ...this.createRow(captain, CAPTAIN_COLOR), isCaptain: true });
        else if (unit && pledgeType > 0) rows.unshift({ id: "", cells: [this.strings.sysStrings[1445], "", "", ""], member: null, color: CAPTAIN_COLOR, isCaptain: true });

        const isSameUnit = this.shownUnit === pledgeType;

        if (!isSameUnit) this.selectedName = null;
        this.shownUnit = pledgeType;
        this.list.setRows(rows, !isSameUnit);
        this.list.selectRow(rows.findIndex(row => row.id === this.selectedName));
        this.unitBox.setSelected(this.getUnits().indexOf(unit));
        this.paintHeader(this.strings.sysStrings);
    }

    protected createRow(member: ClanMember_T, color: number): ClanRow_T { return { id: member.name, cells: [member.name, String(member.level), String(member.classId), member.isOnline ? "1" : "2"], classId: Math.max(0, member.classId), member, color, isCaptain: false }; }

    protected paintHeader(strings: string[] | Record<number, string>) {
        const layer = this.layer, clan = this.clan, parent = this.header;
        const text = (value: string, x: number, y: number, color = CLAN_VALUE_COLOR) => layer.text(parent, value, color, undefined, x, y);

        parent.replaceChildren();
        text(strings[1321], 15, 9, CLAN_LABEL_COLOR);
        text(strings[SysString_T.ClanLeader], 15, 24, CLAN_LABEL_COLOR);
        text(strings[SysString_T.Base], 15, 39, CLAN_LABEL_COLOR);
        text(strings[SysString_T.Level], 195, 24, CLAN_LABEL_COLOR);
        text(clan ? this.strings.residences[clan.hasHideout || clan.hasCastle] || strings[SysString_T.None] : strings[SysString_T.None], 56, 39);
        text(String(this.getLevel()), 215, 24);
        if (clan) {
            text(clan.name, 56, 9);
            text(clan.leaderName, 56, 24);
            text(strings[clan.dissolving === 3 ? SysString_T.Dispersing : clan.isAtWar ? SysString_T.InWar : SysString_T.AtPeace], 195, 9);
        }

        const rows = (this.list.getRows() as ClanRow_T[]), count = `(${rows.filter(row => row.member?.isOnline).length}/${rows.length})`;

        text(count, 223 - Math.trunc(layer.measureText(count) / 2), 65, 0xffafafaf);
    }
}

export default NCClanWnd;
