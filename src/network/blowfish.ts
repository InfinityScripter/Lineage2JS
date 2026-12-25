// Blowfish in ECB mode over little-endian words, the way Lineage 2 login packets use it.
const ROUNDS = 16, SUBKEYS = ROUNDS + 2, BOXES = 4 * 256;

// The initial tables are the fractional bits of pi (Machin's formula in fixed point).
function createTables(): Uint32Array {
    const words = SUBKEYS + BOXES, guard = 64n, bits = BigInt(words * 32), one = 1n << (bits + guard);
    const arctan = (inverse: bigint) => {
        let term = one / inverse, sum = term;
        for (let n = 3n, sign = -1n; term; n += 2n, sign = -sign) {
            term /= inverse * inverse;
            sum += sign * (term / n);
        }
        return sum;
    };
    const fraction = ((4n * (4n * arctan(5n) - arctan(239n))) % one) >> guard;
    const hex = fraction.toString(16).padStart(words * 8, "0");
    return Uint32Array.from({ length: words }, (_, i) => parseInt(hex.slice(i * 8, i * 8 + 8), 16));
}

let tables: Uint32Array = null;

export class Blowfish {
    protected readonly p: Uint32Array;
    protected readonly s: Uint32Array;
    protected left = 0;
    protected right = 0;

    public constructor(key: Uint8Array) {
        if (!key.length) throw new Error(`Blowfish key is empty.`);
        if (!tables) tables = createTables();
        this.p = tables.slice(0, SUBKEYS);
        this.s = tables.slice(SUBKEYS);

        for (let i = 0, at = 0; i < SUBKEYS; i++) {
            let word = 0;
            for (let j = 0; j < 4; j++, at = (at + 1) % key.length) word = word << 8 | key[at];
            this.p[i] ^= word;
        }
        for (const table of [this.p, this.s])
            for (let i = 0; i < table.length; i += 2) {
                this.encryptBlock();
                table[i] = this.left;
                table[i + 1] = this.right;
            }
    }

    protected mix(x: number) {
        const s = this.s;
        return (((s[x >>> 24] + s[256 + (x >>> 16 & 255)]) ^ s[512 + (x >>> 8 & 255)]) + s[768 + (x & 255)]) | 0;
    }

    protected run(from: number, step: number) {
        let left = this.left, right = this.right;
        for (let i = 0, k = from; i < ROUNDS; i++, k += step) {
            left ^= this.p[k];
            right ^= this.mix(left);
            [left, right] = [right, left];
        }
        this.left = (right ^ this.p[from + step * (ROUNDS + 1)]) >>> 0;
        this.right = (left ^ this.p[from + step * ROUNDS]) >>> 0;
    }

    protected encryptBlock() { this.run(0, 1); }
    protected decryptBlock() { this.run(SUBKEYS - 1, -1); }

    protected each(data: Uint8Array, littleEndian: boolean, block: () => void) {
        if (data.length % 8 !== 0) throw new Error(`Blowfish data length ${data.length} is not a multiple of 8.`);
        const view = new DataView(data.buffer, data.byteOffset, data.byteLength);
        for (let i = 0; i < data.length; i += 8) {
            this.left = view.getUint32(i, littleEndian);
            this.right = view.getUint32(i + 4, littleEndian);
            block.call(this);
            view.setUint32(i, this.left, littleEndian);
            view.setUint32(i + 4, this.right, littleEndian);
        }
    }

    public encrypt(data: Uint8Array, littleEndian = true) { this.each(data, littleEndian, this.encryptBlock); }
    public decrypt(data: Uint8Array, littleEndian = true) { this.each(data, littleEndian, this.decryptBlock); }
}
