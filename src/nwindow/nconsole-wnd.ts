import NCBroadcastObserverWnd from "./nc-broadcast-observer-wnd";
import NCBroadcastGMWnd from "./nc-broadcast-gm-wnd";
import type { EventMatchState_T } from "../network/network-event-match";
import NCPluginsWnd from "./nc-plugins-wnd";
import { loadBuiltInPlugins, loadPlugins, type InstalledPlugin_T } from "../plugins/plugin-file";
import { TradePane_T } from "./nc-trade-wnd";
import type { NCRefineryWnd, NCUnrefineryWnd } from "./nc-refinery-wnd";
import { loginExitUrl } from "../build-settings";
import { setLoadingProgress, hideLoadingProgress, loadingTexts } from "../loading-progress";
import * as GamePackets from "../network/game-packets";
import { EDrawType_T } from "@l2js/engine/contracts/actor";
import { SHADER_OPTIONS, getAmbientOcclusionMode, type AudioConfig_T } from "@l2js/engine/contracts/config";
import type { GameOptions_T } from "../game/game-options";
import { WINDOW_ACTIONS, getDefaultWindowKeyBindings, getWindowKeyChord, validateWindowKeyBindings } from "../game/window-key-bindings";
import { Object3D, Vector3 } from "three";
import { GAMMA_STEPS } from "../rendering/display-gamma";
import NWindowManager from "./nwindow-manager";
import { NAMEPLATE_FONT, type default as NWindowCanvas } from "./nwindow-canvas";
import type BaseActor from "../base-actor";
import type RenderManager from "../rendering/render-manager";
import Nameplate from "../rendering/nameplate";
import GroundItemLabel from "../rendering/ground-item-label";
import ChatBalloon from "../rendering/chat-balloon";
import LandmarkComponent from "../rendering/components/landmark-component";
import NDomLayer from "./ndom";
import type { TargetStatus_T } from "./nc-target-status-wnd";
import type { ShortcutEntry_T } from "./nc-shortcut-wnd";
import NCCoolTimeIcon from "./nc-cool-time-icon";
import NCScreenMessageWnd from "./nc-screen-message-wnd";
import NCZoneKindWnd from "./nc-zone-kind-wnd";
import { listReplayFiles, readReplayFile, saveReplayFile, deleteReplayFile } from "../network/replay-files";
import L2ReplayFile from "../network/l2-replay-file";
import { TEX_START_BACK, type LobbyPawnLabel_T } from "./nc-lobby-wnd";
import type { PawnCreateSelection_T } from "./nc-pawn-create-wnd";
import { InventoryEquipmentSlot_T, ItemTooltipContext_T, ItemTooltipFlags_T, type InventoryEntry_T } from "./nc-inventory-wnd";
import type { GMClanInfo_T } from "./nc-gm-detail-status-wnd";
import { convertDDSTextureInfo } from "@l2js/engine/dds/dxt-decode";
import type { MenuButton_T } from "./nc-menu-wnd";
import type { MainTab_T } from "./nc-main-wnd";
import type { MapPartyMember_T } from "./nc-map-wnd";
import { UI_SCALES, PAWN_LIMITS } from "./nc-option-wnd";
import { DialogType_T } from "./nc-dialog-box";
import type NetworkManager from "../network/network-manager";
import type AssetManager from "../assets/asset-manager";
import type { GameServerInfo_T } from "../network/login-client";
import { encodeCrestImage, PLEDGE_CREST_WIDTH, PLEDGE_CREST_HEIGHT, PLEDGE_LARGE_CREST_WIDTH, PLEDGE_LARGE_CREST_HEIGHT, ALLY_CREST_WIDTH, ALLY_CREST_HEIGHT } from "../network/crest-encoder";
import NCTooltip from "./nc-tooltip";
import { ItemConsumeType_T, ItemEtcType_T, SystemMessageGroup_T, type GameStrings_T } from "../assets/decode-worker/decode-protocol";
import type { IEngineComponent } from "../game/components";
import type { ClanAction_T } from "./nc-clan-wnd";
import { saveLastStore } from "./last-store";
import DamageText from "./damage-text";
import NCStoresWnd from "./nc-stores-wnd";
import NCBotsWnd, { type BotsWindow_T } from "./nc-bots-wnd";
import HuntStats from "./hunt-stats";
import NCAtlasWnd from "./nc-atlas-wnd";
import NCGuideWnd from "./nc-guide-wnd";
import Skin, { type AbnormalStatusWndView_T, type ChatWndView_T, type MessengerWndView_T, type ChatFilterWndView_T, type UnionWndView_T, type CommunityWndView_T, type DeliverWndView_T, type DialogBoxView_T, type WarningDialogBoxView_T, type FishViewportWndView_T, type GMClanWndView_T, type GMDetailStatusWndView_T, type GMInventoryWndView_T, type GMMagicSkillWndView_T, type GMQuestWndView_T, type GMStoreWndView_T, type GMWndView_T, type GMSnoopWndView_T, type GMSnoopManagerView_T, type GMPetitionWndView_T, type HennaInfoWndView_T, type HennaListWndView_T, type HeroTowerWndView_T, type InventoryWndView_T, type ItemEnchantWndView_T, type LoadingWndView_T, type LobbyWndView_T, type LoginServerWndView_T, type LoginWndView_T, type ReplayWndView_T, type ReplayLogoWndView_T, type MacroWndView_T, type MainWndView_T, type ManorShopWndView_T, type MapWndView_T, type TownMapWndView_T, type MatchWndView_T, type MenuWndView_T, type MessageWndView_T, type NPCHtmlViewerView_T, type ObserverWndView_T, type OlympiadControlWndView_T, type OlympiadPlayerWndView_T, type OlympiadTargetWndView_T, type OptionWndView_T, type PartyRoomMakingWndView_T, type PartyRoomWndView_T, type PartyWaitWndView_T, type PawnCreateWndView_T, type PetStatusWndView_T, type PetWndView_T, type PetitionBeginWndView_T, type PetitionWndView_T, type PetitionFeedBackWndView_T, type PartyWndView_T, type CalcWndView_T, type QuestListInfoWndView_T, type TutorialViewerWndView_T, type TutorialBtnView_T, type SiegeInfoWndView_T, type ManorInfoWndView_T, type ManorSeedSettingWndView_T, type ManorCropSettingWndView_T, type ManorCropSellWndView_T, type XMasSealWndView_T, type PlayerStatusWndView_T, type ClanDrawerWndView_T, type InviteClanWndView_T, type PrivateBuyWndView_T, type PrivateShopWndView_T, type RecipeBookWndView_T, type RecipeBuyListWndView_T, type RecipeBuyManufactureWndView_T, type RecipeManufactureWndView_T, type RecipeShopWndView_T, type RecipeTreeWndView_T, type RecordMarkView_T, type RestartMenuWndView_T, type SSQMainBoardView_T, type SelectDeliverWndView_T, type ShopWndView_T, type ShortCutWndView_T, type SkillWndView_T, type StoreWndView_T, type SummonedWndView_T, type SystemMenuWndView_T, type TargetStatusWndView_T, type TradeWndView_T, type TrainWndView_T, type VIPShopWndView_T, type ZoneTitleWndView_T } from "./skin";
import type GameManager from "../game/game-manager";
import SystemMessage_T from "./system-message";
import SysString_T from "./sys-string";
import { ActionType_T, CommandType_T } from "../network/command-parser";
import { EInputKey_T, EInputAction_T } from "@l2js/engine/contracts/input";
import NWindowStyle from "./nwindow-style";
import TouchHelpWnd from "../touch/touch-help-wnd";
import TouchHud, { TOUCH_SLOT_SCALE } from "../touch/touch-hud";
import TouchInput from "../touch/touch-input";
import TouchOptionsWnd from "../touch/touch-options-wnd";
import { getSafeInsets, isTouchMode } from "../touch/touch-mode";

export type Nameplate_T = { actor: BaseActor, name: string, title: string, isNpc: boolean, hasQuestMark: boolean, isSummon: boolean, isAttackable: boolean, isSelf: boolean, isPartyMember: boolean, isPledgeMember: boolean, isDead: boolean, isSitting: boolean, isChairSitting: boolean, abnormalState: number, karma: number, pvpFlag: GamePackets.PvpFlag_T, recommendations: number, nameColor: number, titleColor: number, clanCrestId: number, allyCrestId: number, relation: number, isTarget: boolean, isMouseTarget: boolean, isChatRange: boolean, privateStoreType: GamePackets.PrivateStoreType_T, matchedStoreType: GamePackets.PrivateStoreType_T, storeMessage: string, chatMessage: string };

const EXTRA_SHORTCUT_BARS = 2;
const PEACE_ZONE = 12; // ExSetCompassZoneCode: towns, and the schools of beginners where monsters live too
const FIXED_WINDOW_KEYS: Record<string, string> = { // interface.xdat GamingState; the plugin window of the engine moved from Alt+P
    "Tab": "inventory", "Alt+KeyY": "friends", "Alt+Shift+KeyP": "plugins", "Alt+KeyP": "minimumFrame", "Alt+KeyH": "hideInterface", "Alt+KeyJ": "chat", "Alt+KeyW": "closeAll", "Alt+KeyF": "partyBuffs",
    "Alt+PageUp": "previousChatTab", "Alt+PageDown": "nextChatTab"
};
const TEX_TARGET_BRACKET = "L2ui.NWindow.target";
const TEX_MOUSE_TARGET_BRACKET = "L2ui.NWindow.normal"; // UCanvas::Init 0x7f0769, TargetRenderType 1
const PLEDGE_ICONS = "L2UI_ch3.Pledge.";
const arrPledgeIcons = ["bluesword", "blueshield", "blueattleader", "blueleader", "redsword", "redshield", "redattleader", "redleader", "war_double", "war_single"].map(name => PLEDGE_ICONS + name);
const arrGaugeTextures = ["L2UI_CH3.Etc.Minibar_Magic", "L2UI_CH3.Etc.Minibar_Arrow", "L2UI_CH3.Etc.Minibar_water", "L2UI_CH3.Etc.Minibar_Food"];
const arrGaugeBack = ["L2UI_CH3.Etc.Minibar_Back21", "L2UI_CH3.Etc.Minibar_Back22", "L2UI_CH3.Etc.Minibar_Back23"];
const arrGaugeOrder = [GamePackets.GaugeColor_T.CYAN, GamePackets.GaugeColor_T.RED, GamePackets.GaugeColor_T.BLUE, GamePackets.GaugeColor_T.GREEN];
const arrBalloonTextures = ["L2UI_ch3.ChatBack.balloon1_1", "L2UI_ch3.ChatBack.balloon1_2", "L2UI_ch3.ChatBack.balloon1_3", "L2UI_ch3.ChatBack.balloon1_4", "L2UI_ch3.ChatBack.balloon2_1", "L2UI_ch3.ChatBack.balloon2_2", "L2UI_ch3.ChatBack.balloon2_3", "L2UI_ch3.ChatBack.balloon2_4"];
const storeMatchColors: Record<number, [number, number]> = { [GamePackets.PrivateStoreType_T.STORE_PRIVATE_SELL]: [NWindowStyle.GREEN_COLOR, NWindowStyle.STORE_SELL_MATCH_COLOR], [GamePackets.PrivateStoreType_T.STORE_PRIVATE_BUY]: [NWindowStyle.CYAN_COLOR, NWindowStyle.STORE_BUY_MATCH_COLOR], [GamePackets.PrivateStoreType_T.STORE_PRIVATE_MANUFACTURE]: [NWindowStyle.YELLOW_COLOR, NWindowStyle.STORE_MANUFACTURE_MATCH_COLOR], [GamePackets.PrivateStoreType_T.STORE_PRIVATE_PACKAGE_SELL]: [NWindowStyle.STORE_PACKAGE_SELL_COLOR, NWindowStyle.STORE_PACKAGE_SELL_MATCH_COLOR] };
const arrChatStoreTypes = [GamePackets.PrivateStoreType_T.STORE_PRIVATE_NONE, GamePackets.PrivateStoreType_T.STORE_PRIVATE_SELL_MANAGE, GamePackets.PrivateStoreType_T.STORE_PRIVATE_BUY_MANAGE, GamePackets.PrivateStoreType_T.STORE_PRIVATE_MANUFACTURE_MANAGE];
const storeBalloons: Record<number, [SysString_T, number]> = { [GamePackets.PrivateStoreType_T.STORE_PRIVATE_SELL]: [SysString_T.PrivateStoreSell, NWindowStyle.CHAT_TRADE_COLOR], [GamePackets.PrivateStoreType_T.STORE_PRIVATE_BUY]: [SysString_T.PrivateStoreBuy, NWindowStyle.STORE_BUY_BALLOON_COLOR], [GamePackets.PrivateStoreType_T.STORE_PRIVATE_MANUFACTURE]: [SysString_T.PrivateCreation, NWindowStyle.STORE_MANUFACTURE_BALLOON_COLOR], [GamePackets.PrivateStoreType_T.STORE_PRIVATE_PACKAGE_SELL]: [SysString_T.PrivateStoreSaleByBulk, NWindowStyle.STORE_PACKAGE_SELL_BALLOON_COLOR] }; // FDynamicActor::DrawChat 0x106185ef..0x1061889d: sysstring label, text colour.
const equipmentSlots: Record<number, number> = { // NWindow 0x100744e0, primary cells for 16 / 15 / 17.
    1: InventoryEquipmentSlot_T.Underwear, 8: InventoryEquipmentSlot_T.Neck, 64: InventoryEquipmentSlot_T.Head,
    128: InventoryEquipmentSlot_T.RightHand, 256: InventoryEquipmentSlot_T.LeftHand,
    512: InventoryEquipmentSlot_T.Gloves, 1024: InventoryEquipmentSlot_T.Chest, 2048: InventoryEquipmentSlot_T.Legs,
    4096: InventoryEquipmentSlot_T.Feet, 8192: InventoryEquipmentSlot_T.Underwear, 16384: InventoryEquipmentSlot_T.RightHand,
    32768: InventoryEquipmentSlot_T.Chest, 65536: InventoryEquipmentSlot_T.Hair, 131072: InventoryEquipmentSlot_T.Chest,
    262144: InventoryEquipmentSlot_T.Hair2, 524288: InventoryEquipmentSlot_T.Hair
};
const tmpNameplateAnchor = new Vector3();
const tmpBalloonAnchor = new Vector3();
const tmpBalloonUp = new Vector3();
const tmpAlarmPosition = new Vector3();
const tmpAlarmDelta = new Vector3();
const tmpAlarmExtent = new Vector3();
const tmpGaugeAnchor = new Vector3();
const tmpGaugeDown = new Vector3();
const tmpGaugePosition = new Vector3();
const tmpDropPoint = new Vector3();
const tmpMapDirection = new Vector3();

function getPledgeIcons(plate: Nameplate_T): string[] { // Engine.dll 0x1054ee44..0x1054f3f0: siege side first, clan war marks only outside a siege.
    const { relation, isSelf } = plate;
    const bits = isSelf ? GamePackets.UserRelation_T : GamePackets.Relation_T;
    const isAlly = isSelf || (relation & GamePackets.Relation_T.ALLY) !== 0;

    if (isAlly || relation & GamePackets.Relation_T.ENEMY) {
        if (!(relation & bits.SIEGE)) return [];

        const color = isAlly ? "blue" : "red", isAttacker = (relation & bits.ATTACKER) !== 0;
        const icons = [PLEDGE_ICONS + color + (isAttacker ? "sword" : "shield")];

        if (relation & bits.LEADER) icons.push(PLEDGE_ICONS + color + (isAttacker ? "attleader" : "leader"));
        return icons;
    }

    if (!(relation & GamePackets.Relation_T.WAR)) return [];
    return [PLEDGE_ICONS + (relation & GamePackets.Relation_T.MUTUAL_WAR ? "war_double" : "war_single")];
}

function getNameColor(plate: Nameplate_T): number { // User::GetNameColor 0x10466690. The server nameColor alpha byte is forced opaque: the server leaves it zero.
    if (plate.karma > 0) {
        const k = Math.min(255, Math.max(plate.karma, Math.trunc(plate.karma / 16) + 100));

        return (NWindowStyle.RED_COLOR | (255 - k) << 8 | (255 - k)) >>> 0;
    }

    if (plate.pvpFlag === GamePackets.PvpFlag_T.Flagged) return NWindowStyle.MAGENTA_COLOR;
    if (!plate.isNpc && (plate.nameColor & 0xffffff) !== 0xffffff) return (0xff000000 | plate.nameColor) >>> 0;
    if (plate.recommendations >= 1 && plate.recommendations <= 255) return (NWindowStyle.BLUE_COLOR | (255 - plate.recommendations) << 16 | (255 - Math.trunc(plate.recommendations / 2)) << 8) >>> 0;

    return NWindowStyle.WHITE_COLOR;
}

function getTitleColor(plate: Nameplate_T): number { // DrawTargetName 0x1051e746: nonzero NPC colour overrides green; summons blue, players cyan.
    if (plate.isNpc) return plate.isSummon ? NWindowStyle.SUMMON_TITLE_COLOR : plate.titleColor || NWindowStyle.NPC_TITLE_COLOR;

    return plate.titleColor ? (0xff000000 | plate.titleColor) >>> 0 : NWindowStyle.CHARACTER_TITLE_COLOR;
}

const WINDOW_PLACES: Record<string, [point: number, x: number, y: number]> = { // interface.xdat: 1 top left, 2 top centre … 9 bottom right, offset; the inventory, enchant and symbol windows leave the 46 px shortcut bar free
    InventoryWnd: [6, -46, -70], MapWnd: [4, 0, 0], TownMapWnd: [4, 0, 0], MacroWnd: [4, 0, -56], CommunityWnd: [5, 0, 0], HelpHtmlViewer: [4, 0, -97],
    TradeWnd: [5, 0, 0], ShopWnd: [4, 0, 0], ManorShopWnd: [4, 0, 0], StoreWnd: [4, 0, 0], DeliverWnd: [4, 0, -50], SelectDeliverWnd: [1, 0, 100], PrivateShopWnd: [4, 0, 0], PrivateBuyWnd: [4, 0, 0], VIPShopWnd: [4, 0, -70],
    RecipeBookWnd: [6, -558, -52], RecipeTreeWnd: [6, -558, -51], RecipeManufactureWnd: [6, -302, -51], RecipeBuyManufactureWnd: [6, -302, -51], RecipeBuyListWnd: [6, -46, -51], RecipeShopWnd: [5, 0, 0],
    HennaListWnd: [6, -46, 0], HennaInfoWnd: [6, -46, 0], SSQMainBoard: [5, 0, 0], ItemEnchantWnd: [6, -302, -70], RefineryWnd: [5, 0, 0], UnrefineryWnd: [5, 200, 0], TrainWnd: [5, 0, 0], HeroTowerWnd: [5, 0, 0],
    FishViewportWnd: [1, 300, 100], CalcWnd: [5, 0, 0], QuestListInfoWnd: [5, 0, 0], SiegeInfoMainWnd: [4, 0, 0], PetStatusWnd: [1, 0, 84], SummonedStatusWnd: [1, 0, 84], AbnormalStatusWnd: [1, 176, 0],
    OlympiadControlWnd: [2, 0, 0], OlympiadTargetWnd: [1, 0, 152], GMWnd: [9, 0, -51], GMMagicSkillWnd: [1, 0, 100], GMQuestWnd: [1, 0, 100], GMDetailStatusWnd: [1, 0, 100], GMClanWnd: [1, 0, 100]
};

type Screen_T = "login" | "replay" | "servers" | "lobby" | "create" | "loading" | "world";
type SkillPointerDrag_T = { type: "skill" | "action", id: number, pointerId: number, icon: string, button: HTMLElement, isDragging: boolean };
enum WindowGroup_T { Game = 0, BroadcastObserver = 1, OlympiadObserver = 2 }

type WindowGroupEntry_T = { element: HTMLElement, modalIndex: number };

function getEquipmentSlot(bodyPart: number, objectId: number, paperdoll: number[]): number {
    if (bodyPart & 0x6) {
        if (paperdoll[GamePackets.Paperdoll_T.PAPERDOLL_REAR] === objectId) return InventoryEquipmentSlot_T.RightEar;
        if (paperdoll[GamePackets.Paperdoll_T.PAPERDOLL_LEAR] === objectId) return InventoryEquipmentSlot_T.LeftEar;
    }
    if (bodyPart & 0x30) {
        if (paperdoll[GamePackets.Paperdoll_T.PAPERDOLL_RFINGER] === objectId) return InventoryEquipmentSlot_T.RightFinger;
        if (paperdoll[GamePackets.Paperdoll_T.PAPERDOLL_LFINGER] === objectId) return InventoryEquipmentSlot_T.LeftFinger;
    }

    return equipmentSlots[bodyPart] ?? -1;
}

const getPlace = (wnd: HTMLElement) => ({ x: parseFloat(wnd.style.left), y: parseFloat(wnd.style.top), width: parseFloat(wnd.style.width), height: parseFloat(wnd.style.height) });

const TOUCH_SCREEN_HEIGHT = 412; // most original windows are up to 401 px high
const TOUCH_HELP_OPTION = "option:TouchHelp";
const TOUCH_ACTION_RADIUS = 1400; // the nearest monster or drop for the buttons, the original 200 needs a mouse for everything farther
const TOUCH_TARGET_TIMEOUT = 1500;
const TOUCH_CAMERA_ASSIST = 0.9; // radians a second when running sideways
const TOUCH_STATUS_HEIGHT = 90;
const TOUCH_CHAT_BUTTON = 40; // CSS pixels
const TOUCH_NAME_REACH = 4;
const TOUCH_CHAT_TOP = -24; // 74 px above the folded lines are hidden
const TOUCH_CHAT_FOOTER = 46; // tabs and the input line stay below the screen while the chat is folded
const RADAR_WIDTH = 128;
const RADAR_HEIGHT = 96;

export class NConsoleWnd implements IEngineComponent<GameManager> {
    protected manGame: GameManager;
    protected manNetwork: NetworkManager;
    protected nwindow: NWindowManager = null;
    protected layer: NDomLayer;
    protected readonly isTouch = isTouchMode();
    protected touchHud: TouchHud = null;
    protected touchOptionsWnd: TouchOptionsWnd = null;
    protected touchHelpWnd: TouchHelpWnd = null;
    protected touchAttackTimer = 0;
    protected isTouchChatOpen = false;
    protected playerStatusWnd: PlayerStatusWndView_T = null;
    protected petStatusWnd: PetStatusWndView_T = null;
    protected partyWnd: PartyWndView_T = null;
    protected calcWnd: CalcWndView_T = null;
    protected questListInfoWnd: QuestListInfoWndView_T = null;
    protected tutorialViewerWnd: TutorialViewerWndView_T = null;
    protected tutorialBtn: TutorialBtnView_T = null;
    protected questBtn: TutorialBtnView_T = null;
    protected mailBtn: TutorialBtnView_T = null;
    protected siegeInfoWnd: SiegeInfoWndView_T = null;
    protected manorInfoWnd: ManorInfoWndView_T = null;
    protected manorSeedSettingWnd: ManorSeedSettingWndView_T = null;
    protected manorCropSettingWnd: ManorCropSettingWndView_T = null;
    protected manorCropSellWnd: ManorCropSellWndView_T = null;
    protected xmasSealWnd: XMasSealWndView_T = null;
    protected summonedStatusWnd: PetStatusWndView_T = null;
    protected abnormalStatusWnd: AbnormalStatusWndView_T = null;
    protected targetStatusWnd: TargetStatusWndView_T = null;
    protected restartMenuWnd: RestartMenuWndView_T = null;
    protected readonly skillCoolTimes = new Map<number, NCCoolTimeIcon>();
    protected shortCutWnd: ShortCutWndView_T = null;
    protected extraShortCutWnds: ShortCutWndView_T[] = [];
    protected atlasWnd: NCAtlasWnd = null;
    protected storesWnd: NCStoresWnd = null;
    protected botsWnd: NCBotsWnd = null;
    protected readonly huntStats = new HuntStats();
    protected damageText: DamageText = null;
    protected lowHpEdges: HTMLDivElement = null;
    protected whisperFrom = "";
    protected isHunting = false;
    protected huntPressTime = -Infinity; // the answer to our button changes it without opening the settings
    protected isHuntChecked = false;
    protected zoneKind = 0;
    protected guideWnd: NCGuideWnd = null;
    protected chatWnd: ChatWndView_T = null;
    protected messengerWnd: MessengerWndView_T = null;
    protected chatFilterWnd: ChatFilterWndView_T = null;
    protected loginWnd: LoginWndView_T = null;
    protected replayWnd: ReplayWndView_T = null;
    protected replayLogoWnd: ReplayLogoWndView_T = null;
    protected replayRequest = 0;
    protected loginServerWnd: LoginServerWndView_T = null;
    protected lobbyWnd: LobbyWndView_T = null;
    protected pawnCreateWnd: PawnCreateWndView_T = null;
    protected readonly characterLoadingStatus = document.createElement("div");
    protected loadingWnd: LoadingWndView_T = null;
    protected npcItemHtmlViewer: NPCHtmlViewerView_T = null;
    protected npcHtmlViewer: NPCHtmlViewerView_T = null;
    protected communityWnd: CommunityWndView_T = null;
    protected helpWnd: NPCHtmlViewerView_T = null;
    protected helpPath = "";
    protected inventoryWnd: InventoryWndView_T = null;
    protected petWnd: PetWndView_T = null;
    protected summonedWnd: SummonedWndView_T = null;
    protected clanDrawerWnd: ClanDrawerWndView_T = null;
    protected inviteClanWnd: InviteClanWndView_T = null;
    protected tradeWnd: TradeWndView_T = null;
    protected shopWnd: ShopWndView_T = null;
    protected manorShopWnd: ManorShopWndView_T = null;
    protected recipeBookWnd: RecipeBookWndView_T = null;
    protected recipeManufactureWnd: RecipeManufactureWndView_T = null;
    protected recipeTreeWnd: RecipeTreeWndView_T = null;
    protected recipeShopWnd: RecipeShopWndView_T = null;
    protected recipeBuyListWnd: RecipeBuyListWndView_T = null;
    protected recipeBuyManufactureWnd: RecipeBuyManufactureWndView_T = null;
    protected hennaListWnd: HennaListWndView_T = null;
    protected hennaInfoWnd: HennaInfoWndView_T = null;
    protected ssqMainBoard: SSQMainBoardView_T = null;
    protected itemEnchantWnd: ItemEnchantWndView_T = null;
    protected refineryWnd: NCRefineryWnd = null;
    protected unrefineryWnd: NCUnrefineryWnd = null;
    protected matchWnd: MatchWndView_T = null;
    protected partyRoomMakingWnd: PartyRoomMakingWndView_T = null;
    protected partyRoomWnd: PartyRoomWndView_T = null;
    protected partyWaitWnd: PartyWaitWndView_T = null;
    protected fishViewportWnd: FishViewportWndView_T = null;
    protected heroTowerWnd: HeroTowerWndView_T = null;
    protected unionWnd: UnionWndView_T = null;
    protected trainWnd: TrainWndView_T = null;
    protected options: AssetManager["userConfig"] & { audio: AudioConfig_T; game: GameOptions_T };
    protected privateShopWnd: PrivateShopWndView_T = null;
    protected privateBuyWnd: PrivateBuyWndView_T = null;
    protected vipShopWnd: VIPShopWndView_T = null;
    protected previewShopWnd: ShopWndView_T = null;
    protected storeWnd: StoreWndView_T = null;
    protected gmSkillWnd: GMMagicSkillWndView_T = null;
    protected gmInventoryWnd: GMInventoryWndView_T = null;
    protected gmStoreWnd: GMStoreWndView_T = null;
    protected gmQuestWnd: GMQuestWndView_T = null;
    protected gmDetailWnd: GMDetailStatusWndView_T = null;
    protected gmClanWnd: GMClanWndView_T = null;
    protected gmWnd: GMWndView_T = null;
    protected gmDetailClan: GMClanInfo_T = null;
    protected cacheCrests = new Map<number, HTMLCanvasElement>();
    protected cacheServerCrests = new Map<number, Map<number, HTMLCanvasElement>>([[0, this.cacheCrests]]);
    protected broadcastObserverWnd: NCBroadcastObserverWnd = null;
    protected broadcastGMWnd: NCBroadcastGMWnd = null;
    protected observerWnd: ObserverWndView_T = null;
    protected olympiadControlWnd: OlympiadControlWndView_T = null;
    protected isOlympiadObserver = false;
    protected olympiadPlayerWnds: OlympiadPlayerWndView_T[] = [];
    protected duelWnd: OlympiadPlayerWndView_T = null; // the opponent of an Interlude duel
    protected olympiadAbnormalWnds: AbnormalStatusWndView_T[] = [];
    protected olympiadTargetWnd: OlympiadTargetWndView_T = null;
    protected windowGroup = WindowGroup_T.Game;
    protected savedLandmarkEnabled: boolean = null;
    protected readonly savedWindowGroups: WindowGroupEntry_T[][] = [[], [], []];
    protected deliverWnd: DeliverWndView_T = null;
    protected selectDeliverWnd: SelectDeliverWndView_T = null;
    protected inventory: GamePackets.InventoryItem_T[] = [];
    protected menuWnd: MenuWndView_T = null;
    protected mainWnd: MainWndView_T = null;
    protected skillWnd: SkillWndView_T = null;
    protected mapWnd: MapWndView_T = null;
    protected townMapWnd: TownMapWndView_T = null;
    protected macroWnd: MacroWndView_T = null;
    protected pluginsWnd: NCPluginsWnd = null;
    protected systemMenuWnd: SystemMenuWndView_T = null;
    protected gmPetitionWnd: GMPetitionWndView_T = null;
    protected gmSnoopManager: GMSnoopManagerView_T = null;
    protected gmSnoopWnds: GMSnoopWndView_T[] = [];
    protected petitionBeginWnd: PetitionBeginWndView_T = null;
    protected petitionWnd: PetitionWndView_T = null;
    protected petitionFeedBackWnd: PetitionFeedBackWndView_T = null;
    protected optionWnd: OptionWndView_T = null;
    protected zoneTitleWnd: ZoneTitleWndView_T = null;
    protected screenMessageWnd: NCScreenMessageWnd = null;
    protected zoneKindWnd: NCZoneKindWnd = null;
    protected recordMark: RecordMarkView_T = null;
    protected messageWnd: MessageWndView_T = null;
    protected warningDialogBox: WarningDialogBoxView_T = null;
    protected godDialogBox: DialogBoxView_T = null;
    protected lobbyDialogBox: DialogBoxView_T = null;
    protected dialogBox: DialogBoxView_T = null;
    protected yesNoDialogBox: DialogBoxView_T = null;
    protected strings: GameStrings_T;
    protected templates: GamePackets.CharTemplate_T[] = [];
    protected characterNames: string[] = [];
    protected statusInfo: GamePackets.UserInfo_T = null;
    protected readonly pageTitle = document.title;
    protected areHudWindowsAdded = false;
    protected screen: Screen_T = null;
    protected inputCtrl = false;
    protected inputShift = false;
    protected inputCorpseSelect = false;
    protected skillPointerDrag: SkillPointerDrag_T = null;
    protected readonly gauges = new Map<GamePackets.GaugeColor_T, { remaining: number, maximum: number, startedAt: number }>();
    protected readonly nameplates = new Map<BaseActor, Nameplate>();
    protected readonly balloons = new Map<BaseActor, ChatBalloon>();
    protected pickupLabel: GroundItemLabel = null;

    protected manRender: RenderManager;

    protected skin = new Skin();
    protected pluginErrors: string[] = [];
    protected pluginsInitialized = false;

    public constructor() {
        for (const type of ["keydown", "keyup"])
            window.addEventListener(type, (event: KeyboardEvent) => {
                if (!this.optionWnd || !this.optionWnd.captureKeyEvent(event)) return;

                event.preventDefault();
                event.stopImmediatePropagation();
            }, true);
        window.addEventListener("keydown", event => this.onWindowKeyDown(event), true);
        window.addEventListener("blur", () => { if (this.optionWnd) this.optionWnd.cancelKeyCapture(); });
    }

    protected onWindowKeyDown(event: KeyboardEvent) {
        if (this.screen !== "world" || event.defaultPrevented || event.isComposing || event.metaKey) return;

        const target = event.target as HTMLElement;
        const isLetter = this.options.game.enterChatting && !event.altKey && !event.ctrlKey && !event.shiftKey && /^Key[^ADHJQSW]$/.test(event.code); // interface.xdat: the letter alone opens the same window
        const chord = isLetter ? `Alt+${event.code}` : getWindowKeyChord(event), bindings = this.options.game.windowKeyBindings;
        const action = WINDOW_ACTIONS.find(action => bindings[action.id] === chord)?.id ?? FIXED_WINDOW_KEYS[chord];

        if (!action) return;
        if ((target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.tagName === "SELECT" || target.isContentEditable) &&
            (!event.altKey && chord !== "Tab" || !this.chatWnd.isInputFocused() && ![this.atlasWnd, this.storesWnd, this.botsWnd].some(wnd => wnd.element.contains(target)))) return; // the chat keeps the focus after a line, windows still open as in the original client
        if (this.layer.getModalWindows().length) return; // a key being rebound never gets here, see captureKeyEvent
        if ((action === "gm" || action === "gmPetitions") && (this.windowGroup !== WindowGroup_T.Game || !this.statusInfo || !(this.statusInfo.gmLevel > 0 && this.statusInfo.gmLevel < 7))) return;

        event.preventDefault();
        event.stopImmediatePropagation();
        if (event.repeat) return;

        switch (action) {
            case "character": this.toggleCharacterStatus(); break;
            case "status": this.toggleSkillTab("status"); break;
            case "skills": this.toggleSkills(); break;
            case "actions": this.toggleSkillTab("actions"); break;
            case "quest": this.toggleSkillTab("quest"); break;
            case "clan": this.toggleSkillTab("clan"); break;
            case "inventory": this.toggleInventory(); break;
            case "map": this.toggleMap(); break;
            case "systemMenu": this.toggleSystemMenu(); break;
            case "community": this.communityWnd.toggle(); break;
            case "macro": this.macroWnd.setVisible(!this.macroWnd.isVisible()); break;
            case "friends": this.toggleFriends(); break;
            case "hideInterface": { // 0x10172869: the whole interface, not single windows
                const isShown = !!this.layer.root.style.display;

                this.layer.root.style.display = isShown ? "" : "none";
                this.manRender.radar.isVisible = isShown && !this.layer.consoleRoot.hidden;
                break;
            }
            case "chat": this.chatWnd.setVisible(!this.chatWnd.isVisible()); break; // Shortcut.uc HandleShowChatWindow
            case "closeAll": this.systemMenuWnd.setVisible(false); break; // Shortcut.uc HandleCloseAllWindow
            case "partyBuffs": this.partyWnd.nextEffects(); break;
            case "previousChatTab": this.chatWnd.selectNextTab(-1); break;
            case "nextChatTab": this.chatWnd.selectNextTab(1); break;
            case "minimumFrame": { // 0x10172a05
                this.manRender.isMinimumFrame = !this.manRender.isMinimumFrame;
                const id = this.manRender.isMinimumFrame ? SystemMessage_T.MinimumFrameOn : SystemMessage_T.MinimumFrameOff;
                this.addSystemMessage(this.nwindow.getSystemMessage(id), this.strings.systemMessageColors[id]);
                break;
            }
            case "plugins": this.pluginsWnd.setVisible(!this.pluginsWnd.isVisible()); break;
            case "atlas": this.atlasWnd.setVisible(!this.atlasWnd.isVisible()); break;
            case "stores": this.storesWnd.setVisible(!this.storesWnd.isVisible()); break;
            case "hunt": this.toggleHunting(); break;
            case "bots": this.botsWnd.setVisible(!this.botsWnd.isVisible()); break;
            case "gm": this.gmWnd.toggle(); break;
            case "gmPetitions": this.gmPetitionWnd.setVisible(true); this.gmPetitionWnd.focus(); break;
            default: throw new Error(`Unknown window action '${action}'.`);
        }
    }

    public setParent(parent: GameManager): this { this.manGame = parent; return this; }
    public getParent(): GameManager { return this.manGame; }
    public isCreated() { return this.nwindow !== null; }

    public configureSkin(skin: Skin, pluginErrors: string[]) {
        this.skin = skin;
        this.pluginErrors = pluginErrors;
    }

    public async initializePlugins() {
        if (this.pluginsInitialized) return;

        this.pluginsInitialized = true;
        await loadBuiltInPlugins(text => this.reportPluginError(text));

        let plugins: InstalledPlugin_T[] = [];
        try {
            plugins = loadPlugins();
        } catch (error) {
            const text = error instanceof Error ? error.message : String(error);
            if (!this.pluginErrors.includes(text)) this.reportPluginError(text);
        }

        this.manNetwork.plugins.initialize(plugins);
        this.pluginsWnd.refresh();
    }

    public onEngineTick(_currentTime: number, deltaTime: number): void { if (this.nwindow) this.tick(deltaTime); }
    public onAfterEngineTick(_currentTime: number, _deltaTime: number): void {
        if (!this.nwindow) return;
        this.render();
    }

    public create() {
        const network = this.manGame.getComponent("network");
        const asset = this.manGame.getComponent("asset");
        const render = this.manGame.getComponent("render");

        this.manNetwork = network;
        this.options = { ...asset.userConfig, game: { ...asset.userConfig.game, extendedShadows: false, extendedGroundDetail: false, enhancedFog: false, invertMouseWheel: false, forceAttackKey: "ctrl", fixedAttackKey: "shift", corpseSelectKey: "shift", windowKeyBindings: getDefaultWindowKeyBindings(), titleStatus: true, titleStatusCp: false, titleStatusHp: true, titleStatusMp: true, chatTime: true, whisperAlert: true, buffAlert: true, damageText: true, lowHpAlert: true }, audio: { ...asset.userConfig.audio, backgroundAudio: "notices", enhancedAudio: false }, display: { ...asset.userConfig.display } };
        this.manRender = render;
        this.nwindow = new NWindowManager(asset, this.skin.textures);
        this.nwindow.canvas.onSkinImageError = text => this.reportPluginError(text);
        this.layer = new NDomLayer(this.nwindow);
        this.createTouch();
        if (this.isTouch) this.updateTouchScale();
        else this.applyUIScale(Number(localStorage.getItem("option:UIScale") ?? 1));
        this.manRender.setPawnRelightDistance(Number(localStorage.getItem("option:PawnRelightDistance") ?? 0));
        this.strings = this.nwindow.strings;
        for (const type of ["keydown", "keyup", "mousedown", "mouseup", "mousemove", "pointerup"])
            window.addEventListener(type, (event: KeyboardEvent | MouseEvent) => {
                const { forceAttackKey, fixedAttackKey, corpseSelectKey } = this.options.game;

                this.inputCtrl = event[`${forceAttackKey}Key`];
                this.inputShift = event[`${fixedAttackKey}Key`];
                this.inputCorpseSelect = event[`${corpseSelectKey}Key`] && (!this.inputCtrl || corpseSelectKey === forceAttackKey);
                if (type === "mousedown" && (event as MouseEvent).button === 0) network.resetMacros();
                if (type === "keydown" && !event.altKey && this.screen === "world" && this.chatWnd.isInputFocused()) {
                    const key = (event as KeyboardEvent).key;

                    if (!/^F\d+$/.test(key) && !["PageUp", "PageDown", "Insert", "PrintScreen"].includes(key)) network.resetMacros(); // NWindow 0x10076242..0x1007626c, before edit dispatch 0x1007f80d.
                }
            }, true);

        const replayInput = (event: KeyboardEvent) => {
            if (event.isComposing) return;

            let key: number;

            switch (event.code) {
                case "Escape": key = 27; break;
                case "Space": key = 32; break;
                case "NumpadAdd": key = 107; break;
                case "NumpadSubtract": key = 109; break;
                default: return;
            }
            if (key !== EInputKey_T.IK_Escape && this.screen !== "world" || !network.inputReplay(key, event.type === "keydown" ? EInputAction_T.IST_Press : EInputAction_T.IST_Release)) return;

            event.preventDefault();
            event.stopImmediatePropagation();
        };

        window.addEventListener("keydown", replayInput, true);
        window.addEventListener("keyup", replayInput, true);
        window.addEventListener("keydown", event => { // UL2Console 0x100760c4..0x100760e1.
            if (!this.manGame.getComponent("input").isFollowingPlayer() && !event.altKey && !event.ctrlKey && !event.metaKey && /^F[12]$/.test(event.code || event.key)) return;
            if (this.screen === "world") this.shortCutWnd.onKeyDown(event);
        }, true);
        window.addEventListener("keydown", event => {
            const target = event.target as HTMLElement, isTyping = target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable;

            if (this.screen !== "world" || event.isComposing || isTyping && !(event.altKey && this.chatWnd.isInputFocused())) return;
            for (const wnd of this.extraShortCutWnds) if (wnd.isVisible() && wnd.onKeyDown(event)) event.stopImmediatePropagation();
        }, true);
        window.addEventListener("keydown", event => { // UL2Console 0x100760e7..0x10076126.
            if (event.isComposing || event.key !== "Escape" || this.screen !== "world") return;
            if ((event.target as HTMLElement).closest(".ndom-item-search, .atlas-search")) return;
            if (asset.playerController.scriptProperties.get("bCameraWalking")) return;

            event.preventDefault();
            if (!network.combat.cancelGroundSkill()) network.cancelTarget();
        }, true);
        window.addEventListener("keydown", event => {
            const target = event.target as HTMLElement;

            if (event.key !== "Enter" || this.screen !== "lobby" || event.repeat || event.ctrlKey || event.altKey || event.metaKey || event.shiftKey || !this.lobbyDialogBox.element.hidden || !this.dialogBox.element.hidden || !this.yesNoDialogBox.element.hidden) return;
            if (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable) return;

            event.preventDefault();
            event.stopPropagation();
            this.lobbyWnd.gameStart();
        }, true);
        window.addEventListener("keydown", event => {
            const target = event.target as HTMLElement;

            if (event.key !== "Enter" || this.screen !== "world" || this.chatWnd.isInputFocused() || target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable) return;

            event.preventDefault();
            this.focusChat();
        });
        window.addEventListener("keydown", event => {
            const target = event.target as HTMLElement;

            if (event.code === "Backquote" || this.manGame.getComponent("input").isFreeCameraEnabled()) return;
            if (asset.playerController.isEnterChatting || this.screen !== "world" || event.key.length !== 1 && !event.key.startsWith("Arrow") || event.ctrlKey || event.altKey || event.metaKey) return;
            if (this.chatWnd.isInputFocused() || target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable) return;
            if (event.key === " " && target.closest('[role="checkbox"], [role="tab"], [role="button"], [role="combobox"]')) return;
            if ((event.key === "ArrowUp" || event.key === "ArrowDown") && target.closest('[role="combobox"]')) return;

            event.stopPropagation();
            this.focusChat();
        }, true);
        window.addEventListener("resize", () => this.placeScreens());
        window.addEventListener("dragover", event => this.onSkillDrop(event));
        window.addEventListener("drop", event => this.onSkillDrop(event));
        window.addEventListener("pointerdown", event => this.onSkillPointerDown(event), true);
        window.addEventListener("pointermove", event => this.onSkillPointerMove(event), true);
        window.addEventListener("pointerup", event => this.onSkillPointerUp(event), true);
        window.addEventListener("pointercancel", event => this.onSkillPointerCancel(event), true);
        window.addEventListener("blur", () => {
            this.inputCtrl = this.inputShift = this.inputCorpseSelect = false;
            this.endSkillPointerDrag();
        });
        window.addEventListener("focus", () => this.updateTitle());
        window.addEventListener("blur", () => this.updateTitle());
        document.addEventListener("visibilitychange", () => this.updateTitle());
        this.loadOptions();
    }

    public async setStrings(strings: GameStrings_T) {
        this.strings = strings;
        this.nwindow.strings = strings;
        await this.nwindow.loadTrueFonts();
        if (this.mainWnd) void this.mainWnd.actionWnd.setActions(strings);
        if (this.mainWnd) void this.mainWnd.questWnd.setStrings(strings);
        if (this.mainWnd) this.mainWnd.clanWnd.setStrings(strings);
        if (this.gmClanWnd) this.gmClanWnd.setStrings(strings);
        if (this.petWnd) void this.petWnd.setActions(strings);
        if (this.summonedWnd) void this.summonedWnd.setActions(strings);
        this.nwindow.invalidate();
    }

    public getStrings() { return this.strings; }
    public addPartyMember(member: GamePackets.PartyMember_T, leaderId: number, lootType: GamePackets.PartyLootType_T) {
        this.partyWnd.addMember(member, leaderId, lootType);
        this.botsWnd.onPartyMember(member.name);
    }
    public updatePartyMember(member: GamePackets.PartyMember_T) { this.partyWnd.updateMember(member); }
    public deletePartyMember(name: string) { this.partyWnd.deleteMember(name); }
    public deleteAllPartyMembers() { this.partyWnd.deleteAll(); }
    public showQuestInfo() { this.questListInfoWnd.show(); }
    public showCalculator(itemId: number) { if (itemId === 4393) this.calcWnd.show(); } // NWindow 0x10069840 only opens for the Calculator item
    public async showXMasSeal(itemId: number) { await this.xmasSealWnd.toggle(itemId); }
    public showSiegeInfo(info: GamePackets.SiegeInfo_T) { this.siegeInfoWnd.show(info, this.manNetwork.actors.userInfo.clanId); }
    public showManorSeedInfo(info: GamePackets.ManorSeedInfo_T, manors: GamePackets.ManorEntry_T[]) { this.manorInfoWnd.showSeedInfo(info, manors); }
    public showManorCropInfo(info: GamePackets.ManorCropInfo_T, manors: GamePackets.ManorEntry_T[]) { this.manorInfoWnd.showCropInfo(info, manors); }
    public showManorSeedSetting(settings: GamePackets.ManorSeedSettings_T) { this.manorSeedSettingWnd.show(settings); }
    public showManorCropSetting(settings: GamePackets.ManorCropSettings_T) { this.manorCropSettingWnd.show(settings); }
    public showManorDefaultInfo(info: GamePackets.ManorDefaultInfo_T) { this.manorInfoWnd.showDefaultInfo(info); }
    public showManorSellCropList(info: GamePackets.ManorSellCropList_T) { this.manorCropSellWnd.showSellCropList(info); }
    public showManorProcureCropDetail(detail: GamePackets.ManorProcureCropDetail_T) { this.manorCropSellWnd.changeWnd.showDetail(detail); }
    public setSiegeClans(isDefender: boolean, list: GamePackets.SiegeClanList_T) { this.siegeInfoWnd.setClans(isDefender, list.clans); }

    public setPetInfo(info: GamePackets.PetStatus_T) {
        this.petWnd.setInfo(info);
        this.summonedWnd.setInfo(info);
        this.petStatusWnd.setInfo(info);
        this.summonedStatusWnd.setInfo(info);
    }

    public showPetStatus(statusType: GamePackets.PetStatusType_T) {
        if (this.screen !== "world" && this.screen !== "loading") return;

        this.prepareWorld();
        (statusType === GamePackets.PetStatusType_T.Summon ? this.summonedStatusWnd : this.petStatusWnd).showStatus();
    }

    public setPetStatusEffects(spelled: GamePackets.PartySpelled_T) {
        if (spelled.type === GamePackets.PartySpelledType_T.PLAYER) this.partyWnd.setEffects(spelled.objectId, spelled.effects);
        else if (spelled.type === GamePackets.PartySpelledType_T.PET) this.petStatusWnd.setEffects(spelled.effects);
        else if (spelled.type === GamePackets.PartySpelledType_T.SUMMON) this.summonedStatusWnd.setEffects(spelled.effects);
    }

    public setSummonRemainTime(maximum: number, remaining: number) { this.summonedStatusWnd.setRemainTime(maximum, remaining); }
    public setPetRenameAvailable(available: boolean) { this.petWnd.setRenameAvailable(available); }
    public showPet(statusType = GamePackets.PetStatusType_T.Pet) {
        const wnd = statusType === GamePackets.PetStatusType_T.Summon ? this.summonedWnd : this.petWnd;

        wnd.setVisible(true);
        this.nwindow.playWindowSound();
        wnd.element.focus();
    }
    public hidePet() {
        this.petWnd.setVisible(false);
        this.summonedWnd.setVisible(false);
        this.petStatusWnd.setVisible(false);
        this.summonedStatusWnd.setVisible(false);
        this.summonedStatusWnd.resetGauge();
        this.nwindow.playWindowCloseSound();
    }
    public isCorpseSelect() { return this.inputCorpseSelect; }
    public getInputModifiers() { return [this.inputCtrl, this.inputShift]; }
    public sendMacroText(text: string) { this.chatWnd.sendText(text, this.inputShift); }

    protected onSkillDrop(event: DragEvent) {
        const skillType = event.dataTransfer.types.includes("application/x-lineage-skill");
        const actionType = event.dataTransfer.types.includes("application/x-lineage-action");

        if (this.screen !== "world" || !skillType && !actionType) return;

        const [wnd, slot] = this.getShortCutSlot(event.clientX, event.clientY);

        if (slot < 0) return;

        event.preventDefault();
        event.stopPropagation();
        event.dataTransfer.dropEffect = "copy";

        if (event.type === "drop") {
            if (skillType) this.manNetwork.registerSkillShortCut(Number(event.dataTransfer.getData("application/x-lineage-skill")), wnd.getPage(), slot);
            else this.manNetwork.registerActionShortCut(Number(event.dataTransfer.getData("application/x-lineage-action")), wnd.getPage(), slot);
        }
    }

    protected onSkillPointerDown(event: PointerEvent) {
        if (event.button !== 0 || this.screen !== "world" || !this.skillWnd) return;

        const target = event.target as Element;
        const button = target && target.closest ? target.closest("[data-skill-id], [data-action-id]") as HTMLElement : null;

        if (!button || !this.mainWnd.element.contains(button) && !this.petWnd.element.contains(button) && !this.summonedWnd.element.contains(button) || button.getAttribute("aria-disabled") === "true") return;

        const skillId = button.dataset.skillId, actionId = button.dataset.actionId;
        this.skillPointerDrag = { type: skillId ? "skill" : "action", id: Number(skillId || actionId), pointerId: event.pointerId, icon: button.dataset.icon, button, isDragging: false };
    }

    protected onSkillPointerMove(event: PointerEvent) {
        const drag = this.skillPointerDrag;

        if (!drag || drag.pointerId !== event.pointerId) return;
        if (!(event.buttons & 1) || !drag.button.getClientRects().length) {
            this.endSkillPointerDrag();
            return;
        }
        if (!drag.isDragging) {
            drag.isDragging = true;
            this.nwindow.setCursor(`url(${this.layer.getWrapUrl(drag.icon)}) 16 16, default`);
            document.documentElement.classList.add("ndom-item-drag");
        }

        this.macroWnd.highlightCommand(event.clientX, event.clientY);

        event.preventDefault();
    }

    protected onSkillPointerUp(event: PointerEvent) {
        const drag = this.skillPointerDrag;

        if (!drag || drag.pointerId !== event.pointerId || event.button !== 0) return;

        this.endSkillPointerDrag();
        if (!drag.button.getClientRects().length) return;
        if (drag.type === "skill" ? this.macroWnd.dropCommand(this.skillWnd.getMacroCommand(drag.id), event.clientX, event.clientY) : this.macroWnd.dropAction(drag.id, event.clientX, event.clientY)) {
            event.preventDefault();
            return;
        }
        if (event.target instanceof Element && event.target.closest(".ndom-layer") && !this.getShortCutWnds().some(wnd => wnd.element.contains(event.target as Element))) return;

        event.preventDefault();
        this.registerSkillDrop(drag.type, drag.id, event.clientX, event.clientY);
    }

    protected onSkillPointerCancel(event: PointerEvent) {
        if (this.skillPointerDrag?.pointerId === event.pointerId) this.endSkillPointerDrag();
    }

    protected endSkillPointerDrag() {
        if (!this.skillPointerDrag) return;

        if (this.skillPointerDrag.type === "skill") this.skillWnd.clearSelection();
        else if (this.mainWnd.element.contains(this.skillPointerDrag.button)) this.mainWnd.actionWnd.clearSelection();
        this.skillPointerDrag = null;
        this.nwindow.setCursor("");
        document.documentElement.classList.remove("ndom-item-drag");
    }

    protected getShortCutWnds() { return [this.shortCutWnd, ...this.extraShortCutWnds]; }

    protected getShortCutSlot(clientX: number, clientY: number): [ShortCutWndView_T, number] {
        const target = document.elementFromPoint(clientX, clientY), wnd = this.getShortCutWnds().find(wnd => wnd.element.contains(target));

        return wnd ? [wnd, wnd.getSlotAtClient(clientX, clientY)] : [null, -1];
    }

    protected getShortCutBarCount() { return this.isTouch ? 0 : Number(localStorage.getItem(this.getShortCutBarsKey()) ?? EXTRA_SHORTCUT_BARS); }

    protected clearShortCutBars() { // skills and items are dragged to the bars, so no window opens over them
        const getRect = ({ style }: HTMLElement) => [style.left, style.top, style.width, style.height].map(parseFloat);
        const [, top, , barHeight] = getRect(this.shortCutWnd.element);
        let limit = Math.trunc(this.nwindow.canvas.width);

        for (const { element } of this.getShortCutWnds().slice(0, this.getShortCutBarCount() + 1)) { // only the bars left at the right edge
            const [left, , width, height] = getRect(element);

            if (width > height || left + width < limit) break;
            limit = left;
        }
        for (const { element } of this.getDOMWindows()) {
            const [left, y, width, height] = getRect(element);

            if (element.classList.contains("ndom-opaque") || width > limit || left + width <= limit || y >= top + barHeight || y + height <= top) continue;

            this.layer.place(element, limit - width, y);
        }
    }

    protected showShortCutBars(isVisible: boolean) {
        const count = this.getShortCutBarCount();

        this.shortCutWnd.setVisible(isVisible);
        this.extraShortCutWnds.forEach((wnd, index) => wnd.setVisible(isVisible && index < count));
    }

    protected getShortCutBarsKey() { return `wnd:${this.nwindow.getWindowOwner()}:ShortCutWnd:bars`; }

    protected toggleShortCutBars() { // none, one, two and round again
        localStorage.setItem(this.getShortCutBarsKey(), String((this.getShortCutBarCount() + 1) % (EXTRA_SHORTCUT_BARS + 1)));
        this.placeScreens();
        this.showShortCutBars(true);
    }

    protected registerSkillDrop(type: "skill" | "action" | "item" | "petItem" | "macro" | "recipe", id: number, clientX: number, clientY: number) {
        if (this.screen !== "world") return false;

        const [wnd, slot] = this.getShortCutSlot(clientX, clientY);

        if (slot < 0) return false;
        if (wnd.isLocked()) return true;

        if (type === "skill") this.manNetwork.registerSkillShortCut(id, wnd.getPage(), slot);
        else if (type === "action") this.manNetwork.registerActionShortCut(id, wnd.getPage(), slot);
        else if (type === "recipe") this.manNetwork.registerRecipeShortCut(id, wnd.getPage(), slot);
        else if (type === "macro") this.manNetwork.registerMacroShortCut(id, wnd.getPage(), slot);
        else if (type === "petItem") this.manNetwork.registerPetItemShortCut(id, wnd.getPage(), slot);
        else this.manNetwork.registerItemShortCut(id, wnd.getPage(), slot); // 0x1007a1e0(1, page * 12 + slot, objectId, 1)

        return true;
    }

    public async createScreens() {
        if (this.loginWnd) return;

        await this.nwindow.ready;

        await this.layer.loadTextures([...new Set([...this.skin.getTextures(this.strings), TEX_START_BACK])]);

        const network = this.manNetwork, render = this.manRender;

        this.playerStatusWnd = this.skin.createPlayerStatusWnd(this.layer);
        this.petStatusWnd = this.skin.createPetStatusWnd(this.layer, GamePackets.PetStatusType_T.Pet);
        this.partyWnd = this.skin.createPartyWnd(this.layer);
        this.calcWnd = this.skin.createCalcWnd(this.layer);
        this.questListInfoWnd = this.skin.createQuestListInfoWnd(this.layer);
        this.questListInfoWnd.onLocation = quest => {
            const location = { id: quest.id, name: this.strings.npcNames[quest.startNpcId], x: quest.entityX, y: quest.entityY, z: quest.entityZ, isHuntingTarget: quest.isHuntingTarget };

            this.mapWnd.setQuestLocation(location);
            this.manNetwork.community.questArrowDestination = location;
            this.manNetwork.community.isQuestArrowOn = true;
            this.manNetwork.community.mapMarkers.length = 0;
            this.mapWnd.setTargetLocations(this.manNetwork.community.mapMarkers);
        };
        this.xmasSealWnd = this.skin.createXMasSealWnd(this.layer);
        this.siegeInfoWnd = this.skin.createSiegeInfoWnd(this.layer);
        this.manorInfoWnd = this.skin.createManorInfoWnd(this.layer);
        this.manorInfoWnd.onBypass = command => network.bypass(command);
        this.manorSeedSettingWnd = this.skin.createManorSeedSettingWnd(this.layer);
        this.manorCropSettingWnd = this.skin.createManorCropSettingWnd(this.layer);
        for (const wnd of [this.manorSeedSettingWnd, this.manorCropSettingWnd]) {
            wnd.setAlertHandler(text => this.dialogBox.show(text, DialogType_T.OK, null, true, 0, undefined, true));
            wnd.onConfirm = (text, onOk) => this.dialogBox.show(text, DialogType_T.OK_CANCEL, isOk => { if (isOk) onOk(); }, true);
        }
        this.manorSeedSettingWnd.onSubmit = (manorId, items) => network.setManorSeeds(manorId, items);
        this.manorCropSettingWnd.onSubmit = (manorId, items) => network.setManorCrops(manorId, items);
        this.manorCropSellWnd = this.skin.createManorCropSellWnd(this.layer);
        this.manorCropSellWnd.onBypass = command => network.bypass(command);
        this.manorCropSellWnd.onProcure = items => network.procureCrops(items);
        this.siegeInfoWnd.setCrestGetter((clanId, isAlly) => {
            const info = network.community.pledgeInfos.get(clanId);

            return info ? isAlly ? info.allyCrest : info.crest : null;
        });
        this.siegeInfoWnd.onSetTime = (castleId, time, label) => this.siegeConfirm(SystemMessage_T.ConfirmSetSiegeTime, label, () => network.requestSetCastleSiegeTime(castleId, time));
        this.siegeInfoWnd.onRequestList = (castleId, isDefender) => isDefender ? network.requestSiegeDefenderList(castleId) : network.requestSiegeAttackerList(castleId);
        this.siegeInfoWnd.onParticipate = (castleId, isDefender) => this.siegeConfirm(
            isDefender ? SystemMessage_T.ConfirmSiegeDefenderRegistration : SystemMessage_T.ConfirmSiegeAttackerRegistration,
            this.strings.residences[castleId],
            () => network.requestJoinSiege(castleId, !isDefender, true)
        ); // 0x1010ac40
        this.siegeInfoWnd.onCancelApplication = (castleId, isDefender) => this.siegeConfirm(SystemMessage_T.ConfirmCancelSiegeRegistration, this.strings.residences[castleId], () => network.requestJoinSiege(castleId, !isDefender, false)); // 0x1010ad20
        this.siegeInfoWnd.onApprove = (castleId, clan) => this.siegeConfirm(SystemMessage_T.ConfirmApproveSiegeDefender, clan.name, () => network.confirmSiegeWaitingList(castleId, clan.clanId, true)); // 0x1010ae00
        this.siegeInfoWnd.onRefuse = (castleId, clan) => this.siegeConfirm(SystemMessage_T.ConfirmRejectSiegeDefender, clan.name, () => network.confirmSiegeWaitingList(castleId, clan.clanId, false)); // 0x1010af20
        this.summonedStatusWnd = this.skin.createPetStatusWnd(this.layer, GamePackets.PetStatusType_T.Summon);
        this.abnormalStatusWnd = this.skin.createAbnormalStatusWnd(this.layer);
        this.abnormalStatusWnd.onEnding = names => {
            if (!this.options.game.buffAlert) return;

            this.addSystemMessage(`Ends in a minute: ${names.join(", ")}.`, NWindowStyle.CON_LIGHT_YELLOW_COLOR);
            void this.manNetwork.getParent().getComponent("audio").playInterfaceSound("ItemSound3.sys_battle_count");
        };
        this.targetStatusWnd = this.skin.createTargetStatusWnd(this.layer);
        this.restartMenuWnd = this.skin.createRestartMenuWnd(this.layer);
        this.shortCutWnd = this.skin.createShortCutWnd(this.layer, this.skillCoolTimes);
        this.extraShortCutWnds = Array.from({ length: EXTRA_SHORTCUT_BARS }, (_, i) => this.skin.createShortCutWnd(this.layer, this.skillCoolTimes, i + 1));
        this.shortCutWnd.onToggleBars = () => this.toggleShortCutBars();
        this.chatFilterWnd = this.skin.createChatFilterWnd(this.layer);
        this.chatWnd = this.skin.createChatWnd(this.layer, this.chatFilterWnd.element);
        this.messengerWnd = this.skin.createMessengerWnd(this.layer, true);
        this.messengerWnd.onSend = (peer, message) => network.sendFriendMessage(peer, message);
        this.chatWnd.onFriends = () => this.toggleFriends();
        this.broadcastObserverWnd = new NCBroadcastObserverWnd(this.layer);
        this.broadcastGMWnd = new NCBroadcastGMWnd(this.layer);
        this.broadcastGMWnd.onCommand = command => network.sendBypassBuildCmd(command);
        this.observerWnd = this.skin.createObserverWnd(this.layer);
        this.observerWnd.onReturn = () => network.observerReturn();
        this.chatWnd.onOptions = index => {
            if (this.chatFilterWnd.isVisible()) this.chatFilterWnd.setVisible(false);
            else {
                const { systemMsgWnd, systemMsgWndDamage, systemMsgWndExpendableItem } = this.options.game;

                this.chatFilterWnd.show(index, this.chatWnd.getFilter(index), { systemMsgWnd, systemMsgWndDamage, systemMsgWndExpendableItem, hidesCommander: this.chatWnd.getHidesCommander() });
            }
        };
        this.chatWnd.onHideOptions = () => this.chatFilterWnd.setVisible(false);
        this.chatFilterWnd.onApply = (index, filter, { hidesCommander, ...options }) => {
            this.chatWnd.setFilter(index, filter);
            this.chatWnd.setHidesCommander(hidesCommander);
            this.setGameOptions({ ...this.getGameOptions(), ...options });
        };
        this.duelWnd = this.skin.createOlympiadPlayerWnd(this.layer, GamePackets.OlympiadSide_T.PlayerTwo);
        this.duelWnd.element.style.pointerEvents = "none";
        this.olympiadPlayerWnds = [this.skin.createOlympiadPlayerWnd(this.layer, GamePackets.OlympiadSide_T.PlayerOne), this.skin.createOlympiadPlayerWnd(this.layer, GamePackets.OlympiadSide_T.PlayerTwo)];
        this.olympiadAbnormalWnds = [this.skin.createAbnormalStatusWnd(this.layer), this.skin.createAbnormalStatusWnd(this.layer)];
        this.olympiadTargetWnd = this.skin.createOlympiadTargetWnd(this.layer);
        for (let i = 0; i < 2; i++) {
            const player = this.olympiadPlayerWnds[i], abnormal = this.olympiadAbnormalWnds[i].element;

            this.layer.place(abnormal, i === 0 ? 0 : Math.trunc(this.nwindow.canvas.width - parseFloat(player.element.style.width)), 47);
            player.onExpand = delta => this.layer.place(abnormal, parseFloat(abnormal.style.left), parseFloat(abnormal.style.top) + delta);
        }
        this.targetStatusWnd.onClose = () => network.cancelTarget();
        this.restartMenuWnd.onRestart = type => network.requestRestartPoint(type);
        for (const wnd of this.getShortCutWnds()) {
            wnd.onUse = (page, slot) => network.useShortCut(page, slot, this.inputCtrl, this.inputShift);
            wnd.onMove = (page, slot, targetPage, targetSlot) => network.moveShortCut(page, slot, targetPage, targetSlot);
            wnd.onDelete = (page, slot) => network.deleteShortCut(page, slot);
            wnd.onDrop = (page, slot, x, y) => {
                const clientX = x * this.nwindow.canvas.cssScale, clientY = y * this.nwindow.canvas.cssScale, [targetWnd, targetSlot] = this.getShortCutSlot(clientX, clientY);

                if (!targetWnd || targetWnd === wnd) return this.macroWnd.dropCommand(`/${this.getStrings().commands[27]} ${page + 1} ${slot + 1}`, clientX, clientY);
                if (targetSlot >= 0 && (targetWnd.getPage() !== page || targetSlot !== slot)) network.moveShortCut(page, slot, targetWnd.getPage(), targetSlot);
                return true;
            };
            wnd.onDragMove = (x, y) => this.macroWnd.highlightCommand(x * this.nwindow.canvas.cssScale, y * this.nwindow.canvas.cssScale);
            wnd.onDrag = entry => {
                this.nwindow.setCursor(entry ? `url(${this.layer.getWrapUrl(entry.icon)}) 16 16, default` : "");
                document.documentElement.classList.toggle("ndom-item-drag", !!entry);
            };
            wnd.onAutoSoulShot = (page, slot) => network.toggleShortCut(page, slot);
        }
        this.damageText = new DamageText(this.layer);
        this.lowHpEdges = document.createElement("div");
        this.lowHpEdges.className = "low-hp";
        this.lowHpEdges.hidden = true;
        this.layer.root.prepend(this.lowHpEdges);
        this.botsWnd = new NCBotsWnd(this.layer);
        this.botsWnd.onSay = (text, type) => network.say(text, type);
        this.botsWnd.onInvite = name => this.chatWnd.sendText(`/invite ${name}`);
        this.botsWnd.onWindow = window => this.openFromBots(window);
        this.botsWnd.getLevel = () => this.statusInfo.level;
        this.botsWnd.getHunt = () => this.huntStats.getText(this.statusInfo.level, this.statusInfo.exp);
        this.botsWnd.onHuntReset = () => this.huntStats.reset();
        this.storesWnd = new NCStoresWnd(this.layer);
        this.storesWnd.getStores = () => network.items.getNearStores();
        this.storesWnd.getTargetId = () => network.getTargetId();
        this.storesWnd.onSelect = objectId => network.requestPartyMemberAction(objectId, false, false);
        this.atlasWnd = new NCAtlasWnd(this.layer);
        this.atlasWnd.getPlayer = () => ({ x: render.player.position.x, y: render.player.position.y, z: render.player.position.z, level: this.statusInfo.level });
        let guidePlace: GamePackets.Location_T = null;

        this.atlasWnd.onGuide = place => {
            guidePlace = place && { ...place, get z() { return render.player.position.z; } }; // the atlas does not know the height, so it must not delay the arrival
            network.community.questArrowDestination = guidePlace;
            network.community.isQuestArrowOn = !!place;
        };
        this.atlasWnd.isGuiding = () => network.community.isQuestArrowOn && network.community.questArrowDestination === guidePlace;
        this.targetStatusWnd.hasAtlas = npcId => this.atlasWnd.hasMonster(npcId);
        this.targetStatusWnd.onAtlas = npcId => this.atlasWnd.showMonster(npcId);
        this.playerStatusWnd.onClick = () => network.requestAction(render.player, this.inputShift);
        this.chatWnd.onSend = (text, type, target) => network.say(text, type, target);
        this.chatWnd.onBuildCommand = command => network.sendBypassBuildCmd(command);
        this.chatWnd.onCommand = (command, isShift) => network.execCommand(command, isShift, this.inputCtrl, this.inputShift);
        this.chatWnd.onExpandText = text => network.expandChatText(text);
        this.chatWnd.setSystemMsgWnd(this.options.game.systemMsgWnd && !this.isTouch);
        this.chatWnd.setOldChatting(this.options.game.oldChatting);
        this.chatWnd.setSystemMessageFilters(this.options.game.systemMsgWndDamage, this.options.game.systemMsgWndExpendableItem);

        await network.getParent().getComponent("ui").createStatsWindow(this.layer);

        const consoleWindows = new Set(this.layer.root.children);

        this.loginWnd = this.skin.createLoginWnd(this.layer);
        this.loginWnd.onExit = () => { if (loginExitUrl) location.assign(loginExitUrl); };
        this.loginWnd.onLogin = (account, password) => void network.connectLogin(account, password);
        this.loginWnd.auth.onError = text => this.showMessage(text);
        this.loginWnd.loginFunction.onOption = index => { if (index === 2) this.optionWnd.toggle(); else if (index === 4) void this.showReplayList(); };

        this.replayLogoWnd = this.skin.createReplayLogoWnd(this.layer);
        this.replayWnd = this.skin.createReplayWnd(this.layer);
        this.replayWnd.onCancel = () => { this.replayRequest++; this.showLogin(); };
        this.replayWnd.onPlay = (name, lockCamera, showChat) => void this.playReplayFile(name, lockCamera, showChat);
        this.replayWnd.onDelete = name => void this.removeReplayFile(name);
        this.replayWnd.onDownload = name => void this.downloadReplayFile(name);
        this.replayWnd.onImport = files => void this.importReplayFiles(files);

        this.loginServerWnd = this.skin.createLoginServerWnd(this.layer);
        this.loginServerWnd.onSelect = serverId => void network.connectGame(serverId);
        this.loginServerWnd.onCancel = () => network.cancelLogin();
        this.loginServerWnd.serverInfo.viewer.onLink = path => void this.showServerHelp(path.split("\\").pop());
        this.loginServerWnd.serverInfo.viewer.onFile = path => void this.showServerHelp(path.split("\\").pop());
        void this.showServerHelp("server_help.htm");

        this.lobbyWnd = this.skin.createLobbyWnd(this.layer);
        this.lobbyDialogBox = this.skin.createDialogBox(this.layer);
        this.lobbyWnd.element.appendChild(this.lobbyDialogBox.element);
        this.lobbyDialogBox.element.style.pointerEvents = "auto";
        this.lobbyWnd.onSelect = index => network.previewCharacter(index);
        this.lobbyWnd.onStart = index => {
            this.nwindow.playLobbyVoice("char_start");
            network.selectCharacter(index);
        };
        this.lobbyWnd.onCreate = () => network.requestNewCharacter();
        this.lobbyWnd.onDelete = index => this.confirm(this.formatSystemMessage(SystemMessage_T.ConfirmDeleteCharacter, this.characterNames[index]), () => network.deleteCharacter(index), SystemMessage_T.ConfirmDeleteCharacter);
        this.lobbyWnd.onRestore = index => this.confirm(this.nwindow.getSystemMessage(SystemMessage_T.ConfirmCancelCharacterDeletion), () => network.restoreCharacter(index), SystemMessage_T.ConfirmCancelCharacterDeletion);
        this.lobbyWnd.onRelogin = () => network.relogin();
        this.lobbyWnd.onSystemMessage = id => this.showMessage(this.nwindow.getSystemMessage(id));

        this.pawnCreateWnd = this.skin.createPawnCreateWnd(this.layer);
        this.pawnCreateWnd.onCreate = (name, selection) => this.createCharacter(name, selection);
        this.pawnCreateWnd.onBack = () => network.cancelCreate();
        this.pawnCreateWnd.onChange = selection => network.previewCreate(selection);
        this.pawnCreateWnd.onRotate = direction => network.rotateCreatePreview(direction);
        this.pawnCreateWnd.onZoom = isIn => network.zoomCreatePreview(isIn);

        const status = this.characterLoadingStatus;

        status.className = "character-loading-status ndom-opaque";
        status.setAttribute("role", "status");
        status.hidden = true;
        status.style.width = "140px";
        status.style.height = "49px";
        this.layer.setTile(status, 140, 49, 0, 0, 140, 49, TEX_START_BACK);
        this.layer.text(status, "Loading models…", NWindowStyle.LABEL_COLOR);
        this.layer.root.appendChild(status);

        this.loadingWnd = this.skin.createLoadingWnd(this.layer);
        for (const wnd of [this.loginWnd, this.loginServerWnd, this.lobbyWnd, this.pawnCreateWnd, this.loadingWnd]) this.layer.setBackground(wnd.element);

        this.messageWnd = this.skin.createMessageWnd(this.layer);
        this.warningDialogBox = this.skin.createWarningDialogBox(this.layer);
        this.godDialogBox = this.skin.createDialogBox(this.layer);
        const godWindows = new Set(Array.from(this.layer.root.children).filter(wnd => !consoleWindows.has(wnd)));

        this.dialogBox = this.skin.createDialogBox(this.layer);
        this.yesNoDialogBox = this.skin.createDialogBox(this.layer);

        this.npcHtmlViewer = this.skin.createNPCHtmlViewer(this.layer);
        this.npcHtmlViewer.onBypass = command => network.bypass(command);
        this.npcHtmlViewer.onLink = path => network.link(path);
        this.npcHtmlViewer.onFile = path => { void this.loadHtmlFile(this.npcHtmlViewer, path); };
        this.npcHtmlViewer.onConfirm = (text, onOk) => this.confirmLink(text, onOk);
        this.tutorialViewerWnd = this.skin.createTutorialViewerWnd(this.layer);
        this.tutorialViewerWnd.onLink = link => network.tutorialLink(link);
        this.tutorialViewerWnd.onPassCmd = command => network.tutorialPassCmd(command);
        this.tutorialViewerWnd.onFile = path => { void this.loadHtmlFile(this.tutorialViewerWnd, path); };
        this.tutorialBtn = this.skin.createTutorialBtn(this.layer, "Tutorial");
        this.tutorialBtn.onPress = id => network.tutorialQuestionMark(id);
        this.questBtn = this.skin.createTutorialBtn(this.layer, "Quest");
        this.questBtn.onPress = id => {
            this.mainWnd.questWnd.selectQuest(id);
            if (this.mainWnd.isVisible() && this.mainWnd.getSelectedTab() === "quest") network.requestQuestList();
            else this.toggleSkillTab("quest");
        };
        this.mailBtn = this.skin.createTutorialBtn(this.layer, "Mail");
        this.mailBtn.onPress = () => this.communityWnd.openTab(5);
        this.npcItemHtmlViewer = this.skin.createNPCHtmlViewer(this.layer);
        this.npcItemHtmlViewer.onBypass = command => network.bypass(command);
        this.npcItemHtmlViewer.onLink = path => network.link(path);
        this.npcItemHtmlViewer.onFile = path => { void this.loadHtmlFile(this.npcItemHtmlViewer, path); };
        this.npcItemHtmlViewer.onConfirm = (text, onOk) => this.confirmLink(text, onOk);
        this.communityWnd = this.skin.createCommunityWnd(this.layer);
        this.communityWnd.onRequest = () => network.showBoard();
        this.communityWnd.onAction = target => this.communityWnd.viewer.dispatchCommand(target);
        this.communityWnd.viewer.onBypass = command => network.bypass(command);
        this.communityWnd.viewer.onWrite = (kind, arg1, arg2, arg3, arg4, arg5) => network.writeBoard(kind, arg1, arg2, arg3, arg4, arg5);
        this.communityWnd.viewer.onVariableError = id => this.clanError(id);
        this.communityWnd.viewer.isInvalidVariableName = value => !this.nwindow.canvas.hasGlyphs(value);
        this.communityWnd.viewer.onLink = path => network.link(path);
        this.communityWnd.viewer.onConfirm = (text, onOk) => this.confirmLink(text, onOk);
        this.communityWnd.viewer.onFile = async path => {
            const html = await this.manNetwork.getParent().getComponent("asset").getL2Text(path.replace(/^\.\.[\\/]L2text[\\/]/i, ""));

            if (this.screen === "world" && this.communityWnd.isVisible()) await this.communityWnd.viewer.setHtml(html);
        };
        this.helpWnd = this.skin.createNPCHtmlViewer(this.layer, 311, 145, "L2UI_ch3.NpcWnd.Npc2_back");
        this.helpWnd.onLink = path => network.link(path);
        this.helpWnd.onFile = path => { void this.loadHtmlFile(this.helpWnd, path); };
        this.inventoryWnd = this.skin.createInventoryWnd(this.layer);
        this.petWnd = this.skin.createPetWnd(this.layer, this.inventoryWnd);
        this.summonedWnd = this.skin.createSummonedWnd(this.layer, this.inventoryWnd);
        this.summonedWnd.onAction = id => network.useAction(id, this.inputCtrl, this.inputShift);
        this.petWnd.onUseItem = objectId => network.usePetItem(objectId);
        this.petWnd.onAction = id => network.useAction(id, this.inputCtrl, this.inputShift);
        this.petWnd.onGetItem = item => this.transferPetItem(item, false);
        this.petWnd.onRename = () => this.renamePet();
        this.petWnd.onHideBag = owner => {
            for (const dialog of [this.dialogBox, this.yesNoDialogBox])
                if (dialog.owner === owner || dialog.owner === this.petWnd.element && !this.petWnd.isVisible()) dialog.hide();
        };
        this.petWnd.onDropItem = (objectId, clientX, clientY, item) => {
            if (this.registerSkillDrop("petItem", objectId, clientX, clientY)) return true;
            const target = document.elementFromPoint(clientX, clientY);
            if (target && target.closest(".ndom-window")) return false;
            if (this.screen !== "world" || !network.getParent().getComponent("input").traceScreenPoint(clientX, clientY, tmpDropPoint)) return false;

            this.dropInventoryItem(item, tmpDropPoint, true);
            return true;
        };
        this.inventoryWnd.onUse = (item, isRight) => this.useInventoryItem(item, isRight);
        this.inventoryWnd.onDestroy = item => this.destroyInventoryItem(item);
        this.inventoryWnd.onCrystallize = item => this.crystallizeInventoryItem(item);
        this.inventoryWnd.onHideBag = owner => {
            for (const dialog of [this.dialogBox, this.yesNoDialogBox])
                if (dialog.owner === owner) dialog.hide();
        };
        this.inventoryWnd.onUnequip = item => this.unequipInventoryItem(item);
        this.inventoryWnd.onEquip = objectId => network.useItem(objectId);
        this.inventoryWnd.onChoose = objectId => network.chooseInventoryItem(objectId);
        this.inventoryWnd.onDropItem = (objectId, clientX, clientY, item) => {
            const target = document.elementFromPoint(clientX, clientY);

            if (target && this.petWnd.element.contains(target) && item.slot < 0) {
                this.transferPetItem(item, true);
                return false;
            }
            for (const wnd of [this.refineryWnd, this.unrefineryWnd]) if (target && wnd.element.contains(target)) wnd.dropItem(item, target);
            if (this.registerSkillDrop("item", objectId, clientX, clientY)) return true;
            if (target && target.closest(".ndom-window")) return false;
            if (this.screen !== "world" || !network.getParent().getComponent("input").traceScreenPoint(clientX, clientY, tmpDropPoint)) return false;

            this.dropInventoryItem(item, tmpDropPoint);
            return true;
        };
        this.recipeBookWnd = this.skin.createRecipeBookWnd(this.layer);
        this.recipeBookWnd.onOpen = id => network.requestRecipeItemMakeInfo(id);
        this.recipeBookWnd.onDelete = recipe => {
            this.dialogBox.show(
                this.formatSystemMessage(SystemMessage_T.ConfirmDestroyItem, this.strings.itemNames[recipe.itemId]),
                DialogType_T.OK_CANCEL,
                accepted => { if (accepted) network.destroyRecipe(recipe.id); },
                true,
                0,
                SystemMessage_T.ConfirmDestroyItem
            );
            this.dialogBox.owner = this.recipeBookWnd.getGrid();
        };
        this.recipeBookWnd.onDrop = (id, x, y) => {
            this.registerSkillDrop("recipe", id, x, y);
        };
        this.recipeBookWnd.onHide = () => { if (this.dialogBox.owner === this.recipeBookWnd.getGrid()) this.dialogBox.hide(); };
        this.recipeBookWnd.onHideTooltip = () => this.inventoryWnd.hideTooltip();
        this.recipeBookWnd.onTooltip = (recipe, button, isDetailed) => this.inventoryWnd.showTooltip(
            { objectId: recipe.id, itemId: recipe.itemId, name: this.strings.itemNames[recipe.itemId], icon: this.strings.itemIcons[recipe.productId], count: 0, enchant: 0, customType1: 0, customType2: 0, itemClass: -1, bodyPart: 0, info: this.strings.itemInfos[recipe.itemId], slot: -1, isQuest: false, isMoney: false },
            button,
            isDetailed
        );
        this.recipeManufactureWnd = this.skin.createRecipeManufactureWnd(this.layer);
        this.recipeManufactureWnd.onCreate = id => network.makeRecipeItem(id);
        this.recipeManufactureWnd.onBack = isDwarven => network.openRecipeBook(isDwarven);
        this.recipeTreeWnd = this.skin.createRecipeTreeWnd(this.layer);
        this.recipeManufactureWnd.onTree = recipe => {
            if (this.recipeTreeWnd.isVisible()) this.recipeTreeWnd.setVisible(false);
            else void this.recipeTreeWnd.show(recipe, this.inventory);
        };
        this.recipeManufactureWnd.onHideTooltip = () => this.inventoryWnd.hideTooltip();
        this.recipeManufactureWnd.onTooltip = (material, button) => this.inventoryWnd.showTooltip(
            { objectId: material.itemId, itemId: material.itemId, name: this.strings.itemNames[material.itemId], icon: this.strings.itemIcons[material.itemId], count: material.count, maxCount: material.required, enchant: 0, customType1: 0, customType2: 0, itemClass: -1, bodyPart: 0, info: this.strings.itemInfos[material.itemId], slot: -1, isQuest: false, isMoney: false },
            button,
            true,
            ItemTooltipContext_T.Materials
        );
        this.recipeShopWnd = this.skin.createRecipeShopWnd(this.layer);
        this.recipeShopWnd.onStart = entries => {
            network.setRecipeShopList(entries);
            saveLastStore(this.nwindow.getWindowOwner(), this.recipeShopWnd.storeKind, { message: network.getOwnRecipeShopMessage(), isPackage: false, entries: entries.map(entry => ({ id: entry.recipeId, enchant: 0, count: 1, price: entry.cost })) });
        };
        this.recipeShopWnd.onRepeat = store => { if (store.message) network.setRecipeShopMessage(store.message); };
        this.recipeShopWnd.onQuit = () => network.quitRecipeShopManage();
        this.recipeShopWnd.onCancel = () => network.quitRecipeShopManage();
        this.recipeShopWnd.onMessage = () => {
            this.dialogBox.showText(this.nwindow.getSystemMessage(SystemMessage_T.EnterStoreMessage), message => {
                if (message) network.setRecipeShopMessage(message);
                return true;
            }, network.getOwnRecipeShopMessage(), 294, SystemMessage_T.EnterStoreMessage);
        };
        this.recipeShopWnd.onPrice = row => {
            this.dialogBox.showQuantity(this.formatSystemMessage(SystemMessage_T.EnterManufacturingPrice, this.strings.itemNames[row.recipe.itemId]), 0, this.strings.itemInfos[row.recipe.itemId].consumeType, (price, value) => {
                if (value) this.recipeShopWnd.transfer(row, price);
            }, id => this.dialogBox.show(this.nwindow.getSystemMessage(id), DialogType_T.OK, null, true, 0, id), true, SystemMessage_T.EnterManufacturingPrice);
            this.dialogBox.owner = this.recipeShopWnd.getGrid(0);
        };
        this.recipeShopWnd.onHideTooltip = () => this.inventoryWnd.hideTooltip();
        this.recipeShopWnd.onTooltip = (row, button, context, isDetailed) => {
            const recipe = row.recipe;

            this.inventoryWnd.showTooltip(
                { objectId: recipe.id, itemId: recipe.itemId, name: this.strings.itemNames[recipe.itemId], icon: this.strings.itemIcons[recipe.productId], count: 0, enchant: 0, customType1: 0, customType2: 0, itemClass: -1, bodyPart: 0, info: this.strings.itemInfos[recipe.itemId], slot: -1, isQuest: false, isMoney: false },
                button,
                isDetailed,
                context,
                row.price,
                ItemTooltipFlags_T.WeightOnly
            );
        };
        this.recipeBuyListWnd = this.skin.createRecipeBuyListWnd(this.layer);
        this.recipeBuyListWnd.onOpen = (objectId, recipeId) => network.requestRecipeShopMakeInfo(objectId, recipeId);
        this.recipeBuyManufactureWnd = this.skin.createRecipeBuyManufactureWnd(this.layer);
        this.recipeBuyManufactureWnd.onShopCreate = (objectId, recipeId, price) => network.makeRecipeShopItem(objectId, recipeId, price);
        this.recipeBuyManufactureWnd.onShopBack = objectId => network.recipeShopManagePrev(objectId);
        this.recipeBuyManufactureWnd.onTree = this.recipeManufactureWnd.onTree;
        this.recipeBuyManufactureWnd.onTooltip = this.recipeManufactureWnd.onTooltip;
        this.recipeBuyManufactureWnd.onHideTooltip = this.recipeManufactureWnd.onHideTooltip;
        for (const wnd of [this.recipeManufactureWnd, this.recipeBuyManufactureWnd]) {
            wnd.onSelect = () => { if (this.dialogBox.isOpen() && !this.dialogBox.isYesNo()) this.dialogBox.hide(); };
            wnd.onFocusDialog = () => { if (this.dialogBox.isOpen()) this.dialogBox.focus(); };
            wnd.onHide = () => { if (this.dialogBox.owner === wnd.getGrid()) this.dialogBox.hide(); };
        }
        this.hennaListWnd = this.skin.createHennaListWnd(this.layer);
        this.hennaListWnd.onOpen = (symbolId, isRemove) => {
            if (isRemove) network.requestHennaUnequipInfo(symbolId);
            else network.requestHennaItemInfo(symbolId);
        };
        this.refineryWnd = this.skin.createRefineryWnd(this.layer);
        this.refineryWnd.onConfirm = (objectIds, count) => network.confirmRefinery(objectIds, count);
        this.refineryWnd.onRefine = (objectIds, count) => network.refine(objectIds, count);
        this.refineryWnd.onQuantity = (item, onResult) => {
            this.dialogBox.showQuantity(this.formatSystemMessage(SystemMessage_T.MoveItemQuantity, item.name), item.count, item.info.consumeType, onResult, id => this.dialogBox.show(this.nwindow.getSystemMessage(id), DialogType_T.OK, null, true, 0, id), false, SystemMessage_T.MoveItemQuantity);
            this.dialogBox.owner = this.refineryWnd.element;
        };
        this.unrefineryWnd = this.skin.createUnrefineryWnd(this.layer);
        this.unrefineryWnd.onConfirm = objectId => network.confirmUnrefinery(objectId);
        this.unrefineryWnd.onRemove = objectId => network.unrefine(objectId);
        for (const wnd of [this.refineryWnd, this.unrefineryWnd]) {
            wnd.onTooltip = (item, button, isDetailed) => this.inventoryWnd.showTooltip(item, button, isDetailed);
            wnd.onHideTooltip = () => this.inventoryWnd.hideTooltip();
        }
        this.itemEnchantWnd = this.skin.createItemEnchantWnd(this.layer);
        this.itemEnchantWnd.onConfirm = objectId => network.chooseInventoryItem(objectId);
        this.itemEnchantWnd.onTooltip = (item, button, isDetailed) => this.inventoryWnd.showTooltip(item, button, isDetailed);
        this.itemEnchantWnd.onHideTooltip = () => this.inventoryWnd.hideTooltip();
        this.ssqMainBoard = this.skin.createSSQMainBoard(this.layer);
        this.ssqMainBoard.onRequest = page => network.requestSSQStatus(page);
        this.hennaInfoWnd = this.skin.createHennaInfoWnd(this.layer);
        this.hennaInfoWnd.onBack = isRemove => {
            if (isRemove) network.requestHennaUnequipList();
            else network.requestHennaList();
        };
        this.hennaInfoWnd.onConfirm = (symbolId, isRemove) => {
            if (isRemove) network.unequipHenna(symbolId);
            else network.equipHenna(symbolId);
        };
        this.matchWnd = this.skin.createMatchWnd(this.layer);
        this.matchWnd.onConfig = (page, location, level) => network.requestPartyMatchConfig(page, location, level);
        this.matchWnd.onJoin = (roomId, location) => network.requestPartyMatchDetail(roomId, location);
        this.matchWnd.onCreate = () => this.partyRoomMakingWnd.showCreate(this.statusInfo.level, this.options.game.partyLooting);
        this.partyRoomMakingWnd = this.skin.createPartyRoomMakingWnd(this.layer);
        this.partyRoomMakingWnd.getLootType = () => this.options.game.partyLooting;
        this.partyRoomMakingWnd.onSubmit = settings => network.requestPartyMatchList(settings.roomId, settings.maxMembers, settings.minLevel, settings.maxLevel, settings.lootType, settings.title);
        this.partyRoomWnd = this.skin.createPartyRoomWnd(this.layer);
        this.partyRoomWnd.onSettings = detail => this.partyRoomMakingWnd.showEdit(detail, this.options.game.partyLooting);
        this.partyRoomWnd.onKick = objectId => network.oustFromPartyRoom(objectId);
        this.partyRoomWnd.onInvite = (name, lootType) => network.inviteToParty(name, lootType);
        this.partyRoomWnd.onTerminate = mode => {
            const detail = network.getPartyMatchDetail();

            if (mode === GamePackets.PartyRoomRole_T.Owner) network.dismissPartyRoom(detail.roomId);
            else network.withdrawPartyRoom(detail.roomId);
        };
        this.partyWaitWnd = this.skin.createPartyWaitWnd(this.layer);
        this.partyWaitWnd.onRequest = (page, minLevel, maxLevel) => network.requestPartyWaitingList(page, minLevel, maxLevel);
        this.partyWaitWnd.onWhisper = name => this.chatWnd.startWhisper(name);
        this.partyWaitWnd.onInvite = (name, level) => {
            if (this.partyRoomWnd.isVisible()) network.inviteToPartyRoom(name);
            else this.partyRoomMakingWnd.showCreate(this.statusInfo.level, this.options.game.partyLooting, { name, level });
        };
        this.partyRoomMakingWnd.onInvite = name => network.inviteToPartyRoom(name);
        this.matchWnd.onHide = () => { this.partyWaitWnd.setVisible(false); network.exitPartyWaitingRoom(); };
        this.matchWnd.onWaitingList = () => {
            if (this.partyWaitWnd.isVisible()) this.partyWaitWnd.setVisible(false);
            else this.partyWaitWnd.open(true);
        };
        this.partyRoomWnd.onWaitingList = (detail, isOwner) => {
            if (this.partyWaitWnd.isVisible()) return this.partyWaitWnd.setVisible(false);

            this.partyWaitWnd.setLevels(detail.minLevel, detail.maxLevel);
            this.partyWaitWnd.open(isOwner);
        };
        this.partyRoomWnd.onChat = text => { if (!this.chatWnd.dispatchCommand(text, this.inputShift)) network.say(text, GamePackets.Say2_T.PARTYROOM_ALL); };
        this.trainWnd = this.skin.createTrainWnd(this.layer);
        this.trainWnd.getReputation = () => network.getClanInfo()?.reputation ?? 0;
        this.trainWnd.onInfo = (id, level) => network.requestEnchantSkillInfo(id, level);
        this.trainWnd.onEnchant = (id, level) => network.enchantSkill(id, level);
        this.trainWnd.onAquireInfo = (id, level, mode) => network.requestAquireSkillInfo(id, level, mode);
        this.trainWnd.onAquire = (id, level, mode) => network.aquireSkill(id, level, mode);
        this.manorShopWnd = this.skin.createManorShopWnd(this.layer);
        this.manorShopWnd.onQuantity = (side, item, allCount) => {
            this.dialogBox.showQuantity(this.formatSystemMessage(SystemMessage_T.MoveItemQuantity, this.strings.itemNames[item.itemId]), allCount, this.strings.itemInfos[item.itemId].consumeType, count => {
                const current = this.manorShopWnd.getPressedItem(side);

                if (current && count > 0) this.manorShopWnd.transfer(side, current, Math.min(count, current.count));
            }, id => this.dialogBox.show(this.nwindow.getSystemMessage(id), DialogType_T.OK, null, true, 0, id), false, SystemMessage_T.MoveItemQuantity);
            this.dialogBox.owner = this.manorShopWnd.getGrid(side);
        };
        this.manorShopWnd.onSubmit = (isSell, listId, items) => {
            if (isSell) network.sellCrops(items.map(item => ({ objectId: item.objectId, itemId: item.itemId, count: item.count })), listId);
            else network.buySeeds(items.map(item => ({ itemId: item.itemId, count: item.count })), listId);
        };
        this.shopWnd = this.skin.createShopWnd(this.layer);
        this.privateShopWnd = this.skin.createPrivateShopWnd(this.layer);
        this.privateShopWnd.onRepeat = store => { if (store.message) network.setPrivateStoreMsgSell(store.message); };
        this.privateShopWnd.onQuit = () => network.quitPrivateStoreSell();
        this.privateShopWnd.onClose = () => {
            if (!this.privateShopWnd.isOwnMode()) return;
            network.quitPrivateStoreSell();
            this.privateShopWnd.setVisible(false);
        };
        this.privateShopWnd.onMessage = () => {
            this.dialogBox.showText(this.nwindow.getSystemMessage(SystemMessage_T.EnterStoreMessage), message => {
                if (message) network.setPrivateStoreMsgSell(message);
                return true;
            }, network.getPrivateStoreMsgSell(), 294, SystemMessage_T.EnterStoreMessage);
            this.dialogBox.owner = this.privateShopWnd.getGrid(0);
        };
        this.privateBuyWnd = this.skin.createPrivateBuyWnd(this.layer);
        this.privateBuyWnd.onRepeat = store => { if (store.message) network.setPrivateStoreMsgBuy(store.message); };
        this.privateBuyWnd.onQuit = () => {
            network.quitPrivateStoreBuy();
            this.privateBuyWnd.setVisible(false);
            this.nwindow.playWindowCloseSound();
        };
        this.privateBuyWnd.onClose = () => {
            if (!this.privateBuyWnd.isOwnMode()) return;
            network.quitPrivateStoreBuy();
            this.privateBuyWnd.setVisible(false);
        };
        this.privateBuyWnd.onMessage = () => {
            this.dialogBox.showText(this.nwindow.getSystemMessage(SystemMessage_T.EnterStoreMessage), message => {
                if (message) network.setPrivateStoreMsgBuy(message);
                return true;
            }, network.getPrivateStoreMsgBuy(), 294, SystemMessage_T.EnterStoreMessage);
            this.dialogBox.owner = this.privateBuyWnd.getGrid(0);
        };
        this.vipShopWnd = this.skin.createVIPShopWnd(this.layer, this.inventoryWnd);
        this.vipShopWnd.onHide = () => network.clearMultiSell();
        this.vipShopWnd.onSelect = () => { if (this.dialogBox.isOpen() && this.dialogBox.owner === this.vipShopWnd.element) this.dialogBox.hide(); };
        this.vipShopWnd.onConfirm = (listId, entryId, amount) => {
            this.dialogBox.show(
                this.nwindow.getSystemMessage(SystemMessage_T.ConfirmExchange),
                DialogType_T.OK_CANCEL,
                isOk => { if (isOk) network.chooseMultiSell(listId, entryId, amount); },
                true,
                0,
                SystemMessage_T.ConfirmExchange
            );
            this.dialogBox.owner = this.vipShopWnd.element;
        };
        this.previewShopWnd = this.skin.createShopWnd(this.layer, true);
        this.storeWnd = this.skin.createStoreWnd(this.layer);
        this.gmSkillWnd = this.skin.createGMMagicSkillWnd(this.layer);
        this.gmInventoryWnd = this.skin.createGMInventoryWnd(this.layer);
        this.gmStoreWnd = this.skin.createGMStoreWnd(this.layer);
        this.gmQuestWnd = this.skin.createGMQuestWnd(this.layer);
        this.fishViewportWnd = this.skin.createFishViewportWnd(this.layer, (id, ...params) => this.formatSystemMessage(id, ...params));
        godWindows.add(this.fishViewportWnd.element);
        this.manRender.setViewportSceneCanvas(this.fishViewportWnd.getViewportCanvas());
        this.heroTowerWnd = this.skin.createHeroTowerWnd(this.layer);
        this.heroTowerWnd.onWriteWords = words => network.writeHeroWords(words);
        this.heroTowerWnd.onDiary = classId => network.bypass(`_diary?class=${classId}&page=1`);
        this.heroTowerWnd.setCrestGetter((crestId, isAlly) => network.getHeroCrest(crestId, isAlly));
        this.unionWnd = this.skin.createUnionWnd(this.layer);
        this.unionWnd.onUpdate = () => network.userCommand(CommandType_T.channelinfo);
        this.unionWnd.onLeave = () => network.userCommand(CommandType_T.channelleave);
        this.unionWnd.onOust = name => network.oustFromCommandChannel(name);
        this.unionWnd.onParty = leaderId => network.community.requestCommandChannelParty(leaderId);
        this.unionWnd.detail.onMember = objectId => {
            const member = network.actors.objects.get(objectId);

            if (member?.actor) network.requestAction(member.actor, false, this.inputCtrl);
        };
        this.gmDetailWnd = this.skin.createGMDetailStatusWnd(this.layer);
        this.gmWnd = this.skin.createGMWnd(this.layer);
        this.gmWnd.onView = (target, kind) => [this.gmDetailWnd, this.gmClanWnd, this.gmSkillWnd, this.gmQuestWnd, this.gmInventoryWnd, this.gmStoreWnd][kind - 1].toggle(target);
        this.gmWnd.onCommand = command => network.sendBypassBuildCmd(command);
        this.gmWnd.onMessage = id => this.addSystemMessage(this.nwindow.getSystemMessage(id), this.strings.systemMessageColors[id]);
        this.gmWnd.onInfo = text => this.dialogBox.show(text, DialogType_T.OK, null);
        this.gmWnd.onConfirm = (id, target, onReply) => this.dialogBox.show(this.formatSystemMessage(id, target), DialogType_T.OK_CANCEL, onReply, true, 0, id);
        this.gmWnd.onServerTransfer = id => network.startGMServerTransfer(id);
        this.gmClanWnd = this.skin.createGMClanWnd(this.layer);
        this.olympiadControlWnd = this.skin.createOlympiadControlWnd(this.layer);
        this.olympiadControlWnd.onStopObserving = () => network.endOlympiadObserver();
        this.olympiadControlWnd.onOtherGame = () => network.requestOlympiadMatchList();
        this.gmQuestWnd.onShowQuestList = () => network.requestQuestList();
        for (const wnd of [this.gmSkillWnd, this.gmInventoryWnd, this.gmStoreWnd, this.gmQuestWnd, this.gmDetailWnd, this.gmClanWnd]) wnd.onRequest = (target, kind) => network.gmCommand(target, kind);
        this.gmSkillWnd.skillWnd.onDragMove = event => this.macroWnd.highlightCommand(event.clientX, event.clientY);
        this.gmSkillWnd.skillWnd.onDragEnd = () => this.macroWnd.highlightCommand(-1, -1);
        this.gmStoreWnd.onQuantity = (side, item, maxCount) => {
            this.dialogBox.showQuantity(
                this.formatSystemMessage(SystemMessage_T.MoveItemQuantity, this.strings.itemNames[item.itemId]),
                maxCount,
                this.strings.itemInfos[item.itemId].consumeType,
                count => this.gmStoreWnd.transferQuantity(side, count),
                id => this.dialogBox.show(this.nwindow.getSystemMessage(id), DialogType_T.OK, null, true, 0, id),
                false,
                SystemMessage_T.MoveItemQuantity
            );
            this.dialogBox.owner = this.gmStoreWnd.getGrid(side);
        };
        for (const wnd of [this.storeWnd, this.gmStoreWnd]) {
            wnd.onDrop = (side, target) => {
                for (const destination of [this.storeWnd, this.gmStoreWnd]) {
                    for (let targetSide = 0; targetSide < 2; targetSide++) {
                        const list = destination.getGrid(targetSide);

                        if (!(list.content.contains(target) || target === list)) continue;

                        wnd.setDestination(side, destination, targetSide);
                        return true;
                    }
                }
                return false;
            };
            wnd.onTransfer = () => this.storeWnd.updateFee();
        }
        this.deliverWnd = this.skin.createDeliverWnd(this.layer);
        this.selectDeliverWnd = this.skin.createSelectDeliverWnd(this.layer);
        this.selectDeliverWnd.onConfirm = objectId => network.requestPackageSendableItemList(objectId);
        for (const wnd of [this.shopWnd, this.previewShopWnd, this.storeWnd, this.deliverWnd, this.privateShopWnd, this.privateBuyWnd, this.manorShopWnd, this.gmStoreWnd]) {
            wnd.onHideTooltip = () => this.inventoryWnd.hideTooltip();
            wnd.onTooltip = (item, button, isDetailed, context) => this.inventoryWnd.showTooltip(
                { maxCount: wnd === this.privateBuyWnd ? this.privateBuyWnd.getMaxCount(item) : 0, objectId: item.objectId, itemId: item.itemId, name: this.strings.itemNames[item.itemId], icon: this.strings.itemIcons[item.itemId], count: wnd === this.privateBuyWnd ? this.privateBuyWnd.getTooltipCount(item) : item.count, enchant: item.enchantLevel, customType1: "customType1" in item ? item.customType1 as number : 0, customType2: item.customType2, augmentationId: "augmentationId" in item ? item.augmentationId as number : 0, itemClass: item.type2, bodyPart: item.bodyPart, info: this.strings.itemInfos[item.itemId], slot: -1, isQuest: item.type2 === GamePackets.ItemType2_T.TYPE2_QUEST, isMoney: item.type2 === GamePackets.ItemType2_T.TYPE2_MONEY },
                button,
                isDetailed,
                context,
                item.price
            );
            wnd.onSelect = () => { if (this.dialogBox.isOpen() && !this.dialogBox.isYesNo()) this.dialogBox.hide(); };
            wnd.onFocusDialog = () => { if (this.dialogBox.isOpen()) this.dialogBox.focus(); };
            wnd.onHide = () => { if (this.dialogBox.owner === wnd.element || this.dialogBox.owner === wnd.getGrid(0) || this.dialogBox.owner === wnd.getGrid(1)) this.dialogBox.hide(); };
            if (wnd === this.manorShopWnd || wnd === this.gmStoreWnd) continue;
            wnd.onMove = (side, item, isPointer, isDrag) => {
                if (wnd === this.privateBuyWnd && this.privateBuyWnd.isOwnMode()) {
                    const quantity = () => {
                        const selected = wnd.getPressedItem(side);

                        if (!selected) return;
                        const consumeType = this.strings.itemInfos[selected.itemId].consumeType;
                        const isStackable = consumeType >= ItemConsumeType_T.Charge && consumeType <= ItemConsumeType_T.Asset;
                        const needsQuantity = side === 0 || isStackable && (isDrag ? this.privateBuyWnd.getOwnedCount(selected) > 1 : isPointer || selected.count > 1);

                        if (!needsQuantity) { wnd.transfer(side, selected, 1); return; }
                        const messageId = side === 0 ? SystemMessage_T.PurchaseItemQuantity : SystemMessage_T.PurchaseItemQuantityAlternate;
                        const allCount = side === 0 ? this.privateBuyWnd.getOwnedCount(selected) : selected.count | 0;

                        this.dialogBox.showQuantity(this.formatSystemMessage(messageId, this.strings.itemNames[selected.itemId]), allCount, consumeType, count => {
                            const current = wnd.getPressedItem(side);

                            if (current && count > 0) wnd.transfer(side, current, Math.min(count, 1e8));
                        }, id => { this.dialogBox.show(this.nwindow.getSystemMessage(id), DialogType_T.OK, null, true, 0, id); }, false, messageId);
                        this.dialogBox.owner = wnd.getGrid(side);
                    };

                    if (side === 1) { quantity(); return; }
                    this.dialogBox.showQuantity(this.nwindow.getSystemMessage(SystemMessage_T.EnterPrice), 0, this.strings.itemInfos[item.itemId].consumeType, price => {
                        const selected = wnd.getPressedItem(0);

                        if (!selected || price <= 0) return;
                        selected.price = price;
                        const reference = (selected as GamePackets.ShopItem_T & { referencePrice: number }).referencePrice;

                        if (reference > 0 && (price <= Math.trunc(reference / 5) || price >= (reference * 5 | 0))) {
                            this.dialogBox.show(this.nwindow.getSystemMessage(SystemMessage_T.ConfirmUnusualItemPrice), DialogType_T.OK_CANCEL, isOk => { if (isOk) quantity(); }, true, 0, SystemMessage_T.ConfirmUnusualItemPrice);
                            this.dialogBox.owner = wnd.getGrid(0);
                        } else quantity();
                    }, id => { this.dialogBox.show(this.nwindow.getSystemMessage(id), DialogType_T.OK, null, true, 0, id); }, true, SystemMessage_T.EnterPrice);
                    this.dialogBox.owner = wnd.getGrid(0);
                    return;
                }
                if (wnd === this.privateShopWnd && this.privateShopWnd.isOwnMode()) {
                    const quantity = () => {
                        const selected = wnd.getPressedItem(side);

                        if (!selected) return;
                        const consumeType = this.strings.itemInfos[selected.itemId].consumeType;
                        const needsQuantity = consumeType >= ItemConsumeType_T.Charge && consumeType <= ItemConsumeType_T.Asset && (side === 1 && isDrag ? this.privateShopWnd.getOriginalCount(selected) > 1 : selected.count > 1);

                        if (!needsQuantity) { wnd.transfer(side, selected, 1); return; }
                        this.dialogBox.showQuantity(this.formatSystemMessage(SystemMessage_T.MoveItemQuantity, this.strings.itemNames[selected.itemId]), selected.count, consumeType, count => {
                            const current = wnd.getPressedItem(side);

                            if (!current || count <= 0) return;
                            if (count > current.count) {
                                this.addSystemMessage(this.nwindow.getSystemMessage(SystemMessage_T.InputQuantityExceeded), this.strings.systemMessageColors[SystemMessage_T.InputQuantityExceeded]);
                                network.playSystemMessageSound(SystemMessage_T.InputQuantityExceeded);
                                return;
                            }
                            wnd.transfer(side, current, count);
                        }, id => { this.dialogBox.show(this.nwindow.getSystemMessage(id), DialogType_T.OK, null, true, 0, id); }, true, SystemMessage_T.MoveItemQuantity);
                        this.dialogBox.owner = wnd.getGrid(side);
                    };

                    if (side === 1) { quantity(); return; }
                    this.dialogBox.showQuantity(this.formatSystemMessage(SystemMessage_T.EnterSalesPrice, this.strings.itemNames[item.itemId]), 0, this.strings.itemInfos[item.itemId].consumeType, price => {
                        const selected = wnd.getPressedItem(0);

                        if (!selected || price <= 0) return;
                        selected.price = price;
                        const reference = (selected as GamePackets.ShopItem_T & { referencePrice: number }).referencePrice;

                        if (reference > 0 && (price <= Math.trunc(reference / 5) || price >= (reference * 5 | 0))) {
                            this.dialogBox.show(this.nwindow.getSystemMessage(SystemMessage_T.ConfirmUnusualItemPrice), DialogType_T.OK_CANCEL, isOk => { if (isOk) quantity(); }, true, 0, SystemMessage_T.ConfirmUnusualItemPrice);
                            this.dialogBox.owner = wnd.getGrid(0);
                        } else quantity();
                    }, id => { this.dialogBox.show(this.nwindow.getSystemMessage(id), DialogType_T.OK, null, true, 0, id); }, true, SystemMessage_T.EnterSalesPrice);
                    this.dialogBox.owner = wnd.getGrid(0);
                    return;
                }
                if (wnd === this.privateBuyWnd && !this.privateBuyWnd.canMove(item)) return;
                if (wnd === this.privateShopWnd && this.privateShopWnd.isPackageMode()) { wnd.transfer(side, item, 1); return; }
                const consumeType = this.strings.itemInfos[item.itemId].consumeType;
                const isStackable = consumeType >= ItemConsumeType_T.Charge && consumeType <= ItemConsumeType_T.Asset;
                const needsQuantity = isStackable && (wnd === this.privateShopWnd || wnd === this.privateBuyWnd ? isPointer || side === 0 || item.count > 1 : side === 0 && !wnd.isSellMode() && !wnd.isStoreMode() || item.count > 1);

                if (!needsQuantity) { wnd.transfer(side, item, 1); return; }

                this.dialogBox.showQuantity(this.formatSystemMessage(SystemMessage_T.MoveItemQuantity, this.strings.itemNames[item.itemId]), item.count, consumeType, count => {
                    const selected = wnd.getPressedItem(side);

                    if (selected && (wnd === this.privateShopWnd && count > selected.count || wnd === this.privateBuyWnd && count > this.privateBuyWnd.getMaxCount(selected))) {
                        this.addSystemMessage(this.nwindow.getSystemMessage(SystemMessage_T.InputQuantityExceeded), this.strings.systemMessageColors[SystemMessage_T.InputQuantityExceeded]);
                        network.playSystemMessageSound(SystemMessage_T.InputQuantityExceeded);
                        return;
                    }
                    if (selected) wnd.transfer(side, selected, count);
                }, id => { this.dialogBox.show(this.nwindow.getSystemMessage(id), DialogType_T.OK, null, true, 0, id); }, false, SystemMessage_T.MoveItemQuantity);
                this.dialogBox.owner = wnd.isStoreMode() ? wnd.getGrid(side) : wnd.element;
            };
            wnd.onConfirm = (isSell, items) => {
                const entries = items.filter(item => item.count > 0).map(item => ({ id: item.itemId, enchant: item.enchantLevel, count: item.count, price: item.price }));

                if (wnd === this.privateBuyWnd) {
                    if (this.privateBuyWnd.isOwnMode()) {
                        network.setPrivateStoreListBuy(items.filter(item => item.count > 0).map(item => ({ itemId: item.itemId, enchantLevel: item.enchantLevel, type2: item.type2, count: item.count, price: item.price })));
                        saveLastStore(this.nwindow.getWindowOwner(), "buy", { message: network.getPrivateStoreMsgBuy(), isPackage: false, entries });
                        wnd.setVisible(false);
                        return;
                    }
                    const send = () => {
                        network.sellToPrivateStore(this.privateBuyWnd.getOwnerId(), wnd.getItems(1).filter(item => item.count > 0).map(item => ({ objectId: item.objectId, itemId: item.itemId, enchantLevel: item.enchantLevel, type2: item.type2, count: item.count, price: item.price })));
                        wnd.setVisible(false);
                    };

                    if (!this.privateBuyWnd.needsPriceConfirmation()) { send(); return; }

                    this.dialogBox.show(this.nwindow.getSystemMessage(SystemMessage_T.ConfirmUnusualItemPrice), DialogType_T.OK_CANCEL, isOk => { if (isOk) send(); }, true, 0, SystemMessage_T.ConfirmUnusualItemPrice);
                    this.dialogBox.owner = wnd.element;
                    return;
                }
                if (wnd === this.privateShopWnd) {
                    if (this.privateShopWnd.isOwnMode()) {
                        network.setPrivateStoreListSell(this.privateShopWnd.getPackageChecked(), items.filter(item => item.count > 0).map(item => ({ objectId: item.objectId, count: item.count, price: item.price })));
                        saveLastStore(this.nwindow.getWindowOwner(), "sell", { message: network.getPrivateStoreMsgSell(), isPackage: this.privateShopWnd.getPackageChecked(), entries });
                        wnd.setVisible(false);
                        return;
                    }
                    const send = () => {
                        network.buyFromPrivateStore(this.privateShopWnd.getOwnerId(), wnd.getItems(1).filter(item => item.count > 0).map(item => ({ objectId: item.objectId, count: item.count, price: item.price })));
                        wnd.setVisible(false);
                    };

                    if (!this.privateShopWnd.needsPriceConfirmation()) { send(); return; }

                    this.dialogBox.show(
                        this.nwindow.getSystemMessage(SystemMessage_T.ConfirmUnusualItemPrice),
                        DialogType_T.OK_CANCEL,
                        isOk => { if (isOk) send(); else wnd.setVisible(false); },
                        true,
                        0,
                        SystemMessage_T.ConfirmUnusualItemPrice
                    );
                    this.dialogBox.owner = wnd.element;
                    return;
                }
                if (wnd === this.deliverWnd) {
                    network.sendPackage(this.deliverWnd.getTargetId(), items.filter(item => item.count > 0).map(item => ({ objectId: item.objectId, count: item.count })));
                    wnd.setVisible(false);
                    return;
                }
                if (wnd.isStoreMode()) {
                    const selected = items.filter(item => item.count > 0).map(item => ({ objectId: item.objectId, count: item.count }));

                    if (isSell) network.withdrawWarehouse(selected);
                    else network.depositWarehouse(selected);
                    wnd.setVisible(false);
                    return;
                }
                if (wnd.isPreviewMode()) {
                    if (!items.length) return;

                    this.dialogBox.show(this.nwindow.getSystemMessage(SystemMessage_T.TryingOnDuration), DialogType_T.OK_CANCEL, isOk => {
                        if (!isOk) return;

                        const selected = wnd.getItems(1).filter(item => item.count > 0);

                        if (!selected.length) return;

                        network.requestPreviewItems(selected.map(item => item.itemId));
                        wnd.setVisible(false);
                    }, true, 0, SystemMessage_T.TryingOnDuration);
                    this.dialogBox.owner = wnd.element;
                    return;
                }
                if (!isSell && wnd.getItems(0).some(stock => stock.count > 0 && items.filter(item => item.itemId === stock.itemId).reduce((sum, item) => sum + item.count, 0) > stock.count)) {
                    this.dialogBox.show(this.nwindow.getSystemMessage(SystemMessage_T.TransferQuantityExceeded), DialogType_T.OK, null, true, 0, SystemMessage_T.TransferQuantityExceeded);
                    this.dialogBox.owner = wnd.element;
                    return;
                }
                if (isSell) network.sellItems(items.filter(item => item.count > 0).map(item => ({ objectId: item.objectId, itemId: item.itemId, count: item.count })));
                else network.buyItems(items.filter(item => item.count > 0).map(item => ({ itemId: item.itemId, count: item.count })));
                wnd.setVisible(false);
            };
        }
        this.tradeWnd = this.skin.createTradeWnd(this.layer);
        this.tradeWnd.onConfirm = isConfirmed => network.confirmTrade(isConfirmed);
        this.tradeWnd.onHideTooltip = () => this.inventoryWnd.hideTooltip();
        this.tradeWnd.onTooltip = (item, button, isDetailed) => {
            this.inventoryWnd.showTooltip(
                { objectId: item.objectId, itemId: item.itemId, name: this.strings.itemNames[item.itemId], icon: this.strings.itemIcons[item.itemId], count: item.count, enchant: item.enchantLevel, customType1: "customType1" in item ? item.customType1 as number : 0, customType2: item.customType2, augmentationId: "augmentationId" in item ? item.augmentationId as number : 0, itemClass: item.type2, bodyPart: item.bodyPart, info: this.strings.itemInfos[item.itemId], slot: -1, isQuest: item.type2 === GamePackets.ItemType2_T.TYPE2_QUEST, isMoney: item.type2 === GamePackets.ItemType2_T.TYPE2_MONEY },
                button,
                isDetailed
            );
        };
        this.tradeWnd.onSelect = () => { if (this.dialogBox.isOpen() && !this.dialogBox.isYesNo()) this.dialogBox.hide(); };
        this.tradeWnd.onFocusDialog = () => { if (this.dialogBox.isOpen()) this.dialogBox.focus(); };
        this.tradeWnd.onOffer = (item, isDrop) => {
            if (!network.canAddTradeItem(item.objectId)) return;

            const consumeType = this.strings.itemInfos[item.itemId].consumeType;

            if (consumeType >= ItemConsumeType_T.Charge && consumeType <= ItemConsumeType_T.Asset && item.count > 1) {
                this.dialogBox.showQuantity(this.formatSystemMessage(SystemMessage_T.MoveItemQuantity, this.strings.itemNames[item.itemId]), item.initialCount, consumeType, count => {
                    const pressed = this.tradeWnd.getPressedItem();

                    if (!pressed || count === 0) return;

                    if (count > pressed.count) {
                        this.addSystemMessage(this.nwindow.getSystemMessage(SystemMessage_T.InputQuantityExceeded), this.strings.systemMessageColors[SystemMessage_T.InputQuantityExceeded]);
                        network.playSystemMessageSound(SystemMessage_T.InputQuantityExceeded);
                        return;
                    }

                    network.addTradeItem(pressed.objectId, count);
                    this.tradeWnd.clearSelection();
                }, id => this.dialogBox.show(this.nwindow.getSystemMessage(id), DialogType_T.OK, null, true, 0, id), false, SystemMessage_T.MoveItemQuantity);
                return;
            }

            network.addTradeItem(item.objectId, 1);
            if (isDrop) this.tradeWnd.clearSelection();
        };
        this.menuWnd = this.skin.createMenuWnd(this.layer);
        this.menuWnd.onSelect = (button: MenuButton_T) => {
            switch (button) {
                case "characterStatus": this.toggleCharacterStatus(); break;
                case "inventory": this.toggleInventory(); break;
                case "map": this.toggleMap(); break;
                case "system": this.toggleSystemMenu(); break;
                case "hunt": this.toggleHunting(); break;
                case "bots": this.botsWnd.setVisible(!this.botsWnd.isVisible()); break;
                case "stores": this.storesWnd.setVisible(!this.storesWnd.isVisible()); break;
                case "shop": this.openShop(); break;
                default: throw new Error(`Unknown menu button '${button}'.`);
            }
        };
        this.mainWnd = this.skin.createMainWnd(this.layer, this.skillCoolTimes, this.skin);
        this.clanDrawerWnd = this.skin.createClanDrawerWnd(this.layer, this.mainWnd.clanWnd, this.mainWnd.element);
        this.clanDrawerWnd.requests = network.community;
        this.clanDrawerWnd.onCrest = action => this.clanAction(action);
        this.clanDrawerWnd.onDismiss = name => this.confirmClanDismiss(name);
        this.clanDrawerWnd.getPartyLoot = () => this.getGameOptions().partyLooting;
        this.clanDrawerWnd.getCrest = this.mainWnd.detailStatusWnd.getCrest = () => network.community.pledgeInfos.get(this.statusInfo?.clanId)?.crest;
        this.inviteClanWnd = this.skin.createInviteClanWnd(this.layer, this.mainWnd.clanWnd);
        this.inviteClanWnd.onInvite = pledgeType => {
            const target = network.getSelectedPlayer();

            if (target) network.invitePledge(target.objectId, pledgeType);
            else this.clanError(SystemMessage_T.SelectClanInviteTarget);
        };
        this.mainWnd.questWnd.onShow = () => network.requestQuestList();
        this.mainWnd.clanWnd.onAction = action => this.clanAction(action);
        this.mainWnd.questWnd.onAbort = id => this.showQuestAbort(id);
        this.mainWnd.questWnd.onHide = () => {
            if (this.dialogBox.owner === this.mainWnd.questWnd.element) this.dialogBox.hide();
        };
        this.skillWnd = this.mainWnd.skillWnd;
        this.skillWnd.onShow = () => network.requestSkillList();
        this.skillWnd.onUse = id => network.useSkill(id, this.inputCtrl, this.inputShift);
        this.mainWnd.actionWnd.onUse = id => network.useAction(id, this.inputCtrl, this.inputShift);
        void this.mainWnd.actionWnd.setActions(this.strings);
        void this.mainWnd.questWnd.setStrings(this.strings);
        void this.petWnd.setActions(this.strings);
        void this.summonedWnd.setActions(this.strings);
        this.mapWnd = this.skin.createMapWnd(this.layer);
        this.mapWnd.onAtlas = () => this.atlasWnd.setVisible(true);
        this.guideWnd = new NCGuideWnd(this.layer);
        this.guideWnd.getGuide = () => network.getParent().getComponent("asset").getWorldGuide();
        this.guideWnd.onRaids = () => network.session.game.requestBossRecord();
        this.guideWnd.onPlace = place => {
            network.community.mapMarkers.length = 0;
            this.mapWnd.showTarget(place);
        };
        this.mapWnd.onGuide = () => this.guideWnd.setVisible(!this.guideWnd.isVisible());
        this.mapWnd.onShow = () => {
            const position = this.manRender.player.position;

            this.mapWnd.openPosition(position.x, position.y, position.z);
            network.session.game.requestCursedWeaponLocation();
        };
        this.townMapWnd = this.skin.createTownMapWnd(this.layer);
        this.mainWnd.questWnd.onLocationChange = location => { // NWindow Quest paint 0x100ec51c..57f raises the arrow only for an npc target; clear 0x100ec100.
            this.mapWnd.setQuestLocation(location);
            if (!location) network.community.isQuestArrowOn = false;
            else {
                network.community.questArrowDestination = location;
                if (!location.isHuntingTarget) network.community.isQuestArrowOn = true;
            }
        };
        this.macroWnd = this.skin.createMacroWnd(this.layer);
        this.macroWnd.shortcuts = network.items.shortcuts;
        this.macroWnd.onSave = macro => network.makeMacro(macro);
        this.macroWnd.onUse = id => network.activateMacro(id);
        this.macroWnd.onDelete = macro => this.dialogBox.show(this.formatSystemMessage(SystemMessage_T.ConfirmDeleteMacro, macro.name), DialogType_T.OK_CANCEL, isOk => { if (isOk) network.deleteMacro(macro.id); }, true, 0, SystemMessage_T.ConfirmDeleteMacro);
        this.macroWnd.onError = id => {
            this.addSystemMessage(this.nwindow.getSystemMessage(id), this.strings.systemMessageColors[id]);
            network.playSystemMessageSound(id);
        };
        this.macroWnd.onHelp = () => {
            this.helpWnd.setVisible(!this.helpWnd.isVisible());
            if (this.helpWnd.isVisible()) void this.loadHtmlFile(this.helpWnd, "help_macro.htm");
        };
        this.macroWnd.onDrop = (id, x, y) => this.registerSkillDrop("macro", id, x, y);
        this.zoneTitleWnd = this.skin.createZoneTitleWnd(this.layer);
        this.screenMessageWnd = new NCScreenMessageWnd(this.layer);
        this.zoneKindWnd = new NCZoneKindWnd(this.layer);
        this.recordMark = this.skin.createRecordMark(this.layer);
        godWindows.add(this.recordMark.element);
        const beforeOptions = new Set(this.layer.root.children);

        this.optionWnd = this.skin.createOptionWnd(this.layer);
        this.optionWnd.element.classList.add("ndom-priority");
        for (const wnd of this.layer.root.children)
            if (!beforeOptions.has(wnd)) godWindows.add(wnd);
        this.optionWnd.getOptions = () => this.getGameOptions();
        this.optionWnd.onApply = options => this.setGameOptions(options);
        this.optionWnd.getAudioOptions = () => this.getAudioOptions();
        this.optionWnd.onApplyAudio = options => this.setAudioOptions(options);
        this.optionWnd.getGamma = () => this.manRender.getDisplayGamma();
        this.optionWnd.onApplyGamma = gamma => this.setGamma(gamma);
        this.optionWnd.getFogPreset = () => Number(this.manNetwork.getParent().getComponent("ui").fogPreset);
        this.optionWnd.onApplyFogPreset = preset => this.manNetwork.getParent().getComponent("ui").setFogPreset(String(preset));
        this.optionWnd.getPawnRange = () => this.manRender.getPawnRange();
        this.optionWnd.onApplyPawnRange = range => this.setPawnRange(range);
        this.optionWnd.canChangePartyLoot = () => !network.isInParty() && !this.partyRoomWnd.isVisible();
        this.optionWnd.canUseGMControls = () => this.screen === "world" && !!this.statusInfo && this.statusInfo.gmLevel > 0 && this.statusInfo.gmLevel < 7;
        this.optionWnd.getAntiAliasingLevels = () => this.manRender.getAntiAliasingLevels();
        this.optionWnd.getUIScale = () => this.nwindow.canvas.uiScale;
        this.optionWnd.getUIScales = () => UI_SCALES.filter(scale => {
            const [width, height] = this.nwindow.canvas.getScreenSize(scale);

            return scale <= 1 || scale === this.nwindow.canvas.uiScale || width >= 800 && height >= 600;
        });
        this.optionWnd.onApplyUIScale = scale => this.setUIScale(scale);
        this.optionWnd.onInitialize = () => {
            this.layer.cancelDrag();
            for (const wnd of this.getShortCutWnds()) wnd.resetLayout();
            this.chatWnd.resetLayout();
            this.nwindow.resetWindowPositions();
            this.layer.resetWindowPositions();
            this.placeScreens(true);
            this.showShortCutBars(this.shortCutWnd.isVisible());
        };
        this.gmPetitionWnd = this.skin.createGMPetitionWnd(this.layer);
        this.gmPetitionWnd.onSay = text => {
            // GetCommandType 0x1044c490: /// has a separate dispatch class only when followed by text.
            if (text.length > 2 && text.startsWith("//") && (text.length === 3 || !text.startsWith("///"))) network.execCommand(text);
            else if (!text.startsWith("/") && !text.startsWith("／")) network.say(text, GamePackets.Say2_T.PETITION_GM);
        };
        this.gmPetitionWnd.onBegin = () => network.sendBypassBuildCmd("startpet");
        this.gmPetitionWnd.onEnd = () => network.sendBypassBuildCmd("endpet");
        this.gmSnoopWnds = Array.from({ length: 4 }, () => {
            const window = this.skin.createGMSnoopWnd(this.layer);

            window.onQuit = objectId => network.snoopQuit(objectId);
            return window;
        });
        this.gmSnoopManager = this.skin.createGMSnoopManager(this.layer, this.gmSnoopWnds);
        this.petitionFeedBackWnd = this.skin.createPetitionFeedBackWnd(this.layer);
        godWindows.add(this.petitionFeedBackWnd.element);
        this.petitionFeedBackWnd.onSubmit = (rating, text) => network.votePetition(rating, text);
        this.petitionFeedBackWnd.onClose = () => this.petitionWnd.setEvaluationEnabled(false);
        this.petitionFeedBackWnd.onValidation = id => this.dialogBox.show(this.nwindow.getSystemMessage(id), DialogType_T.OK, null, true, 0, id);
        this.petitionWnd = this.skin.createPetitionWnd(this.layer);
        godWindows.add(this.petitionWnd.element);
        this.petitionWnd.onEvaluate = () => this.petitionFeedBackWnd.setVisible(true);
        this.petitionWnd.onSay = text => network.say(text, GamePackets.Say2_T.PETITION_PLAYER);
        this.petitionWnd.onCancel = () => network.cancelPetition();
        this.petitionBeginWnd = this.skin.createPetitionBeginWnd(this.layer, this.strings.petitionCategories);
        this.petitionBeginWnd.getHtml = path => network.getParent().getComponent("asset").getL2Text(path);
        this.petitionBeginWnd.onSubmit = (text, category) => {
            network.petition(text, category);
            this.petitionWnd.reset();
            this.petitionWnd.addString(`${this.nwindow.getSysString(SysString_T.ContentsOfAPetition)} : ${text}`, NWindowStyle.DEFAULT_COLOR);
        };
        this.petitionBeginWnd.onCancel = () => network.cancelPetition();
        this.petitionBeginWnd.onValidation = id => this.dialogBox.show(this.nwindow.getSystemMessage(id), DialogType_T.OK, null, true, 0, id);
        this.pluginsWnd = new NCPluginsWnd(this.layer, network.plugins, text => this.reportPluginError(text));
        network.plugins.onChange = () => this.pluginsWnd.refresh();
        network.plugins.onError = text => this.reportPluginError(text);
        network.plugins.onShortcutsChange = () => {
            for (const shortcut of network.items.shortcuts.values()) network.items.setShortCut(shortcut);
        };
        this.systemMenuWnd = this.skin.createSystemMenuWnd(this.layer);
        this.systemMenuWnd.onSelect = item => {
            switch (item) {
                case "community": this.communityWnd.toggle(); break;
                case "macro": this.macroWnd.setVisible(!this.macroWnd.isVisible()); break;
                case "help": void this.toggleHelp(); break;
                case "petition": this.petitionBeginWnd.setVisible(!this.petitionBeginWnd.isVisible()); if (this.petitionBeginWnd.isVisible()) this.petitionBeginWnd.focus(); break;
                case "options": this.optionWnd.toggle(); break;
                case "restart": this.dialogBox.show(this.nwindow.getSystemMessage(SystemMessage_T.ConfirmRestartGame), DialogType_T.OK_CANCEL, isOk => { if (isOk) network.requestRestart(); }, true, 0, SystemMessage_T.ConfirmRestartGame); break;
                case "exit": this.dialogBox.show(this.nwindow.getSystemMessage(SystemMessage_T.ConfirmQuitGame), DialogType_T.OK_CANCEL, isOk => { if (isOk) network.logout(); }, true, 0, SystemMessage_T.ConfirmQuitGame); break;
            }
        };

        godWindows.add(network.getParent().getComponent("ui").getStatsWindow());
        this.layer.setConsoleWindows(Array.from(this.layer.root.children).filter(wnd => !godWindows.has(wnd)) as HTMLElement[]);
        this.layer.setRootWindows([this.lobbyWnd.element, this.pawnCreateWnd.element, this.characterLoadingStatus, this.loadingWnd.element, this.petitionWnd.element, this.petitionFeedBackWnd.element, this.layer.consoleRoot, this.layer.root, this.fishViewportWnd.element, this.replayLogoWnd.element]);
        this.placeScreens();
        this.show(null);
        await this.touchHud?.create();
    }

    protected getDOMWindows() { return [this.loginWnd, this.replayWnd, this.replayLogoWnd, this.loginServerWnd, this.lobbyWnd, this.pawnCreateWnd, this.loadingWnd, this.npcHtmlViewer, this.tutorialViewerWnd, this.tutorialBtn, this.questBtn, this.mailBtn, this.npcItemHtmlViewer, this.communityWnd, this.helpWnd, this.inventoryWnd, this.tradeWnd, this.shopWnd, this.manorShopWnd, this.recipeBookWnd, this.recipeManufactureWnd, this.recipeTreeWnd, this.recipeShopWnd, this.recipeBuyListWnd, this.recipeBuyManufactureWnd, this.hennaListWnd, this.hennaInfoWnd, this.ssqMainBoard, this.itemEnchantWnd, this.refineryWnd, this.unrefineryWnd, this.matchWnd, this.partyRoomMakingWnd, this.partyRoomWnd, this.partyWaitWnd, this.heroTowerWnd, this.fishViewportWnd, this.unionWnd, this.unionWnd.detail, this.trainWnd, this.gmSkillWnd, this.gmInventoryWnd, this.gmStoreWnd, this.gmQuestWnd, this.gmDetailWnd, this.gmClanWnd, this.gmWnd, this.olympiadControlWnd, this.broadcastObserverWnd, this.broadcastGMWnd, this.observerWnd, this.previewShopWnd, this.storeWnd, this.deliverWnd, this.privateShopWnd, this.privateBuyWnd, this.vipShopWnd, this.inviteClanWnd, this.selectDeliverWnd, this.menuWnd, this.mainWnd, this.mapWnd, this.guideWnd, this.atlasWnd, this.storesWnd, this.botsWnd, this.townMapWnd, this.macroWnd, this.pluginsWnd, this.systemMenuWnd, this.optionWnd, this.zoneTitleWnd, this.screenMessageWnd, this.zoneKindWnd, this.recordMark, this.messageWnd, this.warningDialogBox, this.godDialogBox, this.lobbyDialogBox, this.dialogBox, this.yesNoDialogBox, this.playerStatusWnd, this.petStatusWnd, this.partyWnd, this.calcWnd, this.questListInfoWnd, this.siegeInfoWnd, this.manorInfoWnd, this.manorSeedSettingWnd, this.manorCropSettingWnd, this.manorCropSellWnd, this.manorCropSellWnd.changeWnd, this.xmasSealWnd, this.summonedStatusWnd, this.abnormalStatusWnd, this.targetStatusWnd, this.restartMenuWnd, this.shortCutWnd, ...this.extraShortCutWnds, this.chatWnd, this.messengerWnd, this.chatFilterWnd, this.petitionBeginWnd, this.petitionWnd, this.petitionFeedBackWnd, this.gmPetitionWnd, this.gmSnoopManager, ...this.gmSnoopWnds, ...this.olympiadPlayerWnds, ...this.olympiadAbnormalWnds, this.olympiadTargetWnd]; }

    protected getSavedWindows(): [string, HTMLElement][] { return [["DebugStatsWnd", this.manNetwork.getParent().getComponent("ui").getStatsWindow()], ["InventoryWnd", this.inventoryWnd.element], ["MainWnd", this.mainWnd.element], ["MenuWnd", this.menuWnd.element], ["SystemMenuWnd", this.systemMenuWnd.element], ["OptionWnd", this.optionWnd.element], ["MapWnd", this.mapWnd.element], ["TownMapWnd", this.townMapWnd.element], ["MacroWnd", this.macroWnd.element], ["CommunityWnd", this.communityWnd.element], ["PetWnd", this.petWnd.element], ["SummonedWnd", this.summonedWnd.element], ["NPCHtmlViewer", this.npcHtmlViewer.element], ["NPCItemHtmlViewer", this.npcItemHtmlViewer.element], ["HelpHtmlViewer", this.helpWnd.element], ["TradeWnd", this.tradeWnd.element], ["ShopWnd", this.shopWnd.element], ["PreviewShopWnd", this.previewShopWnd.element], ["ManorShopWnd", this.manorShopWnd.element], ["StoreWnd", this.storeWnd.element], ["DeliverWnd", this.deliverWnd.element], ["SelectDeliverWnd", this.selectDeliverWnd.element], ["PrivateShopWnd", this.privateShopWnd.element], ["PrivateBuyWnd", this.privateBuyWnd.element], ["VIPShopWnd", this.vipShopWnd.element], ["RecipeBookWnd", this.recipeBookWnd.element], ["RecipeManufactureWnd", this.recipeManufactureWnd.element], ["RecipeBuyManufactureWnd", this.recipeBuyManufactureWnd.element], ["RecipeTreeWnd", this.recipeTreeWnd.element], ["RecipeShopWnd", this.recipeShopWnd.element], ["RecipeBuyListWnd", this.recipeBuyListWnd.element], ["HennaListWnd", this.hennaListWnd.element], ["HennaInfoWnd", this.hennaInfoWnd.element], ["SSQMainBoard", this.ssqMainBoard.element], ["ItemEnchantWnd", this.itemEnchantWnd.element], ["RefineryWnd", this.refineryWnd.element], ["UnrefineryWnd", this.unrefineryWnd.element], ["MatchWnd", this.matchWnd.element], ["PartyRoomWnd", this.partyRoomWnd.element], ["PartyWaitWnd", this.partyWaitWnd.element], ["HeroTowerWnd", this.heroTowerWnd.element], ["TrainWnd", this.trainWnd.element], ["FishViewportWnd", this.fishViewportWnd.element], ["UnionWnd", this.unionWnd.element], ["UnionDetailWnd", this.unionWnd.detail.element], ["OlympiadControlWnd", this.olympiadControlWnd.element], ["GMWnd", this.gmWnd.element], ["GMMagicSkillWnd", this.gmSkillWnd.element], ["GMInventoryWnd", this.gmInventoryWnd.element], ["GMStoreWnd", this.gmStoreWnd.element], ["GMQuestWnd", this.gmQuestWnd.element], ["GMDetailStatusWnd", this.gmDetailWnd.element], ["GMClanWnd", this.gmClanWnd.element], ["PlayerStatusWnd", this.playerStatusWnd.element], ["PetStatusWnd", this.petStatusWnd.element], ["PartyWnd", this.partyWnd.element], ["CalcWnd", this.calcWnd.element], ["QuestListInfoWnd", this.questListInfoWnd.element], ["SiegeInfoMainWnd", this.siegeInfoWnd.element], ["ManorInfoWnd", this.manorInfoWnd.element], ["ManorSeedInfoSettingWnd", this.manorSeedSettingWnd.element], ["ManorCropInfoSettingWnd", this.manorCropSettingWnd.element], ["ManorCropSellWnd", this.manorCropSellWnd.element], ["ManorCropSellChangeWnd", this.manorCropSellWnd.changeWnd.element], ["XMasSealWnd", this.xmasSealWnd.element], ["SummonedStatusWnd", this.summonedStatusWnd.element], ["AbnormalStatusWnd", this.abnormalStatusWnd.element], ["TargetStatusWnd", this.targetStatusWnd.element], ["ShortCutWnd", this.shortCutWnd.element], ...this.extraShortCutWnds.map((wnd, i): [string, HTMLElement] => [`ShortCutWnd${i + 2}`, wnd.element]), ["GuideWnd", this.guideWnd.element], ["AtlasWnd", this.atlasWnd.element], ["StoresWnd", this.storesWnd.element], ["BotsWnd", this.botsWnd.element], ["ChatWnd", this.chatWnd.element], ["OlympiadPlayerWnd1", this.olympiadPlayerWnds[0].element], ["OlympiadPlayerWnd2", this.olympiadPlayerWnds[1].element], ["OlympiadAbnormalWnd1", this.olympiadAbnormalWnds[0].element], ["OlympiadAbnormalWnd2", this.olympiadAbnormalWnds[1].element], ["OlympiadTargetWnd", this.olympiadTargetWnd.element]]; }

    protected placeScreens(isReset: boolean = false) {
        if (!this.loginWnd) return;

        const width = this.nwindow.canvas.width, height = this.nwindow.canvas.height;

        for (const wnd of this.getDOMWindows()) wnd.placeOnScreen(width, height);

        const savedWindows = this.getSavedWindows(), bars = this.getShortCutWnds().map(wnd => wnd.element);

        for (const [name, element] of savedWindows) {
            const place = WINDOW_PLACES[name];

            if (place) {
                const [point, x, y] = place, column = (point - 1) % 3 / 2, row = Math.trunc((point - 1) / 3) / 2;

                this.layer.place(element, Math.trunc(column * (width - parseFloat(element.style.width))) + x, Math.trunc(row * (height - parseFloat(element.style.height))) + y);
            }
            if (bars.includes(element as HTMLDivElement)) this.layer.restoreWindow(element, name);
        }
        if (!this.isTouch) this.clearShortCutBars();
        for (const [name, element] of savedWindows) this.layer.restoreWindow(element, name);
        this.inventoryWnd.placeFoldedOnScreen?.(isReset);
        this.manRender.radar.uiScale = this.nwindow.canvas.cssScale;
        if (this.isTouch) this.placeTouch();
    }

    protected createTouch() {
        const input = this.manGame.getComponent("input"), viewport = document.querySelector("viewport") as HTMLElement;

        document.documentElement.classList.toggle("touch-mode", this.isTouch);

        const touchInput = new TouchInput({
            layer: this.layer.root,
            viewport,
            getCameraSpeed: () => this.touchHud ? this.touchHud.options.cameraSpeed : 1,
            getModifiers: () => this.touchHud ? this.touchHud.modifiers : { ctrl: false, shift: false },
            findTarget: (x, y) => input.findTouchTarget(x, y),
            tapName: (x, y) => this.tapTouchName(x, y),
            releaseModifiers: () => this.touchHud?.releaseModifiers(),
            stopAutoRun: () => this.touchHud?.stopAutoRun(),
            useSlot: () => {
                this.touchHud?.stopAutoRun();
                this.showTouchTarget();
            },
            setCameraHeld: isHeld => input.setCameraAssist(isHeld || !this.touchHud?.options.isCameraAssisted ? 0 : TOUCH_CAMERA_ASSIST),
            isEditing: () => !!this.touchHud?.isEditing(),
            startControl: (target, x, y) => this.touchHud.start(target, x, y),
            zoom: isCloser => viewport.querySelector("canvas").dispatchEvent(new WheelEvent("wheel", { cancelable: true, deltaY: isCloser === !this.options.game.invertMouseWheel ? 100 : -100 }))
        });

        if (!this.isTouch) return;

        this.touchHud = new TouchHud(this.layer, {
            useAction: id => {
                this.touchHud.stopAutoRun();
                this.manNetwork.useAction(id, this.touchHud.modifiers.ctrl, this.touchHud.modifiers.shift, TOUCH_ACTION_RADIUS);
            },
            attack: () => this.attackTouch(),
            setJoystick: yaw => input.setJoystick(yaw),
            tapWorld: (x, y) => touchInput.tapWorld(x, y),
            openOptions: () => void this.touchOptionsWnd.toggle(),
            toggleMap: () => this.toggleMap(),
            place: () => this.placeTouch(),
            toggleChat: () => {
                this.isTouchChatOpen = !this.isTouchChatOpen;
                this.placeTouch();
            }
        });

        const assistCamera = () => input.setCameraAssist(this.touchHud.options.isCameraAssisted ? TOUCH_CAMERA_ASSIST : 0);

        assistCamera();
        this.touchHelpWnd = new TouchHelpWnd(this.layer, () => localStorage.setItem(TOUCH_HELP_OPTION, "1"));
        this.touchOptionsWnd = new TouchOptionsWnd(this.layer, {
            getOptions: () => this.touchHud.options,
            setOptions: options => {
                this.touchHud.setOptions(options);
                this.placeTouch();
                assistCamera();
            },
            setEditing: isEditing => this.touchHud.setEditing(isEditing),
            showHelp: () => void this.touchHelpWnd.show()
        });

        const observer = new MutationObserver(records => {
            this.updateTouchScale();
            for (const wnd of new Set(records.map(record => record.target as HTMLElement))) this.spreadTouch(wnd);
        });

        observer.observe(this.layer.root, { subtree: true, attributeFilter: ["hidden"] });
        window.addEventListener("resize", () => this.updateTouchScale());
        window.addEventListener("focusin", () => this.liftForKeyboard());
        window.addEventListener("focusout", () => this.liftForKeyboard());
        window.visualViewport?.addEventListener("resize", () => this.liftForKeyboard());
    }

    protected isTouchWindow(wnd: HTMLElement) { // an ordinary window, not a full screen page and not a part of the HUD
        return !wnd.hidden && parseFloat(wnd.style.width) < this.nwindow.canvas.width && wnd !== this.shortCutWnd?.element && wnd !== this.chatWnd?.element && !wnd.classList.contains("ndom-tooltip");
    }

    protected updateTouchScale() { // Original windows are made for 800x600: shrink the interface just enough for the tallest open one.
        const windows = this.layer.consoleRoot.hidden ? [] : this.layer.getWindows().filter(wnd => this.isTouchWindow(wnd));
        const tallest = Math.max(TOUCH_SCREEN_HEIGHT, ...windows.map(wnd => parseFloat(wnd.style.height) || 0));
        const scale = Math.min(1, Math.floor(window.innerHeight / tallest * 100) / 100);

        if (scale === this.nwindow.canvas.uiScale) return;

        this.nwindow.setUIScale(scale);
        this.layer.resize();
        this.placeScreens();
    }

    protected showTouchTarget() { // both thumbs are busy, the camera turns to the enemy itself
        const target = this.manNetwork.actors.objects.get(this.manNetwork.getTargetId());

        if (target?.actor && target.isAttackable && !target.isDead) this.manGame.getComponent("input").showTarget(target.actor as unknown as Object3D);
    }

    protected tapTouchName(x: number, y: number): boolean { // The name over a head is easier to hit than a small or a half hidden body.
        const { camera, renderer, player } = this.manRender, bounds = renderer.domElement.getBoundingClientRect(), size = bounds.height * Math.max(1, Math.floor(renderer.getPixelRatio())) / renderer.domElement.height;
        let nearest: BaseActor = null, reach = Infinity;

        for (const [actor, nameplate] of this.nameplates) {
            if (!nameplate.visible || actor === player) continue;

            tmpNameplateAnchor.copy(nameplate.position).project(camera);

            const centerX = bounds.left + (tmpNameplateAnchor.x + 1) / 2 * bounds.width, bottom = bounds.top + (1 - tmpNameplateAnchor.y) / 2 * bounds.height, height = nameplate.height * size;
            const distance = Math.hypot(x - centerX, y - bottom + height / 2);

            if (Math.abs(x - centerX) > nameplate.width * size / 2 + TOUCH_NAME_REACH || y < bottom - height - TOUCH_NAME_REACH || y > bottom + TOUCH_NAME_REACH || distance >= reach) continue;

            nearest = actor;
            reach = distance;
        }

        return !!nearest && this.manNetwork.requestAction(nearest, this.touchHud.modifiers.shift, this.touchHud.modifiers.ctrl);
    }

    protected attackTouch() { // One button for the whole fight: the nearest monster first, then the attack.
        const network = this.manNetwork, { ctrl, shift } = this.touchHud.modifiers, target = network.actors.objects.get(network.getTargetId());
        const attack = () => {
            network.useAction(ActionType_T.attack, ctrl, shift);
            this.showTouchTarget();
        };

        this.touchHud.stopAutoRun();
        window.clearInterval(this.touchAttackTimer);
        if (target && !target.isDead) {
            attack();
            return;
        }

        const oldTarget = network.getTargetId(), startTime = performance.now();

        network.useAction(ActionType_T.targetnext, false, false, TOUCH_ACTION_RADIUS);
        this.touchAttackTimer = window.setInterval(() => {
            const id = network.getTargetId();

            if (id === oldTarget && performance.now() - startTime < TOUCH_TARGET_TIMEOUT) return;

            window.clearInterval(this.touchAttackTimer);
            if (id !== oldTarget) attack();
            else this.addSystemMessage(this.nwindow.getSystemMessage(SystemMessage_T.SelectTarget), this.strings.systemMessageColors[SystemMessage_T.SelectTarget]);
        }, 50);
    }

    protected spreadTouch(wnd: HTMLElement) { // Windows open at the same place, and on a small screen the new one would cover the old one: put it where it covers least.
        const isOrdinary = (wnd: HTMLElement) => wnd.parentElement === this.layer.consoleRoot && this.isTouchWindow(wnd) && (wnd === this.touchHelpWnd.element || !wnd.matches(".ndom-opaque, [aria-modal]"));

        if (!isOrdinary(wnd)) return;

        const others = this.layer.getWindows().filter(other => other !== wnd && isOrdinary(other)).map(getPlace), place = getPlace(wnd);
        const free = this.nwindow.canvas.width - Math.ceil(this.touchHud.getArcWidth() / this.nwindow.canvas.cssScale) - place.width;
        const getCover = (x: number) => others.reduce((sum, other) => sum + Math.max(0, Math.min(x + place.width, other.x + other.width) - Math.max(x, other.x)) * Math.max(0, Math.min(place.y + place.height, other.y + other.height) - Math.max(place.y, other.y)), 0);
        let best = wnd === this.tutorialViewerWnd.element && free > 0 ? free : place.x; // the tutorial says "move": keep the stick free

        for (const x of others.flatMap(other => [other.x - place.width, other.x + other.width]).concat(0, free))
            if (x >= 0 && x <= Math.max(0, free) && getCover(x) < getCover(best)) best = x;
        this.layer.place(wnd, best, place.y);
    }

    protected placeTouch() {
        const layer = this.layer, { width, height, cssScale } = this.nwindow.canvas, insets = getSafeInsets(), { size, isMirrored } = this.touchHud.options;
        const left = Math.ceil(insets.left / cssScale), right = Math.ceil(insets.right / cssScale), bottom = Math.ceil(insets.bottom / 2 / cssScale);
        const menuLeft = width - right - RADAR_WIDTH - parseFloat(this.menuWnd.element.style.width);
        const isNarrow = menuLeft < width / 2 + 90, menuX = isNarrow ? width - right - parseFloat(this.menuWnd.element.style.width) : menuLeft, menuY = isNarrow ? RADAR_HEIGHT : 0;
        const chatLeft = Math.trunc((isMirrored ? window.innerWidth - this.touchHud.getStickWidth() : this.touchHud.getStickWidth() + TOUCH_CHAT_BUTTON) / cssScale) - (isMirrored ? parseFloat(this.chatWnd.element.style.width) : 0);
        const [slotsX, slotsY] = this.touchHud.getOffset("slots");
        const chatTop = height - bottom - parseFloat(this.chatWnd.element.style.height);

        layer.place(this.playerStatusWnd.element, left, 0);
        layer.place(this.abnormalStatusWnd.element, left, TOUCH_STATUS_HEIGHT);
        layer.place(this.partyWnd.element, left, TOUCH_STATUS_HEIGHT + 30);
        for (const wnd of [this.petStatusWnd, this.summonedStatusWnd]) layer.place(wnd.element, left + 178, TOUCH_STATUS_HEIGHT / 2);
        layer.place(this.menuWnd.element, menuX, menuY);
        this.systemMenuWnd.placeOnScreen(width - right, menuY + 92 + parseFloat(this.systemMenuWnd.element.style.height));

        this.chatWnd.element.classList.toggle("ndom-chat-compact", !this.isTouchChatOpen);
        const chatWidth = parseFloat(this.chatWnd.element.style.width), space = (window.innerWidth - this.touchHud.getStickWidth() - this.touchHud.getArcWidth() - TOUCH_CHAT_BUTTON) / cssScale;

        if (this.isTouchChatOpen) layer.place(this.chatWnd.element, Math.max(0, Math.min(width - chatWidth, chatLeft)), chatTop);
        else if (space < chatWidth * 0.9) layer.place(this.chatWnd.element, Math.trunc((width - chatWidth) / 2), TOUCH_CHAT_TOP); // a small phone: the folded lines go under the target window
        else layer.place(this.chatWnd.element, chatLeft, chatTop + TOUCH_CHAT_FOOTER);
        this.shortCutWnd.setTouchLayout({ scale: TOUCH_SLOT_SCALE * size / cssScale, insetX: (isMirrored ? left : right) + slotsX / cssScale, insetY: bottom + slotsY / cssScale, isMirrored });
        this.shortCutWnd.placeOnScreen(width, height);

        const arc = Math.ceil(this.touchHud.getArcWidth() / cssScale), hud: HTMLElement[] = [this.menuWnd.element, this.systemMenuWnd.element, this.targetStatusWnd.element];

        for (const wnd of layer.getWindows()) {
            const wndWidth = parseFloat(wnd.style.width), wndHeight = parseFloat(wnd.style.height);

            if (wnd === this.shortCutWnd.element || wnd === this.chatWnd.element || !(wndWidth < width)) continue;

            const maxX = width - wndWidth, freeX = isMirrored || hud.includes(wnd) ? maxX : maxX - arc; // skills and items are dragged to the shortcut slots, keep both in sight

            layer.place(wnd, Math.max(0, Math.min(freeX < 0 ? maxX : freeX, parseFloat(wnd.style.left))), Math.max(0, Math.min(height - wndHeight, parseFloat(wnd.style.top))));
        }

        this.manRender.radar.insetX = insets.right;
        this.touchHud.place();
        this.touchHud.placeRadar(window.innerWidth - insets.right - RADAR_WIDTH * cssScale, 0, RADAR_WIDTH * cssScale, RADAR_HEIGHT * cssScale);

        const buttonX = isNarrow ? menuX * cssScale - 4 - 36 : window.innerWidth - insets.right - 40, buttonY = RADAR_HEIGHT * cssScale + 4;

        this.touchHud.placeButton("options", isMirrored && !isNarrow ? buttonX - 36 : buttonX, buttonY);
        this.touchHud.placeButton("fullscreen", isMirrored && !isNarrow ? buttonX : buttonX - 36, buttonY);
    }

    protected focusChat() {
        if (this.isTouch && !this.isTouchChatOpen) {
            this.isTouchChatOpen = true;
            this.placeTouch();
        }
        this.chatWnd.focusInput();
    }

    protected liftForKeyboard() { // The phone keyboard covers the lower half: raise the interface so the edited line stays visible.
        const input = document.activeElement, viewport = window.visualViewport, root = this.layer.root;

        if (!viewport) return;

        root.style.translate = "";
        if (!(input instanceof HTMLElement) || !input.matches("input, textarea") || window.innerHeight - viewport.height < 80) return;

        root.style.translate = `0 ${Math.min(0, viewport.height + viewport.offsetTop - 12 - input.getBoundingClientRect().bottom)}px`;
    }

    protected show(screen: Screen_T) {
        if (screen && screen !== "loading") hideLoadingProgress();
        if (screen !== this.screen && (screen === "lobby" || screen === "create")) this.nwindow.playLobbyVoice(screen === "lobby" ? "char_lobby" : "char_creation");
        this.screen = screen;
        this.layer.root.style.display = "";
        if (screen === "world")
            for (const text of this.pluginErrors.splice(0)) this.reportPluginError(text);
        this.optionWnd.updateGMControls();
        this.dialogBox.isInGame = this.yesNoDialogBox.isInGame = screen === "world";
        this.loginWnd.setVisible(screen === "login" || screen === "servers", screen === "login");
        this.loginServerWnd.setVisible(screen === "servers");
        this.replayWnd.setVisible(screen === "replay");
        this.replayLogoWnd.setVisible(screen === "world" && !!this.manNetwork.getGameClient()?.isPlayingReplay());
        this.lobbyWnd.setVisible(screen === "lobby");
        if (screen !== "lobby") this.lobbyDialogBox.hide();
        this.pawnCreateWnd.setVisible(screen === "create");
        this.setCharacterLoading(false);
        this.loadingWnd.setVisible(screen === "loading");
        this.manRender.radar.isVisible = screen === "world";
        this.touchHud?.setVisible(screen === "world");
        if (this.touchHud && screen === "world" && !localStorage.getItem(TOUCH_HELP_OPTION)) void this.touchHelpWnd.show();
        this.layer.setTransparencyMode(screen === "world" && !this.isTouch && this.options.game.transparencyMode); // 0x10038e93: only children of the game console root take the flag.

        if (screen === "loading") {
            this.layer.consoleRoot.hidden = true;
            this.dialogBox.hide();
            this.yesNoDialogBox.hide();
            this.optionWnd.setVisible(false);
            this.petitionWnd.setVisible(false);
            this.petitionFeedBackWnd.setVisible(false);
            this.fishViewportWnd.setVisible(false);
        } else if (screen !== "world") this.hideWorld();
        this.updateTitle();
    }

    protected reportPluginError(text: string) {
        if (this.screen === "world") this.addSystemMessage(`Plugins: ${text}`, NWindowStyle.VALUE_COLOR);
        else this.pluginErrors.push(text);
    }

    public setZoneKind(code: number) {
        this.zoneKind = code;
        this.zoneKindWnd.show(code, this.manRender.radar);
    }

    public showScreenMessage({ messageId, texts, ...message }: ReturnType<typeof GamePackets.readScreenMessage>) {
        const text = messageId === -1 ? texts[0] || "" : this.nwindow.getSystemMessage(messageId).replace(/\$[sc](\d)/gi, (_, index) => texts[Number(index) - 1] ?? "");

        this.screenMessageWnd.show({ ...message, text });
    }

    public showMessage(text: string) { // NCGodWnd::ShowMessage 0x10090bd0 fills the bottom NCMessageWnd bar; in the world, messages go to chat.
        if (this.screen === "world") this.chatWnd.addSystemMessage(text, NWindowStyle.VALUE_COLOR);
        else this.messageWnd.show(text);
    }

    protected siegeConfirm(id: SystemMessage_T, name: string, onOk: () => void) { this.dialogBox.show(this.formatSystemMessage(id, name), DialogType_T.OK_CANCEL, isOk => { if (isOk) onOk(); }, true, 0, id); }
    protected confirmLink(text: string, onOk: () => void) { this.dialogBox.show(text, DialogType_T.OK_CANCEL, isOk => { if (isOk) onOk(); }); }
    protected confirm(text: string, onYes: () => void, messageId?: SystemMessage_T) { this.lobbyDialogBox.show(text, DialogType_T.YES_NO, isYes => { if (isYes) onYes(); }, true, 0, messageId); }
    public showNotice(messageId: SystemMessage_T) { this.dialogBox.show(this.nwindow.getSystemMessage(messageId), DialogType_T.OK, null, true, 0, messageId); }

    public playSystemMessageSound(id: SystemMessage_T) { this.nwindow.playSystemMessageSound(id); }

    public showConfirm(messageId: SystemMessage_T, text: string, onAnswer: (isOk: boolean) => void) {
        if (!messageId) this.dialogBox.hide();
        else this.dialogBox.show(text, DialogType_T.OK_CANCEL, onAnswer, messageId !== SystemMessage_T.ResurrectionInvitation, 0, messageId); // NCGaraDialogBox::SetDialog, NWindow RVA 0x8b90: replacement does not decline resurrection.
    }

    public showAllyDismiss() {
        this.dialogBox.showText(this.nwindow.getSystemMessage(SystemMessage_T.EnterClanToExpel), name => {
            if (!name) return true;

            this.dialogBox.hide();
            this.showConfirm(SystemMessage_T.ConfirmDismissAlliance, this.formatSystemMessage(SystemMessage_T.ConfirmDismissAlliance, name), isOk => { if (isOk) this.manNetwork.dismissAllyClan(name); });
            return false;
        }, "", 0, SystemMessage_T.EnterClanToExpel);
    }

    public showPartyInvite(name: string, onAnswer: (isAccepted: boolean) => void, itemDistribution = 0) {
        this.yesNoDialogBox.show(
            this.formatSystemMessage([SystemMessage_T.PartyInvitationFindersKeepers, SystemMessage_T.PartyInvitationRandom, SystemMessage_T.PartyInvitationRandomIncludingSpoil, SystemMessage_T.PartyInvitationByTurn, SystemMessage_T.PartyInvitationByTurnIncludingSpoil][itemDistribution], name),
            DialogType_T.YES_NO,
            onAnswer,
            true,
            10000,
            [SystemMessage_T.PartyInvitationFindersKeepers, SystemMessage_T.PartyInvitationRandom, SystemMessage_T.PartyInvitationRandomIncludingSpoil, SystemMessage_T.PartyInvitationByTurn, SystemMessage_T.PartyInvitationByTurnIncludingSpoil][itemDistribution]
        );
    }
    public showDuelInvite(name: string, isParty: boolean, onAnswer: (isAccepted: boolean) => void) {
        const message = isParty ? SystemMessage_T.PartyDuelInvitation : SystemMessage_T.DuelInvitation;

        this.yesNoDialogBox.show(this.formatSystemMessage(message, name), DialogType_T.PROGRESS, onAnswer, true, 10000, message);
    }
    public showPartyRoomInvite(name: string, onAnswer: (isAccepted: boolean) => void) { this.yesNoDialogBox.show(this.formatSystemMessage(SystemMessage_T.PartyRoomInvitation, name), DialogType_T.YES_NO, onAnswer, true, 10000, SystemMessage_T.PartyRoomInvitation); }
    public setDuelOpponent(info: GamePackets.OlympiadUserInfo_T) {
        this.duelWnd.setVisible(!!info);
        if (!info) return;

        this.duelWnd.setInfo(info);
        this.layer.place(this.duelWnd.element, Math.trunc((this.nwindow.canvas.width - 348) / 2), 48); // under the target window
    }
    public showTradeInvite(name: string, onAnswer: (isAccepted: boolean) => void) { this.yesNoDialogBox.show(this.formatSystemMessage(SystemMessage_T.TradeInvitation, name), DialogType_T.PROGRESS, onAnswer, true, 10000, SystemMessage_T.TradeInvitation); }
    public showAllyInvite(requestor: string, allyName: string, onAnswer: (isAccepted: boolean) => void) { this.yesNoDialogBox.show(this.formatSystemMessage(SystemMessage_T.AllianceInvitation, allyName, requestor), DialogType_T.YES_NO, onAnswer, true, 10000, SystemMessage_T.AllianceInvitation); }
    public showPledgeInvite(requestor: string, pledgeName: string, onAnswer: (isAccepted: boolean) => void) { this.yesNoDialogBox.show(this.formatSystemMessage(SystemMessage_T.ClanInvitation, requestor, pledgeName), DialogType_T.YES_NO, onAnswer, true, 10000, SystemMessage_T.ClanInvitation); }
    public toggleFriends() {
        const visible = !this.messengerWnd.isVisible();

        this.messengerWnd.setVisible(visible);
        if (visible) this.manNetwork.requestFriendList();
    }

    public setFriends(friends: GamePackets.FriendEntry_T[]) { this.messengerWnd.setFriends(friends); }
    public receiveFriendMessage(result: number, peer: string, message: string) { this.messengerWnd.receiveMessage(result, peer, message); }

    public showFriendInvite(name: string, onAnswer: (isAccepted: boolean) => void) { this.yesNoDialogBox.show(this.formatSystemMessage(SystemMessage_T.FriendInvitation, name), DialogType_T.YES_NO, onAnswer, true, 10000, SystemMessage_T.FriendInvitation); }
    public showCommandChannelInvite(name: string, onAnswer: (isAccepted: boolean) => void) { this.yesNoDialogBox.show(this.formatSystemMessage(SystemMessage_T.CommandChannelInvitation, name), DialogType_T.YES_NO, onAnswer, true, 0, SystemMessage_T.CommandChannelInvitation); }

    protected formatSystemMessage(id: SystemMessage_T, ...params: string[]): string {
        return this.nwindow.getSystemMessage(id).replace(/\$[sc](\d)/gi, (_match, index) => params[Number(index) - 1] ?? "");
    }

    protected async showServerHelp(name: string) { await this.loginServerWnd.serverInfo.viewer.setHtml(await this.manNetwork.getParent().getComponent("asset").getL2Text(name)); }
    protected async loadHtmlFile(wnd: Pick<NPCHtmlViewerView_T, "isVisible" | "show">, path: string) {
        const name = path.replace(/^\.\.[\\/]L2text[\\/]/i, ""), isHelp = wnd === this.helpWnd;

        if (isHelp) this.helpPath = name;

        let html = await this.manNetwork.getParent().getComponent("asset").getL2Text(name);

        if (isHelp) {
            if (this.helpPath !== name) return;

            const { forceAttackKey, fixedAttackKey } = this.options.game;
            const modifiers = { ctrl: "Ctrl", alt: "Alt", shift: "Shift" };

            html = html.replace(/\b(Ctrl|Shift)\b/g, key => modifiers[key === "Ctrl" ? forceAttackKey : fixedAttackKey]);
            html = this.nwindow.formatWindowKeyText(html);
            html = html.replace(/(>Fixed Attack:?<\/font>(?:<br1?>:)?[^.\r\n]*\.)/i, "$1 Attacks from your current position. You can also use /attackstand.");
        }

        if (this.screen === "world" && wnd.isVisible()) await wnd.show(html);
    }
    public async toggleHelp() {
        this.helpWnd.setVisible(!this.helpWnd.isVisible());
        if (this.helpWnd.isVisible()) await this.loadHtmlFile(this.helpWnd, "help.htm");
    }

    public showLogin() {
        this.loginWnd.setBusy(false);
        this.dialogBox.hide();
        this.yesNoDialogBox.hide();
        this.messageWnd.show(`${this.nwindow.getSystemMessage(SystemMessage_T.Copyright)} | Lineage2JS by Ratchet`, "https://github.com/realratchet/Lineage2JS");
        this.show("login");
    }

    protected async refreshReplayList() {
        const files = await listReplayFiles();

        if (this.screen === "replay") this.replayWnd.setFiles(files);
    }

    protected async showReplayList() {
        if (this.screen !== "login" && this.screen !== "servers") return;
        this.replayRequest++;
        this.manNetwork.cancelLogin();
        this.messageWnd.hide();
        this.show("replay");
        this.replayWnd.focus();
        try { await this.refreshReplayList(); }
        catch (error) { this.showMessage((error as Error).message); }
    }

    protected async playReplayFile(name: string, lockCamera: boolean, showChat: boolean) {
        if (this.screen !== "replay") return;
        const request = ++this.replayRequest;
        try {
            const bytes = new Uint8Array(await (await readReplayFile(name)).arrayBuffer());

            if (this.screen === "replay" && request === this.replayRequest) await this.manNetwork.playReplay(bytes, lockCamera, showChat);
        } catch (error) { if (request === this.replayRequest) this.showMessage((error as Error).message); }
    }

    protected async removeReplayFile(name: string) {
        try { await deleteReplayFile(name); await this.refreshReplayList(); }
        catch (error) { this.showMessage((error as Error).message); }
    }

    protected async downloadReplayFile(name: string) {
        try {
            const file = await readReplayFile(name), link = document.createElement("a");
            const url = URL.createObjectURL(file);

            link.href = url;
            link.download = name;
            link.click();
            setTimeout(() => URL.revokeObjectURL(url), 1000);
        } catch (error) { this.showMessage((error as Error).message); }
    }

    protected async importReplayFiles(files: File[]) {
        try {
            for (const file of files) {
                const bytes = new Uint8Array(await file.arrayBuffer());

                new L2ReplayFile(bytes);
                await saveReplayFile(bytes, file.name);
            }
        } catch (error) { this.showMessage((error as Error).message); }
        await this.refreshReplayList();
    }

    public getSystemMessage(id: SystemMessage_T) { return this.nwindow.getSystemMessage(id); }

    public setLoginBusy(isBusy: boolean) { this.loginWnd.setBusy(isBusy); }

    public showServers(servers: GameServerInfo_T[], lastServerId: number) {
        this.loginWnd.auth.clearPassword();
        this.loginServerWnd.setServers(servers.map(server => ({ id: server.id, name: this.strings.serverNames[server.id] || String(server.id), isUp: server.isUp, currentPlayers: server.currentPlayers, maxPlayers: server.maxPlayers, pvp: server.pvp, isTestServer: server.isTestServer, ping: 9999 })), lastServerId);
        this.messageWnd.show("");
        this.show("servers");
    }

    public setServerPing(serverId: number, ping: number) { this.loginServerWnd.serverSelect.setServerPing(serverId, ping); }

    public showCharacters(characters: GamePackets.CharSelectEntry_T[]) {
        this.characterNames = characters.map(character => character.name);
        this.messageWnd.hide();
        this.lobbyWnd.setCharacters(characters.map(character => ({ name: character.name, level: character.level, className: this.nwindow.getClassName(character.activeClassId), curHp: character.curHp, maxHp: character.maxHp, curMp: character.curMp, maxMp: character.maxMp, sp: character.sp, exp: character.exp, karma: character.karma, deleteSeconds: character.deleteSeconds })));
        this.show("lobby");
    }

    public setSelectedCharacter(index: number) { this.lobbyWnd.setSelected(index); }
    public pickCharacter(index: number) { this.lobbyWnd.pick(index); }
    public setPawnLabels(labels: LobbyPawnLabel_T[]) { this.lobbyWnd.setPawnLabels(labels); }
    public setCharacterLoading(isLoading: boolean) {
        const status = this.characterLoadingStatus;
        const hasMessage = isLoading && !this.messageWnd.element.hidden;

        status.toggleAttribute("hidden", !isLoading);
        status.classList.toggle("above-message", hasMessage);
        status.classList.toggle("above-start", hasMessage && this.screen === "lobby");
    }
    public isLobbyVisible() { return this.screen === "lobby"; }
    public getScreen() { return this.screen; }
    public getScreenCanvas() { return this.nwindow.canvas; }
    public async createPluginPanel(title: string, width: number, icon: string, iconSize: number, onCommand: (command: string) => void) {
        await this.layer.loadTextures([icon]);
        return this.skin.createPluginPanel(this.layer, title, width, icon, iconSize, onCommand);
    }
    public isMouseOver(x: number, y: number) { return !!document.elementFromPoint(x, y)?.closest(".ndom-layer") || document.documentElement.classList.contains("nwindow-cursor"); }

    public showCreateCharacter(templates: GamePackets.CharTemplate_T[]) {
        this.templates = templates;
        this.pawnCreateWnd.setTemplates(templates);
        this.show("create");
    }

    protected createCharacter(name: string, selection: PawnCreateSelection_T) {
        const classId = this.pawnCreateWnd.getTemplate(selection).classId;
        const template = this.templates.find(entry => entry.classId === classId);

        this.manNetwork.createCharacter({ name, race: template.race, sex: selection.sex, classId, INT: template.INT, STR: template.STR, CON: template.CON, MEN: template.MEN, DEX: template.DEX, WIT: template.WIT, hairStyle: selection.hairStyle, hairColor: selection.hairColor, face: selection.face });
    }

    public showLoading(isTeleport = false) {
        setLoadingProgress(0, isTeleport ? loadingTexts.destination() : loadingTexts.worldData());
        this.prepareWorld();
        this.show("loading");
    }

    protected prepareWorld() { // World packets reach the HUD windows while the loading screen is still up.
        if (this.areHudWindowsAdded) return;

        this.areHudWindowsAdded = true;
        this.petStatusWnd.onTargetAction = this.summonedStatusWnd.onTargetAction = objectId => this.manNetwork.requestPetAction(objectId, this.inputShift);
        this.partyWnd.onAction = objectId => this.manNetwork.requestPartyMemberAction(objectId, this.inputShift, this.inputCtrl);
        this.partyWnd.onAssist = objectId => this.manNetwork.requestPartyMemberTarget(objectId);
        void this.nwindow.canvas.loadTextures([TEX_TARGET_BRACKET, TEX_MOUSE_TARGET_BRACKET, ...arrPledgeIcons, ...arrGaugeTextures, ...arrGaugeBack, ...arrBalloonTextures]);
    }

    public showWorld() {
        const game = this.manNetwork.getGameClient(), isReplay = !!game?.isPlayingReplay();
        const showConsole = !isReplay || game.useChatData();

        this.layer.consoleRoot.hidden = !showConsole;
        void this.layer.loadTextures(NCCoolTimeIcon.getTextures(), NCCoolTimeIcon.getFinishTextures().map(path => [path, NCCoolTimeIcon.FINISH_COLOR]), true, 1024);
        void this.manNetwork.getParent().getComponent("asset").loadSound("ItemSound.cooltime_end");
        this.show("world");
        this.messageWnd.hide();
        this.dialogBox.hide();
        this.yesNoDialogBox.hide();

        this.prepareWorld();
        this.manRender.radar.isVisible = showConsole;
        if (!showConsole) return;

        this.gmSnoopManager.setVisible(true);
        this.menuWnd.setVisible(!isReplay);
        this.playerStatusWnd.setVisible(!isReplay);
        this.abnormalStatusWnd.setVisible(true);
        void this.atlasWnd.loadMonsters();
        this.showShortCutBars(!isReplay);
        this.chatWnd.setVisible(true);
        if (isReplay) this.targetStatusWnd.setVisible(false);
    }

    public setHUDVisible(isVisible: boolean) { // NCConsole HUD wrapper 0x1006d9d0.
        this.requestHUDVisible(isVisible);
        if (isVisible) return;

        this.loginWnd.setVisible(false);
        this.messageWnd.hide();
        this.optionWnd.setVisible(false);
        this.warningDialogBox.hide();
        this.godDialogBox.hide();
    }

    public requestHUDVisible(isVisible: boolean) { // NCConsole HUD request 0x1005b640.
        if (this.privateShopWnd.isVisible()) {
            if (this.privateShopWnd.isOwnMode()) this.manNetwork.quitPrivateStoreSell();
            this.privateShopWnd.reset();
        }
        if (this.privateBuyWnd.isVisible()) {
            if (this.privateBuyWnd.isOwnMode()) this.manNetwork.quitPrivateStoreBuy();
            this.privateBuyWnd.reset();
        }
        if (this.recipeShopWnd.isVisible()) {
            this.manNetwork.quitRecipeShopManage();
            this.recipeShopWnd.reset();
        }
        if (this.tradeWnd.isVisible()) this.manNetwork.confirmTrade(false);
        if (this.partyRoomWnd.isVisible()) this.partyRoomWnd.terminate();
        this.optionWnd.setVisible(false);
        this.petitionWnd.setVisible(false);

        if (this.layer.consoleRoot.hidden === !isVisible) return;
        if (isVisible) this.showHUD();
        else this.hide();
    }

    public showHUD() { // NCConsole::Show 0x1005c530.
        this.layer.consoleRoot.hidden = false;
        let wnd = this.layer.getNextWindow(this.layer.consoleRoot);

        while (wnd) {
            if (wnd === this.messengerWnd.element || wnd === this.messengerWnd.folded) this.setGroupWindowVisible(wnd, false);
            else if (!this.messengerWnd.setChildVisible(wnd, false)) this.setGroupWindowVisible(wnd, true);
            wnd = this.layer.getNextWindow(this.layer.consoleRoot, wnd);
        }

        for (const owner of [this.siegeInfoWnd, this.deliverWnd, this.selectDeliverWnd, this.gmPetitionWnd, this.petitionWnd, this.mainWnd, this.ssqMainBoard, this.communityWnd, this.macroWnd, this.pluginsWnd]) this.setGroupWindowVisible(owner.element, false);
        this.macroWnd.setInfoVisible(false);
        this.macroWnd.setEditorVisible(false);
        this.helpWnd.setVisible(false);
        this.showShortCutBars(true);
        this.chatWnd.setVisible(true);
        this.inventoryWnd.setVisible(false);
        this.targetStatusWnd.setVisible(false);
        this.playerStatusWnd.setVisible(true);
        this.dialogBox.hide();
        this.yesNoDialogBox.hide();
        this.menuWnd.setVisible(true);
        this.setHunting(false);
        this.isHuntChecked = false;

        for (const owner of [this.systemMenuWnd, this.storeWnd, this.shopWnd, this.previewShopWnd, this.vipShopWnd, this.tradeWnd, this.npcHtmlViewer, this.npcItemHtmlViewer, this.trainWnd, this.matchWnd, this.partyRoomMakingWnd, this.partyRoomWnd, this.mapWnd, this.tutorialViewerWnd]) this.setGroupWindowVisible(owner.element, false);
        this.manRender.radar.isVisible = true;
        this.petWnd.setVisible(false);
        this.summonedWnd.setVisible(false);
        for (const owner of [this.recipeBookWnd, this.recipeTreeWnd, this.recipeManufactureWnd, this.recipeShopWnd, this.recipeBuyListWnd, this.recipeBuyManufactureWnd, this.hennaListWnd, this.hennaInfoWnd, this.gmWnd, this.gmInventoryWnd, this.gmSkillWnd, this.gmDetailWnd, this.gmQuestWnd, this.gmStoreWnd, this.gmClanWnd, this.privateShopWnd, this.privateBuyWnd, this.optionWnd, this.petitionBeginWnd, this.calcWnd, this.inviteClanWnd, this.townMapWnd, this.manorShopWnd, this.zoneTitleWnd, this.xmasSealWnd, this.manorInfoWnd, this.manorSeedSettingWnd, this.manorCropSettingWnd, this.manorCropSellWnd, this.manorCropSellWnd.changeWnd, this.manorSeedSettingWnd.changeWnd, this.manorCropSettingWnd.changeWnd, this.questListInfoWnd, this.unionWnd, this.heroTowerWnd, this.olympiadTargetWnd, this.olympiadControlWnd, this.tutorialBtn, this.questBtn, this.mailBtn, this.itemEnchantWnd, this.refineryWnd, this.unrefineryWnd]) this.setGroupWindowVisible(owner.element, false);
        for (let i = 0; i < 2; i++) {
            this.olympiadPlayerWnds[i].setVisible(false);
            this.olympiadAbnormalWnds[i].setVisible(false);
        }

        this.abnormalStatusWnd.setVisible(this.abnormalStatusWnd.hasEffects());
        if (!this.partyWnd.getCount()) this.partyWnd.setVisible(false);
        const controller = this.manNetwork.getParent().getComponent("asset").playerController;

        if (controller && !this.manNetwork.movement.isObserving()) this.observerWnd.setVisible(false);
        this.restartMenuWnd.setVisible(this.restartMenuWnd.getIsActive());
        if (this.unionWnd.getIsInChannel()) this.unionWnd.setVisible(true);
    }

    public hide() { // NCConsole::Hide 0x100471a0 -> CWnd::Hide 0x10035ab0.
        this.layer.consoleRoot.hidden = true;
        let wnd = this.layer.getNextWindow(this.layer.consoleRoot);

        while (wnd) {
            this.setGroupWindowVisible(wnd, false);
            wnd = this.layer.getNextWindow(this.layer.consoleRoot, wnd);
        }
        this.manRender.radar.isVisible = false;
    }

    public showNpcHtml(html: string, type: number) {
        if (type === 0 && this.onHuntSettings(html)) return;
        if (type === 0) {
            for (const wnd of [this.shopWnd, this.vipShopWnd, this.manorShopWnd, this.previewShopWnd, this.storeWnd, this.deliverWnd, this.selectDeliverWnd]) wnd.setVisible(false);
        }
        this.nwindow.playWindowSound();
        if (type === 0) void this.npcHtmlViewer.showPacket(html, this.nwindow.getSysString(SysString_T.Chat));
        else if (type > 0) void this.npcItemHtmlViewer.showPacket(html, this.strings.itemNames[type]);
    }

    public showTutorialHtml(html: string) { void this.tutorialViewerWnd.show(html); }
    public hideTutorialHtml() { this.tutorialViewerWnd.hide(); }
    public showTutorialQuestionMark(id: number) { this.showChatBtn(this.tutorialBtn, id); }
    public showQuestMark(id: number) { this.showChatBtn(this.questBtn, id); }
    public showNewMail() { this.showChatBtn(this.mailBtn, 0); }
    protected showChatBtn(button: TutorialBtnView_T, id: number) { button.show(id, parseInt(this.chatWnd.element.style.top) - (this.options.game.systemMsgWnd ? 130 : 0)); }
    public setReplayRecording(visible: boolean) { this.recordMark.setVisible(visible && this.screen === "world"); }

    public tick(deltaTime: number) {
        if (!this.communityWnd) return;

        this.abnormalStatusWnd.tick(deltaTime / 1000);
        for (const wnd of this.olympiadAbnormalWnds) wnd.tick(deltaTime / 1000);

        const deltaSeconds = deltaTime / 1000;

        this.chatWnd.setLoadingAssets(this.screen === "world" ? this.manNetwork.getParent().getComponent("asset").getPendingAssetCount() : 0);
        if (this.screen === "world") {
            this.zoneTitleWnd.updateZone(deltaSeconds, this.manRender.player.position, this.options.game.showZoneTitle);
            this.zoneTitleWnd.tick(deltaSeconds);
            this.screenMessageWnd.tick(deltaSeconds);
            this.zoneKindWnd.tick(deltaSeconds);
        }

        this.summonedStatusWnd.tick(deltaTime);
        this.matchWnd.tick(deltaTime);
        this.broadcastObserverWnd.tick();
        this.partyRoomWnd.tick(deltaTime);
        this.optionWnd.updatePartyLootControl();
        this.fishViewportWnd.tick(deltaTime / 1000);

        this.recordMark.update(performance.now() / 1000, this.manNetwork.getReplayRecordingTime());
        this.communityWnd.viewer.tick(deltaSeconds);
        this.npcHtmlViewer.tick(deltaSeconds);
        this.tutorialViewerWnd.tick(deltaSeconds);
        this.tutorialBtn.tick(deltaTime);
        this.questBtn.tick(deltaTime);
        this.mailBtn.tick(deltaTime);
        this.npcItemHtmlViewer.tick(deltaSeconds);
        this.helpWnd.tick(deltaSeconds);
        this.petitionBeginWnd.tick(deltaSeconds);
        this.petitionFeedBackWnd.tick(deltaSeconds);
        this.loginServerWnd.serverInfo.viewer.tick(deltaSeconds);
    }
    public setBoard(part: GamePackets.ShowBoardPart_T) {
        if (part.show) void this.communityWnd.setBoard(part.actions, part.content);
        else this.communityWnd.hide();
    }

    public hasNameplate(actor: BaseActor): boolean { return this.nameplates.get(actor)?.visible === true; }

    public updateNameplates() { // FDynamicActor::Render anchor (cylinder top) and DrawTargetName 0x1051d780 layout, LargeFont.
        if (this.pickupLabel) {
            this.pickupLabel.visible = false;
            if (this.screen !== "world") {
                this.pickupLabel.dispose();
                this.pickupLabel = null;
            }
        }
        for (const [actor, nameplate] of this.nameplates) {
            nameplate.visible = false;
            if (actor.parent && this.screen === "world") continue;

            nameplate.dispose();
            this.nameplates.delete(actor);
        }
        for (const [actor, balloon] of this.balloons) {
            balloon.visible = false;
            if (actor.parent && this.screen === "world") continue;

            balloon.dispose();
            this.balloons.delete(actor);
        }
        if (this.screen !== "world") return;

        this.damageText.anchors.target = this.damageText.anchors.self = null;
        const camera = this.manRender.camera, canvas = this.nwindow.canvas, renderer = this.manRender.renderer;
        const pixels = Math.max(1, Math.floor(renderer.getPixelRatio()));
        const width = renderer.domElement.width / pixels, height = renderer.domElement.height / pixels;
        const scale = 2 / (height * camera.projectionMatrix.elements[5]);

        this.manRender.overHeadAlarm.setSize(width, height);

        const pickup = this.manRender.getParent().getComponent("input").getMousePickup();
        const itemName = pickup && this.strings.itemNames[pickup.itemId];

        if (pickup && pickup.parent && pickup.visible && itemName) {
            pickup.getNamePosition(tmpNameplateAnchor).project(camera);
            if (tmpNameplateAnchor.z >= -1 && tmpNameplateAnchor.z < 1 && Math.abs(tmpNameplateAnchor.x) <= 1 && Math.abs(tmpNameplateAnchor.y) <= 1) {
                if (!this.pickupLabel) {
                    this.pickupLabel = new GroundItemLabel();
                    this.manRender.nameplateScene.add(this.pickupLabel);
                }
                const label = this.pickupLabel;

                label.setLabel(canvas, pickup.stackable ? `${itemName}(${pickup.count.toLocaleString("en-US")})` : itemName);
                tmpNameplateAnchor.x = Math.trunc((tmpNameplateAnchor.x + 1) * 0.5 * width) / width * 2 - 1;
                tmpNameplateAnchor.y = 1 - Math.trunc((1 - tmpNameplateAnchor.y) * 0.5 * height) / height * 2;
                label.position.copy(tmpNameplateAnchor.unproject(camera));
                label.scale.set(label.width * scale, label.height * scale, 1);
                label.visible = true;
            }
        }

        if (this.manRender.getParent().getComponent("input").isNameHidden()) return; // FDynamicActor::Render 0x8f10ef, DrawChat 0x8e838f

        const plates = this.manNetwork.getNameplates(), player = this.manRender.player;
        if (plates.length > 24) plates.sort((a, b) => a.actor.position.distanceToSquared(player.position) - b.actor.position.distanceToSquared(player.position));
        let nameCount = 0;

        for (const plate of plates) {
            const collisionHeight = plate.actor.getCollisionHeight();
            const mesh = plate.actor.getComponent<any>("animation").getMeshes()[0];
            const meshScale = mesh ? mesh.meshScale.x : 1;

            plate.actor.getWorldPosition(tmpNameplateAnchor);
            const prePivot = plate.actor.getUnrealScriptProperty("PrePivot") as number[];

            if (prePivot) {
                tmpNameplateAnchor.x += prePivot[0];
                tmpNameplateAnchor.y += prePivot[1];
                tmpNameplateAnchor.z += prePivot[2];
            }
            tmpNameplateAnchor.z += collisionHeight * 2 * meshScale - (plate.isDead ? 2 * collisionHeight * 0.65 : plate.isSitting ? 2 * collisionHeight * (plate.isChairSitting ? 0.2 : 0.6) : 0); // FDynamicActor::Render 0x10620f34..0x1062109c.
            if (plate.abnormalState & GamePackets.AbnormalEffect_T.ABNORMAL_EFFECT_BIG_HEAD && plate.actor.getUnrealScriptProperty("DrawType") !== EDrawType_T.DT_Custom && mesh && mesh.skeleton && mesh.skeleton.matchRefBone(plate.actor.getUnrealScriptProperty("HeadBone")) >= 0) {
                const bigHeadMesh = plate.actor.ridePawn ? plate.actor.ridePawn.getComponent<any>("animation").getMeshes()[0] : mesh;
                const box = bigHeadMesh.geometry.boundingBox;

                tmpNameplateAnchor.z += (box.max.z - box.min.z) * 0.5; // FDynamicActor::Render 0x10620f61..0x10621025; USkeletalMesh::GetRenderBoundingBox 0x1066f950.
            }
            if (plate.actor.ridePawn) tmpNameplateAnchor.z += plate.actor.rideType === GamePackets.MountType_T.STRIDER ? 8 : plate.actor.rideType === GamePackets.MountType_T.WYVERN ? 28 : 0; // 0x1062109f..0x106210cb.
            tmpNameplateAnchor.z += Number(plate.actor.getUnrealScriptProperty("NameOffset")) + (plate.isDead ? Number(plate.actor.getUnrealScriptProperty("DeadNameOffset")) : 0); // FDynamicActor::Render 0x10621096 / 0x106210ce.
            tmpBalloonAnchor.copy(tmpNameplateAnchor);
            tmpNameplateAnchor.project(camera);

            if (tmpNameplateAnchor.z < -1 || tmpNameplateAnchor.z >= 1 || Math.abs(tmpNameplateAnchor.x) > 1 || Math.abs(tmpNameplateAnchor.y) > 1) continue;

            const sx = Math.trunc((tmpNameplateAnchor.x + 1) * 0.5 * width), sy = Math.trunc((1 - tmpNameplateAnchor.y) * 0.5 * height);
            const game = this.options.game;
            if (plate.isTarget) this.damageText.anchors.target = [sx / width * canvas.width, sy / height * canvas.height];
            if (plate.isSelf) this.damageText.anchors.self = [sx / width * canvas.width, sy / height * canvas.height];
            const priority = plate.isTarget || plate.isMouseTarget || plate.isSelf;
            const showName = plate.isTarget || plate.isMouseTarget || (plate.isNpc ? !plate.isAttackable || game.npcName : plate.isSelf ? game.myName : game.groupName && (plate.isPartyMember && game.partyMemberName || plate.isPledgeMember && game.pledgeMemberName || !plate.isPartyMember && !plate.isPledgeMember && game.otherPCName)); // UCanvas::DrawTargetName 0x7eda0f..0x7edac6, 0x7ee49b..0x7ee4b2.

            if (showName && (priority || nameCount < 24)) {
                if (!priority) nameCount++;
                let nameplate = this.nameplates.get(plate.actor);

                if (!nameplate) {
                    nameplate = new Nameplate();
                    nameplate.material.depthWrite = true; // L2.elf_hair.trace 6001532/7000816: alpha > 0, ZWrite on.
                    nameplate.material.alphaTest = 1 / 255;
                    this.nameplates.set(plate.actor, nameplate);
                    this.manRender.nameplateScene.add(nameplate);
                }
                const bracket = plate.isTarget ? TEX_TARGET_BRACKET : plate.isMouseTarget ? TEX_MOUSE_TARGET_BRACKET : null;

                nameplate.update(
                    canvas,
                    plate.name,
                    plate.title,
                    getNameColor(plate),
                    getTitleColor(plate),
                    bracket && canvas.hasTexture(bracket) ? bracket : null,
                    this.getCachedCrest(plate.clanCrestId),
                    this.getCachedCrest(plate.allyCrestId),
                    getPledgeIcons(plate).filter(icon => canvas.hasTexture(icon))
                );
                tmpNameplateAnchor.x = sx / width * 2 - 1;
                tmpNameplateAnchor.y = 1 - sy / height * 2;
                nameplate.position.copy(tmpNameplateAnchor.unproject(camera));
                nameplate.scale.set(nameplate.width * scale, nameplate.height * scale, 1);
                nameplate.visible = true;
                if (plate.hasQuestMark) {
                    tmpAlarmPosition.copy(plate.actor.position);
                    tmpAlarmPosition.z += 50;
                    tmpAlarmDelta.subVectors(tmpAlarmPosition, camera.position);
                    const hit = this.manRender.getPhysicsManager().singleLineCheck({ location: camera.position, delta: tmpAlarmDelta, extent: tmpAlarmExtent, sourceActor: player, sourceIsPlayer: true, sourceProfile: player.getCollisionProfile(), ignorePawns: true, traceWorld: true });

                    if (!hit) {
                        tmpAlarmPosition.project(camera);
                        tmpAlarmPosition.x = tmpAlarmPosition.x * 0.5 + 0.5;
                        tmpAlarmPosition.y = tmpAlarmPosition.y * 0.5 + 0.5;
                        if (!camera.reversedDepth) tmpAlarmPosition.z = tmpAlarmPosition.z * 0.5 + 0.5;
                        this.manRender.overHeadAlarm.add(sx, sy - canvas.getLineHeight(NAMEPLATE_FONT) * (plate.title ? 2 : 1) - 34, tmpAlarmDelta.length(), tmpAlarmPosition);
                    }
                }
            }

            const store = plate.isSitting ? storeBalloons[plate.privateStoreType] : null, isChat = arrChatStoreTypes.includes(plate.privateStoreType);
            const text = store ? (plate.storeMessage ? `${this.nwindow.getSysString(store[0])}\n${plate.storeMessage}` : this.nwindow.getSysString(store[0])) : isChat ? plate.chatMessage : null;

            if (!text || !plate.isChatRange || !arrBalloonTextures.every(path => canvas.hasTexture(path))) continue;

            tmpBalloonUp.set(0, 1, 0).applyQuaternion(camera.quaternion);
            tmpBalloonAnchor.addScaledVector(tmpBalloonUp, Math.trunc(tmpBalloonAnchor.distanceTo(camera.position)) / 1000 * (plate.title ? 35 : 25)).project(camera); // FDynamicActor::DrawChat 0x106183c6..0x10618516: 35 with a title, else 25.

            if (tmpBalloonAnchor.z < -1 || tmpBalloonAnchor.z >= 1 || Math.abs(tmpBalloonAnchor.x) > 1 || Math.abs(tmpBalloonAnchor.y) > 1) continue;

            let balloon = this.balloons.get(plate.actor);

            if (!balloon) {
                balloon = new ChatBalloon();
                this.balloons.set(plate.actor, balloon);
                this.manRender.nameplateScene.add(balloon);
            }

            const matchColors = !isChat && plate.matchedStoreType === plate.privateStoreType ? storeMatchColors[plate.privateStoreType] : null;

            balloon.setText(canvas, text, isChat ? NWindowStyle.WHITE_COLOR : matchColors ? matchColors[1] : store[1], isChat, matchColors ? matchColors[0] : 0);
            tmpBalloonAnchor.x = Math.trunc((tmpBalloonAnchor.x + 1) * 0.5 * width) / width * 2 - 1;
            tmpBalloonAnchor.y = 1 - Math.trunc((1 - tmpBalloonAnchor.y) * 0.5 * height) / height * 2;
            balloon.position.copy(tmpBalloonAnchor.unproject(camera));
            balloon.scale.set(balloon.width * scale, balloon.height * scale, 1);
            balloon.visible = true;
        }
    }

    public setRegenStatus(count: number, period: number, tick: number) { this.playerStatusWnd.setRegenStatus(count, period, tick); }

    public setupGauge(color: GamePackets.GaugeColor_T, remaining: number, maximum: number) {
        if (!arrGaugeTextures[color]) throw new Error(`Unknown gauge color '${color}'.`);

        if (remaining <= 0 || maximum <= 0) this.gauges.delete(color);
        else this.gauges.set(color, { remaining, maximum, startedAt: this.manNetwork.getParent().getCurrentTime() });

        this.updateGaugeOverlay();
    }

    protected updateGaugeOverlay() { // the overlay repaints every window each frame, so it is only installed while a gauge runs
        this.nwindow.overlayPaint = this.gauges.size > 0 ? canvas => { if (this.screen === "world") this.paintGauges(canvas); } : null;
        this.nwindow.invalidate();
    }

    protected paintGauges(canvas: NWindowCanvas) {
        if (this.gauges.size === 0) return;

        const camera = this.manRender.camera, player = this.manRender.player;
        const now = this.manNetwork.getParent().getCurrentTime();
        const left = canvas.getTexture(arrGaugeBack[0]), middle = canvas.getTexture(arrGaugeBack[1]), right = canvas.getTexture(arrGaugeBack[2]);

        if (!left || !middle || !right) return;

        tmpGaugeAnchor.copy(player.position);
        tmpGaugeAnchor.z += player.getCollisionHeight() * 2;
        const distance = Math.trunc(tmpGaugeAnchor.distanceTo(camera.position)) / 1000;

        tmpGaugeDown.set(0, -1, 0).applyQuaternion(camera.quaternion);
        tmpGaugeAnchor.addScaledVector(tmpGaugeDown, distance * 6); // FDynamicActor::Render 0x8f1329..0x8f138b.

        for (const color of arrGaugeOrder) {
            const gauge = this.gauges.get(color);

            if (!gauge) continue;
            const remaining = gauge.remaining - (now - gauge.startedAt);

            if (remaining <= 0) {
                this.gauges.delete(color);
                continue;
            }

            tmpGaugePosition.copy(tmpGaugeAnchor).project(camera);

            if (tmpGaugePosition.z >= 1 || Math.abs(tmpGaugePosition.x) > 1 || Math.abs(tmpGaugePosition.y) > 1) continue;

            const x = (tmpGaugePosition.x + 1) * 0.5 * canvas.width - 44, y = (1 - tmpGaugePosition.y) * 0.5 * canvas.height;
            const fill = Math.trunc(96 * remaining / gauge.maximum);
            const texture = canvas.getTexture(arrGaugeTextures[color]);

            if (!texture) continue;

            // UCanvas::DrawDepthBar 0x7f9f26..0x7fa23d: 96x2 fill and three background pieces.
            canvas.drawTile(x - 1, y - 1, left.width, 4, 0, 0, left.width, left.height, arrGaugeBack[0], 128);
            canvas.drawTile(x - 1 + left.width, y - 1, 98 - left.width - right.width, 4, 0, 0, middle.width, middle.height, arrGaugeBack[1], 128);
            canvas.drawTile(x + 97 - right.width, y - 1, right.width, 4, 0, 0, right.width, right.height, arrGaugeBack[2], 128);
            canvas.drawTile(x, y, fill, 2, 0, 0, texture.width, texture.height, arrGaugeTextures[color], 128);

            if (color === GamePackets.GaugeColor_T.CYAN || color === GamePackets.GaugeColor_T.RED) {
                tmpGaugeDown.multiplyScalar(distance * 3);
                tmpGaugeAnchor.add(tmpGaugeDown);
            }
        }

        if (this.gauges.size === 0) this.updateGaugeOverlay();
    }

    public hideWorld() {
        this.replayLogoWnd.setVisible(false);
        this.recordMark.setVisible(false);
        this.zoneTitleWnd.clear();
        this.screenMessageWnd.clear();
        this.zoneKindWnd.clear();
        this.duelWnd.setVisible(false);
        this.dialogBox.hide();
        this.yesNoDialogBox.hide();
        this.gauges.clear();
        this.updateGaugeOverlay();
        this.skillCoolTimes.clear();
        this.setAbnormalStatus([]);
        this.abnormalStatusWnd.setSecondaryEffects([]);
        this.abnormalStatusWnd.setShortEffect(null);
        this.abnormalStatusWnd.setVisible(false);
        this.npcHtmlViewer.hide();
        this.tutorialViewerWnd.hide();
        this.tutorialBtn.hide();
        this.questBtn.hide();
        this.mailBtn.hide();
        this.npcItemHtmlViewer.hide();
        this.communityWnd.hide();
        this.helpWnd.hide();
        this.petitionBeginWnd.reset();
        this.petitionBeginWnd.setVisible(false);
        this.petitionWnd.reset();
        this.petitionWnd.setVisible(false);
        this.petitionFeedBackWnd.setVisible(false);
        this.gmSnoopWnds.forEach(window => { window.setVisible(false); window.reset(); });
        this.gmPetitionWnd.setVisible(false);
        this.gmPetitionWnd.reset();
        this.inventoryWnd.setVisible(false);
        this.petWnd.setVisible(false);
        this.summonedWnd.setVisible(false);
        this.petStatusWnd.setVisible(false);
        this.summonedStatusWnd.setVisible(false);
        this.summonedStatusWnd.resetGauge();
        this.inviteClanWnd.setVisible(false);
        this.tradeWnd.reset();
        this.tradeWnd.setVisible(false);
        this.shopWnd.setVisible(false);
        this.manorShopWnd.setVisible(false);
        this.recipeBookWnd.setVisible(false);
        this.recipeManufactureWnd.setVisible(false);
        this.recipeTreeWnd.setVisible(false);
        this.recipeShopWnd.setVisible(false);
        this.recipeBuyListWnd.setVisible(false);
        this.recipeBuyManufactureWnd.setVisible(false);
        this.hennaListWnd.setVisible(false);
        this.hennaInfoWnd.setVisible(false);
        this.ssqMainBoard.setVisible(false);
        this.itemEnchantWnd.setVisible(false);
        this.refineryWnd.setVisible(false);
        this.unrefineryWnd.setVisible(false);
        this.matchWnd.setVisible(false);
        this.partyRoomMakingWnd.setVisible(false);
        this.partyRoomWnd.setVisible(false);
        this.partyWaitWnd.setVisible(false);
        this.trainWnd.setVisible(false);
        this.privateShopWnd.setVisible(false);
        this.privateBuyWnd.setVisible(false);
        this.vipShopWnd.setVisible(false);
        this.previewShopWnd.setVisible(false);
        this.storeWnd.setVisible(false);
        this.gmSkillWnd.setVisible(false);
        this.gmInventoryWnd.setVisible(false);
        this.gmStoreWnd.setVisible(false);
        this.gmQuestWnd.setVisible(false);
        this.gmDetailWnd.setVisible(false);
        this.heroTowerWnd.setVisible(false);
        this.fishViewportWnd.setVisible(false);
        this.unionWnd.setVisible(false);
        this.gmClanWnd.setVisible(false);
        this.gmWnd.setVisible(false);
        this.gmDetailClan = null;
        this.olympiadControlWnd.setVisible(false);
        this.broadcastObserverWnd.setVisible(false);
        this.broadcastGMWnd.setVisible(false);
        this.observerWnd.setVisible(false);
        this.isOlympiadObserver = false;
        this.windowGroup = WindowGroup_T.Game;
        if (this.savedLandmarkEnabled !== null) this.manRender.player.getComponent<LandmarkComponent>("landmark").isEnabled = this.savedLandmarkEnabled;
        this.savedLandmarkEnabled = null;
        for (const saved of this.savedWindowGroups) saved.length = 0;
        this.resetOlympiadMatch();
        for (const wnd of [...this.olympiadPlayerWnds, ...this.olympiadAbnormalWnds, this.olympiadTargetWnd]) wnd.setVisible(false);
        this.deliverWnd.setVisible(false);
        this.selectDeliverWnd.setVisible(false);
        this.menuWnd.setVisible(false);
        this.mainWnd.setVisible(false);
        this.mapWnd.setVisible(false);
        this.guideWnd.setVisible(false);
        this.atlasWnd.setVisible(false);
        this.storesWnd.setVisible(false);
        this.botsWnd.setVisible(false);
        this.lowHpEdges.hidden = true;
        this.townMapWnd.setVisible(false);
        this.systemMenuWnd.setVisible(false);
        this.optionWnd.setVisible(false);
        this.macroWnd.hide();
        this.pluginsWnd.setVisible(false);
        this.playerStatusWnd.setVisible(false);
        this.partyWnd.deleteAll();
        this.calcWnd.setVisible(false);
        this.questListInfoWnd.setVisible(false);
        this.siegeInfoWnd.setVisible(false);
        this.manorInfoWnd.setVisible(false);
        this.manorSeedSettingWnd.setVisible(false);
        this.manorCropSettingWnd.setVisible(false);
        this.manorCropSellWnd.setVisible(false);
        this.manorCropSellWnd.changeWnd.setVisible(false);
        this.manorSeedSettingWnd.changeWnd.setVisible(false);
        this.manorCropSettingWnd.changeWnd.setVisible(false);
        this.xmasSealWnd.setVisible(false);
        for (const wnd of this.getShortCutWnds()) wnd.setVisible(false);
        this.chatWnd.setVisible(false);
        this.chatWnd.setPledgeChat(0, 0);
        this.chatWnd.resetRecipients();
        this.messengerWnd.reset();
        this.chatFilterWnd.setVisible(false);
        this.restartMenuWnd.setVisible(false);
        this.targetStatusWnd.setTarget(null);
    }


    public showSSQStatus(status: GamePackets.SSQStatus_T) { this.ssqMainBoard.show(status); }

    public setAbnormalStatus(effects: GamePackets.AbnormalStatus_T[]) {
        const active = new Set(effects.filter(effect => this.strings.skillInfos[`${effect.id}:${effect.level}`]?.isToggle).map(effect => `${effect.id}:${effect.level}`));

        for (const wnd of this.getShortCutWnds()) wnd.setActiveSkills(active);
        this.skillWnd.setActiveSkills(active);
        this.abnormalStatusWnd.setEffects(effects.slice(0, 31));
    }
    public setSecondaryAbnormalStatus(effects: GamePackets.AbnormalStatus_T[]) { this.abnormalStatusWnd.setSecondaryEffects(effects); }
    public setShortBuff(effect: GamePackets.AbnormalStatus_T) {
        const skill = this.strings.skillInfos[`${effect.id}:${effect.level}`];

        this.abnormalStatusWnd.setShortEffect(skill && skill.name && skill.name.charCodeAt(0) !== 0 ? effect : null);
    }

    public setSkillCoolTime(id: number, duration: number, remaining: number) { // retail keys by id and level and loses the cool time when the skill is upgraded, servers keep it.
        if (duration < 0 || remaining < 0 || remaining > duration) throw new Error(`Invalid skill reuse time ${duration}/${remaining}.`);

        if (remaining === 0) this.skillCoolTimes.delete(id);
        else this.skillCoolTimes.set(id, new NCCoolTimeIcon(duration, remaining, this.manNetwork.getParent().getCurrentTime()));
    }

    public render() {
        const now = this.manNetwork.getParent().getCurrentTime();

        for (const [key, coolTime] of this.skillCoolTimes) {
            const wasFinishing = coolTime.isFinishing;

            coolTime.update(now);
            if (coolTime.isFinishing && !wasFinishing && coolTime.texture && this.getShortCutWnds().some(wnd => wnd.hasCoolTime(key))) void this.manNetwork.getParent().getComponent("audio").playInterfaceSound("ItemSound.cooltime_end"); // NCShortCutWnd::OnPaint, NWindow RVA 0x106d2d.
            if (!coolTime.texture) this.skillCoolTimes.delete(key);
        }
        if (this.skillWnd) this.skillWnd.renderCoolTimes();
        if (this.shortCutWnd) for (const wnd of this.getShortCutWnds()) wnd.renderCoolTimes();
        this.atlasWnd?.render();
        this.storesWnd?.render();
        this.botsWnd?.render();

        if (this.mapWnd && this.mapWnd.isVisible()) {
            const position = this.manRender.player.position;

            if (this.manNetwork.community.partyMembers.size)
                this.setMapPartyMembers(this.manNetwork.community.partyMembers, this.manNetwork.community.partyPositions, this.manNetwork.actors.userId);
            this.mapWnd.setPosition(position.x, position.y, false, position.z);
            this.manRender.camera.getWorldDirection(tmpMapDirection);
            this.mapWnd.setFacing(Math.atan2(tmpMapDirection.y, tmpMapDirection.x));
            this.mapWnd.setTime(this.manRender.getEnvironment().getTimeOfDay());
        }
        this.nwindow.render();
    }

    public setStatus(info: GamePackets.UserInfo_T) {
        const previous = this.statusInfo;

        this.statusInfo = info;
        this.chatWnd.setPledgeChat(info.clanId, info.allyId);
        this.messengerWnd.setPlayerName(info.name);
        this.optionWnd.updateGMControls();
        this.trainWnd.setStatus(info);
        this.mainWnd.actionWnd.setClass(info.classId);
        this.playerStatusWnd.setStatus(info);
        if (this.recipeManufactureWnd.isVisible()) this.recipeManufactureWnd.setMp(info.curMp, info.maxMp);
        this.mainWnd.detailStatusWnd.setStatus(info);
        this.mainWnd.clanWnd.setStatus(info);
        this.gmClanWnd.setStatus(info);
        this.gmWnd.setPlayerName(info.name);
        this.inventoryWnd.setWeight(info.curLoad, info.maxLoad);
        this.inventoryWnd.setClass(info.classId);
        this.inventoryWnd.setDwarvenCraft(info.hasDwarvenCraft);
        if (previous?.objectId !== info.objectId || previous.paperdollObjects.length !== info.paperdollObjects.length ||
            info.paperdollObjects.some((objectId, slot) => objectId !== previous.paperdollObjects[slot]))
            this.setInventory(this.inventory);
        this.updateTitle();
        this.updateLowHp();
        if (previous?.objectId !== info.objectId) {
            this.huntStats.reset();
            this.botsWnd.resetCall();
        }
    }

    protected updateTitle() {
        if (this.screen === "loading") return;

        const info = this.statusInfo, game = this.options.game, arrParts = ["L2"];
        const isInactive = document.hidden || !document.hasFocus();
        let title = this.pageTitle;

        if (!isInactive) this.whisperFrom = "";

        if (this.screen === "world" && info) {
            if (game.titleStatus && isInactive) {
                if (game.titleStatusCp && info.curCp < info.maxCp) arrParts.push(`${Math.trunc(info.curCp * 100 / info.maxCp)}% 🟨`);
                if (game.titleStatusHp && info.curHp < info.maxHp) arrParts.push(`${Math.trunc(info.curHp * 100 / info.maxHp)}% 🟥`);
                if (game.titleStatusMp && info.curMp < info.maxMp) arrParts.push(`${Math.trunc(info.curMp * 100 / info.maxMp)}% 🟦`);
            }
            title = arrParts.length > 1 ? arrParts.join(" · ") : `${this.pageTitle} · ${info.name}`;
            if (this.whisperFrom) title = `✉ ${this.whisperFrom} · ${title}`;
        }

        if (document.title !== title) document.title = title;
    }

    public toggleCharacterStatus() {
        this.mainWnd.setVisible(!this.mainWnd.isVisible());
        this.nwindow.playPanelSound("charstat", this.mainWnd.isVisible());
    }
    public toggleSkills() { this.toggleSkillTab("skills"); }
    public setHenna(henna: GamePackets.HennaStatus_T) { this.mainWnd.detailStatusWnd.setHenna(henna); void this.inventoryWnd.setHenna(henna); }
    public setClan(clan: GamePackets.ClanInfo_T) { this.mainWnd.detailStatusWnd.setClan(clan); this.mainWnd.clanWnd.setClan(clan); }
    public updateClanCrest() { this.mainWnd.detailStatusWnd.paint(); this.clanDrawerWnd.updateCrest(); }
    public clearClanMembers(pledgeType: number = null) { this.mainWnd.clanWnd.clearMembers(pledgeType); }
    public addClanMember(member: GamePackets.ClanMember_T) { this.mainWnd.clanWnd.addMember(member); }
    public updateClanMember(member: GamePackets.ClanMember_T) { this.mainWnd.clanWnd.updateMember(member); }
    public deleteClanMember(name: string) { this.mainWnd.clanWnd.deleteMember(name); }
    public setClanUnit(unit: GamePackets.PledgeUnit_T) { this.mainWnd.clanWnd.setUnit(unit); }
    public setClanSkills(skills: GamePackets.PledgeSkill_T[]) { this.clanDrawerWnd.setSkills(skills); }
    public addClanSkill(skill: GamePackets.PledgeSkill_T) { this.clanDrawerWnd.addSkill(skill); }
    public setClanRanks(ranks: GamePackets.PledgeRank_T[]) { this.clanDrawerWnd.setRanks(ranks); }
    public setClanMemberInfo(info: GamePackets.PledgeMemberInfo_T) { this.clanDrawerWnd.setMemberInfo(info); }
    public setClanWars(wars: GamePackets.PledgeWarList_T) { this.clanDrawerWnd.setWars(wars); }
    public setRankPower(power: Uint8Array) { this.clanDrawerWnd.setRankPower(power); }
    public setMemberPower(name: string, grade: number, power: Uint8Array) { this.clanDrawerWnd.setMemberPower(name, grade, power); }
    public setPledgeStatus(objectId: number, clanId: number, allyId: number) {
        if (!this.statusInfo || this.statusInfo.objectId !== objectId) return;

        this.statusInfo.clanId = clanId;
        this.statusInfo.allyId = allyId;
        this.chatWnd.setPledgeChat(clanId, allyId);
    }

    public setRunning(isRunning: boolean) {
        if (!this.statusInfo) return;

        this.statusInfo.isRunning = isRunning;
        this.mainWnd.detailStatusWnd.setStatus(this.statusInfo);
    }

    public toggleSkillTab(tab: MainTab_T) {
        if (this.mainWnd.isVisible() && this.mainWnd.getSelectedTab() === tab) {
            this.mainWnd.setVisible(false);
            this.nwindow.playPanelSound("charstat", false);
            return;
        }

        this.mainWnd.selectTab(tab);
        this.mainWnd.setVisible(true);
        this.nwindow.playPanelSound("charstat", true);
    }

    public setMacros(macros: GamePackets.Macro_T[]) { this.macroWnd.setMacros(macros); }

    protected setGroupWindowVisible(wnd: HTMLElement, isVisible: boolean) {
        if (wnd === this.macroWnd.editor) {
            this.macroWnd.setEditorVisible(isVisible);
            return;
        }
        if (wnd === this.macroWnd.info) {
            this.macroWnd.setInfoVisible(isVisible);
            return;
        }
        if (wnd === this.messengerWnd.folded) {
            this.messengerWnd.setFoldedVisible(isVisible);
            return;
        }
        if (this.messengerWnd.setChildVisible(wnd, isVisible)) return;
        const owner = [...this.getDOMWindows(), this.petWnd, this.summonedWnd, this.manorSeedSettingWnd.changeWnd, this.manorCropSettingWnd.changeWnd].find(owner => owner.element === wnd);

        if (owner && "setVisible" in owner) owner.setVisible(isVisible);
        else if (owner && !isVisible && "hide" in owner) owner.hide();
        else wnd.hidden = !isVisible;
    }

    protected setWindowGroup(group: WindowGroup_T) {
        if (group === this.windowGroup) return;

        const landmark = this.manRender.player.getComponent<LandmarkComponent>("landmark");

        if (group !== WindowGroup_T.Game && this.savedLandmarkEnabled === null) { this.savedLandmarkEnabled = landmark.isEnabled; landmark.isEnabled = false; }
        if (group === WindowGroup_T.Game && this.savedLandmarkEnabled !== null) { landmark.isEnabled = this.savedLandmarkEnabled; this.savedLandmarkEnabled = null; }

        const saved = this.savedWindowGroups[this.windowGroup], modals = this.layer.getModalWindows();

        saved.length = 0;
        for (const wnd of this.layer.getWindows())
            if (!wnd.hidden && !wnd.classList.contains("ndom-modal-blocker")) saved.push({ element: wnd, modalIndex: modals.indexOf(wnd) });
        saved.sort((a, b) => a.modalIndex - b.modalIndex);
        for (const entry of saved) {
            this.setGroupWindowVisible(entry.element, false);
            if (entry.modalIndex !== -1) this.layer.setModal(entry.element, false);
        }
        for (const entry of this.savedWindowGroups[group]) {
            this.setGroupWindowVisible(entry.element, true);
            if (entry.modalIndex !== -1) this.layer.setModal(entry.element, true);
        }
        this.windowGroup = group;
        if (group === WindowGroup_T.OlympiadObserver) {
            this.olympiadControlWnd.setVisible(true);
            for (let i = 0; i < 2; i++) {
                this.olympiadPlayerWnds[i].setVisible(true);
                this.olympiadAbnormalWnds[i].setVisible(this.olympiadAbnormalWnds[i].getEffects().length > 0);
            }
            this.chatWnd.setVisible(true);
        }
    }

    public setObservationMode(isObserving: boolean) { // UL2Console 0x1006c188 / 0x1006c19c: Show, then SetFocus.
        this.observerWnd.setVisible(isObserving);
        if (isObserving) this.observerWnd.focus();
    }

    public setEventMatch(state: EventMatchState_T): void {
        if (!this.broadcastObserverWnd) return;
        if (state.observing && this.windowGroup !== WindowGroup_T.BroadcastObserver) this.setWindowGroup(WindowGroup_T.BroadcastObserver);
        else if (!state.observing && this.windowGroup === WindowGroup_T.BroadcastObserver) this.setWindowGroup(WindowGroup_T.Game);
        this.broadcastObserverWnd.setState(state);
        this.broadcastGMWnd.setState(state.management, state.gmVisible);
    }

    public setOlympiadMode(mode: GamePackets.OlympiadMode_T) {
        if (mode === GamePackets.OlympiadMode_T.Observer) {
            this.setWindowGroup(WindowGroup_T.OlympiadObserver);
            this.isOlympiadObserver = true;
        } else if (mode === GamePackets.OlympiadMode_T.None) {
            if (this.windowGroup === WindowGroup_T.OlympiadObserver) this.setWindowGroup(WindowGroup_T.Game);
            else this.olympiadTargetWnd.setVisible(false);
            this.isOlympiadObserver = false;
        } else {
            this.olympiadTargetWnd.initialize(mode === GamePackets.OlympiadMode_T.PlayerOne ? GamePackets.OlympiadSide_T.PlayerTwo : GamePackets.OlympiadSide_T.PlayerOne);
            this.olympiadTargetWnd.setVisible(true);
        }
    }

    public setOlympiadUserInfo(info: GamePackets.OlympiadUserInfo_T) {
        const side = (info.side << 24 >> 24) as GamePackets.OlympiadSide_T;

        if (this.windowGroup === WindowGroup_T.OlympiadObserver) {
            if (side === GamePackets.OlympiadSide_T.PlayerOne || side === GamePackets.OlympiadSide_T.PlayerTwo) this.olympiadPlayerWnds[side - GamePackets.OlympiadSide_T.PlayerOne].setInfo(info);
        } else if (side === this.olympiadTargetWnd.getSide()) this.olympiadTargetWnd.setInfo(info);
    }

    public setOlympiadEffects(objectId: number, effects: GamePackets.AbnormalStatus_T[]) {
        const index = this.olympiadPlayerWnds.findIndex(wnd => wnd.getObjectId() === objectId);

        if (index < 0) return;
        this.olympiadAbnormalWnds[index].setEffects(effects.slice(0, 31));
        this.olympiadAbnormalWnds[index].setVisible(effects.length > 0);
    }

    public resetOlympiadMatch() {
        for (const wnd of this.olympiadPlayerWnds) wnd.reset();
        for (const wnd of this.olympiadAbnormalWnds) { wnd.setEffects([]); wnd.setVisible(false); }
        this.olympiadTargetWnd.reset();
    }

    public notifyOlympiadSkill(objectId: number, skillId: number) {
        if (skillId < 0 || skillId > 1999) return;
        const skill = this.strings.skillInfos[`${skillId}:1`];
        const message = this.formatSystemMessage(SystemMessage_T.UseSkill, skill ? skill.name : "");

        for (const wnd of this.olympiadPlayerWnds)
            if (wnd.getObjectId() === objectId) wnd.appendMessage(message);
    }

    public notifyOlympiadAttack(attackerId: number, defenderId: number, attackerName: string, isMiss: boolean, isCritical: boolean) {
        for (const wnd of this.olympiadPlayerWnds) {
            if (wnd.getObjectId() === attackerId) {
                if (isCritical) wnd.appendMessage(this.nwindow.getSystemMessage(SystemMessage_T.CriticalHit));
            } else if (wnd.getObjectId() === defenderId && isMiss) wnd.appendMessage(this.formatSystemMessage(SystemMessage_T.AttackAvoided, attackerName));
        }
    }
    public setGMPledgeInfo(info: GamePackets.GMViewPledgeInfo_T) { this.gmClanWnd.setInfo(info); }

    public setGMCharacterInfo(info: GamePackets.GMViewCharacterInfo_T, clan: GMClanInfo_T, crest: CanvasImageSource) {
        this.gmDetailClan = clan;
        this.gmDetailWnd.setClan(clan, crest);
        this.gmDetailWnd.setCharacterInfo(info);
    }
    public setCrestServer(serverId: number) {
        let cache = this.cacheServerCrests.get(serverId);

        if (!cache) { cache = new Map(); this.cacheServerCrests.set(serverId, cache); }
        this.cacheCrests = cache;
    }
    public getCachedCrest(crestId: number) { return this.cacheCrests.get(crestId) || null; }
    public setPledgeCrest(crestId: number, data: Uint8Array): HTMLCanvasElement {
        if (crestId <= 0 || !data.length || this.cacheCrests.has(crestId)) return null;

        if (data.length < 128) throw new Error(`Invalid crest DDS length ${data.length}`);
        const header = new DataView(data.buffer, data.byteOffset, data.byteLength);
        const height = header.getUint32(12, true), width = header.getUint32(16, true), fourCC = header.getUint32(84, true);
        const blockSize = fourCC === 0x31545844 ? 8 : fourCC === 0x33545844 || fourCC === 0x35545844 ? 16 : 0;

        if (header.getUint32(0, true) !== 0x20534444 || !(header.getUint32(8, true) & 0x80000) || !width || !height || width & (width - 1) || height & (height - 1) || !blockSize)
            throw new Error(`Invalid crest DDS ${crestId}`);
        const mipCount = header.getUint32(28, true) || 1;
        let mipWidth = width, mipHeight = height, remaining = data.length - 128;

        if (mipCount > remaining / blockSize) throw new Error(`Invalid crest DDS mip count ${crestId}`);
        for (let index = 0; index < mipCount; index++) {
            const size = Math.max(4, mipWidth) * Math.max(4, mipHeight) * blockSize / 16;

            if (size > remaining) throw new Error(`Truncated crest DDS mip ${crestId}`);
            remaining -= size;
            mipWidth = Math.ceil(mipWidth / 2);
            mipHeight = Math.ceil(mipHeight / 2);
        }
        const info = { textureType: "dds", buffer: data.slice().buffer } as any;

        if (!convertDDSTextureInfo(info)) throw new Error(`Unsupported crest DDS ${crestId}`);
        const canvas = document.createElement("canvas");

        canvas.width = info.width;
        canvas.height = info.height;
        canvas.getContext("2d").putImageData(new ImageData(new Uint8ClampedArray(info.buffer), info.width, info.height), 0, 0);
        this.cacheCrests.set(crestId, canvas);
        return canvas;
    }
    public setGMQuestList(info: GamePackets.GMViewQuestList_T) { void this.gmQuestWnd.setQuestList(info); }
    public setGMSkillInfo(info: GamePackets.GMViewSkillInfo_T) { void this.gmSkillWnd.setSkillInfo(info); }
    public setGMWarehouseInfo(info: GamePackets.GMViewWarehouseWithdrawList_T) { void this.gmStoreWnd.setWarehouseInfo(info); }
    public setGMInventoryInfo(info: GamePackets.GMViewItemList_T) {
        let hasEar = false, hasRing = false;
        const entries = info.items.map(item => {
            let slot = -1;

            if (item.isEquipped) {
                if (item.bodyPart & 0x6) { slot = hasEar ? InventoryEquipmentSlot_T.RightEar : InventoryEquipmentSlot_T.LeftEar; hasEar = true; }
                else if (item.bodyPart & 0x30) { slot = hasRing ? InventoryEquipmentSlot_T.RightFinger : InventoryEquipmentSlot_T.LeftFinger; hasRing = true; }
                else if (item.bodyPart !== 131072) slot = equipmentSlots[item.bodyPart] ?? -1;
            }
            return { objectId: item.objectId, itemId: item.itemId, name: this.strings.itemNames[item.itemId], icon: this.strings.itemIcons[item.itemId], count: item.count, enchant: item.enchantLevel, customType1: item.customType1, customType2: item.customType2, itemClass: item.type2, bodyPart: item.bodyPart, info: this.strings.itemInfos[item.itemId], slot, isQuest: item.type2 === GamePackets.ItemType2_T.TYPE2_QUEST, isMoney: item.type2 === GamePackets.ItemType2_T.TYPE2_MONEY };
        });

        void this.gmInventoryWnd.setInventoryInfo(info, entries);
    }
    public setSkills(skills: GamePackets.SkillEntry_T[]) { void this.skillWnd.setSkills(skills); }
    public setQuestStates(states: GamePackets.QuestState_T[]) { void this.mainWnd.questWnd.setStates(states); }
    public clearQuestLocation() { this.mainWnd.questWnd.clearLocation(); }

    public toggleMap(isServer: boolean = false) {
        this.mapWnd.setVisible(!this.mapWnd.isVisible());
        this.nwindow.playPanelSound("map", !isServer && this.mapWnd.isVisible());
    }

    public setMapPartyMembers(members: ReadonlyMap<number, GamePackets.PartyMember_T>, positions: ReadonlyMap<number, GamePackets.Location_T>, selfId: number) {
        const arrMembers: MapPartyMember_T[] = [];

        for (const member of members.values()) {
            if (member.objectId === selfId) continue;

            const object = this.manNetwork.actors.objects.get(member.objectId);
            const position = object && object.actor ? object.actor.position : positions.get(member.objectId);

            arrMembers.push({ objectId: member.objectId, name: member.name, x: position ? position.x : -1, y: position ? position.y : -1, z: position ? position.z : -1 });
        }
        this.mapWnd.setPartyMembers(arrMembers);
    }

    public setCursedWeapons(weapons: readonly GamePackets.CursedWeapon_T[]) { this.mapWnd.setCursedWeapons(weapons, this.strings.itemNames); }
    public showBossRecord(record: GamePackets.BossRecord_T) { this.guideWnd.setRecord(record); }
    public setMapMarkers(markers: readonly GamePackets.Location_T[]) { this.mapWnd.setTargetLocations(markers); }

    public showTownMap(info: GamePackets.TownMap_T) { void this.townMapWnd.show(info); }

    public showMap(_mapId: number) { this.toggleMap(true); } // NWindow 0x1005bcf0..0x1005bd66: both packet branches play sound16.


    public showRefineryWnd(isRemoval: boolean) {
        void (isRemoval ? this.unrefineryWnd : this.refineryWnd).show();
        if (!this.inventoryWnd.isVisible()) this.manNetwork.requestItemList();
    }
    public confirmRefineryTarget(objectId: number) { this.refineryWnd.confirmTarget(objectId); }
    public confirmRefineryRefiner(objectId: number, gemstoneId: number, count: number) { this.refineryWnd.confirmRefiner(objectId, gemstoneId, count); }
    public confirmRefineryGemstone(objectId: number, count: number) { this.refineryWnd.confirmGemstone(objectId, count); }
    public setRefineryResult(isDone: boolean, option1: number, option2: number) { this.refineryWnd.setResult(isDone, option2 << 16 | option1, this.strings.refineryOptions[option2]?.quality ?? 1); }
    public confirmUnrefineryItem(objectId: number, price: number, adena: number) { this.unrefineryWnd.confirmItem(objectId, price, adena); }
    public setUnrefineryResult(isDone: boolean) { this.unrefineryWnd.setResult(isDone); }
    public chooseInventoryItem(itemId: number) { void this.itemEnchantWnd.show(itemId, this.inventoryWnd.getEnchantItems()); }
    public clearInventoryChoice() { this.inventoryWnd.clearChoice(); this.itemEnchantWnd.setVisible(false); }

    public startTrade(ownName: string, otherName: string) {
        this.inventoryWnd.setVisible(false);
        this.tradeWnd.reset();

        if (ownName === null || otherName === null) return;

        this.tradeWnd.setNames(ownName, otherName);
        this.tradeWnd.setVisible(true);
    }

    public clearMultiSell(listId: number) { this.vipShopWnd.clear(listId); }
    public showMultiSell(list: GamePackets.MultiSellList_T) { void this.vipShopWnd.show(list); }
    public showPrivateStoreBuy(list: GamePackets.PrivateStoreBuyList_T, ownerName: string) { void this.privateBuyWnd.showBuyStore(list, ownerName); }
    public showPrivateStoreSell(list: GamePackets.PrivateStoreSellList_T, ownerName: string) { void this.privateShopWnd.showStore(list, ownerName); }
    public showPrivateStoreManageSell(list: GamePackets.PrivateStoreManageSell_T) { void this.privateShopWnd.showManageStore(list); }
    public setPrivateSellLimit(limit: number) { this.privateShopWnd.setLimit(limit); }
    public showPrivateStoreManageBuy(list: GamePackets.PrivateStoreManageBuy_T) { void this.privateBuyWnd.showManageBuyStore(list); }
    public setPrivateBuyLimit(limit: number) { this.privateBuyWnd.setLimit(limit); }
    public showRecipeBook(book: GamePackets.RecipeBook_T) {
        this.layer.place(this.recipeBookWnd.element, parseFloat(this.recipeManufactureWnd.element.style.left), parseFloat(this.recipeManufactureWnd.element.style.top));
        void this.recipeBookWnd.show(book);
    }
    public showRecipeManufacture(state: GamePackets.RecipeItemMakeInfo_T) {
        const recipe = this.strings.recipes.find(recipe => recipe.id === state.recipeId);

        if (!recipe) return;
        this.recipeBookWnd.setVisible(false);
        if (!this.recipeManufactureWnd.isVisible())
            this.layer.place(this.recipeManufactureWnd.element, parseFloat(this.recipeBookWnd.element.style.left), parseFloat(this.recipeBookWnd.element.style.top));
        void this.recipeManufactureWnd.show(recipe, state, this.inventory);
    }
    public setRecipeLimits(dwarf: number, common: number) { this.recipeBookWnd.setLimits(dwarf, common); }
    public showRecipeShopManage(list: GamePackets.RecipeShopManageList_T) { void this.recipeShopWnd.show(list); }
    public showRecipeShopSellList(list: GamePackets.RecipeShopSellList_T, ownerName: string) {
        this.layer.place(this.recipeBuyListWnd.element, parseFloat(this.recipeBuyManufactureWnd.element.style.left), parseFloat(this.recipeBuyManufactureWnd.element.style.top));
        void this.recipeBuyListWnd.show(list, ownerName);
    }
    public showRecipeShopItemInfo(state: GamePackets.RecipeShopItemInfo_T, ownerName: string) {
        const recipe = this.strings.recipes.find(recipe => recipe.id === state.recipeId);

        if (!recipe) return;
        this.recipeBuyListWnd.setVisible(false);
        this.layer.place(this.recipeBuyManufactureWnd.element, parseFloat(this.recipeBuyListWnd.element.style.left), parseFloat(this.recipeBuyListWnd.element.style.top));
        void this.recipeBuyManufactureWnd.showShop(recipe, state, this.inventory, ownerName);
    }
    public openPartyMatch() {
        this.manNetwork.requestPartyMatchConfig(1, -1, 1);
        this.matchWnd.resetFilters();
        if (this.partyRoomWnd.minimized.isVisible()) this.partyRoomWnd.minimized.restore();
    }
    public showPartyMatchList(list: GamePackets.PartyMatchList_T) { this.matchWnd.show(list); }
    public showPartyMatchDetail(detail: GamePackets.PartyMatchDetail_T) {
        this.matchWnd.setVisible(false);
        this.partyRoomWnd.show(detail);
    }
    public setPartyRoomMembers(mode: GamePackets.PartyRoomRole_T, members: GamePackets.PartyRoomMember_T[], isReset: boolean) {
        if (!isReset) {
            const remaining = new Map(members.map(member => [member.objectId, member]));
            const ordered: GamePackets.PartyRoomMember_T[] = [];

            this.partyRoomWnd.table.getRows().forEach(row => {
                const member = remaining.get(Number(row.id));

                if (member) { ordered.push(member); remaining.delete(member.objectId); }
            });
            members = ordered.concat(Array.from(remaining.values()));
        }
        this.partyRoomWnd.setMembers(mode, members, isReset);
    }
    public closePartyRoom() {
        this.partyRoomWnd.setVisible(false);
        this.partyWaitWnd.setVisible(false);
        this.partyRoomWnd.clearChat();
    }
    public showPartyWaitingList(list: GamePackets.PartyWaitingList_T) { this.partyWaitWnd.show(list); }
    public showAquireSkillList(skills: GamePackets.AquireSkillEntry_T[], mode: GamePackets.AquireSkillMode_T) { void this.trainWnd.showAquireList(skills, mode); }
    public showAquireSkillInfo(info: GamePackets.AquireSkillInfo_T) { void this.trainWnd.showAquireInfo(info); }
    public hideTrainWnd() { this.trainWnd.setVisible(false); }
    public showManorShop(list: GamePackets.BuyListSeed_T | GamePackets.SellListProcure_T, isSell: boolean) { void this.manorShopWnd.showManor(isSell, list.adena, "manorId" in list ? list.manorId : list.listId, list.items); }
    public showEnchantSkillList(skills: GamePackets.EnchantSkill_T[]) { void this.trainWnd.showEnchantList(skills); }
    public showEnchantSkillInfo(info: GamePackets.EnchantSkillInfo_T) { void this.trainWnd.showEnchantInfo(info); }
    public showHennaList(list: GamePackets.HennaEquipList_T, isRemove = false) {
        this.hennaInfoWnd.setVisible(false);
        this.layer.place(this.hennaListWnd.element, parseFloat(this.hennaInfoWnd.element.style.left), parseFloat(this.hennaInfoWnd.element.style.top));
        void this.hennaListWnd.show(list, isRemove);
    }
    public showHennaInfo(info: GamePackets.HennaItemInfo_T, isRemove = false) {
        this.hennaListWnd.setVisible(false);
        this.layer.place(this.hennaInfoWnd.element, parseFloat(this.hennaListWnd.element.style.left), parseFloat(this.hennaListWnd.element.style.top));
        this.hennaListWnd.clear();
        void this.hennaInfoWnd.show(info, isRemove);
    }

    public showShop(isSell: boolean, money: number, items: GamePackets.ShopItem_T[]) { void this.shopWnd.show(isSell, money, items); }
    public showWarehouse(isWithdraw: boolean, list: GamePackets.WarehouseList_T) {
        this.npcHtmlViewer.setVisible(false);
        if (!isWithdraw) this.inventoryWnd.setVisible(false);
        void this.storeWnd.showWarehouse(isWithdraw, list);
    }
    public showPackageTargets(targets: GamePackets.PackageTarget_T[]) { if (targets.length) this.selectDeliverWnd.show(targets); }
    public showPackage(list: GamePackets.PackageSendableList_T) { if (list.items.length) void this.deliverWnd.showPackage(list); }
    public showPreviewShop(list: GamePackets.ShopPreviewList_T) {
        void this.previewShopWnd.show(false, list.adena, list.items.map(item => ({ ...item, type1: item.type2, type2: -1, objectId: 0, count: 0, enchantLevel: 0, customType2: 0 })));
    }
    public setTradeItems(mode: TradePane_T, items: GamePackets.TradeItem_T[], recalculatedItemCount = items.length) { void this.tradeWnd.setItems(mode, [...items], recalculatedItemCount); }
    public confirmOtherTrade() { this.tradeWnd.confirmOther(); }
    public recalculateTradeRows(mode: TradePane_T, itemCount: number) { this.tradeWnd.recalculateRows(mode, itemCount); }
    public finishTrade() {
        this.tradeWnd.reset();
        this.tradeWnd.setVisible(false);
    }

    public toggleSystemMenu() {
        this.systemMenuWnd.setVisible(!this.systemMenuWnd.isVisible());
        this.nwindow.playPanelSound("system", this.systemMenuWnd.isVisible());
    }

    protected getInventoryItemName(item: InventoryEntry_T) { // NWindow 0x1001e470.
        return `${item.enchant > 0 && item.info.canShowEnchant ? `+${item.enchant}` : ""}${item.name}${item.info.addName ? `-${item.info.addName}` : ""}`;
    }

    protected dropInventoryItem(item: InventoryEntry_T, point: Vector3, isPet: boolean = false) {
        const consumeType = item.info.consumeType;
        const location = { x: point.x, y: point.y, z: point.z };

        const isCastleGuard = item.info.templateClass === "etc" && item.info.etcType === ItemEtcType_T.CastleGuard;
        const isQuantity = !isCastleGuard && consumeType >= ItemConsumeType_T.Charge && consumeType <= ItemConsumeType_T.Asset && item.count > 1;
        const messageId = isCastleGuard ? SystemMessage_T.ConfirmPlaceItem : isQuantity ? SystemMessage_T.DiscardItemQuantity : SystemMessage_T.ConfirmDiscardItem;
        const text = this.formatSystemMessage(messageId, item.name);
        const drop = (count: number) => isPet ? this.manNetwork.dropItemFromPet(item.objectId, count, location) : this.manNetwork.dropItem(item.objectId, count, location);

        if (isQuantity) this.dialogBox.showQuantity(
            text,
            item.count,
            consumeType,
            drop,
            id => this.dialogBox.show(this.nwindow.getSystemMessage(id), DialogType_T.OK, null, true, 0, id),
            false,
            messageId,
            1 // InventoryWnd.uc: an empty field drops one
        );
        else this.dialogBox.show(text, DialogType_T.OK_CANCEL, isOk => { if (isOk) drop(1); }, true, 0, messageId);

        this.dialogBox.owner = isPet ? this.petWnd.getItemOwner() : this.inventoryWnd.getItemOwner(item);
    }

    protected destroyInventoryItem(item: InventoryEntry_T) { // NWindow 0x10097bb1 / 0x10009741.
        const consumeType = item.info.consumeType;
        const isQuantity = consumeType >= ItemConsumeType_T.Charge && consumeType <= ItemConsumeType_T.Asset && item.count > 1;
        const messageId = isQuantity ? SystemMessage_T.DestroyItemQuantity : SystemMessage_T.ConfirmDestroyItem;
        const text = this.formatSystemMessage(messageId, this.getInventoryItemName(item));
        const destroy = (count: number) => {
            this.manNetwork.destroyItem(item.objectId, count);
            this.nwindow.playTrashSound();
        };

        if (isQuantity) this.dialogBox.showQuantity(text, item.count, consumeType, destroy, id => this.dialogBox.show(this.nwindow.getSystemMessage(id), DialogType_T.OK, null, true, 0, id), false, messageId);
        else this.dialogBox.show(text, DialogType_T.OK_CANCEL, isOk => { if (isOk) destroy(1); }, true, 0, messageId);

        this.dialogBox.owner = this.inventoryWnd.getItemOwner(item);

    }

    protected crystallizeInventoryItem(item: InventoryEntry_T) { // NWindow 0x10097d5c / 0x10009795.
        if (!this.statusInfo || !this.statusInfo.hasDwarvenCraft || !item.info.crystallizable) return;

        this.dialogBox.show(this.formatSystemMessage(SystemMessage_T.ConfirmCrystallizeItem, this.getInventoryItemName(item)), DialogType_T.OK_CANCEL, isOk => {
            if (!isOk) return;

            this.manNetwork.crystallizeItem(item.objectId, 1);
            this.nwindow.playTrashSound();
        }, true, 0, SystemMessage_T.ConfirmCrystallizeItem);
        this.dialogBox.owner = this.inventoryWnd.getItemOwner(item);
    }

    protected unequipInventoryItem(item: InventoryEntry_T) { // NWindow 0x1009652d, equipped body-part request.
        const paperdoll = this.statusInfo ? this.statusInfo.paperdollObjects : [];

        if (getEquipmentSlot(item.bodyPart, item.objectId, paperdoll) !== item.slot) return false;

        let bodyPart = item.bodyPart;
        const pair = bodyPart & 0x6 ? [GamePackets.Paperdoll_T.PAPERDOLL_REAR, GamePackets.Paperdoll_T.PAPERDOLL_LEAR] : bodyPart & 0x30 ? [GamePackets.Paperdoll_T.PAPERDOLL_RFINGER, GamePackets.Paperdoll_T.PAPERDOLL_LFINGER] : null;

        if (pair) {
            const slot = pair.find(slot => paperdoll[slot] === item.objectId);

            bodyPart = 1 << slot;
        }

        this.manNetwork.unequipBodyPart(bodyPart);
        return true;
    }

    protected useInventoryItem(item: InventoryEntry_T, isRight: boolean) { // NWindow 0x10094be0 / 0x10094ed0 / 0x10096da0 / 0x10097240.
        const network = this.manNetwork;

        if (item.slot >= 0) {
            if (!this.unequipInventoryItem(item)) return;
        } else {
            const messageId = item.info.isRecipe ? SystemMessage_T.ConfirmItemRegistration : item.info.popup;

            if (messageId > 0) {
                this.dialogBox.show(this.formatSystemMessage(messageId, item.name), DialogType_T.OK_CANCEL, isOk => { if (isOk) network.useItem(item.objectId); }, true, 0, messageId);
                this.dialogBox.owner = this.inventoryWnd.getItemOwner(item);
            } else network.useItem(item.objectId);
        }

        if (isRight) network.resetMacros();
    }

    public toggleInventory() {
        this.nwindow.playPanelSound("inventory", !this.inventoryWnd.isVisible());

        if (this.inventoryWnd.isVisible()) this.inventoryWnd.setVisible(false);
        else this.manNetwork.requestItemList();
    }

    public updateInventoryOrder(change: GamePackets.InventoryChange_T, item: GamePackets.InventoryItem_T) {
        this.inventoryWnd.updateOrder(change, item.objectId, item.isEquipped, item.type2 === GamePackets.ItemType2_T.TYPE2_QUEST);
    }

    public setInventoryOrderOwner(name: string, namespace: number) { this.inventoryWnd.setOrderOwner(name, namespace); }
    public setWindowOwner(owner: string) {
        if (owner === this.nwindow.getWindowOwner()) return;

        this.layer.cancelDrag();
        this.nwindow.setWindowOwner(owner);
        this.zoneTitleWnd.reset();
        this.layer.resetWindowPositions();
        this.placeScreens(true);
        for (const prefix of ["option", "audio", "gamma", "pawnRange"]) {
            if (localStorage.getItem(`${prefix}:*`) !== null) continue;
            const value = localStorage.getItem(`${prefix}:${owner}`);
            if (value !== null) localStorage.setItem(`${prefix}:*`, value);
        }
        this.loadOptions();
    }

    protected loadOptions() {
        const game = localStorage.getItem("option:*"), audio = localStorage.getItem("audio:*"), gamma = localStorage.getItem("gamma:*");

        const options = game === null ? {} : JSON.parse(game);

        delete options.screenshotQuality;
        if (typeof options.shadowRangeScale === "number") {
            options.extendedShadows = options.shadowRangeScale > 1;
            delete options.shadowRangeScale;
        }
        if (typeof options.skillEffectLighting === "boolean") options.skillEffectLighting = options.skillEffectLighting ? "all" : "none";
        this.applyGameOptions(options);
        this.applyAudioOptions(audio === null ? {} : JSON.parse(audio));
        this.applyGamma(gamma === null ? 0 : JSON.parse(gamma));
        const range = localStorage.getItem("pawnRange:*");

        this.manRender.setPawnRange(range === null ? this.manNetwork.getParent().getComponent("asset").userConfig.clippingRange.pawn : JSON.parse(range));
        const ui = this.manNetwork.getParent().getComponent("ui"), fogPreset = localStorage.getItem("fogPreset:*");

        ui.setFogPreset(fogPreset === null ? ui.fogPreset : fogPreset);
    }

    public setPawnRange(range: number) {
        this.manRender.setPawnRange(range);
        localStorage.setItem("pawnRange:*", String(range));
    }

    protected applyGamma(gamma: number) {
        if (gamma !== 0 && !GAMMA_STEPS.includes(gamma)) throw new Error(`Invalid gamma '${gamma}'.`);

        this.manRender.setDisplayGamma(this.options.display, gamma);
    }

    public setGamma(gamma: number) {
        this.applyGamma(gamma);
        localStorage.setItem("gamma:*", String(gamma));
    }

    protected applyGameOptions(options: Partial<GameOptions_T>) {
        if (!options || typeof options !== "object" || Array.isArray(options))
            throw new Error(`Invalid game options.`);

        for (const [key, value] of Object.entries(options)) {
            switch (key) {
                case "useTrilinear":
                case "renderDeco":
                case "pawnShadow":
                case "extendedShadows":
                case "extendedGroundDetail":
                case "staticMeshLod":
                case "lightShafts":
                case "enhancedFog":
                case "sortTransparent":
                case "useColorCursor":
                case "autoTrackingPawn":
                case "arrowMode":
                case "showZoneTitle":
                case "systemMsgWndDamage":
                case "systemMsgWndExpendableItem":
                case "systemMsgWnd":
                case "transparencyMode":
                case "oldChatting":
                case "enterChatting":
                case "invertMouseWheel":
                case "titleStatus":
                case "titleStatusCp":
                case "titleStatusHp":
                case "titleStatusMp":
                case "chatTime":
                case "whisperAlert":
                case "buffAlert":
                case "damageText":
                case "lowHpAlert":
                case "myName":
                case "npcName":
                case "groupName":
                case "pledgeMemberName":
                case "partyMemberName":
                case "otherPCName":
                    if (typeof value !== "boolean") throw new Error(`Invalid game option '${key}'.`);
                    break;
                case "antiAliasing":
                case "textureDetail":
                    if (!Number.isInteger(value) || (value as number) < 0 || (value as number) > 2) throw new Error(`Invalid game option '${key}'.`);
                    break;
                case "renderActorLimitOpt":
                    if (!Number.isInteger(value) || (value as number) < 1 || (value as number) > 6) throw new Error(`Invalid game option '${key}'.`);
                    break;
                case "partyLooting":
                    if (!Number.isInteger(value) || (value as number) < GamePackets.PartyLootType_T.ITEM_LOOTER || (value as number) > GamePackets.PartyLootType_T.ITEM_ORDER_SPOIL) throw new Error(`Invalid game option '${key}'.`);
                    break;
                case "forceAttackKey":
                case "fixedAttackKey":
                case "corpseSelectKey":
                    if (value !== "ctrl" && value !== "alt" && value !== "shift") throw new Error(`Invalid game option '${key}'.`);
                    break;
                case "windowKeyBindings":
                    validateWindowKeyBindings(value as GameOptions_T["windowKeyBindings"]);
                    break;
                case "postProcessType":
                    if (!Object.values(SHADER_OPTIONS).some(mode => mode === value)) throw new Error(`Invalid game option '${key}'.`);
                    break;
                case "ambientOcclusion":
                    options.ambientOcclusion = getAmbientOcclusionMode(value);
                    break;
                case "skillEffectLighting":
                    if (value !== "all" && value !== "pawnOnly" && value !== "none") throw new Error(`Invalid game option '${key}'.`);
                    break;
                default: console.warn(`Unknown game option '${key}'.`);
            }
        }

        const asset = this.manNetwork.getParent().getComponent("asset");

        this.options.game = { ...asset.userConfig.game, staticMeshLod: asset.userConfig.game.staticMeshLod ?? false, skillEffectLighting: "pawnOnly", extendedShadows: false, extendedGroundDetail: false, enhancedFog: false, invertMouseWheel: false, forceAttackKey: "ctrl", fixedAttackKey: options.forceAttackKey === "shift" ? "ctrl" : "shift", corpseSelectKey: "shift", titleStatus: true, titleStatusCp: false, titleStatusHp: true, titleStatusMp: true, chatTime: true, whisperAlert: true, buffAlert: true, damageText: true, lowHpAlert: true, ...options, windowKeyBindings: options.windowKeyBindings === undefined ? getDefaultWindowKeyBindings() : validateWindowKeyBindings(options.windowKeyBindings) };
        this.nwindow.setWindowKeyBindings(this.options.game.windowKeyBindings);

        for (const wnd of [this.inventoryWnd, this.menuWnd, this.mainWnd, this.systemMenuWnd]) {
            wnd?.updateKeyBindings();
        }

        asset.playerController.isEnterChatting = this.options.game.enterChatting;

        this.manGame.getComponent("input").setInvertMouseWheel(this.options.game.invertMouseWheel);
        this.manRender.setPawnLimit(PAWN_LIMITS[this.options.game.renderActorLimitOpt - 1]);
        this.manRender.setPawnShadow(this.options.game.pawnShadow, this.options.game.extendedShadows);
        this.manRender.setStaticMeshLod(this.options.game.staticMeshLod);
        this.manRender.setAmbientOcclusion(this.options.game.ambientOcclusion);
        this.manRender.setLightShafts(this.options.game.lightShafts);
        this.manRender.setEnhancedFog(this.options.game.enhancedFog);
        this.manRender.setSortTransparent(this.options.game.sortTransparent);

        this.manRender.skillLightProbe.mode = this.options.game.skillEffectLighting;

        this.manRender.setRenderDeco(this.options.game.renderDeco, this.options.game.extendedGroundDetail);
        this.manRender.setUseTrilinear(this.options.game.useTrilinear);
        this.manRender.setTextureDetail(this.options.game.textureDetail);
        this.manRender.setAntiAliasing(this.options.game.antiAliasing);
        this.manRender.setPostProcessType(this.options.game.postProcessType);

        document.documentElement.classList.toggle("nwindow-default-cursor", !this.options.game.useColorCursor);

        if (this.chatWnd) {
            this.chatWnd.setSystemMsgWnd(this.options.game.systemMsgWnd && !this.isTouch);
            this.chatWnd.setOldChatting(this.options.game.oldChatting);
            this.chatWnd.setShowsTime(this.options.game.chatTime);
            this.chatWnd.setSystemMessageFilters(this.options.game.systemMsgWndDamage, this.options.game.systemMsgWndExpendableItem);
        }

        this.layer.setTransparencyMode(this.screen === "world" && !this.isTouch && this.options.game.transparencyMode);
        this.nwindow.invalidate();
        this.updateTitle();
        if (this.screen === "world" && this.statusInfo) this.updateLowHp();
    }

    protected applyUIScale(scale: number) {
        if (!UI_SCALES.includes(scale))
            throw new Error(`Invalid UI scale '${scale}'.`);

        this.nwindow.setUIScale(scale);
        this.layer.resize();
    }

    public setUIScale(scale: number) {
        if (scale === this.nwindow.canvas.uiScale) return;

        this.applyUIScale(scale);
        this.placeScreens();
        localStorage.setItem("option:UIScale", String(scale));
    }

    public setGameOptions(options: Partial<GameOptions_T>) {
        this.applyGameOptions(options);
        localStorage.setItem("option:*", JSON.stringify(options));
        if (this.helpPath && this.helpWnd.isVisible()) void this.loadHtmlFile(this.helpWnd, this.helpPath);
    }

    public isAutoTrackingPawnEnabled() { return this.options.game.autoTrackingPawn; }

    public isQuestArrowEnabled() { return this.options.game.arrowMode && this.mainWnd.questWnd.getLocationChecked(); } // NWindow 0x100826e0

    public getGameOptions() { return { ...this.options.game, windowKeyBindings: { ...this.options.game.windowKeyBindings } }; }

    protected applyAudioOptions(options: Partial<AudioConfig_T>) {
        if (!options || typeof options !== "object" || Array.isArray(options)) throw new Error(`Invalid audio options.`);

        for (const [key, value] of Object.entries(options)) {
            if (key === "enhancedAudio") {
                if (typeof value !== "boolean") throw new Error(`Invalid enhanced audio '${value}'.`);
                continue;
            }

            if (key === "backgroundAudio") {
                if (!["all", "combat", "notices", "none"].includes(value as string)) throw new Error(`Invalid background audio '${value}'.`);
                continue;
            }

            if (!["soundVolume", "musicVolume", "wavVoiceVolume", "oggVoiceVolume"].includes(key))
                throw new Error(`Unknown audio option '${key}'.`);

            if (typeof value !== "number" || !Number.isFinite(value) || value < 0 || value > 1)
                throw new Error(`Invalid audio option '${key}'.`);
        }

        this.options.audio = { ...this.manNetwork.getParent().getComponent("asset").userConfig.audio, backgroundAudio: "notices", enhancedAudio: false, ...options };
        const audio = this.manNetwork.getParent().getComponent("audio");

        const wasMusicOff = audio.getMusicVolume() === 0;

        audio.setBackgroundAudio(this.options.audio.backgroundAudio);
        audio.setEnhancedAudio(this.options.audio.enhancedAudio);
        audio.setSoundVolume(this.options.audio.soundVolume);
        audio.setMusicVolume(this.options.audio.musicVolume);
        audio.setWavVoiceVolume(this.options.audio.wavVoiceVolume);
        audio.setOggVoiceVolume(this.options.audio.oggVoiceVolume);

        if (this.options.audio.musicVolume === 0) audio.cancelMusic();
        else if (wasMusicOff) this.manRender.cancelMusic();

        if (this.options.audio.wavVoiceVolume === 0) audio.stopAllVoice(false);
        if (this.options.audio.oggVoiceVolume === 0) audio.stopAllVoice(true);
    }

    public setAudioOptions(options: Partial<AudioConfig_T>) {
        this.applyAudioOptions(options);
        localStorage.setItem("audio:*", JSON.stringify(options));
    }

    public getAudioOptions() {
        const audio = this.manNetwork.getParent().getComponent("audio");

        return { backgroundAudio: audio.getBackgroundAudio(), enhancedAudio: audio.getEnhancedAudio(), soundVolume: audio.getSoundVolume(), musicVolume: audio.getMusicVolume(), wavVoiceVolume: audio.getWavVoiceVolume(), oggVoiceVolume: audio.getOggVoiceVolume() };
    }

    public saveInventoryOrder() { this.inventoryWnd.saveOrder(); }

    public setInventory(items: GamePackets.InventoryItem_T[], showWindow: boolean = false, isFull: boolean = false) {
        this.inventory = items;
        this.mainWnd.questWnd.setInventory(items);
        this.recipeManufactureWnd.setInventory(items);
        this.recipeBuyManufactureWnd.setInventory(items);
        if (showWindow) this.inventoryWnd.setVisible(true);

        const paperdoll = this.statusInfo ? this.statusInfo.paperdollObjects : [];

        void this.inventoryWnd.setItems(items.map(item => ({ objectId: item.objectId, itemId: item.itemId, name: this.strings.itemNames[item.itemId], icon: this.strings.itemIcons[item.itemId], count: item.count, enchant: item.enchantLevel, customType1: "customType1" in item ? item.customType1 : 0, customType2: item.customType2, augmentationId: item.augmentationId, mana: item.mana, itemClass: item.type2, bodyPart: item.bodyPart, info: this.strings.itemInfos[item.itemId], slot: item.isEquipped ? getEquipmentSlot(item.bodyPart, item.objectId, paperdoll) : -1, isQuest: item.type2 === GamePackets.ItemType2_T.TYPE2_QUEST, isMoney: item.type2 === GamePackets.ItemType2_T.TYPE2_MONEY })), isFull);
    }

    public setPetInventory(items: GamePackets.InventoryItem_T[], isFull: boolean = false) {
        void this.petWnd.setItems(items.map(item => ({ objectId: item.objectId, itemId: item.itemId, name: this.strings.itemNames[item.itemId], icon: this.strings.itemIcons[item.itemId], count: item.count, enchant: item.enchantLevel, customType1: "customType1" in item ? item.customType1 : 0, customType2: item.customType2, itemClass: item.type2, bodyPart: item.bodyPart, info: this.strings.itemInfos[item.itemId], slot: -1, isEquipped: item.isEquipped, isQuest: item.type2 === GamePackets.ItemType2_T.TYPE2_QUEST, isMoney: item.type2 === GamePackets.ItemType2_T.TYPE2_MONEY })), isFull);
    }

    protected transferPetItem(item: InventoryEntry_T, isGiving: boolean) { // NWindow 0x100979d6 / 0x100de644, kinds 54/55.
        const consumeType = item.info.consumeType;
        const transfer = (count: number) => {
            if (isGiving) this.manNetwork.giveItemToPet(item.objectId, count);
            else this.manNetwork.getItemFromPet(item.objectId, count);
        };

        if (consumeType >= ItemConsumeType_T.Charge && consumeType <= ItemConsumeType_T.Asset && item.count > 1) {
            this.dialogBox.showQuantity(
                this.formatSystemMessage(SystemMessage_T.MoveItemQuantity, item.name),
                item.count,
                consumeType,
                transfer,
                id => this.dialogBox.show(this.nwindow.getSystemMessage(id), DialogType_T.OK, null, true, 0, id),
                false,
                SystemMessage_T.MoveItemQuantity
            );
            this.dialogBox.owner = isGiving ? this.inventoryWnd.getItemOwner(item) : this.petWnd.getItemOwner();
        } else transfer(1);
    }

    protected showQuestAbort(id: number) {
        this.dialogBox.show(this.nwindow.getSystemMessage(id > 0 ? SystemMessage_T.ConfirmQuitQuest : SystemMessage_T.SelectQuestToQuit), DialogType_T.OK_CANCEL, isOk => {
            if (!isOk || id <= 0) return;

            this.manNetwork.abortQuest(id);
            this.mainWnd.questWnd.clearLocation();
        }, true, 0, id > 0 ? SystemMessage_T.ConfirmQuitQuest : SystemMessage_T.SelectQuestToQuit);
        if (id > 0) this.dialogBox.owner = this.mainWnd.questWnd.element;
    }

    protected confirmClanDismiss(name: string) {
        this.dialogBox.show(this.formatSystemMessage(SystemMessage_T.ConfirmExpelClanMember, name), DialogType_T.OK_CANCEL, isOk => { if (isOk) this.manNetwork.oustPledgeMember(name); }, true, 0, SystemMessage_T.ConfirmExpelClanMember);
    }

    public clanAction(action: ClanAction_T | "setCrest" | "deleteCrest" | "setInsignia" | "deleteInsignia" | "setAllyCrest") {
        const network = this.manNetwork, dialog = this.dialogBox;

        switch (action) {
            case "memberInfo": case "memberRights": case "clanInfo": case "warInfo": case "editCrest": case "ownTitle": this.clanDrawerWnd.toggle(action); break;
            case "editRights": this.clanDrawerWnd.toggle("ranks"); break;
            case "invite":
                if (network.getSelectedPlayer()) this.inviteClanWnd.show();
                else this.clanError(SystemMessage_T.SelectClanInviteTarget);
                break;
            case "declareWar":
            case "endWar":
                dialog.showText(this.nwindow.getSystemMessage(action === "declareWar" ? SystemMessage_T.EnterClanToDeclareWar : SystemMessage_T.EnterClanToEndWar), name => {
                    if (action === "declareWar") network.startPledgeWar(name);
                    else network.stopPledgeWar(name);
                    return true;
                }, "", 0, action === "declareWar" ? SystemMessage_T.EnterClanToDeclareWar : SystemMessage_T.EnterClanToEndWar);
                break;
            case "leave": {
                const clan = network.getClanInfo();

                dialog.show(this.formatSystemMessage(SystemMessage_T.ConfirmLeaveClan, clan ? clan.name : ""), DialogType_T.OK_CANCEL, isOk => { if (isOk) network.withdrawPledge(); }, true, 0, SystemMessage_T.ConfirmLeaveClan);
                break;
            }
            case "deleteCrest":
            case "deleteInsignia":
                dialog.show(this.nwindow.getSystemMessage(SystemMessage_T.ConfirmDeleteClanCrest), DialogType_T.OK_CANCEL, isOk => {
                    if (!isOk) return;

                    if (action === "deleteCrest") network.setPledgeCrest(new Uint8Array(0));
                    else network.setPledgeLargeCrest(new Uint8Array(0));
                }, true, 0, SystemMessage_T.ConfirmDeleteClanCrest);
                break;
            case "setCrest":
            case "setInsignia":
            case "setAllyCrest": {
                const isAlly = action === "setAllyCrest", isSmall = action !== "setInsignia";

                dialog.show(this.getCrestMessage(isSmall, isAlly), action === "setCrest" ? DialogType_T.OK : DialogType_T.OK_CANCEL, isOk => {
                    if (isOk) this.pickCrest(isSmall, isAlly);
                }, true, 0, isAlly ? SystemMessage_T.EnterAllianceCrestFileName : isSmall ? SystemMessage_T.InvalidClanCrestFormat : SystemMessage_T.InvalidClanInsigniaFormat);
                break;
            }
            case "penalty": network.userCommand(CommandType_T.clanpenalty); break;
            case "community": this.communityWnd.openTab(3); break;
            default: throw new Error(`Unknown clan action '${action}'.`);
        }
    }

    protected pickCrest(isSmall: boolean, isAlly = false) { // NWindow 0x10080bf0 crest / 0x100809d0 insignia / 0x10080ec0 alliance read BMP paths; a file picker replaces filename entry.
        const input = document.createElement("input");
        const width = isAlly ? ALLY_CREST_WIDTH : isSmall ? PLEDGE_CREST_WIDTH : PLEDGE_LARGE_CREST_WIDTH;
        const height = isAlly ? ALLY_CREST_HEIGHT : isSmall ? PLEDGE_CREST_HEIGHT : PLEDGE_LARGE_CREST_HEIGHT;
        const error = isAlly ? SystemMessage_T.InvalidAllianceCrestFormat : isSmall ? SystemMessage_T.InvalidClanCrestFormat : SystemMessage_T.InvalidClanInsigniaFormat;

        input.type = "file";
        input.accept = "image/*";
        input.onchange = async () => {
            if (!input.files.length) return;

            let bytes: Uint8Array;

            try {
                bytes = new Uint8Array(await input.files[0].arrayBuffer());
            } catch {
                this.clanError(SystemMessage_T.FileNotFound);
                return;
            }

            let data: Uint8Array;

            try {
                data = await encodeCrestImage(new Blob([bytes.buffer as ArrayBuffer], { type: input.files[0].type }), width, height);
            } catch {
                this.clanError(error);
                return;
            }

            if (!data) this.clanError(error);
            else if (isAlly) this.manNetwork.setAllyCrest(data);
            else if (isSmall) this.manNetwork.setPledgeCrest(data);
            else this.manNetwork.setPledgeLargeCrest(data);
        };
        input.click();
    }

    protected getCrestMessage(isSmall: boolean, isAlly = false) { return `Select a supported image measuring ${isAlly ? ALLY_CREST_WIDTH : isSmall ? PLEDGE_CREST_WIDTH : PLEDGE_LARGE_CREST_WIDTH}x${isAlly ? ALLY_CREST_HEIGHT : isSmall ? PLEDGE_CREST_HEIGHT : PLEDGE_LARGE_CREST_HEIGHT} pixels.`; }
    protected clanError(id: number) {
        this.addSystemMessage(id === SystemMessage_T.InvalidClanCrestFormat || id === SystemMessage_T.InvalidClanInsigniaFormat || id === SystemMessage_T.InvalidAllianceCrestFormat ? this.getCrestMessage(id !== SystemMessage_T.InvalidClanInsigniaFormat, id === SystemMessage_T.InvalidAllianceCrestFormat) : this.nwindow.getSystemMessage(id), this.strings.systemMessageColors[id]);
        this.manNetwork.playSystemMessageSound(id);
    }

    protected isValidName(name: string) {
        const lower = name.replace(/[A-Z]/g, char => String.fromCharCode(char.charCodeAt(0) + 32));

        return this.nwindow.canvas.hasGlyphs(name) && !this.strings.obsceneWords.some(word => lower.includes(word)) && !Object.values(this.strings.npcNames).some(npcName => lower === npcName.toLowerCase());
    }

    protected renamePet() { // NWindow 0x1000a55c, configured ACP1252 and SmallFont BMP glyphs.
        this.dialogBox.showText(this.nwindow.getSystemMessage(SystemMessage_T.EnterPetName), name => {
            let error = 0;

            if (!this.isValidName(name)) error = SystemMessage_T.InvalidPetNameCharacter;
            else if (name.length > 16) error = SystemMessage_T.InvalidCharacterNameLength;

            if (error) {
                this.addSystemMessage(this.nwindow.getSystemMessage(error), this.strings.systemMessageColors[error]);
                this.manNetwork.playSystemMessageSound(error);
                if (error === SystemMessage_T.InvalidPetNameCharacter) this.dialogBox.textEditor.setValue("");
                this.dialogBox.textEditor.focus();
                return false;
            }

            this.manNetwork.changePetName(name);
            return true;
        }, "", 0, SystemMessage_T.EnterPetName);
        this.dialogBox.owner = this.petWnd.element;
    }

    public updateStatus(status: Record<number, number>) {
        const info = this.statusInfo;

        if (!info) return;
        if (GamePackets.StatusUpdate_T.LEVEL in status) info.level = status[GamePackets.StatusUpdate_T.LEVEL];
        if (GamePackets.StatusUpdate_T.EXP in status) info.exp = status[GamePackets.StatusUpdate_T.EXP];
        if (GamePackets.StatusUpdate_T.MAX_HP in status) info.maxHp = status[GamePackets.StatusUpdate_T.MAX_HP];
        if (GamePackets.StatusUpdate_T.CUR_MP in status) info.curMp = status[GamePackets.StatusUpdate_T.CUR_MP];
        if (GamePackets.StatusUpdate_T.MAX_MP in status) info.maxMp = status[GamePackets.StatusUpdate_T.MAX_MP];
        if (this.recipeManufactureWnd.isVisible() && (GamePackets.StatusUpdate_T.CUR_MP in status || GamePackets.StatusUpdate_T.MAX_MP in status))
            this.recipeManufactureWnd.setMp(status[GamePackets.StatusUpdate_T.CUR_MP], status[GamePackets.StatusUpdate_T.MAX_MP]);
        if (GamePackets.StatusUpdate_T.MAX_CP in status) info.maxCp = status[GamePackets.StatusUpdate_T.MAX_CP];
        if (GamePackets.StatusUpdate_T.STR in status) info.str = status[GamePackets.StatusUpdate_T.STR];
        if (GamePackets.StatusUpdate_T.DEX in status) info.dex = status[GamePackets.StatusUpdate_T.DEX];
        if (GamePackets.StatusUpdate_T.CON in status) info.con = status[GamePackets.StatusUpdate_T.CON];
        if (GamePackets.StatusUpdate_T.INT in status) info.int = status[GamePackets.StatusUpdate_T.INT];
        if (GamePackets.StatusUpdate_T.WIT in status) info.wit = status[GamePackets.StatusUpdate_T.WIT];
        if (GamePackets.StatusUpdate_T.MEN in status) info.men = status[GamePackets.StatusUpdate_T.MEN];
        if (GamePackets.StatusUpdate_T.SP in status) info.sp = status[GamePackets.StatusUpdate_T.SP];
        if (GamePackets.StatusUpdate_T.CUR_LOAD in status) info.curLoad = status[GamePackets.StatusUpdate_T.CUR_LOAD];
        if (GamePackets.StatusUpdate_T.MAX_LOAD in status) info.maxLoad = status[GamePackets.StatusUpdate_T.MAX_LOAD];
        if (GamePackets.StatusUpdate_T.P_ATK in status) info.pAtk = status[GamePackets.StatusUpdate_T.P_ATK];
        if (GamePackets.StatusUpdate_T.ATK_SPD in status) info.atkSpd = status[GamePackets.StatusUpdate_T.ATK_SPD];
        if (GamePackets.StatusUpdate_T.P_DEF in status) info.pDef = status[GamePackets.StatusUpdate_T.P_DEF];
        if (GamePackets.StatusUpdate_T.EVASION in status) info.evasion = status[GamePackets.StatusUpdate_T.EVASION];
        if (GamePackets.StatusUpdate_T.ACCURACY in status) info.accuracy = status[GamePackets.StatusUpdate_T.ACCURACY];
        if (GamePackets.StatusUpdate_T.CRITICAL in status) info.critical = status[GamePackets.StatusUpdate_T.CRITICAL];
        if (GamePackets.StatusUpdate_T.M_ATK in status) info.mAtk = status[GamePackets.StatusUpdate_T.M_ATK];
        if (GamePackets.StatusUpdate_T.CAST_SPD in status) info.castSpd = status[GamePackets.StatusUpdate_T.CAST_SPD];
        if (GamePackets.StatusUpdate_T.M_DEF in status) info.mDef = status[GamePackets.StatusUpdate_T.M_DEF];
        if (GamePackets.StatusUpdate_T.PVP_FLAG in status) info.pvpFlag = status[GamePackets.StatusUpdate_T.PVP_FLAG];
        if (GamePackets.StatusUpdate_T.KARMA in status) info.karma = status[GamePackets.StatusUpdate_T.KARMA];

        this.playerStatusWnd.setStatus(info);
        this.mainWnd.detailStatusWnd.setStatus(info);
        this.inventoryWnd.setWeight(info.curLoad, info.maxLoad);
        this.inventoryWnd.setClass(info.classId);
        this.inventoryWnd.setDwarvenCraft(info.hasDwarvenCraft);
        this.trainWnd.setStatus(info);
        this.updateTitle();
        this.updateLowHp();
    }

    public setInventoryLimit(limit: number) { this.inventoryWnd.setLimit(limit); }
    public setWarehouseLimit(limit: number) { this.storeWnd.setLimit(limit); }

    public setMountable(canMount: boolean) { if (this.mainWnd) this.mainWnd.actionWnd.setMountable(canMount); }

    public setTarget(target: TargetStatus_T) {
        if (!target && this.targetStatusWnd.isVisible()) this.nwindow.playWindowCloseSound();
        this.targetStatusWnd.setTarget(target);
        this.gmWnd.setTarget(target ? target.name : "", !!target && target.npcId > 0);
    }

    public startFishing() { this.fishViewportWnd.start(); }
    public startFishingCombat(hp: number, time: number, mode: GamePackets.FishingMode_T, lureType: GamePackets.FishingLureType_T) {
        this.fishViewportWnd.init(hp, time, lureType);
        this.fishViewportWnd.update(hp, time, false, mode, GamePackets.FishingAnimation_T.Bite, 0);
    }
    public updateFishing(hp: number, time: number, goodUse: boolean, mode: GamePackets.FishingMode_T, animation: GamePackets.FishingAnimation_T, penalty: number) { this.fishViewportWnd.update(hp, time, goodUse, mode, animation, penalty); }
    public endFishing(isWin: boolean) { this.fishViewportWnd.end(isWin); }

    public showHeroList(entries: GamePackets.HeroEntry_T[]) { this.heroTowerWnd.show(entries, this.statusInfo ? !!this.statusInfo.isHero : undefined); }
    public openCommandChannel() { this.unionWnd.ownName = this.manNetwork.actors.userInfo.name; this.unionWnd.open(); }
    public closeCommandChannel() { this.unionWnd.closeChannel(); }
    public setCommandChannelInfo(info: GamePackets.CommandChannelInfo_T) { this.unionWnd.setInfo(info); }
    public setCommandChannelMembers(members: GamePackets.CommandChannelMember_T[]) { this.unionWnd.setMembers(members); }

    public addSnoop(snoop: GamePackets.Snoop_T) {
        if (!snoop.message) return;

        const window = this.gmSnoopWnds.find(window => window.getConversationId() === snoop.conversationId) || this.gmSnoopWnds.find(window => window.getConversationId() === -1);

        if (!window) {
            this.dialogBox.show(this.nwindow.getSystemMessage(SystemMessage_T.PetitionsUnavailable), DialogType_T.OK, null, true, 0, SystemMessage_T.PetitionsUnavailable);
            return;
        }

        if (window.getConversationId() === -1) window.setConversation(snoop.conversationId, snoop.name);
        window.addChat(snoop);
    }

    public openPetition(text: string) {
        this.petitionBeginWnd.reset();
        this.petitionBeginWnd.setMessage(text);
        this.petitionBeginWnd.setVisible(true);
        this.petitionBeginWnd.focus();
    }

    public enablePetitionEvaluation() { this.petitionWnd.setEvaluationEnabled(true); }

    public addChat(name: string, text: string, type: GamePackets.Say2_T) {
        if (type === GamePackets.Say2_T.PETITION_PLAYER || type === GamePackets.Say2_T.PETITION_GM) {
            this.gmPetitionWnd.addString(`${name}: ${text}`, type === GamePackets.Say2_T.PETITION_PLAYER ? NWindowStyle.DEFAULT_COLOR : NWindowStyle.CHAT_ANNOUNCEMENT_COLOR);
            if (!this.gmPetitionWnd.isVisible()) this.petitionWnd.addChat(name, text, type);
        }
        else if (type === GamePackets.Say2_T.PARTYROOM_ALL) this.partyRoomWnd.appendChat(`${name}: ${text}`);
        else {
            this.chatWnd.addCreatureSay(name, text, type);
            if (type === GamePackets.Say2_T.TELL && !name.startsWith("->")) {
                this.alertWhisper(name);
                this.botsWnd.onWhisper(name, text);
            }
            if (type === GamePackets.Say2_T.PARTYROOM_COMMANDER && !this.chatWnd.getHidesCommander()) this.showCommanderMessage(`${name}: ${text}`);
        }
    }

    public onBattleMessage(id: SystemMessage_T, params: string[]) {
        this.huntStats.onSystemMessage(id, params);
        if (!this.options.game.damageText) return;

        this.damageText.onSystemMessage(id, params);
        if (id === SystemMessage_T.LevelIncreased) setTimeout(() => { if (this.screen === "world") this.damageText.showLevel(this.statusInfo.level); }, 500); // the new level itself comes a moment later
    }

    protected updateLowHp() {
        const { curHp, maxHp } = this.statusInfo;

        this.lowHpEdges.hidden = !this.options.game.lowHpAlert || curHp <= 0 || curHp > maxHp / 4;
    }

    public setHunting(isHunting: boolean) {
        this.isHunting = isHunting;
        this.menuWnd.setHunting(isHunting);
    }

    protected toggleHunting() {
        this.huntPressTime = performance.now();
        this.manNetwork.say(`.play ${this.isHunting ? "stop" : "start"}`, GamePackets.Say2_T.ALL);
    }

    protected onHuntSettings(html: string) { // the settings of .play are the only answer of the server: their last button tells whether the hunt is on
        const button = /bypass voice \.play (start|stop)"/.exec(html);

        if (!button) return false;
        const isHunting = button[1] === "stop", isChanged = isHunting !== this.isHunting;

        this.setHunting(isHunting);
        if (performance.now() - this.huntPressTime > 3000) return false;
        if (!isChanged) return !this.npcHtmlViewer.isVisible(); // the second of two quick presses, or a tick in the settings just opened

        this.addSystemMessage(!isHunting ? "Автоохота остановлена." : this.zoneKind === PEACE_ZONE ? "Автоохота включена. Если ты в городе, выйди за ворота: мобы там." : "Автоохота включена.", NWindowStyle.VALUE_COLOR);
        if (!isHunting || this.isHuntChecked) return true;

        this.isHuntChecked = true;
        return /\.play attack"[^>]*CheckBox_checked/.test(html); // without Auto Attack the hero may stand still, so the settings open once
    }

    protected openShop() { this.communityWnd.openTab(0, "bypass _bbstop;merchant/main.html"); } // the merchant page of the board, the server decides who may open it

    protected openFromBots(window: BotsWindow_T) {
        switch (window) {
            case "atlas": this.atlasWnd.setVisible(true); break;
            case "stores": this.storesWnd.setVisible(true); break;
            case "map": if (!this.mapWnd.isVisible()) this.toggleMap(); break;
            case "shop": this.openShop(); break;
        }
    }

    protected alertWhisper(name: string) {
        if (!this.options.game.whisperAlert) return;

        void this.manNetwork.getParent().getComponent("audio").playInterfaceSound("ItemSound3.sys_friend_login");
        this.whisperFrom = name;
        this.updateTitle();
    }

    protected showCommanderMessage(text: string) { // ShowUnionCommanderMessgage in ChatWnd.uc: two lines at the bottom right for five seconds
        this.screenMessageWnd.show({ text: text.length > 35 ? `${text.slice(0, 35)}\n${text.slice(35)}` : text, position: 8, isSmall: false, seconds: 5, hasFade: true, color: 0xffff9695 });
    }
    public addSystemMessage(text: string, color: number, group = SystemMessageGroup_T.Default) {
        if (group === SystemMessageGroup_T.Petition) { // NCChatWnd 0x1005357d..0x100535f7 routes petition notices separately in cyan.
            this.gmPetitionWnd.addString(text, NWindowStyle.CHAT_ANNOUNCEMENT_COLOR);
            if (!this.gmPetitionWnd.isVisible()) {
                this.petitionWnd.addString(text, NWindowStyle.CHAT_ANNOUNCEMENT_COLOR);
                this.petitionWnd.setVisible(true);
            }
        } else this.chatWnd.addSystemMessage(text, color, group);
    }

    public clearShortCuts() { for (const wnd of this.getShortCutWnds()) wnd.clearSlots(); }
    public removeShortCut(slot: number) { for (const wnd of this.getShortCutWnds()) wnd.setSlot(Math.trunc(slot / GamePackets.SHORTCUT_SLOTS_PER_PAGE), slot % GamePackets.SHORTCUT_SLOTS_PER_PAGE, null); }

    public setShortCut(shortcut: GamePackets.ShortCut_T, item: GamePackets.InventoryItem_T = null, isAutoSoulShot = false, macro: GamePackets.Macro_T = null) {
        const strings = this.strings;
        let entry: ShortcutEntry_T = null;

        switch (shortcut.type) {
            case GamePackets.ShortCutType_T.TYPE_ITEM:
                if (item) entry = { icon: strings.itemIcons[item.itemId], label: strings.itemNames[item.itemId], tooltip: `${strings.itemNames[item.itemId]} (${item.count.toLocaleString("en-US")})`, skillId: -item.itemId, isAutoSoulShot }; // reuse times of items live under negative ids
                break;
            case GamePackets.ShortCutType_T.TYPE_SKILL: {
                const info = NCTooltip.shortcutSkill(strings, shortcut.id, shortcut.level);

                entry = { icon: strings.skillInfos[`${shortcut.id}:${shortcut.level}`]?.icon || strings.skillIcons[shortcut.id], label: info.title, tooltip: info, skillKey: `${shortcut.id}:${shortcut.level}`, skillId: shortcut.id, isPluginActive: shortcut.characterType !== 2 && this.manNetwork.plugins.isArmed(shortcut.id) };
                break;
            }
            case GamePackets.ShortCutType_T.TYPE_ACTION: {
                const action = strings.actions[shortcut.id];

                entry = { icon: action.icon, label: action.command, tooltip: action.command, isPluginActive: this.manNetwork.plugins.isArmed(shortcut.id, true) };
                break;
            }
            case GamePackets.ShortCutType_T.TYPE_MACRO:
                if (macro) entry = { icon: `L2UI.MacroWnd.Macro_Icon${macro.icon + 1}`, label: macro.name, tooltip: macro.name, acronym: macro.acronym };
                break;
            case GamePackets.ShortCutType_T.TYPE_RECIPE: {
                const recipe = strings.recipes.find(recipe => recipe.id === shortcut.id);

                if (recipe) entry = { icon: strings.itemIcons[recipe.productId], label: strings.itemNames[recipe.itemId], tooltip: strings.itemNames[recipe.itemId] };
                break;
            }
            default: break;
        }

        for (const wnd of this.getShortCutWnds()) wnd.setSlot(Math.trunc(shortcut.slot / GamePackets.SHORTCUT_SLOTS_PER_PAGE), shortcut.slot % GamePackets.SHORTCUT_SLOTS_PER_PAGE, entry && entry.icon ? entry : null);
    }

    public showDeath(options: boolean[]) {
        this.restartMenuWnd.setOptions(options);
        this.restartMenuWnd.setVisible(true);
    }

    public hideDeath() { this.restartMenuWnd.setVisible(false); }
    public getZoneName(x: number, y: number, z: number): string { return this.nwindow.getZoneName(x, y, z); }
}

export type GameGUI_T = Pick<NConsoleWnd, keyof NConsoleWnd>;

export default NConsoleWnd;
