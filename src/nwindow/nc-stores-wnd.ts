import { PrivateStoreType_T } from "../network/game-packets";
import type NDomLayer from "./ndom";
import NCFrameCtrl from "./nc-frame-ctrl";

export type NearStore_T = { objectId: number, type: PrivateStoreType_T, message: string, name: string };

const WIDTH = 340;
const HEIGHT = 380;
const REFRESH_TIME = 500;
const KINDS: { [type: number]: string } = {
    [PrivateStoreType_T.STORE_PRIVATE_SELL]: "Продаёт",
    [PrivateStoreType_T.STORE_PRIVATE_PACKAGE_SELL]: "Набор",
    [PrivateStoreType_T.STORE_PRIVATE_BUY]: "Скупает",
    [PrivateStoreType_T.STORE_PRIVATE_MANUFACTURE]: "Мастер"
};
const FILTERS: [string, PrivateStoreType_T[]][] = [
    ["Все", []],
    ["Продают", [PrivateStoreType_T.STORE_PRIVATE_SELL, PrivateStoreType_T.STORE_PRIVATE_PACKAGE_SELL]],
    ["Скупают", [PrivateStoreType_T.STORE_PRIVATE_BUY]],
    ["Мастера", [PrivateStoreType_T.STORE_PRIVATE_MANUFACTURE]]
];

function createElement(parent: HTMLElement, className: string, text = "", tag = "div") {
    const element = document.createElement(tag);

    element.className = className;
    element.textContent = text;
    parent.appendChild(element);

    return element;
}

export class NCStoresWnd { // Our own window: the signs of all private stores in sight as one list instead of a walk through the crowd.
    public readonly element: HTMLDivElement;
    public getStores: () => NearStore_T[] = null; // nearest first
    public getTargetId: () => number = null;
    public onSelect: (objectId: number) => void = null; // the first click takes the target, the second one goes to the store and opens it
    protected readonly search: HTMLInputElement;
    protected readonly buttons: HTMLElement[];
    protected readonly list: HTMLElement;
    protected filter = 0;
    protected shown = "";
    protected rows = new Map<number, HTMLElement>();
    protected refreshTime = 0;

    public constructor(protected readonly layer: NDomLayer) {
        this.element = layer.createWindow(0, 0, WIDTH, HEIGHT);
        this.element.hidden = true;
        NCFrameCtrl.createDOM(layer, this.element, WIDTH, "Лавки рядом", false, () => this.setVisible(false));

        const body = createElement(this.element, "atlas stores");

        this.search = createElement(body, "atlas-search", "", "input") as HTMLInputElement;
        this.search.placeholder = "Слово с вывески или имя";
        this.search.spellcheck = false;
        this.search.addEventListener("input", () => this.refresh());
        this.search.addEventListener("keydown", event => { if (event.key === "Enter") this.search.blur(); });
        body.addEventListener("mousedown", event => { if (event.target !== this.search) event.preventDefault(); }); // the keys stay with the game: Enter opens the chat and does not repeat the click

        const filters = createElement(body, "atlas-filters");

        this.buttons = FILTERS.map(([label], index) => {
            const button = createElement(filters, "atlas-button", label, "button");

            button.addEventListener("click", () => {
                layer.getManager().playButtonSound(true);
                this.filter = index;
                this.refresh();
            });

            return button;
        });
        this.list = createElement(body, "atlas-list");
    }

    public isVisible() { return !this.element.hidden; }
    public placeOnScreen(width: number, height: number) { this.layer.place(this.element, Math.trunc((width - WIDTH) / 2), Math.trunc((height - HEIGHT) / 2)); }

    public setVisible(isVisible: boolean) {
        this.element.hidden = !isVisible;
        if (isVisible) this.refresh();
    }

    public render() {
        if (this.isVisible() && performance.now() - this.refreshTime > REFRESH_TIME) this.refresh();
    }

    protected refresh() {
        const query = this.search.value.trim().toLowerCase(), types = FILTERS[this.filter][1];
        const stores = this.getStores().filter(store => (!types.length || types.includes(store.type)) && `${store.message} ${store.name}`.toLowerCase().includes(query));
        const shown = `${this.filter} ${query}\n${stores.map(store => `${store.objectId} ${store.type} ${store.message}`).sort().join("\n")}`;

        this.refreshTime = performance.now();
        if (shown !== this.shown) this.showRows(stores, shown); // the order stays while the hero walks: rows must not move under the cursor
        const targetId = this.getTargetId();

        this.rows.forEach((row, objectId) => row.classList.toggle("active", objectId === targetId));
    }

    protected showRows(stores: NearStore_T[], shown: string) {
        this.shown = shown;
        this.rows.clear();
        this.buttons.forEach((button, index) => button.classList.toggle("active", index === this.filter));
        this.list.replaceChildren();
        for (const store of stores) {
            const row = createElement(this.list, "atlas-row", "", "button");

            this.rows.set(store.objectId, row);
            createElement(row, `stores-kind stores-${store.type}`, KINDS[store.type]);
            createElement(row, "atlas-name", store.message || "без вывески").title = store.message;
            createElement(row, "atlas-note", store.name);
            row.addEventListener("click", () => this.onSelect(store.objectId));
        }
        if (!stores.length) createElement(this.list, "atlas-empty", this.search.value.trim() || this.filter ? "Таких лавок рядом нет" : "Лавок рядом нет. Торговцы сидят на площадях городов");
        else createElement(this.list, "atlas-empty", "Щелчок берёт лавку в цель, второй ведёт к ней");
    }
}

export default NCStoresWnd;
