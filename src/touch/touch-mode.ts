const OPTION = "option:TouchControls";
const probe = document.createElement("div");
let heldElement: Element = null;

export type SafeInsets_T = { top: number, right: number, bottom: number, left: number };

export function isTouchMode(): boolean { // The phone layout: chosen by the player, otherwise by the main pointer of the device.
    const requested = new URLSearchParams(location.search).get("touch") ?? localStorage.getItem(OPTION);

    return requested === null ? navigator.maxTouchPoints > 0 && matchMedia("(pointer: coarse)").matches : requested === "1";
}

export const hasTouchLayout = () => document.documentElement.classList.contains("touch-mode");

export function setHeldElement(element: Element) { heldElement = element; }
export function isHovered(element: Element): boolean { return hasTouchLayout() ? !!heldElement && element.contains(heldElement) : element.matches(":hover"); } // browsers give a finger no :hover
export function isFingerAway(element: Element): boolean { return hasTouchLayout() && !isHovered(element); } // a tap uses an item, only a held finger asks what it is

export function setTouchMode(isEnabled: boolean) { localStorage.setItem(OPTION, isEnabled ? "1" : "0"); }

export function getSafeInsets(): SafeInsets_T { // Notch and home indicator, CSS pixels.
    if (!probe.isConnected) {
        probe.className = "touch-insets";
        document.body.appendChild(probe);
    }

    const style = getComputedStyle(probe);

    return { top: parseFloat(style.paddingTop), right: parseFloat(style.paddingRight), bottom: parseFloat(style.paddingBottom), left: parseFloat(style.paddingLeft) };
}
