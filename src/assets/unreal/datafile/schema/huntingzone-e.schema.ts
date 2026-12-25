import type { ISchemaValue } from "./dat-schema";

export const SCHEMA_HUNTINGZONE_E_DAT: ISchemaValue[] = [
    { type: "uint32", name: "id" },
    { type: "uint32", name: "zone_type" },
    { type: "uint32", name: "min_level" },
    { type: "uint32", name: "max_level" },
    { type: "float", name: "x" },
    { type: "float", name: "y" },
    { type: "float", name: "z" },
    { type: "ASCF", name: "description" },
    { type: "uint32", name: "territory" },
    { type: "ASCF", name: "name" }
];

export default SCHEMA_HUNTINGZONE_E_DAT;
