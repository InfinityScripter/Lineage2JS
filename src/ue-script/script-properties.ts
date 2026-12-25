import { cloneScriptValue, type ScriptValue_T } from "./vm";
import equalScriptProperties from "./equal-script-properties";

const cachePropertyNames = new Map<string, string>();

export function getScriptPropertyName(id: string): string {
    let name = cachePropertyNames.get(id);

    if (name === undefined) cachePropertyNames.set(id, name = id.slice(id.lastIndexOf(".") + 1).toLowerCase());

    return name;
}

const cacheKeySpellings = new Map<string, string[]>(); // short lower case name -> every full key met so far
const cacheKnownKeys = new Set<string>();
const cacheKeyCounts = new WeakMap<ReadonlyMap<string, unknown>, number>();

function registerPropertyKeys(properties: ReadonlyMap<string, unknown>, keys: Iterable<string>): void {
    for (const key of keys) {
        if (cacheKnownKeys.has(key)) continue;

        const short = key.slice(key.lastIndexOf(".") + 1).toLowerCase(), spellings = cacheKeySpellings.get(short);

        cacheKnownKeys.add(key);
        if (spellings) spellings.push(key);
        else cacheKeySpellings.set(short, [key]);
    }

    cacheKeyCounts.set(properties, properties.size);
}

export function findScriptPropertyKey(properties: Map<string, unknown>, name: string): string | undefined {
    if (cacheKeyCounts.get(properties) !== properties.size) { // property keys are only ever added, so size tracks the key set
        const base = properties instanceof ScriptPropertyMap ? properties.base : null;

        if (base && !cacheKeyCounts.has(base)) registerPropertyKeys(base, base.keys());
        registerPropertyKeys(properties, base ? (properties as ScriptPropertyMap).ownKeys() : properties.keys());
    }

    const found = cacheKeySpellings.get(name)?.filter(key => properties.has(key));

    if (!found || found.length < 2) return found?.[0];

    for (const key of properties.keys()) // two spellings in one object: the first one counts
        if (found.includes(key)) return key;

    return undefined;
}

/** Properties of a level actor: about 200 fields, nearly all the same for the whole class. Keeps only the differences from the first actor of the class. */
export class ScriptPropertyMap extends Map<string, ScriptValue_T> {
    protected static readonly cacheBases = new Map<string, ReadonlyMap<string, ScriptValue_T>>();
    protected static readonly cacheRecords = new Map<string, Record<string, ScriptValue_T>>();
    public readonly base: ReadonlyMap<string, ScriptValue_T>;
    protected addedCount = 0;

    public static create(classId: string, properties: Record<string, ScriptValue_T>): Map<string, ScriptValue_T> {
        const entries = Object.entries(properties);
        let base = this.cacheBases.get(classId);

        if (!base) this.cacheBases.set(classId, base = new Map(entries.map(([key, value]) => [key, cloneScriptValue(value)])));

        const isSameKeys = entries.length >= base.size && entries.reduce((count, [key]) => count + (base.has(key) ? 1 : 0), 0) === base.size;
        const map: Map<string, ScriptValue_T> = isSameKeys ? new ScriptPropertyMap(base) : new Map();

        for (const [key, value] of entries)
            if (!isSameKeys || !base.has(key) || !equalScriptProperties(base.get(key), value)) map.set(key, cloneScriptValue(value)); // structuredClone took 70 ms on TerrainInfo's TIntMap

        return map;
    }

    /** Splits the decoded record of an actor the same way, so that it does not keep its own copy of the class values. */
    public static shareRecord(info: { scriptClassId?: string, scriptProperties?: Record<string, any> | null, sharedScriptProperties?: Record<string, any> }): void {
        const base = this.cacheBases.get(info.scriptClassId);

        if (!base || !info.scriptProperties || info.sharedScriptProperties) return;

        const entries = Object.entries(info.scriptProperties);

        if (entries.reduce((count, [key]) => count + (base.has(key) ? 1 : 0), 0) !== base.size) return;
        if (!this.cacheRecords.has(info.scriptClassId)) this.cacheRecords.set(info.scriptClassId, Object.fromEntries(base));

        info.sharedScriptProperties = this.cacheRecords.get(info.scriptClassId);
        info.scriptProperties = Object.fromEntries(entries.filter(([key, value]) => !base.has(key) || !equalScriptProperties(base.get(key), value)));
    }

    protected constructor(base: ReadonlyMap<string, ScriptValue_T>) {
        super();
        this.base = base;
    }

    public get size(): number { return this.base ? this.base.size + this.addedCount : 0; }
    public has(key: string): boolean { return super.has(key) || this.base.has(key); }

    public get(key: string): ScriptValue_T {
        const value = super.get(key);

        if (value !== undefined || super.has(key)) return value;

        const shared = this.base.get(key);

        if (!shared || typeof shared !== "object") return shared;

        const own = cloneScriptValue(shared); // the reader may change it in place

        super.set(key, own);

        return own;
    }

    public set(key: string, value: ScriptValue_T): this {
        if (!this.base.has(key) && !super.has(key)) this.addedCount++;

        return super.set(key, value);
    }

    public delete(key: string): boolean { throw new Error(`Script property '${key}' cannot be deleted.`); }
    public clear(): void { throw new Error("Script properties cannot be cleared."); }
    public ownKeys(): IterableIterator<string> { return super.keys(); }

    public *keys(): MapIterator<string> {
        yield* this.base.keys();
        for (const key of super.keys()) if (!this.base.has(key)) yield key;
    }

    public *values(): MapIterator<ScriptValue_T> { for (const key of this.keys()) yield this.get(key); }
    public *entries(): MapIterator<[string, ScriptValue_T]> { for (const key of this.keys()) yield [key, this.get(key)]; }
    public [Symbol.iterator](): MapIterator<[string, ScriptValue_T]> { return this.entries(); }
    public forEach(callback: (value: ScriptValue_T, key: string, map: Map<string, ScriptValue_T>) => void, self?: any): void { for (const [key, value] of this) callback.call(self, value, key, this); }
}
