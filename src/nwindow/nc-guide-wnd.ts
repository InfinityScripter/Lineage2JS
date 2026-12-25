import type { GuidePlace_T, WorldGuide_T } from "../assets/decode-worker/decode-protocol";
import type { BossRecord_T } from "../network/game-packets";
import NCComboBox from "./nc-combo-box";
import NCFrameCtrl from "./nc-frame-ctrl";
import NCListCtrl, { type ListColumn_T, type ListRow_T } from "./nc-list-ctrl";
import type { NDomButton_T, default as NDomLayer } from "./ndom";
import SysString_T from "./sys-string";
import NWindowStyle from "./nwindow-style";

const TEX_BACK = "L2UI_CH3.GuideWnd.guide_back", TEX_TAB = "L2UI_CH3.GuideWnd.guide_tab1", TEX_TAB_SELECTED = "L2UI_CH3.GuideWnd.guide_tab2";
const TEX_BUTTON = "L2UI_ch3.button.btn1_normal", TEX_BUTTON_DOWN = "L2UI_CH3.button.btn1_normalon";
const WIDTH = 456, HEIGHT = 396;
const BACK_COLUMNS = [[0, 12, 12], [100, 100, WIDTH - 26], [786, 14, 14]], BACK_ROWS = [[0, 336, 336], [336, 7, HEIGHT - 362], [343, 6, 6]]; // place, size and drawn size: the art is made for a window of 800x369
const QUESTS = 0, ZONES = 1, RAIDS = 2, AREAS = 3;
const TABS = [SysString_T.Quest, SysString_T.HuntingZone, SysString_T.Raid, SysString_T.RegionInfo];
const COLUMNS: [number, SysString_T, boolean?][][] = [
    [[164, SysString_T.QuestName], [99, SysString_T.Repeat], [119, SysString_T.ContactNPC], [62, SysString_T.QuestLevel, true]],
    [[166, SysString_T.HuntingZoneName], [100, SysString_T.HuntingZoneType], [109, SysString_T.AffiliatedTerritory], [69, SysString_T.QuestLevel, true]],
    [[194, SysString_T.RaidName], [84, SysString_T.ItemLevel], [114, SysString_T.AffiliatedTerritory], [52, SysString_T.Points, true]],
    [[174, SysString_T.RegionName], [154, SysString_T.PetitionType], [116, SysString_T.AffiliatedTerritory]]
];
const RAIDS_DELAY = 5000; // the original asks the server at most once in five seconds
const HIDDEN_RAIDS = [29066, 29067]; // Antharas has three entries, the list shows only the strongest one

/** Quests, hunting zones, raids and regions of the world, GuideWnd.uc of the Interlude client. */
export class NCGuideWnd {
    public static getTextures() { return [TEX_BACK, TEX_TAB, TEX_TAB_SELECTED, `?${TEX_TAB_SELECTED}_over`, TEX_BUTTON, TEX_BUTTON_DOWN, ...NCFrameCtrl.getTextures(), ...NCListCtrl.getTextures(), ...NCComboBox.getTextures()]; }
    public readonly element: HTMLDivElement;
    public getGuide: () => Promise<WorldGuide_T> = null;
    public onRaids: () => void = null;
    public onPlace: (place: { x: number, y: number, z: number }) => void = null;
    protected readonly tabs: NDomButton_T[];
    protected readonly lists: NCListCtrl[];
    protected readonly territory: NCComboBox;
    protected readonly search: HTMLDivElement;
    protected readonly ranking: HTMLDivElement;
    protected guide: WorldGuide_T = null;
    protected territories: WorldGuide_T["zones"] = [];
    protected record: BossRecord_T = null;
    protected selected = QUESTS;
    protected raidsTime = -Infinity;

    public constructor(protected readonly layer: NDomLayer) {
        const manager = layer.getManager();

        this.element = layer.createWindow(0, 0, WIDTH, HEIGHT);
        this.element.hidden = true;

        let y = 20;

        for (const [v, vh, height] of BACK_ROWS) {
            let x = 0;

            for (const [u, uw, width] of BACK_COLUMNS) {
                layer.tile(this.element, x, y, width, height, u, v, uw, vh, TEX_BACK);
                x += width;
            }
            y += height;
        }

        NCFrameCtrl.createDOM(layer, this.element, WIDTH, manager.getSysString(SysString_T.WorldInfo), false, () => this.setVisible(false));
        this.tabs = TABS.map((label, index) => layer.tab(this.element, 12 + index * 95, 28, 94, 23, TEX_TAB, TEX_TAB_SELECTED, manager.getSysString(label), null, () => this.select(index)));
        this.ranking = layer.createWindow(20, 59, 420, 15, this.element);
        this.search = layer.createWindow(20, 56, 220, 17, this.element);
        layer.text(this.search, manager.getSysString(SysString_T.SearchArea), NWindowStyle.DEFAULT_COLOR, undefined, 0, 3);
        this.lists = COLUMNS.map((columns, index) => {
            const list = new NCListCtrl(layer, this.element, 6, 82, 444, 266, columns.map(([width, label, numeric = false]): ListColumn_T => ({ width, label, numeric })), 19, 13);

            list.onSelection = row => { if (row) this.showPlace(index, Number(row.id)); };

            return list;
        });
        this.territory = new NCComboBox(layer, this.search, 65, 0, 128, 17);
        this.territory.onChange = () => this.render();
        layer.button(this.element, 190, 360, 76, 23, TEX_BUTTON, TEX_BUTTON_DOWN, null, manager.getSysString(SysString_T.CloseWindow), () => this.setVisible(false));
    }

    public placeOnScreen(width: number, height: number) { this.layer.place(this.element, Math.max(0, Math.trunc((width - WIDTH) / 2)), Math.max(0, Math.trunc((height - HEIGHT) / 2))); }
    public isVisible() { return !this.element.hidden; }
    public setVisible(visible: boolean) {
        this.element.hidden = !visible;
        if (!visible) return this.lists.forEach(list => list.hide());

        this.layer.activate(this.element);
        this.select(QUESTS);
        if (!this.guide) this.load().catch(error => console.error("[guide] cannot read the tables:", error));
    }
    public setRecord(record: BossRecord_T) {
        this.record = record;
        this.render();
    }

    protected async load() {
        const manager = this.layer.getManager();

        this.guide = await this.getGuide();
        this.territories = this.guide.zones.filter(zone => zone.type === 0);
        this.territory.setItems([manager.getSysString(SysString_T.AllChat), ...this.territories.map(zone => zone.name)]);
        this.territory.setSelected(0);
        this.lists.forEach(list => list.setStrings(manager.strings));
        this.render();
    }

    protected select(tab: number) {
        this.selected = tab;
        this.tabs.forEach((button, index) => button.setTextures(index === tab ? TEX_TAB_SELECTED : TEX_TAB, TEX_TAB_SELECTED));
        this.lists.forEach((list, index) => { list.element.hidden = index !== tab; });
        this.search.hidden = tab === RAIDS;
        this.ranking.hidden = tab !== RAIDS;
        this.territory.setSelected(0);
        if (tab === RAIDS && performance.now() - this.raidsTime > RAIDS_DELAY) {
            this.raidsTime = performance.now();
            this.onRaids();
        }
        this.render();
    }

    protected getQuests() { return this.layer.getManager().strings.quests.filter(quest => quest.tag !== 0 && quest.progressId === 1); }

    protected render() {
        if (!this.guide) return;

        const { strings } = this.layer.getManager(), text = strings.sysStrings;
        const getLevel = (min: number, max: number) => min > 0 ? max > 0 ? `${min}~${max}` : `${min} ${text[SysString_T.Abnormal]}` : text[SysString_T.NoLimitExists];
        const getTerritory = (id: number) => this.territories.find(zone => zone.territory === id)?.name || "";
        const wanted = this.territories[this.territory.getSelected() - 1]?.territory, isWanted = (territory: number) => wanted === undefined || wanted === territory;
        let rows: ListRow_T[];

        if (this.selected === QUESTS) rows = this.getQuests().filter(quest => isWanted(this.guide.questTerritories[quest.id])).map(quest => ({
            id: quest.id,
            cells: [quest.title, text[quest.classification % 2 ? SysString_T.OneTimeQuest : SysString_T.RepeatableQuest], strings.npcNames[quest.startNpcId] || "", getLevel(quest.minLevel, quest.maxLevel)]
        }));
        else if (this.selected === RAIDS) rows = this.guide.raids.filter(raid => !HIDDEN_RAIDS.includes(raid.npcId)).map(raid => ({
            id: raid.id,
            cells: [strings.npcNames[raid.npcId] || "", raid.level > 0 ? `${text[SysString_T.ItemLevel]} ${raid.level}` : text[SysString_T.Unknown], getTerritory(raid.territory), String(this.record?.bosses[raid.npcId] || 0)]
        }));
        else rows = this.guide.zones.filter(zone => isWanted(zone.territory) && (this.selected === ZONES ? zone.type === 1 || zone.type === 2 : zone.type > 2)).map(zone => {
            const type = text[SysString_T.Fields + zone.type - 1], territory = getTerritory(zone.territory);

            return { id: zone.id, cells: this.selected === AREAS ? [zone.name, type, territory] : [zone.name, type, territory, getLevel(zone.minLevel, zone.maxLevel)] };
        });

        this.lists[this.selected].setRows(rows, true);
        if (this.selected !== RAIDS || !this.record) return;

        const { ranking, points } = this.record;

        this.ranking.replaceChildren();
        this.layer.text(this.ranking, `${text[SysString_T.IndividualRanking]}: ${ranking || text[SysString_T.NoScore]}     ${points} ${text[SysString_T.RaidPoints]}`, NWindowStyle.DEFAULT_COLOR);
    }

    protected showPlace(tab: number, id: number) {
        const quest = tab === QUESTS ? this.getQuests().find(quest => quest.id === id) : null;
        const places: GuidePlace_T[] = tab === RAIDS ? this.guide.raids : this.guide.zones;
        const place = quest ? { x: quest.entityX, y: quest.entityY, z: quest.entityZ } : places.find(place => place.id === id);

        if (place.x || place.y) this.onPlace(place); // nobody knows where some raids are
    }
}

export default NCGuideWnd;
