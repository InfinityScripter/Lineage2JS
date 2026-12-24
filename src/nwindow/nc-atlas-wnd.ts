import "../../style/atlas.scss";
import NCFrameCtrl from "./nc-frame-ctrl";
import { getConColor } from "./nc-target-status-wnd";
import type NDomLayer from "./ndom";
import NWindowStyle from "./nwindow-style";

type AtlasDrop_T = [itemId: number, min: number, max: number, chance: number];
type AtlasSpot_T = [x: number, y: number, count: number];
type AtlasMonster_T = { id: number, level: number, boss: boolean, aggressive: boolean, hp: number, exp: number, drop: AtlasDrop_T[], spoil: AtlasDrop_T[], spots: AtlasSpot_T[] };
type AtlasRow_T = { monster: AtlasMonster_T, note: string, chance: number };
type AtlasFilter_T = "near" | "all" | "boss";

export type AtlasPlayer_T = { x: number, y: number, z: number, level: number };
export type AtlasPlace_T = { x: number, y: number };

const WIDTH = 860, HEIGHT = 560, SIDE = 300;
const MAP_WIDTH = 1804, MAP_HEIGHT = 2624, MAP_SCALE = 41 / 8192, MAP_X = 4096 * 32, MAP_Y = 8192 * 32; // the world map of NCMapWnd
const ELVEN_RUINS = [119, 2498]; // its rooms lie in the sea of the world map, show them at the entrance
const LEVEL_RANGE = 5, MAX_ROWS = 200;
const FILTERS: [AtlasFilter_T, string][] = [["near", "Мой уровень"], ["all", "Все"], ["boss", "Боссы"]];
const arrMaps = Array.from({ length: 6 }, (_, i) => `L2Font-e.Minimap.int_worldmap${i + 1}`);

function toMap(x: number, y: number) {
    if (x >= 40459 && x <= 50172 && y >= 241581 && y <= 251111) return ELVEN_RUINS;

    return [(x + MAP_X) * MAP_SCALE, (y + MAP_Y) * MAP_SCALE];
}

function formatCount(min: number, max: number) { return max === 1 ? "" : min === max ? ` ×${min}` : ` ×${min}-${max}`; }

function createElement(parent: HTMLElement, className: string, text = "", tag = "div") {
    const element = document.createElement(tag);

    element.className = className;
    element.textContent = text;
    parent.appendChild(element);

    return element;
}

export class NCAtlasWnd { // Our own window: where every monster lives, what it drops and what can be spoiled from it.
    public readonly element: HTMLDivElement;
    public getPlayer: () => AtlasPlayer_T = null;
    public onGuide: (place: AtlasPlace_T) => void = null;
    public isGuiding: () => boolean = null; // false after the arrival and under the arrow of a quest
    protected readonly canvas = document.createElement("canvas");
    protected readonly hint: HTMLElement;
    protected readonly search = document.createElement("input");
    protected readonly filters: HTMLElement;
    protected readonly list: HTMLElement;
    protected readonly details: HTMLElement;
    protected monsters: AtlasMonster_T[] = null;
    protected loading: Promise<void> = null;
    protected rows: AtlasRow_T[] = [];
    protected selected: AtlasMonster_T = null;
    protected guided: AtlasMonster_T = null;
    protected guideButton: HTMLButtonElement = null;
    protected painted: unknown[] = [];
    protected filter: AtlasFilter_T = "near";
    protected zoom = 1;
    protected centerX = MAP_WIDTH / 2;
    protected centerY = MAP_HEIGHT / 2;
    protected hasMaps = false;

    public constructor(protected readonly layer: NDomLayer) {
        const { width, height } = layer.getManager().canvas, w = Math.min(WIDTH, Math.trunc(width)), h = Math.min(HEIGHT, Math.trunc(height));

        this.element = layer.createWindow(Math.trunc((width - w) / 2), Math.trunc((height - h) / 2), w, h);
        this.element.hidden = true;
        this.element.tabIndex = -1;
        NCFrameCtrl.createDOM(layer, this.element, w, "Атлас мобов", false, () => this.setVisible(false));

        const body = createElement(this.element, "atlas"), map = createElement(body, "atlas-map"), side = createElement(body, "atlas-side");

        side.style.width = `${Math.min(SIDE, w / 2)}px`;
        map.appendChild(this.canvas);
        this.hint = createElement(map, "atlas-hint");
        this.hint.hidden = true;
        this.createButton(createElement(map, "atlas-tools"), "Где я", () => this.centerOn(this.getPlayer()));

        this.search.className = "atlas-search";
        this.search.placeholder = "Моб или вещь, например Varnish";
        this.search.spellcheck = false;
        this.search.addEventListener("input", () => this.updateList());
        this.search.addEventListener("keydown", event => { if (event.key === "Escape" || event.key === "Enter") this.element.focus(); });
        side.appendChild(this.search);
        this.filters = createElement(side, "atlas-filters");
        for (const [filter, label] of FILTERS) this.createButton(this.filters, label, () => { this.filter = filter; this.search.value = ""; this.updateList(); });
        this.list = createElement(side, "atlas-list");
        this.details = createElement(side, "atlas-details");
        this.bindMap();
    }

    public placeOnScreen(screenWidth: number, screenHeight: number) {
        const { width, height } = this.element.style;

        this.layer.place(this.element, Math.max(0, Math.trunc((screenWidth - parseFloat(width)) / 2)), Math.max(0, Math.trunc((screenHeight - parseFloat(height)) / 2)));
    }

    public isVisible() { return !this.element.hidden; }

    public setVisible(visible: boolean) {
        this.element.hidden = !visible;
        if (!visible) return;

        void this.loadMonsters();
        void this.loadMaps();
        this.centerOn(this.getPlayer());
        this.updateList();
        this.element.focus();
    }

    public showMonster(id: number) {
        if (!this.isVisible()) this.setVisible(true);

        this.select(this.monsters.find(monster => monster.id === id));
    }

    public hasMonster(id: number) { return !!this.monsters?.some(monster => monster.id === id); }

    public loadMonsters() { return this.loading ??= this.fetchMonsters(); }

    public render() {
        if (!this.isVisible()) return;

        this.updateGuideButton();
        this.paint();
    }

    protected async loadMaps() {
        if (this.hasMaps) return;

        await this.layer.loadTextures(arrMaps);
        this.hasMaps = true;
    }

    protected async fetchMonsters() {
        try {
            const response = await fetch("atlas.json");

            if (!response.ok) throw new Error(`Cannot load the atlas: ${response.status}.`);

            this.monsters = await response.json() as AtlasMonster_T[];
            if (this.isVisible()) this.updateList();
        } catch (error) {
            console.error(error);
            this.loading = null; // the next opening tries again
            this.list.replaceChildren();
            createElement(this.list, "atlas-empty", "Атлас не загрузился, открой окно ещё раз");
        }
    }

    protected createButton(parent: HTMLElement, label: string, onPress: () => void) {
        const button = createElement(parent, "atlas-button", label, "button") as HTMLButtonElement;

        button.addEventListener("click", () => { this.layer.getManager().playButtonSound(true); onPress(); });

        return button;
    }

    protected getName(monster: AtlasMonster_T) { return this.layer.getManager().strings.npcNames[monster.id] || `#${monster.id}`; }

    protected getColor(monster: AtlasMonster_T) { return NWindowStyle.cssColor(getConColor(Math.min(this.getPlayer().level - monster.level, 8))); } // The dark blue of level difference 9+ is unreadable on the dark list and map.

    protected findRows(): AtlasRow_T[] {
        const query = this.search.value.trim().toLowerCase(), { level } = this.getPlayer();

        if (!query) {
            const monsters = this.monsters.filter(monster => this.filter === "all" || (this.filter === "boss" ? monster.boss : !monster.boss && Math.abs(monster.level - level) <= LEVEL_RANGE));

            if (this.filter === "near") {
                const distances = new Map(monsters.map(monster => [monster, this.getDistance(this.getNearest(monster))]));

                monsters.sort((a, b) => distances.get(a) - distances.get(b));
            }
            return monsters.map(monster => ({ monster, note: "", chance: 0 }));
        }

        const { itemNames } = this.layer.getManager().strings, rows: AtlasRow_T[] = [], items = new Map<number, boolean>();
        const isWanted = (id: number) => {
            if (!items.has(id)) items.set(id, !!itemNames[id]?.toLowerCase().includes(query));
            return items.get(id);
        };

        for (const monster of this.monsters) {
            const isNamed = this.getName(monster).toLowerCase().includes(query);
            const [spoil, drop] = [monster.spoil, monster.drop].map(list => list.reduce((best, [id, , , chance]) => isWanted(id) ? Math.max(best, chance) : best, 0));

            if (isNamed || spoil || drop) rows.push({ monster, chance: isNamed ? 100 : Math.max(spoil, drop), note: [spoil ? `спойл ${spoil}%` : "", drop ? `дроп ${drop}%` : ""].filter(Boolean).join(", ") });
        }

        return rows.sort((a, b) => b.chance - a.chance || a.monster.level - b.monster.level);
    }

    protected updateList() {
        const hasQuery = !!this.search.value.trim();

        FILTERS.forEach(([filter], index) => this.filters.children[index].classList.toggle("active", !hasQuery && filter === this.filter));
        if (!this.monsters) { this.list.replaceChildren(); createElement(this.list, "atlas-empty", "Открываю атлас"); return; }

        this.rows = this.findRows();
        this.list.replaceChildren();
        this.list.scrollTop = 0;
        for (const { monster, note } of this.rows.slice(0, MAX_ROWS)) {
            const row = createElement(this.list, "atlas-row", "", "button");

            row.classList.toggle("active", monster === this.selected);
            row.dataset.id = String(monster.id);
            createElement(row, "atlas-level", String(monster.level), "span").style.color = this.getColor(monster);
            createElement(row, "atlas-name", this.getName(monster), "span");
            createElement(row, "atlas-note", note || (monster.boss ? "босс" : monster.aggressive ? "нападает" : ""), "span");
            row.addEventListener("click", () => this.select(monster));
        }
        if (!this.rows.length) createElement(this.list, "atlas-empty", "Никого не нашлось");
        else if (this.rows.length > MAX_ROWS) createElement(this.list, "atlas-empty", `Ещё ${this.rows.length - MAX_ROWS}, уточни поиск`);
    }

    protected select(monster: AtlasMonster_T) {
        this.selected = monster;
        for (const row of this.list.querySelectorAll<HTMLElement>(".atlas-row")) row.classList.toggle("active", Number(row.dataset.id) === monster.id);
        this.details.replaceChildren();

        const head = createElement(this.details, "atlas-head"), title = createElement(head, "atlas-title");

        createElement(title, "", this.getName(monster), "b");
        createElement(title, "atlas-note", `ур. ${monster.level}, HP ${monster.hp.toLocaleString("ru")}, опыт ${monster.exp.toLocaleString("ru")}`, "span");
        this.guideButton = this.createButton(head, "", () => this.toggleGuide());
        this.updateGuideButton();
        this.createDrops("Спойл", monster.spoil);
        this.createDrops("Дроп", monster.drop);
        this.centerOn(this.getNearest(monster));
    }

    protected createDrops(title: string, drops: AtlasDrop_T[]) {
        const { itemNames, itemIcons } = this.layer.getManager().strings;

        createElement(this.details, "atlas-caption", drops.length ? title : `${title}: нет`);
        for (const [id, min, max, chance] of drops) {
            const row = createElement(this.details, "atlas-drop"), icon = createElement(row, "atlas-icon"), path = itemIcons[id];

            createElement(row, "atlas-name", `${itemNames[id] || `#${id}`}${formatCount(min, max)}`, "span");
            createElement(row, "atlas-chance", `${chance}%`, "span");
            if (path) void this.layer.loadTextures([path]).then(() => { if (this.layer.hasTexture(path)) icon.style.backgroundImage = `url(${this.layer.getWrapUrl(path)})`; });
        }
    }

    protected getNearest(monster: AtlasMonster_T): AtlasPlace_T {
        const places = monster.spots.map(([x, y]) => ({ x, y }));

        return places.reduce((best, place) => this.getDistance(place) < this.getDistance(best) ? place : best);
    }

    protected getDistance({ x, y }: AtlasPlace_T) {
        const player = this.getPlayer();

        return Math.hypot(x - player.x, y - player.y);
    }

    protected isGuided() { return this.selected === this.guided && this.isGuiding(); }

    protected toggleGuide() {
        this.guided = this.isGuided() ? null : this.selected;
        this.onGuide(this.guided && this.getNearest(this.guided));
    }

    protected updateGuideButton() {
        const label = this.selected && this.isGuided() ? "Не вести" : "Вести";

        if (this.guideButton && this.guideButton.textContent !== label) this.guideButton.textContent = label;
    }

    protected centerOn({ x, y }: { x: number, y: number }) { [this.centerX, this.centerY] = toMap(x, y); }

    protected toScreen(x: number, y: number) { return [(x - this.centerX) * this.zoom + this.canvas.clientWidth / 2, (y - this.centerY) * this.zoom + this.canvas.clientHeight / 2]; }

    protected paint() {
        const { canvas } = this, width = canvas.clientWidth, height = canvas.clientHeight, ratio = this.layer.getManager().canvas.cssScale * window.devicePixelRatio;
        const w = Math.round(width * ratio), h = Math.round(height * ratio), context = canvas.getContext("2d"), player = this.getPlayer();

        if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
        const halfX = Math.min(MAP_WIDTH / 2, width / this.zoom / 2), halfY = Math.min(MAP_HEIGHT / 2, height / this.zoom / 2);

        this.centerX = Math.max(halfX, Math.min(MAP_WIDTH - halfX, this.centerX));
        this.centerY = Math.max(halfY, Math.min(MAP_HEIGHT - halfY, this.centerY));

        const state = [w, h, this.zoom, this.centerX, this.centerY, this.hasMaps, this.rows, this.selected, player.x, player.y, player.level];

        if (state.every((value, index) => value === this.painted[index])) return;
        this.painted = state;
        context.setTransform(ratio, 0, 0, ratio, 0, 0);
        context.fillStyle = "#0d0f12";
        context.fillRect(0, 0, width, height);
        if (this.hasMaps) arrMaps.forEach((path, index) => {
            const [x, y] = this.toScreen(index % 2 * 1024, Math.trunc(index / 2) * 1024);

            context.drawImage(this.layer.getManager().canvas.getTexture(path), x, y, 1024 * this.zoom, 1024 * this.zoom);
        });
        if (!this.monsters) return;

        context.globalAlpha = this.selected ? 0.35 : 0.9;
        for (const { monster } of this.rows) if (monster !== this.selected) this.paintSpots(context, monster, 2.5);
        context.globalAlpha = 1;
        if (this.selected) this.paintSpots(context, this.selected, 5);
        this.paintPlayer(context);
    }

    protected paintSpots(context: CanvasRenderingContext2D, monster: AtlasMonster_T, radius: number) {
        context.fillStyle = monster === this.selected ? "#ffd76a" : this.getColor(monster);
        context.strokeStyle = "#000";
        for (const [spotX, spotY] of monster.spots) {
            const [x, y] = this.toScreen(...toMap(spotX, spotY) as [number, number]);

            if (x < -radius || y < -radius || x > this.canvas.clientWidth + radius || y > this.canvas.clientHeight + radius) continue;
            context.beginPath();
            context.arc(x, y, radius, 0, Math.PI * 2);
            context.fill();
            context.stroke();
        }
    }

    protected paintPlayer(context: CanvasRenderingContext2D) {
        const player = this.getPlayer(), [x, y] = this.toScreen(...toMap(player.x, player.y) as [number, number]);

        context.lineWidth = 2;
        for (const [radius, color] of [[7, "#000"], [5, "#fff"]] as [number, string][]) {
            context.strokeStyle = color;
            context.beginPath();
            context.arc(x, y, radius, 0, Math.PI * 2);
            context.stroke();
        }
        context.lineWidth = 1;
    }

    protected findAt(event: MouseEvent) { // monsters under the pointer, the most numerous first
        const rect = this.canvas.getBoundingClientRect(), mouseX = this.layer.toUI(event.clientX - rect.left), mouseY = this.layer.toUI(event.clientY - rect.top);
        const found = new Map<AtlasMonster_T, number>(), monsters = this.rows.map(row => row.monster);

        if (this.selected && !monsters.includes(this.selected)) monsters.push(this.selected);
        for (const monster of monsters) for (const [spotX, spotY, count] of monster.spots) {
            const [x, y] = this.toScreen(...toMap(spotX, spotY) as [number, number]);

            if (Math.hypot(x - mouseX, y - mouseY) <= 8) found.set(monster, (found.get(monster) ?? 0) + count);
        }

        return { mouseX, mouseY, found: [...found].sort((a, b) => b[1] - a[1]) };
    }

    protected bindMap() {
        const { canvas, hint, layer } = this;

        canvas.addEventListener("mousedown", event => {
            if (event.button !== 0) return;

            event.preventDefault();
            const startX = layer.toUI(event.clientX), startY = layer.toUI(event.clientY), { centerX, centerY } = this;
            let isMoved = false;

            layer.beginDrag(move => {
                const x = layer.toUI(move.clientX) - startX, y = layer.toUI(move.clientY) - startY;

                isMoved ||= Math.hypot(x, y) > 3;
                if (!isMoved) return;
                hint.hidden = true;
                this.centerX = centerX - x / this.zoom;
                this.centerY = centerY - y / this.zoom;
            }, () => {
                const [monster] = isMoved ? [] : this.findAt(event).found;

                if (monster) this.select(monster[0]);
            });
        });
        canvas.addEventListener("wheel", event => {
            event.preventDefault();
            this.zoom = Math.max(0.35, Math.min(4, this.zoom * Math.exp(-event.deltaY / 400)));
        }, { passive: false });
        canvas.addEventListener("mousemove", event => {
            const { mouseX, mouseY, found } = this.findAt(event);

            hint.hidden = !found.length;
            hint.replaceChildren(...found.slice(0, 5).map(([monster, count]) => createElement(hint, "", `${monster.level} ${this.getName(monster)} ×${count}`)));
            hint.style.left = `${Math.min(mouseX + 12, canvas.clientWidth - 190)}px`;
            hint.style.top = `${Math.min(mouseY + 12, canvas.clientHeight - 80)}px`;
        });
        canvas.addEventListener("mouseleave", () => { hint.hidden = true; });
    }
}

export default NCAtlasWnd;
