// Phones rarely have S3TC textures but always have ETC2. Its blocks take the same bytes as DXT blocks,
// so a DDS image is rewritten in place and only its FourCC tells the new format.

export const FOURCC_ETC2_RGB = 0x32435445; // "ETC2", from DXT1
export const FOURCC_ETC2_PUNCH = 0x50435445; // "ETCP", from DXT1 with 1-bit alpha
export const FOURCC_ETC2_RGBA = 0x41435445; // "ETCA", from DXT3 and DXT5

export const ETC2_PUNCH_FORMAT = 0x9276; // COMPRESSED_RGB8_PUNCHTHROUGH_ALPHA1_ETC2 of WebGL

const DDS_MAGIC = 0x20534444, DDS_HEADER = 128, HEIGHT_OFFSET = 12, WIDTH_OFFSET = 16, MIPS_OFFSET = 28, LENGTH_OFFSET = 32, FOURCC_OFFSET = 84; // LENGTH_OFFSET is a reserved field
const FOURCC_DXT1 = 0x31545844, FOURCC_DXT3 = 0x33545844, FOURCC_DXT5 = 0x35545844;
const RED = 0.299, GREEN = 0.587, BLUE = 0.114;
const SMALL = [2, 5, 9, 13, 18, 24, 33, 47], LARGE = [8, 17, 29, 42, 60, 80, 106, 183]; // ETC1 intensity tables
const ALPHA_TABLES = new Int8Array([
    -3, -6, -9, -15, 2, 5, 8, 14, -3, -7, -10, -13, 2, 6, 9, 12, -2, -5, -8, -13, 1, 4, 7, 12, -2, -4, -6, -13, 1, 3, 5, 12,
    -3, -6, -8, -12, 2, 5, 7, 11, -3, -7, -9, -11, 2, 6, 8, 10, -4, -7, -8, -11, 3, 6, 7, 10, -3, -5, -8, -11, 2, 4, 7, 10,
    -2, -6, -8, -10, 1, 5, 7, 9, -2, -5, -8, -10, 1, 4, 7, 9, -2, -4, -8, -10, 1, 3, 7, 9, -2, -5, -7, -10, 1, 4, 6, 9,
    -3, -4, -7, -10, 2, 3, 6, 9, -1, -2, -3, -10, 0, 1, 2, 9, -4, -6, -8, -9, 3, 5, 7, 8, -3, -5, -7, -9, 2, 4, 6, 8
]);

const palette = new Int32Array(12), indices = new Uint8Array(16);
const counts = new Int32Array(16); // [flip][half][palette entry]
const bases = new Int32Array(12), tables = new Int32Array(4), errors = new Float64Array(4); // [flip][half]
const quantized = new Int32Array(12), isDifferential = [false, false];
const selectors = new Uint8Array(8);
const alphaValues = new Int32Array(16), alphaIndices = new Uint8Array(16), alphaCodes = new Uint8Array(16);

function readColors(data: Uint8Array, offset: number, fourColors: boolean): boolean {
    const c0 = data[offset] | data[offset + 1] << 8, c1 = data[offset + 2] | data[offset + 3] << 8;

    for (let i = 0; i < 2; i++) {
        const color = i ? c1 : c0, r = color >> 11, g = color >> 5 & 0x3f, b = color & 0x1f;

        palette[i * 3] = r << 3 | r >> 2;
        palette[i * 3 + 1] = g << 2 | g >> 4;
        palette[i * 3 + 2] = b << 3 | b >> 2;
    }
    for (let i = 0; i < 3; i++) {
        const a = palette[i], b = palette[3 + i];

        if (fourColors || c0 > c1) {
            palette[6 + i] = (2 * a + b) / 3;
            palette[9 + i] = (a + 2 * b) / 3;
        } else {
            palette[6 + i] = (a + b) >> 1;
            palette[9 + i] = 0;
        }
    }
    for (let y = 0; y < 4; y++) {
        const row = data[offset + 4 + y];

        for (let x = 0; x < 4; x++) indices[y * 4 + x] = row >> x * 2 & 3;
    }

    return !fourColors && c0 <= c1; // the fourth entry is transparent
}

// Picks two base colors of a split, then the intensity table with the least error for each half.
function fitSplit(flip: number, hasHole: boolean, onlyDifferential: boolean): number {
    const first = flip * 8, colors = hasHole ? 3 : 4, isOpaque = !hasHole;

    for (let half = 0; half < 2; half++) {
        let r = 0, g = 0, b = 0, total = 0;

        for (let c = 0; c < colors; c++) {
            const n = counts[first + half * 4 + c];

            r += n * palette[c * 3];
            g += n * palette[c * 3 + 1];
            b += n * palette[c * 3 + 2];
            total += n;
        }
        if (!total) total = 1;
        bases[flip * 6 + half * 3] = r / total;
        bases[flip * 6 + half * 3 + 1] = g / total;
        bases[flip * 6 + half * 3 + 2] = b / total;
    }

    let differential = true;
    for (let i = 0; i < 3; i++) {
        const at = flip * 6 + i, a = (bases[at] * 31 + 127) / 255 | 0;
        let b = (bases[at + 3] * 31 + 127) / 255 | 0;

        if (b - a < -4 || b - a > 3) {
            if (!onlyDifferential) differential = false;
            b = b < a ? a - 4 : a + 3;
        }
        quantized[at] = a;
        quantized[at + 3] = b;
    }
    isDifferential[flip] = differential;

    for (let i = 0; i < 6; i++) {
        const at = flip * 6 + i;

        if (differential) bases[at] = quantized[at] << 3 | quantized[at] >> 2;
        else {
            quantized[at] = (bases[at] * 15 + 127) / 255 | 0;
            bases[at] = quantized[at] * 17;
        }
    }

    let sum = 0;
    for (let half = 0; half < 2; half++) {
        const at = flip * 6 + half * 3, r = bases[at], g = bases[at + 1], b = bases[at + 2];
        let best = Infinity, bestTable = 0;

        for (let table = 0; table < 8; table++) {
            const small = isOpaque ? SMALL[table] : 0, large = LARGE[table];
            let error = 0;

            for (let c = 0; c < colors && error < best; c++) {
                const n = counts[first + half * 4 + c];
                if (!n) continue;

                const dr = palette[c * 3] - r, dg = palette[c * 3 + 1] - g, db = palette[c * 3 + 2] - b;
                const light = Math.abs(dr * RED + dg * GREEN + db * BLUE), a = light - small, d = light - large;

                error += n * (dr * dr * RED + dg * dg * GREEN + db * db * BLUE - light * light + Math.min(a * a, d * d));
            }
            if (error < best) {
                best = error;
                bestTable = table;
            }
        }
        tables[flip * 2 + half] = bestTable;
        errors[flip * 2 + half] = best;
        sum += best;
    }

    return sum;
}

function writeColors(data: Uint8Array, offset: number, hasHole: boolean, onlyDifferential: boolean): void {
    counts.fill(0);
    for (let i = 0; i < 16; i++) {
        const index = indices[i];

        counts[(i & 2) * 2 + index]++; // left and right halves
        counts[8 + (i >> 3) * 4 + index]++; // upper and lower halves
    }

    const flip = fitSplit(1, hasHole, onlyDifferential) < fitSplit(0, hasHole, onlyDifferential) ? 1 : 0;
    const at = flip * 6, isOpaque = !hasHole;

    for (let i = 0; i < 3; i++)
        data[offset + i] = isDifferential[flip] ? quantized[at + i] << 3 | quantized[at + 3 + i] - quantized[at + i] & 7 : quantized[at + i] << 4 | quantized[at + 3 + i];
    data[offset + 3] = tables[flip * 2] << 5 | tables[flip * 2 + 1] << 2 | (onlyDifferential ? isOpaque ? 2 : 0 : isDifferential[flip] ? 2 : 0) | flip;

    for (let half = 0; half < 2; half++) {
        const base = at + half * 3, table = tables[flip * 2 + half], small = isOpaque ? SMALL[table] : 0, middle = (small + LARGE[table]) / 2;

        for (let c = 0; c < 4; c++) {
            const light = (palette[c * 3] - bases[base]) * RED + (palette[c * 3 + 1] - bases[base + 1]) * GREEN + (palette[c * 3 + 2] - bases[base + 2]) * BLUE;
            const isLarge = Math.abs(light) > middle;

            selectors[half * 4 + c] = hasHole && c === 3 ? 2 : isLarge ? light < 0 ? 3 : 1 : isOpaque && light < 0 ? 2 : 0;
        }
    }

    let high = 0, low = 0;
    for (let y = 0; y < 4; y++)
        for (let x = 0; x < 4; x++) {
            const code = selectors[(flip ? y >> 1 : x >> 1) * 4 + indices[y * 4 + x]], bit = x * 4 + y;

            high |= (code >> 1) << bit;
            low |= (code & 1) << bit;
        }
    data[offset + 4] = high >> 8;
    data[offset + 5] = high;
    data[offset + 6] = low >> 8;
    data[offset + 7] = low;
}

function writeAlpha(data: Uint8Array, offset: number, isExplicit: boolean): void {
    let count = 8;

    if (isExplicit) {
        count = 16;
        for (let i = 0; i < 16; i++) {
            alphaValues[i] = i * 17;
            alphaIndices[i] = data[offset + (i >> 1)] >> (i & 1) * 4 & 15;
        }
    } else {
        const a = data[offset], b = data[offset + 1];

        alphaValues[0] = a;
        alphaValues[1] = b;
        if (a > b) for (let i = 1; i < 7; i++) alphaValues[1 + i] = ((7 - i) * a + i * b) / 7;
        else {
            for (let i = 1; i < 5; i++) alphaValues[1 + i] = ((5 - i) * a + i * b) / 5;
            alphaValues[6] = 0;
            alphaValues[7] = 255;
        }
        for (let half = 0; half < 2; half++) {
            const bits = data[offset + 2 + half * 3] | data[offset + 3 + half * 3] << 8 | data[offset + 4 + half * 3] << 16;

            for (let i = 0; i < 8; i++) alphaIndices[half * 8 + i] = bits >> i * 3 & 7;
        }
    }

    let used = 0, min = 255, max = 0;
    for (let i = 0; i < 16; i++) {
        const value = alphaValues[alphaIndices[i]];

        used |= 1 << alphaIndices[i];
        if (value < min) min = value;
        if (value > max) max = value;
    }

    if (min === max) {
        data[offset] = min;
        for (let i = 1; i < 8; i++) data[offset + i] = 0;
        return;
    }

    let best = Infinity, bestBase = 0, bestMultiplier = 1, bestTable = 0;
    for (let table = 0; table < 16 && best > 0; table++) {
        const lowest = ALPHA_TABLES[table * 8 + 3], highest = ALPHA_TABLES[table * 8 + 7];
        const multiplier = Math.min(15, Math.max(1, Math.ceil((max - min) / (highest - lowest))));
        const base = Math.min(255, Math.max(0, Math.round((min - lowest * multiplier + max - highest * multiplier) / 2)));
        let error = 0;

        for (let i = 0; i < count && error < best; i++) {
            if (!(used >> i & 1)) continue;
            let least = Infinity;

            for (let code = 0; code < 8; code++) {
                const value = base + ALPHA_TABLES[table * 8 + code] * multiplier, d = (value < 0 ? 0 : value > 255 ? 255 : value) - alphaValues[i];

                if (d * d < least) least = d * d;
            }
            error += least;
        }
        if (error < best) {
            best = error;
            bestBase = base;
            bestMultiplier = multiplier;
            bestTable = table;
        }
    }
    for (let i = 0; i < count; i++) {
        let least = Infinity;

        for (let code = 0; code < 8; code++) {
            const value = bestBase + ALPHA_TABLES[bestTable * 8 + code] * bestMultiplier, d = (value < 0 ? 0 : value > 255 ? 255 : value) - alphaValues[i];

            if (d * d < least) {
                least = d * d;
                alphaCodes[i] = code;
            }
        }
    }

    data[offset] = bestBase;
    data[offset + 1] = bestMultiplier << 4 | bestTable;
    for (let half = 0; half < 2; half++) { // three bits a pixel, column by column
        let bits = 0;

        for (let i = 0; i < 8; i++) {
            const pixel = half * 8 + i;

            bits = bits << 3 | alphaCodes[alphaIndices[(pixel & 3) * 4 + (pixel >> 2)]];
        }
        data[offset + 2 + half * 3] = bits >> 16;
        data[offset + 3 + half * 3] = bits >> 8;
        data[offset + 4 + half * 3] = bits;
    }
}

function hasTransparentTexels(data: Uint8Array): boolean {
    for (let offset = DDS_HEADER; offset + 8 <= data.length; offset += 8) {
        if ((data[offset] | data[offset + 1] << 8) > (data[offset + 2] | data[offset + 3] << 8)) continue;
        for (let i = 4; i < 8; i++) {
            const row = data[offset + i];

            if (row & row >> 1 & 0x55) return true;
        }
    }
    return false;
}

// Moves the smaller mips over the ones larger than maxSize and returns the new length of the image.
function dropLargeMips(data: Uint8Array, header: DataView, blockSize: number, maxSize: number): number {
    let height = header.getUint32(HEIGHT_OFFSET, true), width = header.getUint32(WIDTH_OFFSET, true), mips = Math.max(1, header.getUint32(MIPS_OFFSET, true)), start = DDS_HEADER;

    while (mips > 1 && Math.max(width, height) > maxSize) {
        start += Math.ceil(width / 4) * Math.ceil(height / 4) * blockSize;
        width = Math.max(width >> 1, 1);
        height = Math.max(height >> 1, 1);
        mips--;
    }
    if (start === DDS_HEADER) return data.length;

    data.copyWithin(DDS_HEADER, start);
    header.setUint32(HEIGHT_OFFSET, height, true);
    header.setUint32(WIDTH_OFFSET, width, true);
    header.setUint32(MIPS_OFFSET, mips, true);

    return data.length - start + DDS_HEADER;
}

/** Length of a rewritten image inside its old place, or of the whole place for anything else. */
export function getTranscodedLength(data: Uint8Array): number {
    if (data.length < DDS_HEADER) return data.length;

    const header = new DataView(data.buffer, data.byteOffset, DDS_HEADER);

    return header.getUint32(0, true) === DDS_MAGIC && [FOURCC_ETC2_RGB, FOURCC_ETC2_PUNCH, FOURCC_ETC2_RGBA].includes(header.getUint32(FOURCC_OFFSET, true)) ? header.getUint32(LENGTH_OFFSET, true) : data.length;
}

export function transcodeDDSToETC2(place: Uint8Array, maxSize: number = Infinity): void {
    if (place.length < DDS_HEADER) return;

    const header = new DataView(place.buffer, place.byteOffset, DDS_HEADER), fourCC = header.getUint32(FOURCC_OFFSET, true);
    if (header.getUint32(0, true) !== DDS_MAGIC || ![FOURCC_DXT1, FOURCC_DXT3, FOURCC_DXT5].includes(fourCC)) return;

    const data = place.subarray(0, dropLargeMips(place, header, fourCC === FOURCC_DXT1 ? 8 : 16, maxSize));

    header.setUint32(LENGTH_OFFSET, data.length, true);

    if (fourCC === FOURCC_DXT1) {
        const isPunch = hasTransparentTexels(data);

        for (let offset = DDS_HEADER; offset + 8 <= data.length; offset += 8) {
            const isThreeColor = readColors(data, offset, false);
            let hasHole = false;

            if (isThreeColor && isPunch) for (let i = 0; i < 16; i++) if (indices[i] === 3) { hasHole = true; break; }
            writeColors(data, offset, hasHole, isPunch);
        }
        header.setUint32(FOURCC_OFFSET, isPunch ? FOURCC_ETC2_PUNCH : FOURCC_ETC2_RGB, true);
    } else {
        for (let offset = DDS_HEADER; offset + 16 <= data.length; offset += 16) {
            writeAlpha(data, offset, fourCC === FOURCC_DXT3);
            readColors(data, offset + 8, true);
            writeColors(data, offset + 8, false, false);
        }
        header.setUint32(FOURCC_OFFSET, FOURCC_ETC2_RGBA, true);
    }
}
