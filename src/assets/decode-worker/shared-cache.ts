// Decoded assets kept by the page server: a computer prepares them once, phones only read them.

export type SharedCacheMode_T = "read" | "write";

const PART_SIZE = 32 * 1024 * 1024;

export async function detectSharedCache(): Promise<SharedCacheMode_T | null> {
    try {
        const response = await fetch("cache/", { cache: "no-store" });
        return response.ok ? (await response.json()).mode : null;
    } catch {
        return null;
    }
}

export class SharedFile {
    public readonly size: number;
    public readonly lastModified: number;
    public readonly name: string;
    protected readonly url: string;
    protected readonly offset: number;

    public constructor(url: string, lastModified: number, size: number, offset: number = 0) {
        this.url = url;
        this.name = url.slice(url.lastIndexOf("/") + 1);
        this.lastModified = lastModified;
        this.size = size;
        this.offset = offset;
    }

    public slice(start: number = 0, end: number = this.size): SharedFile {
        start = Math.min(Math.max(start, 0), this.size);
        end = Math.min(Math.max(end, start), this.size);
        return new SharedFile(this.url, this.lastModified, end - start, this.offset + start);
    }

    protected get address(): string { return `${this.url}?version=${this.lastModified}&from=${this.offset}&to=${this.offset + this.size}`; }

    protected check(buffer: ArrayBuffer, status: number): ArrayBuffer {
        if (status !== 200 || buffer.byteLength !== this.size) throw new DOMException(`Prepared file '${this.name}' is not readable (${status}).`, "NotReadableError");
        return buffer;
    }

    public async arrayBuffer(): Promise<ArrayBuffer> {
        if (!this.size) return new ArrayBuffer(0);
        const response = await fetch(this.address);
        return this.check(await response.arrayBuffer(), response.status);
    }

    public readSync(): ArrayBuffer {
        if (!this.size) return new ArrayBuffer(0);
        const request = new XMLHttpRequest();
        request.open("GET", this.address, false);
        request.responseType = "arraybuffer";
        request.send();
        return this.check(request.response, request.status);
    }
}

export async function openSharedFile(url: string): Promise<SharedFile> {
    const response = await fetch(`${url}?info`, { cache: "no-store" });
    if (!response.ok) throw new Error(`File '${url}' is not available (${response.status}).`);
    const info = await response.json();
    if (!info) throw new DOMException(url, "NotFoundError");
    return new SharedFile(url, info.modified, info.size);
}

class SharedWriter {
    protected readonly url: string;
    protected readonly id = Array.from(crypto.getRandomValues(new Uint8Array(12)), value => value.toString(16).padStart(2, "0")).join("");
    protected offset = 0;

    public constructor(url: string) { this.url = url; }

    public async write(data: Blob | BufferSource): Promise<void> {
        const blob = data instanceof Blob ? data : new Blob([data as BlobPart]);

        for (let start = 0; start < blob.size; start += PART_SIZE) {
            const part = blob.slice(start, start + PART_SIZE);
            await this.send("PUT", `at=${this.offset}`, part);
            this.offset += part.size;
        }
    }

    public async close(): Promise<void> { await this.send("POST", `size=${this.offset}`); }
    public async abort(): Promise<void> { await this.send("DELETE", ""); }

    protected async send(method: string, query: string, body: Blob = null): Promise<void> {
        const response = await fetch(`${this.url}?id=${this.id}&${query}`, { method, body });
        if (!response.ok) throw new Error(`Prepared file '${this.url}' was not stored (${response.status}).`);
    }
}

class SharedFileHandle {
    public readonly kind = "file";
    public readonly name: string;
    protected readonly url: string;

    public constructor(url: string) {
        this.url = url;
        this.name = url.slice(url.lastIndexOf("/") + 1);
    }

    public getFile(): Promise<SharedFile> { return openSharedFile(this.url); }

    public async createWritable(): Promise<SharedWriter> { return new SharedWriter(this.url); }
}

export class SharedDirectory {
    public readonly kind = "directory";
    protected readonly url: string;

    public constructor(url: string) { this.url = url; }

    public async getDirectoryHandle(name: string): Promise<SharedDirectory> { return new SharedDirectory(`${this.url}/${encodeURIComponent(name)}`); }
    public async getFileHandle(name: string): Promise<SharedFileHandle> { return new SharedFileHandle(`${this.url}/${encodeURIComponent(name)}`); }
    public async removeEntry(): Promise<void> { } // the next stored version replaces a broken file
}

export default SharedDirectory;
