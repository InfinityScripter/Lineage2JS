import type { ISchemaValue } from "./dat-schema";

export const SCHEMA_VARIATIONEFFECTGRP_E_DAT: ISchemaValue[] = [ // Interlude: the glow and the name of augmented weapons
    { type: "uint32", name: "quality_1" },
    { type: "uint32", name: "quality_2" },
    { type: "uint32", name: "enchant_min" },
    { type: "uint32", name: "enchant_max" },
    { type: "uint32", name: "weapon_effect" },
    { type: "utf16", name: "effect" },
    { type: "ASCF", name: "name" }
];

export default SCHEMA_VARIATIONEFFECTGRP_E_DAT;
