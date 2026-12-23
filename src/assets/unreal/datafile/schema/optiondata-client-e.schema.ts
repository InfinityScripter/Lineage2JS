import type { ISchemaValue } from "./dat-schema";

export const SCHEMA_OPTIONDATA_CLIENT_E_DAT: ISchemaValue[] = [ // Interlude: augmentation options
    { type: "uint32", name: "id" },
    { type: "uint32", name: "quality" },
    { type: "uint32", name: "UNK_0" },
    { type: "ASCF", name: "desc_1" },
    { type: "ASCF", name: "desc_2" },
    { type: "ASCF", name: "desc_3" }
];

export default SCHEMA_OPTIONDATA_CLIENT_E_DAT;
