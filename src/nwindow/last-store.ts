export type StoreKind_T = "sell" | "buy" | "craft" | "common";
export type StoreEntry_T = { id: number, enchant: number, count: number, price: number };
export type LastStore_T = { message: string, isPackage: boolean, entries: StoreEntry_T[] };

// The server forgets a private store when it closes, so the browser keeps the last one of every hero.
export function saveLastStore(owner: string, kind: StoreKind_T, store: LastStore_T) { if (store.entries.length) localStorage.setItem(`store:${owner}:${kind}`, JSON.stringify(store)); }
export function getLastStore(owner: string, kind: StoreKind_T): LastStore_T { return JSON.parse(localStorage.getItem(`store:${owner}:${kind}`)); }
