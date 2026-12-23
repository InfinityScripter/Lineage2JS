import type { ISchemaValue } from "./dat-schema";

export const SCHEMA_ITEMNAME_E_DAT: ISchemaValue[] = [
    { type: "uint32", name: "id" },
    { type: "utf16", name: "name" },
    { type: "utf16", name: "add_name" },
    { type: "ASCF", name: "description" },
    { type: "int32", name: "popup" },
    { type: "ASCF", name: "set_ids" }, // Interlude: armor set bonuses
    { type: "ASCF", name: "set_bonus" },
    { type: "ASCF", name: "set_extra_id" },
    { type: "ASCF", name: "set_extra_bonus" },
    { type: "ASCF", name: "set_extra_id_2" },
    { type: "ASCF", name: "set_extra_bonus_2" },
    { type: "uint32", name: "set_enchant" },
    { type: "ASCF", name: "set_enchant_bonus" }
];

export default SCHEMA_ITEMNAME_E_DAT;
