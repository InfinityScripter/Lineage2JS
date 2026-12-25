import { Blowfish } from "./blowfish";
import * as GMP from "gmp-wasm";

let gmp: Promise<GMP.GMPLib> = null;

// Interlude: this key opens only the Init packet, which carries the key for the rest of the session.
export const LOGIN_STATIC_KEY = new Uint8Array([0x6b, 0x60, 0xcb, 0x5b, 0x82, 0xce, 0x90, 0xb1, 0xcc, 0x2b, 0x6c, 0x55, 0x6c, 0x6c, 0x6c, 0x6c]);
export const LOGIN_SESSION_KEY_SIZE = 16;
// The server sends the first half of the game key, the client knows the second one.
const GAME_KEY_TAIL = [0xc8, 0x27, 0x93, 0x01, 0xa1, 0x6c, 0x31, 0x97];
export const LOGIN_RSA_BLOCK_SIZE = 128;
const LOGIN_RSA_EXPONENT = 65537;

export { Blowfish as L2Blowfish };

export function openInitPacket(data: Uint8Array): Uint8Array { // NewCrypt.encXORPass on the server, undone from the tail.
    new Blowfish(LOGIN_STATIC_KEY).decrypt(data);

    const view = new DataView(data.buffer, data.byteOffset, data.byteLength);
    let key = view.getUint32(data.length - 8, true);

    for (let i = data.length - 12; i >= 4; i -= 4) {
        const value = (view.getUint32(i, true) ^ key) >>> 0;

        view.setUint32(i, value, true);
        key = (key - value) >>> 0;
    }

    return data;
}

export function verifyLoginChecksum(data: Uint8Array): boolean {
    if (data.length % 4 !== 0 || data.length <= 4) return false;

    const view = new DataView(data.buffer, data.byteOffset, data.byteLength);
    let checksum = 0;

    for (let i = 0; i < data.length - 4; i += 4) checksum ^= view.getUint32(i, true);

    return (checksum >>> 0) === view.getUint32(data.length - 4, true);
}

export function sealLoginPacket(blowfish: Blowfish, payload: Uint8Array): Uint8Array {
    const size = payload.length + 4 + 8 - (payload.length + 4) % 8;
    const data = new Uint8Array(size);
    const view = new DataView(data.buffer);
    let checksum = 0;

    data.set(payload);

    for (let i = 0; i < size - 4; i += 4) checksum ^= view.getUint32(i, true);

    view.setUint32(size - 4, checksum >>> 0, true);
    blowfish.encrypt(data);

    return data;
}

export function openLoginPacket(blowfish: Blowfish, data: Uint8Array): Uint8Array {
    blowfish.decrypt(data);

    if (!verifyLoginChecksum(data)) throw new Error(`Login packet checksum mismatch (opcode 0x${data[0].toString(16)}, ${data.length} bytes).`);

    return data;
}

export function unscrambleModulus(scrambled: Uint8Array): Uint8Array {
    if (scrambled.length !== LOGIN_RSA_BLOCK_SIZE) throw new Error(`Login modulus must contain ${LOGIN_RSA_BLOCK_SIZE} bytes, received ${scrambled.length}.`);

    const modulus = scrambled.slice();
    const halfSize = LOGIN_RSA_BLOCK_SIZE / 2, xorTarget = 0x0d, xorSource = 0x34, swapOffset = 0x4d;

    for (let i = 0; i < halfSize; i++) modulus[halfSize + i] ^= modulus[i];
    for (let i = 0; i < 4; i++) modulus[xorTarget + i] ^= modulus[xorSource + i];
    for (let i = 0; i < halfSize; i++) modulus[i] ^= modulus[halfSize + i];
    for (let i = 0; i < 4; i++) {
        const value = modulus[i];

        modulus[i] = modulus[swapOffset + i];
        modulus[swapOffset + i] = value;
    }

    return modulus;
}

function bytesToHex(bytes: Uint8Array) { return [...bytes].map(value => value.toString(16).padStart(2, "0")).join(""); }

export async function encryptRSANoPadding(block: Uint8Array, modulus: Uint8Array): Promise<Uint8Array> {
    if (!block.length || !modulus.length || block.length > modulus.length) throw new Error(`Invalid RSA block/modulus lengths ${block.length}/${modulus.length}.`);
    if (!gmp) gmp = GMP.init();

    const context = (await gmp).getContext();

    try {
        const value = context.Integer(bytesToHex(block), 16), key = context.Integer(bytesToHex(modulus), 16);

        if (key.lessOrEqual(1)) throw new Error(`RSA modulus must be greater than one.`);
        if (value.greaterOrEqual(key)) throw new Error(`RSA block must be smaller than its modulus.`);

        const encoded = value.pow(LOGIN_RSA_EXPONENT, key).toBuffer(false);
        const out = new Uint8Array(modulus.length);

        out.set(encoded, out.length - encoded.length);

        return out;
    } finally { context.destroy(); }
}

export function buildLoginCredentials(account: string, password: string): Uint8Array {
    if (account.length < 1 || account.length > 14) throw new Error(`Account name must be 1..14 characters.`);
    if (password.length < 1 || password.length > 16) throw new Error(`Password must be 1..16 characters.`);

    const block = new Uint8Array(LOGIN_RSA_BLOCK_SIZE);
    const markerOffset = 0x5b, marker = 0x24, accountOffset = 0x5e, passwordOffset = 0x6c;

    block[markerOffset] = marker;

    for (let i = 0; i < account.length; i++) block[accountOffset + i] = account.charCodeAt(i) & 0xff;
    for (let i = 0; i < password.length; i++) block[passwordOffset + i] = password.charCodeAt(i) & 0xff;

    return block;
}

export class GameCrypt {
    protected readonly inKey = new Uint8Array(16);
    protected readonly outKey = new Uint8Array(16);
    protected readonly inKeyView = new DataView(this.inKey.buffer);
    protected readonly outKeyView = new DataView(this.outKey.buffer);
    protected isEnabled = false;

    public setKey(key: Uint8Array) {
        if (key.length !== 8) throw new Error(`Game key must contain 8 bytes, received ${key.length}.`);

        for (const full of [this.inKey, this.outKey]) {
            full.set(key);
            full.set(GAME_KEY_TAIL, key.length);
        }
        this.isEnabled = true;
    }

    public isActive() { return this.isEnabled; }

    public decrypt(data: Uint8Array) {
        if (!this.isEnabled) return;

        const key = this.inKey;
        let prev = 0;

        for (let i = 0; i < data.length; i++) {
            const encrypted = data[i];

            data[i] = encrypted ^ key[i & 15] ^ prev;
            prev = encrypted;
        }

        this.inKeyView.setUint32(8, this.inKeyView.getUint32(8, true) + data.length, true);
    }

    public encrypt(data: Uint8Array) {
        if (!this.isEnabled) return;

        const key = this.outKey;
        let prev = 0;

        for (let i = 0; i < data.length; i++) {
            prev = data[i] ^ key[i & 15] ^ prev;
            data[i] = prev;
        }

        this.outKeyView.setUint32(8, this.outKeyView.getUint32(8, true) + data.length, true);
    }
}

export default GameCrypt;
