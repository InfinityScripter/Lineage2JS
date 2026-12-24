import { getEnchantTier } from "../game/enchant-tiers";
import type NDomLayer from "./ndom";
import { FontType_T } from "./nwindow-canvas";
import NWindowStyle from "./nwindow-style";

export function getEnchantColor(level: number, color = NWindowStyle.DEFAULT_COLOR) { return getEnchantTier(level)?.text ?? color; }

export function createEnchantLabel(layer: NDomLayer, icon: HTMLElement, level: number) { // our own "+7" in the corner of an item icon
    if (level > 0) layer.text(icon, `+${level}`, getEnchantColor(level), FontType_T.SMALL, 3, 2).classList.add("ndom-enchant");
}
