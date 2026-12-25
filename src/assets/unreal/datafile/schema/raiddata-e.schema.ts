import type { ISchemaValue } from "./dat-schema";

export const SCHEMA_RAIDDATA_E_DAT: ISchemaValue[] = [
    { type: "uint32", name: "id" },
    { type: "uint32", name: "npc_id" },
    { type: "uint32", name: "level" },
    { type: "uint32", name: "territory" },
    { type: "float", name: "x" },
    { type: "float", name: "y" },
    { type: "float", name: "z" },
    { type: "ASCF", name: "description" }
];

export default SCHEMA_RAIDDATA_E_DAT;
