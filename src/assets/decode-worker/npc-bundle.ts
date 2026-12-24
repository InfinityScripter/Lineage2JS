// Which prebuilt file holds the models of a creature package. A new package gets a file of its own, so the prepared ones stay valid.
const BUNDLES: Record<string, string> = {
    lineagemonsters: "npc_monsters",
    lineagemonsters2: "npc_monsters",
    lineagemonsters3: "npc_monsters3",
    lineagenpcs: "npc_npcs",
    lineagedecos: "npc_npcs",
    dropitems: "npc_npcs",
    lineagenpcs2: "npc_npcs2",
    lineagenpcsev: "npc_npcs2"
};

/** The script packages with the classes of a bundle's creatures. */
export const NPC_BUNDLE_SCRIPTS: Record<string, string[]> = {
    npc_monsters: ["system/LineageMonster.u", "system/LineageMonster2.u"],
    npc_monsters3: ["system/LineageMonster3.u"],
    npc_npcs: ["system/LineageNpc.u", "system/LineageDeco.u"],
    npc_npcs2: ["system/LineageNpc2.u", "system/LineageNpcEV.u"]
};

export function getNpcBundleName(packageName: string): string {
    const bundle = BUNDLES[packageName.toLowerCase()];

    if (!bundle) throw new Error(`NPC mesh package '${packageName}' has no bundle.`);

    return bundle;
}

export function isNpcMeshPackage(packageName: string): boolean {
    return packageName.toLowerCase() in BUNDLES;
}

export default getNpcBundleName;
