import NCStatusWnd from "./nc-status-wnd";
import type NDomLayer from "./ndom";
import type { NDomButton_T, NDomCheckBox_T } from "./ndom";
import type { TooltipInfo_T } from "./nc-tooltip";
import { PartyLootType_T, type PartyMember_T, type AbnormalStatus_T } from "../network/game-packets";
import SysString_T, { CLASS_NAME_OFFSET } from "./sys-string";
import NWindowStyle from "./nwindow-style";
import { getClassIcon } from "./nc-list-ctrl";
import { FontType_T } from "./nwindow-canvas";
import { SKIN_SLOTS } from "./skin-textures";

const TEX_FRAME = "L2UI_CH3.FrameCtrl.smallbar";
const TEX_BACK = "L2UI_CH3.SmallWnd.SmallWindow_back";
const TEX_BUFF_BUTTON = "L2UI_CH3.PartyWnd.party_buffbutton";
const TEX_OPTION_BUTTON = "L2UI_CH3.PartyWnd.party_optionbutton";
const TEX_OPTION_BACK = "L2UI_CH3.PartyWnd.Partywindow_option_back";
const TEX_SMALL_BACK = "L2UI_CH3.PartyWnd.SmallWindow_party_compact_back";
const TEX_LEADER = "L2UI_CH3.PartyWnd.party_leadericon";
const TEX_DEBUFF = "L2UI_CH3.PlayerStatusWnd.debuff";
const arrBars = ["cpBar", "HpBar", "MpBar"].map(name => `L2UI_CH3.SmallWnd.${name}`);
const arrBarBacks = ["CpBar_back", "HpBar_back", "MpBar_back"].map(name => `L2UI_CH3.SmallWnd.${name}`);
const arrLootNames = [SysString_T.FindersKeepers, SysString_T.Random, SysString_T.RandomIncludingSpoil, SysString_T.ByTurn, SysString_T.ByTurnIncludingSpoil];
const MEMBER_HEIGHT = 46;
const SMALL_WIDTH = 59, SMALL_HEIGHT = 26; // PartyWndCompact
const MAX_MEMBERS = 8;
const EFFECT_COLUMNS = 12; // PartyWnd.uc NSTATUSICON_MAXCOL
const SMALL_OPTION = "option:SmallPartyWnd";

enum PartyEffects_T { None = 0, Buffs = 1, Debuffs = 2 } // PartyWnd.uc m_CurBf

function fitCentered(layer: NDomLayer, text: string, width: number) { // NCItemTooltip mode 0 0x1004cb30: trailing characters give way to "..", exhausted index leaves "."
    const full = layer.measureText(text), overflow = Math.trunc(full - width);

    if (overflow <= 0) return text;

    const dots = layer.measureText("..");
    let length = text.length - 1;

    while (length >= 0 && full - dots - layer.measureText(text.slice(0, length)) <= overflow) length--;

    return length < 0 ? "." : `${text.slice(0, length)}..`;
}

class NCPartyStatusWnd { // NCPartyStatusWnd: OnCreate 0x10114d80, paint 0x10115080, layout 0x1010dc00.
    public readonly element: HTMLDivElement;
    protected readonly arrBack: HTMLDivElement[];
    protected readonly arrBarBacks: HTMLDivElement[];
    protected readonly arrBarFills: HTMLDivElement[];
    protected readonly name: HTMLDivElement;
    protected readonly leader: HTMLDivElement;
    protected readonly leaderTooltip: TooltipInfo_T = { title: "", lines: [], description: "" };
    protected readonly classIcon: HTMLDivElement;
    protected readonly classTooltip: TooltipInfo_T = { title: "", lines: [], description: "" };
    protected readonly nameTooltip: TooltipInfo_T = { title: "", lines: [], description: "" };
    protected readonly effects: HTMLDivElement;
    public member: PartyMember_T = null;
    public leaderId = 0;
    public lootType = PartyLootType_T.ITEM_LOOTER;
    public arrEffects: AbnormalStatus_T[] = [];
    protected width = 160;

    public onAction: (objectId: number, shift: boolean, ctrl: boolean) => void = null;
    public onAssist: (objectId: number) => void = null;

    public constructor(protected readonly layer: NDomLayer, parent: HTMLElement) {
        this.element = layer.createWindow(12, 0, this.width, MEMBER_HEIGHT, parent);
        this.element.hidden = true;
        this.arrBack = [1, 2, 3].map(index => layer.tile(this.element, 0, 0, 0, 0, 0, 0, 16, MEMBER_HEIGHT, `${TEX_BACK}${index === 3 ? "3_ex" : index}`));
        this.arrBarBacks = arrBarBacks.map(texture => layer.tile(this.element, 4, 0, 0, 6, 0, 0, 8, 6, texture));
        this.arrBarFills = arrBars.map(texture => layer.tile(this.element, 4, 0, 0, 5, 0, 0, 8, 6, texture));
        this.name = layer.text(this.element, "", NWindowStyle.DEFAULT_COLOR, undefined, 0, 8);
        this.name.style.pointerEvents = "none";
        this.leader = layer.tile(this.element, 0, 8, 11, 11, 0, 0, 11, 11, TEX_LEADER);
        this.leader.hidden = true;
        layer.tooltip(this.element, this.leader, this.leaderTooltip, 0);
        this.classIcon = layer.tile(this.element, 4, 8, 11, 11, 0, 0, 11, 11, getClassIcon(0));
        layer.tooltip(this.element, this.classIcon, this.classTooltip, 0);
        layer.tooltip(this.element, this.element, () => this.classIcon.matches(":hover") ? "" : this.nameTooltip, 0);
        this.effects = layer.createWindow(0, 0, 0, 0, this.element);
        this.effects.style.pointerEvents = "none";
        this.element.addEventListener("mousedown", event => {
            if (event.button !== 0 || !this.member || event.detail > 1) return;
            if (layer.toUI(event.clientX) - layer.toUI(this.element.getBoundingClientRect().left) >= this.width - 10) return; // 0x1010daa0 leaves the last 10 px to the size control

            if (this.onAction) this.onAction(this.member.objectId, event.shiftKey, event.ctrlKey);
        });
        this.element.addEventListener("mouseup", event => { // PartyWnd.uc OnRButtonUp: select the member's own target
            if (event.button === 2 && this.member && this.onAssist) this.onAssist(this.member.objectId);
        });
    }

    public isEmpty() { return !this.member || !this.member.name; }

    public setMember(member: PartyMember_T, leaderId: number, lootType: PartyLootType_T) {
        this.member = member;
        this.leaderId = leaderId;
        this.lootType = lootType;
    }

    public reset() {
        this.member = null;
        this.arrEffects = [];
        this.element.hidden = true;
    }

    public setWidth(width: number) { this.width = width; }

    protected getSkill(effect: AbnormalStatus_T) { return this.layer.getManager().strings.skillInfos[`${effect.id}:${effect.level}`]; }

    public getIcon(effect: AbnormalStatus_T) {
        const skill = this.getSkill(effect);

        return skill && skill.icon;
    }

    public update(y: number, effects: PartyEffects_T, isSmall: boolean) {
        const layer = this.layer, manager = layer.getManager(), width = this.width, member = this.member, height = isSmall ? SMALL_HEIGHT : MEMBER_HEIGHT;
        const back = isSmall ? TEX_SMALL_BACK : TEX_BACK, backHeight = isSmall ? 32 : MEMBER_HEIGHT, endWidth = isSmall ? 16 : 19;

        this.element.hidden = false;
        layer.place(this.element, 12, y, width, height);
        layer.placeTile(this.arrBack[0], 0, 0, 16, height, 0, 0, 16, isSmall ? height : backHeight, `${back}1`);
        layer.placeTile(this.arrBack[1], 16, 0, width - 32, height, 0, 0, 16, isSmall ? height : backHeight, `${back}2`);
        layer.placeTile(this.arrBack[2], width - 16, 0, endWidth, height, 0, 0, endWidth, isSmall ? height : backHeight, `${back}${isSmall ? "3" : "3_ex"}`);

        const values = [[member.curCp, member.maxCp], [member.curHp, member.maxHp], [member.curMp, member.maxMp]];
        const barX = isSmall ? 21 : 4, barY = isSmall ? 6 : 21, barStep = isSmall ? 5 : 7, barWidth = isSmall ? 34 : width - 10;

        for (let i = 0; i < 3; i++) {
            const [current, maximum] = values[i], fill = maximum ? Math.trunc(barWidth * Math.min(current, maximum) / maximum) : 0, rowY = barY + i * barStep;

            layer.placeTile(this.arrBarBacks[i], barX, rowY, barWidth, isSmall ? 5 : 6, 0, 0, 8, 6, arrBarBacks[i]);
            layer.placeTile(this.arrBarFills[i], barX, rowY, fill, 5, 0, 0, 8, 6, arrBars[i]);
        }

        const text = fitCentered(layer, member.name, width - 34), className = manager.getSysString((member.classId < 88 ? SysString_T.HumanFighter : CLASS_NAME_OFFSET) + member.classId);

        this.name.hidden = isSmall;
        layer.renderText(this.name, text, NWindowStyle.DEFAULT_COLOR);
        layer.place(this.name, Math.trunc(width * 0.5 - Math.trunc(layer.measureText(text) / 2)), 8);

        layer.placeTile(this.classIcon, isSmall ? 6 : 4, isSmall ? 7 : 8, 11, 11, 0, 0, 11, 11, getClassIcon(member.classId));
        this.classTooltip.title = `${className} Lv ${member.level}`;
        this.nameTooltip.title = !isSmall ? "" : member.objectId === this.leaderId ? `${member.name}(${manager.getSysString(SysString_T.PartyLeader)})` : member.name;

        this.leader.hidden = isSmall || member.objectId !== this.leaderId;
        if (!this.leader.hidden) layer.place(this.leader, Math.trunc(width * 0.5 - Math.trunc(layer.measureText(text) / 2) - 18), 8);
        this.leaderTooltip.title = this.lootType >= 0 && this.lootType < arrLootNames.length ? `${manager.getSysString(SysString_T.LootDist)} : ${manager.getSysString(arrLootNames[this.lootType])}` : "";

        this.effects.replaceChildren();
        if (effects === PartyEffects_T.None) return;

        const shown = this.arrEffects.filter(effect => !!this.getSkill(effect)?.isDebuff === (effects === PartyEffects_T.Debuffs));

        shown.forEach((effect, i) => {
            const icon = this.getIcon(effect), x = width + (isSmall ? 1 : -3) + 16 * (i % EFFECT_COLUMNS), iconY = (isSmall ? 3 : 5) + 16 * Math.trunc(i / EFFECT_COLUMNS);

            if (icon && layer.hasTexture(icon)) layer.tile(this.effects, x, iconY, 16, 16, 0, 0, 32, 32, icon);
            if (effects === PartyEffects_T.Debuffs) layer.tile(this.effects, x, iconY, 16, 16, 0, 0, 26, 26, TEX_DEBUFF);
        });
    }
}

export class NCPartyWnd extends NCStatusWnd { // NCPartyWnd: NCConsole 0x10060fdc SetWindowRect(0, 152, 172, 46); OnCreate 0x10117530, relayout 0x10110820.
    public static getTextures(): string[] { return [...NCStatusWnd.getTextures(), `${TEX_BACK}1`, `${TEX_BACK}2`, `${TEX_BACK}3_ex`, TEX_BUFF_BUTTON, `${TEX_BUFF_BUTTON}_down`, TEX_OPTION_BUTTON, `${TEX_OPTION_BUTTON}_down`, TEX_OPTION_BACK, `${TEX_SMALL_BACK}1`, `${TEX_SMALL_BACK}2`, `${TEX_SMALL_BACK}3`, SKIN_SLOTS.button, SKIN_SLOTS.buttonDown, SKIN_SLOTS.checkBox, SKIN_SLOTS.checkBoxChecked, TEX_LEADER, TEX_DEBUFF, ...arrBars, ...arrBarBacks]; }

    protected readonly button: NDomButton_T;
    protected readonly arrMembers: NCPartyStatusWnd[];
    protected readonly optionButton: NDomButton_T;
    protected readonly optionWnd: HTMLDivElement;
    protected readonly smallCheck: NDomCheckBox_T;
    protected effects = PartyEffects_T.None;
    protected isSmall = localStorage.getItem(SMALL_OPTION) === "1";

    public onAction: (objectId: number, shift: boolean, ctrl: boolean) => void = null;
    public onAssist: (objectId: number) => void = null;

    public constructor(layer: NDomLayer) {
        super(layer, "PartyWnd", 0, 152, MEMBER_HEIGHT, 18);

        const manager = layer.getManager();

        this.name.hidden = true;
        this.arrMembers = Array.from({ length: MAX_MEMBERS }, () => {
            const member = new NCPartyStatusWnd(layer, this.element);

            member.onAction = (objectId, shift, ctrl) => { if (this.onAction) this.onAction(objectId, shift, ctrl); };
            member.onAssist = objectId => { if (this.onAssist) this.onAssist(objectId); };

            return member;
        });
        this.button = layer.button(this.element, 1, 7, 11, 13, TEX_BUFF_BUTTON, `${TEX_BUFF_BUTTON}_down`, null, null, () => this.nextEffects()); // PartyWnd.uc OnBuffButton
        layer.tooltip(this.element, this.button, () => manager.getSysString([SysString_T.ViewBuffs, SysString_T.ViewDebuffs, SysString_T.DisableBuffDebuff][this.effects]), 0);
        this.optionButton = layer.button(this.element, 1, 20, 11, 13, TEX_OPTION_BUTTON, `${TEX_OPTION_BUTTON}_down`, null, null, () => { this.smallCheck.setChecked(this.isSmall); this.optionWnd.hidden = !this.optionWnd.hidden; });
        layer.tooltip(this.element, this.optionButton, manager.getSysString(SysString_T.PartyWindowOptions), 0);
        this.optionWnd = layer.createWindow(0, 5, 256, 131, this.element); // PartyWndOption
        this.optionWnd.hidden = true;
        layer.tile(this.optionWnd, 0, 0, 256, 131, 0, 0, 256, 131, TEX_OPTION_BACK);
        layer.text(this.optionWnd, manager.getSysString(SysString_T.PartyWindowOptions), NWindowStyle.DEFAULT_COLOR, FontType_T.SMALL, 26, 17);
        this.smallCheck = layer.checkbox(this.optionWnd, 28, 55, 200, 25, manager.getSysString(SysString_T.SmallPartyWindow));
        layer.button(this.optionWnd, 90, 98, 76, 23, SKIN_SLOTS.button, SKIN_SLOTS.buttonDown, null, manager.getSysString(SysString_T.OK), () => {
            this.isSmall = this.smallCheck.getChecked();
            localStorage.setItem(SMALL_OPTION, this.isSmall ? "1" : "0");
            this.optionWnd.hidden = true;
            this.update();
        });
        this.button.addEventListener("mousedown", event => { if (event.detail > 1) event.stopImmediatePropagation(); }, true);
        this.createSizeCtrl();
        this.update();
    }

    public placeOnScreen() { this.restoreWidth(); }

    public getCount() { return this.arrMembers.filter(member => !member.isEmpty()).length; }

    public addMember(member: PartyMember_T, leaderId: number, lootType: PartyLootType_T) { // 0x10115630
        const slot = this.arrMembers.find(entry => !entry.isEmpty() && entry.member.objectId === member.objectId) || this.arrMembers.find(entry => entry.isEmpty());

        this.setVisible(true);
        if (!slot) return;

        slot.setMember(member, leaderId, lootType);
        void this.loadIcons(slot);
        this.update();
    }

    public updateMember(member: PartyMember_T) { // 0x101107c0
        const slot = this.arrMembers.find(entry => !entry.isEmpty() && entry.member.objectId === member.objectId);

        if (slot) slot.setMember(member, slot.leaderId, slot.lootType);
        if (!this.getCount()) this.setVisible(false);
        this.update();
    }

    public deleteMember(name: string) { // 0x101156a0: later members shift up one slot, their effect lists move with them
        const index = this.arrMembers.findIndex(entry => !entry.isEmpty() && entry.member.name === name);

        if (index < 0) return;

        for (let i = index; i < MAX_MEMBERS - 1; i++) {
            const next = this.arrMembers[i + 1];

            if (next.isEmpty()) { this.arrMembers[i].reset(); continue; }

            this.arrMembers[i].setMember(next.member, next.leaderId, next.lootType);
            this.arrMembers[i].arrEffects = next.arrEffects;
            next.reset();
        }
        this.arrMembers[MAX_MEMBERS - 1].reset();

        if (!this.getCount()) this.setVisible(false);
        this.update();
    }

    public deleteAll() { // 0x101158c0
        for (const member of this.arrMembers) member.reset();

        this.update();
        this.setVisible(false);
    }

    public setEffects(objectId: number, effects: AbnormalStatus_T[]) { // 0x10115980 clears, 0x10115920 appends
        const slot = this.arrMembers.find(entry => !entry.isEmpty() && entry.member.objectId === objectId);

        if (!slot) return;

        slot.arrEffects = effects;
        void this.loadIcons(slot);
    }

    protected async loadIcons(slot: NCPartyStatusWnd) {
        await this.layer.loadTextures([...new Set(slot.arrEffects.map(effect => slot.getIcon(effect)).filter(Boolean))]);
        this.update();
    }

    public nextEffects() { // PartyWnd.uc OnBuffButton
        this.effects = (this.effects + 1) % 3;
        this.update();
    }

    protected update() {
        const layer = this.layer, isSmall = this.isSmall, width = isSmall ? 12 + SMALL_WIDTH : this.width, count = this.getCount(), rowHeight = isSmall ? SMALL_HEIGHT : MEMBER_HEIGHT, height = rowHeight * count;

        this.height = height;
        this.element.style.width = `${width}px`;
        this.element.style.height = `${height}px`;

        for (const frame of this.arrFrame) frame.hidden = count <= 0;
        if (count > 0) {
            layer.placeTile(this.arrFrame[0], 0, 0, 12, 8, 0, 0, 12, 8, `${TEX_FRAME}1`);
            layer.placeTile(this.arrFrame[1], 0, 8, 12, height - 16, 0, 0, 12, 8, `${TEX_FRAME}2`);
            layer.placeTile(this.arrFrame[2], 0, height - 8, 12, 8, 0, 0, 12, 8, `${TEX_FRAME}3`);
        }
        layer.place(this.button, 1, isSmall ? 0 : 7);
        layer.place(this.optionButton, 1, isSmall ? 13 : 20);
        layer.place(this.optionWnd, width + 5, 5);
        layer.place(this.grip, 0, isSmall ? 26 : 33, 12, Math.max(0, height - (isSmall ? 26 : 33)));
        if (this.sizeCtrl) { this.sizeCtrl.hidden = isSmall; layer.place(this.sizeCtrl, width - 10, 0, 10, height); }

        let y = 0;

        for (const member of this.arrMembers) {
            member.setWidth(width - 12);
            if (member.isEmpty()) { member.element.hidden = true; continue; }

            member.update(y, this.effects, isSmall);
            y += rowHeight;
        }
    }
}

export default NCPartyWnd;
