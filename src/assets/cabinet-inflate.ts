import { inflateRaw } from "pako";

const blockSize = 65536;

export function inflateCabinetBlock(input: Uint8Array, output: Uint8Array, offset: number = 0, length: number = output.length - offset): number {
    if (input.length >= blockSize) throw new Error(`Cabinet block exceeds its wire length.`);
    const block = inflateRaw(input);

    if (block.length > length) throw new Error(`Incomplete cabinet block: ${block.length} of ${length} bytes fit.`);
    output.set(block, offset);
    return block.length;
}

export default inflateCabinetBlock;
