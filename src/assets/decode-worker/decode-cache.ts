import { serializeLibraryBlob, serializeLibraryParts, isSerializedLibrary, openLibraryFile, hydrateLibraryFile, type LibraryBytes_T, type SeekableLibrary_T } from "./library-serializer";
import type { LoadSettings_T } from "@l2js/engine/contracts/config";
import { openAssetCatalog, storeAssetCatalog } from "./asset-catalog";
import { restorePackageAssets } from "./package-cache";
import requestWebLock from "../web-lock";
import { startLoadingStep } from "../../loading-profile";
import { isFirefox } from "../../browser";
import { CACHE_TTL_MS, isCacheEnabled, isCacheWritable, getCacheVersion, hashSettings, getCacheDir, getWritableCacheDir, findCacheFile, getSharedCacheMode, writeCacheBytes } from "./cache-storage";

const ASSET_CATALOGS = ["npc_runtime", "skill_visuals", "effect_templates", "character_effects", "character_sounds", "character_equipment", "character_parts"];
const COPY_SIZE = 32 * 1024 * 1024;

function isAssetCatalog(sectorName: string): boolean { return ASSET_CATALOGS.includes(sectorName); }

function cacheFileName(sectorName: string, settings: LoadSettings_T): string {
    return `${sectorName}.v${getCacheVersion(settings)}.${hashSettings(settings)}.bin`;
}

async function getCachedFile(sectorName: string, settings: LoadSettings_T): Promise<File | null> {
    if (!isCacheEnabled(settings)) return null;

    try {
        return await findCacheFile(settings, async (dir, shared) => {
            const handle = await dir.getFileHandle(cacheFileName(sectorName, settings));
            const file = await handle.getFile();

            if (!shared && Date.now() - file.lastModified > CACHE_TTL_MS || !isAssetCatalog(sectorName) && !isSerializedLibrary(await file.slice(0, 5).arrayBuffer())) {
                try { await dir.removeEntry(handle.name); } catch (e) { }
                return null;
            }

            return file;
        });
    } catch (e) {
        console.warn(`[decode-cache] failed to inspect cached sector '${sectorName}', re-decoding:`, e);
        return null;
    }
}

export async function hasCachedLibrary(sectorName: string, settings: LoadSettings_T): Promise<boolean> {
    return (await getCachedFile(sectorName, settings)) !== null;
}

export async function loadCachedLibrary(sectorName: string, settings: LoadSettings_T): Promise<any | null> {
    const seekable = await openCachedLibrary(sectorName, settings);

    if (!seekable) return null;

    try {
        return await hydrateLibraryFile(seekable);
    } catch (e) {
        console.warn(`[decode-cache] failed to read cached sector '${sectorName}', re-decoding:`, e);
        return null;
    }
}

export async function openCachedLibrary(sectorName: string, settings: LoadSettings_T, preparePackageAsset: (value: any, name: string, uuid: string) => any = null): Promise<SeekableLibrary_T | null> {
    if (!isCacheEnabled(settings)) return null;

    return requestWebLock(cacheFileName(sectorName, settings), async () => {
        const file = await getCachedFile(sectorName, settings);

        if (!file) return null;

        try {
            const seekable = isAssetCatalog(sectorName) ? await openAssetCatalog(file) : await openLibraryFile(file);
            seekable.packageBuffers = new Set();
            if (!await restorePackageAssets(seekable.library, settings, preparePackageAsset, seekable.packageBuffers)) return null;
            return seekable;
        } catch (e) {
            if (isAssetCatalog(sectorName) && file instanceof File) {
                const dir = await getCacheDir(false);

                try { await dir.removeEntry(cacheFileName(sectorName, settings)); } catch (e) { }
            }
            console.warn(`[decode-cache] failed to open cached sector '${sectorName}', re-decoding:`, e);
            return null;
        }
    });
}

export async function loadCachedLibraryBuffer(sectorName: string, settings: LoadSettings_T): Promise<ArrayBuffer | null> {
    const file = await getCachedFile(sectorName, settings);

    return file ? file.arrayBuffer() : null;
}

export async function readCachedLibrary<T>(sectorName: string, settings: LoadSettings_T, read: (file: File) => Promise<T>): Promise<T> {
    return requestWebLock(cacheFileName(sectorName, settings), async () => {
        const file = await getCachedFile(sectorName, settings);

        if (!file) throw new Error(`Missing cached library '${sectorName}'.`);

        return read(file);
    }, { mode: "shared" });
}

export async function storeCachedLibraryDurable(sectorName: string, settings: LoadSettings_T, library: any, seekable: SeekableLibrary_T = null, shouldReplace: (cached: any) => boolean = null): Promise<number> {
    if (!isCacheWritable(settings)) return 0;
    const finish = startLoadingStep("cache", sectorName);
    try {

        if (isAssetCatalog(sectorName)) { // grows in place, so it stays in the browser; shareCatalogs copies it to the server
            const isShared = !!seekable && !(seekable.file instanceof File);
            if (!globalThis.isSecureContext || isShared && getSharedCacheMode(settings) !== "write") return 0;

            const dir = await getCacheDir(true);
            const handle = await dir.getFileHandle(cacheFileName(sectorName, settings), { create: true });

            return await requestWebLock(cacheFileName(sectorName, settings), async () => {
                if (isShared && !(await handle.getFile()).size) {
                    const writable = await handle.createWritable();
                    for (let start = 0; start < seekable.file.size; start += COPY_SIZE)
                        await writable.write(await seekable.file.slice(start, start + COPY_SIZE).arrayBuffer());
                    await writable.close();
                }
                return storeAssetCatalog(handle, library.entries, seekable);
            });
        }

        return await requestWebLock(cacheFileName(sectorName, settings), async () => {
            if (/^(npc_|character_\d+_)/.test(sectorName)) {
                const file = await getCachedFile(sectorName, settings);

                if (file) {
                    if (!shouldReplace) return 0;

                    let cached: SeekableLibrary_T = null;
                    try { cached = await openLibraryFile(file); }
                    catch (e) { console.warn(`[decode-cache] failed to read cached sector '${sectorName}', replacing:`, e); }
                    if (cached && !shouldReplace(cached.library)) return 0;
                }
            }

            const bytes = isFirefox ? serializeLibraryParts(library, seekable) : serializeLibraryBlob(library, seekable);

            await writeCacheFile(settings, cacheFileName(sectorName, settings), sectorName, bytes, seekable);

            return bytes instanceof Blob ? bytes.size : bytes.byteLength;
        });
    } finally {
        finish();
    }
}

export async function storeCachedLibraryBufferDurable(sectorName: string, settings: LoadSettings_T, buffer: ArrayBuffer): Promise<void> {
    if (!isCacheWritable(settings)) return;

    await writeCacheFile(settings, cacheFileName(sectorName, settings), sectorName, new Uint8Array(buffer));
}

async function writeCacheFile(settings: LoadSettings_T, fileName: string, sectorName: string, bytes: Uint8Array | Blob | LibraryBytes_T, seekable: SeekableLibrary_T = null): Promise<void> {
    const dir = await getWritableCacheDir(settings);
    const temporaryName = `${fileName}.tmp`;

    if (seekable) {
        const temporary = await dir.getFileHandle(temporaryName, { create: true });
        const writable = await temporary.createWritable();

        await writeCacheBytes(writable, bytes);
        await writable.close();
        if (typeof (temporary as any).move === "function") {
            await (temporary as any).move(fileName);
            return;
        }
        bytes = await temporary.getFile();
    }

    const handle = await dir.getFileHandle(fileName, { create: true });
    const writable = await handle.createWritable();

    await writeCacheBytes(writable, bytes);
    await writable.close();
    if (seekable) await dir.removeEntry(temporaryName);

    console.log(`[decode-cache] cached sector '${sectorName}' (${((bytes instanceof Blob ? bytes.size : bytes.byteLength) / 1024 / 1024).toFixed(1)} MB)`);
}

export async function shareCatalogs(settings: LoadSettings_T): Promise<void> {
    if (getSharedCacheMode(settings) !== "write" || !globalThis.isSecureContext) return;

    const local = await getCacheDir(true), shared = await getWritableCacheDir(settings);

    for (const name of ASSET_CATALOGS) {
        const fileName = cacheFileName(name, settings);

        await requestWebLock(fileName, async () => {
            const file = await local.getFileHandle(fileName).then(handle => handle.getFile()).catch((): File => null);
            const target = await shared.getFileHandle(fileName);
            const stored = file && await target.getFile().catch((): File => null);

            if (!file || stored && stored.size >= file.size) return;

            const writable = await target.createWritable();
            await writable.write(file);
            await writable.close();
        }, { mode: "shared" });
    }
}

export async function sweepDecodeCache(settings: LoadSettings_T): Promise<void> {
    if (!isCacheEnabled(settings) || !globalThis.isSecureContext) return;

    let dir: FileSystemDirectoryHandle;

    try {
        dir = await getCacheDir(false);
    } catch (e) {
        return; // no cache directory yet
    }

    const doomed: string[] = [];

    for await (const [name, handle] of (dir as any).entries() as AsyncIterable<[string, FileSystemHandle]>) {
        if (handle.kind !== "file") continue;

        try {
            const file = await (handle as FileSystemFileHandle).getFile();

            if (Date.now() - file.lastModified > CACHE_TTL_MS) doomed.push(name);
        } catch (e) { } // unreadable entry - leave it alone
    }

    for (const name of doomed) {
        try { await dir.removeEntry(name); } catch (e) { }
    }

    if (doomed.length > 0)
        console.log(`[decode-cache] swept ${doomed.length} cache entries`);
}
