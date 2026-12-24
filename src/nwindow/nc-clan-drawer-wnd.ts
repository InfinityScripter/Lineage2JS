import type NDomLayer from "./ndom";
import type NetworkCommunity from "../network/network-community";
import type { ClanWndView_T } from "./skin";
import type { PledgeMemberInfo_T, PledgeRank_T, PledgeSkill_T, PledgeWarList_T, PartyLootType_T } from "../network/game-packets";
import NCListCtrl, { type ListColumn_T, type ListRow_T } from "./nc-list-ctrl";
import NCComboBox from "./nc-combo-box";
import NCTooltip from "./nc-tooltip";
import { ACADEMY, CLAN_LABEL_COLOR, CLAN_VALUE_COLOR, ClanRight_T, MAIN_CLAN } from "./nc-clan-wnd";
import { drawCrest } from "./nc-siege-info-wnd";
import { SystemMessage_T } from "./system-message";
import { SKIN_SLOTS } from "./skin-textures";
import SysString_T from "./sys-string";
import NWindowStyle from "./nwindow-style";

const TEX_PATH = "L2UI_CH3.BloodHoodWnd.";
const WIDTH = 256, HEIGHT = 381;
const CAPTION_COLOR = 0xffe6cc5b;
const RECALL_DELAY = 400; // ms: the server handles packets in parallel, an answer asked at once still has the old title or rank
const arrChecks = ["L2UI.Control.CheckBox", "L2UI.ActionWnd.CheckBox_checked", "L2UI.Control.CheckBox_unable", "L2UI.ActionWnd.CheckBox_checked_unable"];
const arrControls = [ // ClanAuthEditWnd in interface.xdat: system string, x, y, bit of the rights mask
    [1377, 16, 41, -1], [330, 30, 59, 1], [1344, 30, 79, 2], [1346, 30, 99, 3], [1348, 30, 119, 4], [1210, 30, 139, 5], [338, 150, 59, 6], [1326, 150, 79, 7], [1347, 150, 99, 8], [1349, 150, 119, 9],
    [1351, 16, 165, -1], [1352, 30, 185, 10], [1354, 30, 205, 11], [1356, 30, 225, 12], [1353, 150, 185, 13], [1355, 150, 205, 14],
    [1357, 16, 252, -1], [1352, 30, 269, 15], [1358, 30, 289, 16], [1360, 30, 309, 17], [1354, 30, 329, 18], [1353, 150, 269, 19], [1359, 150, 289, 20], [1361, 150, 309, 21], [1355, 150, 329, 22]
];
const arrGroups = [[0, 1, 2, 3, 4, 5, 6, 7, 8, 9], [10, 11, 12, 13, 14, 15], [16, 17, 18, 19, 20, 21, 22, 23, 24]];
const arrAcademyRights = [3, 11, 12, 17, 20]; // disableAcademyAuth leaves these to rank 9
const RANK_LABEL = 1405; // GetStringByGradeID: ranks 1..9 are the strings 1406..1414
const ACADEMY_RANK = 9;
const arrUnitRanks: Record<string, number> = { [MAIN_CLAN]: 6, 100: 7, 200: 7, 1001: 8, 1002: 8, 2001: 8, 2002: 8, [ACADEMY]: ACADEMY_RANK }; // getCurrentGradebyClanType
const arrUnitIcons: [number, number, number, string, number][] = [ // ClanInfoWnd: unit, x, y, picture, title of its captain
    [MAIN_CLAN, 37, 103, "bloodhood_icon01", 342], [ACADEMY, 87, 126, "bloodhood_icon02", 0], [100, 37, 151, "bloodhood_icon03", 1438], [200, 137, 151, "bloodhood_icon03", 1438],
    [1001, 37, 199, "bloodhood_icon04", 1433], [1002, 87, 199, "bloodhood_icon04", 1433], [2001, 137, 199, "bloodhood_icon04", 1433], [2002, 187, 199, "bloodhood_icon04", 1433]
];
const arrRankColumns: ListColumn_T[] = [{ width: 163, label: 1328, numeric: false }, { width: 50, label: 1363, numeric: true }];
const arrWarColumns: ListColumn_T[] = [{ width: 145, label: 1210, numeric: false }, { width: 90, label: 1365, numeric: false }];
const arrPupilColumns: ListColumn_T[] = [{ width: 147, label: 50, numeric: false }, { width: 32, label: 88, numeric: true }, { width: 51, label: 391, numeric: false, isClass: true }];
const arrBacks = { memberInfo: "BloodHoodsub1_Back", memberRights: "BloodHoodsub2_Back", editRights: "BloodHoodsub2_Back", clanInfo: "BloodHoodsub3_Back", warInfo: "BloodHoodsub4_Back", ownTitle: "BloodHoodsub4_Back", editCrest: "BloodHoodsub5_Back", ranks: "BloodHoodsub7_Back" };

export type ClanDrawerState_T = keyof typeof arrBacks;
type MemberPanel_T = "title" | "rank" | "unit" | "pupil";
type ClanRequests_T = Pick<NetworkCommunity, "giveNickName" | "inviteToParty" | "requestMemberPledgePower" | "requestPledgeApprentice" | "requestPledgeMemberInfo" | "requestPledgeMove" | "requestPledgePower" | "requestPledgeRanks" | "requestPledgeWarList" | "setMemberPledgeGrade" | "setPledgePower" | "startPledgeWar" | "stopPledgeWar">;

export class NCClanDrawerWnd { // ClanDrawerWnd.uc: one drawer beside the clan window, its page depends on the pressed button
    public static getTextures() { return [...[...new Set(Object.values(arrBacks)), "bloodhood_icon01", "bloodhood_icon02", "bloodhood_icon03", "bloodhood_icon04", "bloodhoodsub6_tab1", "bloodhoodsub6_tab2"].map(name => `${TEX_PATH}${name}`), ...arrChecks, SKIN_SLOTS.button, SKIN_SLOTS.buttonDown, ...NCListCtrl.getTextures(), ...NCComboBox.getTextures()]; }
    public readonly element: HTMLDivElement;
    public requests: ClanRequests_T = null;
    public onCrest: (action: "setCrest" | "deleteCrest" | "setInsignia" | "deleteInsignia") => void = null;
    public onDismiss: (name: string) => void = null;
    public getPartyLoot: () => PartyLootType_T = null;
    public getCrest: () => CanvasImageSource = null;
    protected state: ClanDrawerState_T = null;
    protected memberInfo: PledgeMemberInfo_T = null;
    protected isCaptainRow = false;
    protected memberPanel: MemberPanel_T = null;
    protected memberRights: { name: string, grade: number, power: Uint8Array } = null;
    protected ranks: PledgeRank_T[] = [];
    protected editedRank = 0;
    protected editedPower: Uint8Array = new Uint8Array(32);
    protected wars: PledgeWarList_T = { tab: 0, page: 0, clans: [] };
    protected readonly skills = new Map<number, number>();
    protected readonly lists: NCListCtrl[] = [];

    public constructor(protected readonly layer: NDomLayer, protected readonly clan: ClanWndView_T, protected readonly owner: HTMLElement) {
        this.element = layer.createWindow(WIDTH + 2, 0, WIDTH, HEIGHT, owner);
        this.element.hidden = true;
        this.element.dataset.window = "clan-drawer";
        clan.onHide = () => this.hide();
        clan.onChange = () => { if (this.state === "clanInfo" && clan.clan) this.paint(); };
        clan.onSelection = (row, isDouble) => {
            if (!row.member) return;
            if (isDouble && this.state !== "memberInfo") this.open("memberInfo");
            else if (this.state === "memberInfo" || this.state === "memberRights") this.requestMember();
        };
    }

    public hide() {
        this.lists.forEach(list => list.hide());
        this.lists.length = 0;
        this.element.replaceChildren();
        this.element.hidden = true;
        this.state = null;
    }

    public toggle(state: ClanDrawerState_T) { // the button that opened a page closes it too
        const opened = this.state === "editRights" ? "ranks" : this.state;

        if (opened === state) this.hide();
        else if (this.clan.getSelected()?.member || state !== "memberInfo" && state !== "memberRights") this.open(state);
    }

    public setSkills(skills: PledgeSkill_T[]) {
        this.skills.clear();
        skills.forEach(({ id, level }) => this.skills.set(id, level));
        if (this.state === "clanInfo") this.paint();
    }

    public addSkill({ id, level }: PledgeSkill_T) { this.skills.set(id, level); if (this.state === "clanInfo") this.paint(); }
    public setRanks(ranks: PledgeRank_T[]) { this.ranks = ranks; if (this.state === "ranks") this.paint(); }
    public setRankPower(power: Uint8Array) { this.editedPower = power; if (this.state === "editRights") this.paint(); }
    public setMemberPower(name: string, grade: number, power: Uint8Array) { this.memberRights = { name, grade, power }; if (this.state === "memberRights") this.paint(); }
    public setWars(wars: PledgeWarList_T) { this.wars = wars; if (this.state === "warInfo") this.paint(); }
    public setMemberInfo(info: PledgeMemberInfo_T) {
        this.memberInfo = info;
        this.isCaptainRow = !!this.clan.getSelected()?.isCaptain;
        if (this.state === "memberInfo") this.paint();
    }

    public updateCrest() { if (this.state === "editCrest") this.paint(); }

    protected open(state: ClanDrawerState_T) {
        this.state = state;
        this.memberPanel = null;
        if (state === "memberInfo" || state === "memberRights") { this.memberInfo = this.memberRights = null; this.requestMember(); }
        else if (state === "ranks") this.requests.requestPledgeRanks();
        else if (state === "warInfo") this.requestWars(0, 0);
        const right = this.owner.offsetLeft + WIDTH * 2 + 2;

        this.layer.place(this.element, right <= this.layer.root.clientWidth ? WIDTH + 2 : -WIDTH - 2, 0);
        this.element.hidden = false;
        this.paint();
    }

    protected requestMember() {
        const member = this.clan.getSelected()?.member;

        this.memberPanel = null;
        if (!member) return;
        if (this.state === "memberInfo") this.requests.requestPledgeMemberInfo(member.pledgeType, member.name);
        else this.requests.requestMemberPledgePower(member.name);
    }

    protected recallMember() { window.setTimeout(() => { if (this.state === "memberInfo") this.requestMember(); }, RECALL_DELAY); }

    protected requestWars(page: number, tab: number) {
        this.wars = { tab, page, clans: [] };
        this.requests.requestPledgeWarList(page, tab);
    }

    protected paint() {
        this.lists.forEach(list => list.hide());
        this.lists.length = 0;
        this.element.replaceChildren();
        this.layer.tile(this.element, 0, 0, WIDTH, HEIGHT, 0, 0, WIDTH, HEIGHT, `${TEX_PATH}${arrBacks[this.state]}`);
        switch (this.state) {
            case "memberInfo": this.paintMemberInfo(); break;
            case "memberRights": this.paintMemberRights(); break;
            case "clanInfo": this.paintClanInfo(); break;
            case "ranks": this.paintRanks(); break;
            case "editRights": this.paintRankRights(); break;
            case "editCrest": this.paintCrest(); break;
            case "warInfo": this.paintWars(); break;
            case "ownTitle": this.paintTitlePanel(this.panel(8, 10), this.clan.status.name, () => this.hide()); this.close(90, 353); break;
        }
    }

    protected string(id: number) { return this.layer.getManager().getSysString(id); }
    protected rankName(grade: number) { return this.string(RANK_LABEL + grade); }
    protected panel(x: number, y: number) { return this.layer.createWindow(x, y, 241, 173, this.element); }
    protected text(parent: HTMLElement, value: string, x: number, y: number, color = CLAN_LABEL_COLOR) { return this.layer.text(parent, value, color, undefined, x, y); }
    protected close(x: number, y: number) { this.button(this.element, SysString_T.CloseWindow, x, y, () => this.hide()); }
    protected button(parent: HTMLElement, label: number, x: number, y: number, onPress: () => void, isEnabled = true) {
        const button = this.layer.button(parent, x, y, 76, 23, SKIN_SLOTS.button, SKIN_SLOTS.buttonDown, null, this.string(label), onPress);

        button.setEnabled(isEnabled);
        button.setAttribute("aria-disabled", String(!isEnabled));
        button.dataset.label = String(label);
        return button;
    }

    protected list(parent: HTMLElement, x: number, y: number, width: number, height: number, columns: ListColumn_T[], visibleRows: number, rows: ListRow_T[]) {
        const list = new NCListCtrl(this.layer, parent, x, y, width, height, columns, 19, visibleRows);

        list.setRows(rows, true);
        this.lists.push(list);
        return list;
    }

    protected combo(parent: HTMLElement, x: number, y: number, items: string[]) {
        const combo = new NCComboBox(this.layer, parent, x, y, 131, 19);

        combo.setItems(items);
        combo.setSelected(0);
        return combo;
    }

    protected paintMemberInfo() {
        const info = this.memberInfo, parent = this.element;

        this.close(90, 353);
        if (!info) return;

        const isLeaderRow = this.clan.clan.leaderName === info.name, enabled = this.getMemberActions(info, isLeaderRow);
        const toggle = (panel: MemberPanel_T) => () => { this.memberPanel = panel; this.paint(); };

        this.text(parent, info.name, 15, 15, 0xfff0f0f0);
        this.text(parent, this.string(1327), 16, 35);
        this.text(parent, this.string(1328), 16, 50);
        this.text(parent, this.string(1450), 16, 65);
        this.text(parent, this.string(info.pledgeType === ACADEMY ? 1332 : 1431), 16, 118);
        this.text(parent, info.title, 60, 35, CLAN_VALUE_COLOR);
        this.text(parent, isLeaderRow && this.clan.shownUnit === MAIN_CLAN ? this.string(SysString_T.ClanLeader) : this.rankName(info.grade), 60, 50, CLAN_VALUE_COLOR);
        this.text(parent, `${this.clan.getUnitLabel(info.pledgeType)} - ${info.unitName}`, 60, 65, CLAN_VALUE_COLOR);
        this.text(parent, info.sponsorName || this.string(SysString_T.None), 76, 118, CLAN_VALUE_COLOR);
        this.button(parent, 396, 170, 12, () => this.requests.inviteToParty(info.name, this.getPartyLoot()));
        this.button(parent, 1467, 170, 34, toggle("unit"), enabled.unit);
        this.button(parent, 1330, 12, 84, toggle("title"), enabled.title);
        this.button(parent, 1331, 92, 84, toggle("rank"), enabled.rank);
        this.button(parent, 338, 171, 84, () => { this.hide(); this.onDismiss(info.name); }, enabled.dismiss);
        this.button(parent, 1333, 51, 138, toggle("pupil"), enabled.pupil);
        this.button(parent, 1334, 132, 138, () => { this.requests.requestPledgeApprentice(false, info.name, info.sponsorName); this.recallMember(); }, enabled.dismissPupil);
        if (!this.memberPanel) return;

        const panel = this.panel(8, 172), close = () => { this.memberPanel = null; this.paint(); };

        if (this.memberPanel === "title") this.paintTitlePanel(panel, info.name, () => { close(); this.recallMember(); });
        else if (this.memberPanel === "rank") this.paintRankPanel(panel, info, close);
        else if (this.memberPanel === "unit") this.paintUnitPanel(panel, info, close);
        else this.paintPupilPanel(panel, info, close);
    }

    protected getMemberActions(info: PledgeMemberInfo_T, isLeaderRow: boolean) { // CheckandCompareMyNameandDisableThings
        const clan = this.clan, isAcademy = info.pledgeType === ACADEMY, hasPupil = info.sponsorName !== "";
        const enabled = { title: clan.getLevel() > 2, rank: clan.getLevel() > 0, dismiss: true, unit: true, pupil: !hasPupil, dismissPupil: hasPupil && !this.isCaptainRow };

        if (!clan.isLeader()) {
            const own = clan.getOwnUnit(), shown = clan.shownUnit, isMaster = clan.hasRight(ClanRight_T.Master);
            const isSubordinate = shown >= own || own > 1 && shown !== MAIN_CLAN && [1, 100, 999, 1000, 1001].includes(own - shown);

            Object.assign(enabled, { title: clan.hasRight(ClanRight_T.Title) || clan.isTitled(), rank: clan.hasRight(ClanRight_T.Grade), dismiss: clan.hasRight(ClanRight_T.Dismiss), unit: false, pupil: isMaster && !hasPupil, dismissPupil: isMaster && hasPupil });
            if (!isSubordinate) Object.assign(enabled, { title: enabled.title && isAcademy, rank: false, dismiss: false, pupil: false, dismissPupil: false });
            if (this.isCaptainRow || isLeaderRow) Object.assign(enabled, { title: false, rank: false, dismiss: false, pupil: false, dismissPupil: false });
        }
        if (info.name === clan.status.name) enabled.rank = enabled.dismiss = enabled.unit = false;
        if (isAcademy) enabled.rank = enabled.pupil = enabled.dismissPupil = false;

        return enabled;
    }

    protected paintTitlePanel(panel: HTMLElement, name: string, onClose: () => void) {
        const edit = this.layer.edit(panel, 20, 52, 200, 16, false, 16);
        const apply = (title: string) => { this.requests.giveNickName(name, title); onClose(); };

        edit.input.setAttribute("aria-label", this.string(1335));
        this.text(panel, this.string(1335), 20, 20);
        this.text(panel, this.string(1336), 20, 35);
        this.text(panel, this.string(1441), 20, 135);
        this.button(panel, 1077, 40, 86, () => apply(edit.getValue()));
        this.button(panel, 1342, 120, 86, onClose);
        this.button(panel, 842, 145, 132, () => apply(""));
        edit.focus();
    }

    protected paintRankPanel(panel: HTMLElement, info: PledgeMemberInfo_T, close: () => void) {
        const combo = this.combo(panel, 55, 51, [...[1, 2, 3, 4, 5].map(grade => this.rankName(grade)), this.string(1451)]);

        combo.setSelected(Math.min(info.grade, 6) - 1);
        this.text(panel, this.string(1331), 23, 31, NWindowStyle.WHITE_COLOR);
        this.button(panel, 1077, 50, 96, () => {
            this.requests.setMemberPledgeGrade(info.name, combo.getSelected() < 5 ? combo.getSelected() + 1 : arrUnitRanks[info.pledgeType]);
            this.recallMember();
            close();
        });
        this.button(panel, 1342, 135, 96, close);
    }

    protected paintLines(parent: HTMLElement, id: SystemMessage_T) {
        parent.replaceChildren();
        this.layer.getManager().getSystemMessage(id).split(/\\n|\n/).forEach((line, index) => this.text(parent, line.trim(), 0, index * 14));
    }

    protected paintUnitPanel(panel: HTMLElement, info: PledgeMemberInfo_T, close: () => void) {
        const layer = this.layer, units = this.clan.getUnits().filter(unit => unit.pledgeType !== ACADEMY);
        const message = layer.createWindow(15, 27, 220, 30, panel);
        const change = this.button(panel, 1468, 50, 126, () => {
            this.requests.requestPledgeMove(info.name, units[unitBox.getSelected() - 1].pledgeType, memberBox.getSelected() > 0 ? names[memberBox.getSelected() - 1] : "");
            this.recallMember();
            close();
        }, false);
        const memberBox = this.combo(panel, 100, 85, [this.string(1466)]), unitBox = this.combo(panel, 100, 60, [this.string(1465), ...units.map(unit => unit.name)]);
        let names: string[] = [];

        this.paintLines(message, SystemMessage_T.SelectClanUnit);
        this.text(panel, this.string(1469), 10, 10, NWindowStyle.WHITE_COLOR);
        this.text(panel, this.string(1470), 15, 63);
        this.text(panel, this.string(1471), 15, 88);
        this.button(panel, 1342, 135, 126, close);
        unitBox.onChange = index => { // swapTargetSelect
            const unit = units[index - 1];

            names = unit ? this.clan.getMembers(unit.pledgeType).map(member => member.name).filter(name => name !== this.clan.clan.leaderName) : [];
            memberBox.setItems([this.string(1466), ...names]);
            memberBox.setSelected(0);
            this.paintLines(message, unit ? SystemMessage_T.SelectClanUnitMember : SystemMessage_T.SelectClanUnit);
            change.setEnabled(!!unit);
            change.setAttribute("aria-disabled", String(!unit));
        };
    }

    protected paintPupilPanel(panel: HTMLElement, info: PledgeMemberInfo_T, close: () => void) { // InitializeAcademyList
        const rows = this.clan.getMembers(ACADEMY).filter(member => !member.hasSponsor).map(member => ({ id: member.name, cells: [member.name, String(member.level), ""], classId: Math.max(0, member.classId) }));
        const list = this.list(panel, 4, 2, 232, 142, arrPupilColumns, 6, rows);

        this.button(panel, 1077, 83, 152, () => {
            const pupil = list.getSelectedRow();

            if (pupil) { this.requests.requestPledgeApprentice(true, info.name, pupil.id as string); this.recallMember(); }
            close();
        });
        this.button(panel, 1342, 161, 152, close);
    }

    protected paintRights(power: Uint8Array, isReadOnly: boolean, isAcademy = false) {
        const checked = arrControls.map(([, , , bit]) => bit >= 0 && !!(power[bit >> 3] & 1 << (bit & 7)));
        const isEnabled = (index: number) => !isReadOnly && (!isAcademy || arrAcademyRights.includes(index));
        const faces = arrControls.map(([label, x, y], index) => {
            const control = this.layer.createWindow(x, y, 120, 14, this.element);

            control.setAttribute("role", "checkbox");
            control.setAttribute("aria-label", this.string(label));
            control.setAttribute("aria-disabled", String(!isEnabled(index)));
            this.text(control, this.string(label), 16, 0, isEnabled(index) ? NWindowStyle.DEFAULT_COLOR : NWindowStyle.GRAY_COLOR);
            control.addEventListener("mousedown", event => {
                if (event.button !== 0 || !isEnabled(index)) return;

                checked[index] = !checked[index];
                arrGroups.find(group => group[0] === index)?.forEach(child => checked[child] = checked[index]);
                paint();
            });
            return { control, face: this.layer.tile(control, 0, 0, 12, 12, 0, 0, 12, 12, arrChecks[0]) };
        });
        const paint = () => {
            arrGroups.forEach(([head, ...children]) => { checked[head] = children.some(child => checked[child]); }); // count_all_check2
            faces.forEach(({ control, face }, index) => {
                this.layer.setTile(face, 12, 12, 0, 0, 12, 12, arrChecks[(isEnabled(index) ? 0 : 2) + (checked[index] ? 1 : 0)]);
                control.setAttribute("aria-checked", String(checked[index]));
            });
        };

        paint();
        return checked;
    }

    protected paintMemberRights() {
        const rights = this.memberRights, isLeader = !!rights && rights.name === this.clan.clan.leaderName;

        if (rights) this.text(this.element, `${rights.name} - ${isLeader ? this.string(SysString_T.ClanLeader) : this.rankName(rights.grade)}`, 15, 14, 0xffdcdcdc);
        this.paintRights(!rights ? new Uint8Array(32) : isLeader ? new Uint8Array(32).fill(0xff) : rights.power, true);
        this.close(90, 353);
    }

    protected paintRankRights() {
        this.text(this.element, `${this.rankName(this.editedRank)}- ${this.string(1376)}`, 15, 14, CAPTION_COLOR);
        const checked = this.paintRights(this.editedPower, false, this.editedRank === ACADEMY_RANK);

        this.button(this.element, 1077, 40, 353, () => {
            const power = new Uint8Array(32);

            arrControls.forEach(([, , , bit], index) => { if (bit >= 0 && checked[index]) power[bit >> 3] |= 1 << (bit & 7); });
            this.requests.setPledgePower(this.editedRank, power);
            this.open("ranks");
        });
        this.button(this.element, 1342, 150, 353, () => this.open("ranks"));
    }

    protected paintRanks() {
        const createRows = (first: number, last: number) => this.ranks.slice(first, last).map(rank => ({ id: rank.grade, cells: [this.rankName(rank.grade), String(rank.members)] }));
        const edit = (row: ListRow_T) => {
            if (!row) return;

            this.editedRank = row.id as number;
            this.editedPower = new Uint8Array(32);
            this.requests.requestPledgePower(this.editedRank);
            this.state = "editRights";
            this.paint();
        };

        this.text(this.element, this.string(1453), 22, 20);
        this.text(this.element, this.string(1451), 22, 200);
        for (const [y, height, buttonY, visibleRows, rows] of [[35, 114, 153, 5, createRows(0, 5)], [215, 95, 315, 4, createRows(5, 9)]] as [number, number, number, number, ListRow_T[]][]) {
            const list = this.list(this.element, 22, y, 213, height, arrRankColumns, visibleRows, rows);

            list.selectRow(0);
            list.onDoubleClick = edit;
            this.button(this.element, 1325, 160, buttonY, () => edit(list.getSelectedRow()));
        }
        this.close(92, 347);
    }

    protected paintClanInfo() { // InitializeClanInfoWnd
        const layer = this.layer, parent = this.element, clan = this.clan.clan;

        this.text(parent, clan.name, 15, 15, CAPTION_COLOR);
        this.text(parent, this.string(1372), 15, 37);
        this.text(parent, this.string(1373), 15, 55);
        this.text(parent, this.string(1371), 15, 82);
        this.text(parent, this.string(1370), 15, 248);
        this.text(parent, `${clan.reputation} ${this.string(1442)}`, 140, 37, clan.reputation > 0 ? 0xff7e9ef5 : clan.reputation < 0 ? 0xffc83250 : CLAN_VALUE_COLOR);
        this.text(parent, clan.rank > 0 && clan.rank <= 100 ? `${this.string(1375)} ${clan.rank}` : this.string(1374), 140, 55, CLAN_VALUE_COLOR);
        for (const [pledgeType, x, y, picture, captain] of arrUnitIcons) {
            const unit = this.clan.units.get(pledgeType);

            if (!unit) continue;
            const icon = layer.createWindow(x, y, 32, 32, parent);

            icon.dataset.clanUnit = String(pledgeType);
            layer.tile(icon, 0, 0, 32, 32, 0, 0, 32, 32, `${TEX_PATH}${picture}`);
            layer.tooltip(parent, icon, { title: unit.name, lines: captain ? [{ label: this.string(captain), value: unit.leaderName }] : [], description: "" });
        }
        this.close(90, 353);
        this.paintSkills(layer.createWindow(8, 268, 238, 69, parent));
    }

    protected async paintSkills(parent: HTMLElement) {
        const layer = this.layer, strings = layer.getManager().strings;
        const skills = [...this.skills].map(([id, level]) => ({ id, level, icon: strings.skillInfos[`${id}:${level}`]?.icon || strings.skillIcons[id] })).filter(skill => skill.icon);

        await layer.loadTextures(skills.map(skill => skill.icon));
        skills.forEach(({ id, level, icon }, index) => {
            const slot = layer.createWindow(3 + index % 6 * 37, Math.trunc(index / 6) * 35, 32, 32, parent);

            slot.dataset.clanSkill = `${id}:${level}`;
            layer.tile(slot, 0, 0, 32, 32, 0, 0, 32, 32, icon);
            layer.tooltip(this.element, slot, () => NCTooltip.skill(strings, id, level));
        });
    }

    protected paintCrest() {
        const parent = this.element, manager = this.layer.getManager();

        this.text(parent, this.string(1338), 15, 35, CAPTION_COLOR);
        this.text(parent, this.string(1340), 15, 143, CAPTION_COLOR);
        this.wrap(manager.getSystemMessage(SystemMessage_T.InvalidClanCrestFormat), 27, 56);
        this.wrap(manager.getSystemMessage(SystemMessage_T.InvalidClanInsigniaFormat), 27, 163);
        drawCrest(this.layer, parent, 190, 63, 16, this.getCrest()); // 160 in the layout, where it covers the end of the message
        this.button(parent, 332, 52, 96, () => this.onCrest("setCrest"));
        this.button(parent, 843, 132, 96, () => this.onCrest("deleteCrest"));
        this.button(parent, 1208, 52, 198, () => this.onCrest("setInsignia"));
        this.button(parent, 1209, 132, 198, () => this.onCrest("deleteInsignia"));
        this.button(parent, 1337, 91, 333, () => this.hide());
    }

    protected wrap(value: string, x: number, y: number) { // the original cuts after 23 characters, here the line ends between words
        const at = value.lastIndexOf(" ", 23);

        this.text(this.element, value.slice(0, at), x, y);
        this.text(this.element, value.slice(at + 1), x, y + 17);
    }

    protected paintWars() {
        const { tab, page, clans } = this.wars, states = [1429, 1430, 1367], requests = this.requests;

        states.slice(0, 2).forEach((label, index) => this.layer.tab(this.element, 10 + index * 94, 20, 94, 22, `${TEX_PATH}bloodhoodsub6_tab${index === tab ? 1 : 2}`, `${TEX_PATH}bloodhoodsub6_tab1`, this.string(label), null, () => { this.requestWars(0, index); this.paint(); }, 94));
        const list = this.list(this.element, 10, 40, 236, 270, arrWarColumns, 13, clans.map(({ name, state }) => ({ id: name, cells: [name, this.string(states[state])] })));
        const act = (request: (name: string) => void) => () => {
            const clan = list.getSelectedRow();

            if (!clan) return;
            request(clan.id as string);
            window.setTimeout(() => { if (this.state === "warInfo") this.requestWars(page, tab); }, RECALL_DELAY);
        };

        if (tab === 1) {
            this.button(this.element, 1367, 10, 320, act(name => requests.startPledgeWar(name)));
            this.button(this.element, 1368, 170, 320, () => this.requestWars(page + 1, tab));
        }
        this.button(this.element, 1206, 90, 320, act(name => requests.stopPledgeWar(name)));
        this.close(90, 353);
    }
}

export default NCClanDrawerWnd;
