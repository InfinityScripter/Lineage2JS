type EnchantTier_T = { level: number, text: number, glow: [number[], number[]] };

const ENCHANT_TIERS: EnchantTier_T[] = [ // our own colors instead of the original "blue up to +15, then red"
    { level: 16, text: 0xffff5a4a, glow: [[255, 25, 10], [150, 0, 0]] },
    { level: 13, text: 0xffc58bff, glow: [[165, 45, 255], [90, 10, 170]] },
    { level: 10, text: 0xffffc64a, glow: [[235, 150, 15], [150, 80, 0]] },
    { level: 7, text: 0xff7dea7a, glow: [[25, 175, 60], [5, 105, 40]] },
    { level: 4, text: 0xff7cc4ff, glow: [[30, 85, 135], [15, 55, 100]] }
];

export function getEnchantTier(level: number) { return ENCHANT_TIERS.find(tier => level >= tier.level) ?? null; }

export function getEnchantChance(level: number, isFullArmor: boolean) { // EnchantItemGroups.xml of the server: safe up to +3 (+4 for one-piece armor), +16 is the limit
    return level < (isFullArmor ? 4 : 3) ? 100 : level < 16 ? 66 : 0;
}
