import type { ISchemaValue } from "./dat-schema";
import { SizedContainerType } from "./dat-container";

export const SCHEMA_ZONENAME_E_DAT: ISchemaValue[] = [
    { type: "uint32", name: "nbr" },
    { type: "uint32", name: "zone_color_id" },
    { type: "uint32", name: "x_world_grid" },
    { type: "uint32", name: "y_world_grid" },
    { type: "float", name: "top_z" },
    { type: "float", name: "bottom_z" },
    { type: "ASCF", name: "zone_name" },
    { type: new SizedContainerType("int32", 6), name: "map_rect" }, // Interlude: town map placement, -1 when there is none
    { type: "float", name: "map_scale" },
    { type: "ASCF", name: "map_texture" }
];

export default SCHEMA_ZONENAME_E_DAT;