import type { ISchemaValue } from "./dat-schema";

export const SCHEMA_VARIATIONEFFECTGRP_E_DAT: ISchemaValue[] = [ // Interlude: the glow and the name of augmented weapons
    { type: "uint32", name: "UNK_0" },
    { type: "uint32", name: "UNK_1" },
    { type: "uint32", name: "UNK_2" },
    { type: "uint32", name: "UNK_3" },
    { type: "uint32", name: "UNK_4" },
    { type: "utf16", name: "effect" },
    { type: "ASCF", name: "name" }
];

export default SCHEMA_VARIATIONEFFECTGRP_E_DAT;
