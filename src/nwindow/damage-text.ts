import type NDomLayer from "./ndom";
import SystemMessage_T from "./system-message";

export class DamageText { // Our own addition: the damage of the hero rises over the target, the chat keeps the same lines.
    public anchor: [number, number] = null; // the name of the target, null while it is off the screen
    protected isCritical = false;

    public constructor(protected readonly layer: NDomLayer) {}

    public onSystemMessage(id: SystemMessage_T, damage: string) {
        if (id === SystemMessage_T.CriticalHit || id === SystemMessage_T.MagicCriticalHit) { this.isCritical = true; return; } // comes right before the damage
        if (id !== SystemMessage_T.YouHitForDamage && id !== SystemMessage_T.YouHaveMissed) return;

        const isCritical = this.isCritical, isMiss = id === SystemMessage_T.YouHaveMissed;

        this.isCritical = false;
        if (!this.anchor || document.hidden) return; // a hidden page runs no animations

        const element = document.createElement("div");

        element.className = "damage-text";
        element.classList.toggle("critical", isCritical);
        element.classList.toggle("miss", isMiss);
        element.textContent = isMiss ? "Miss" : damage;
        this.layer.place(element, this.anchor[0] + Math.random() * 40 - 20, this.anchor[1] - 40);
        element.addEventListener("animationend", () => element.remove());
        this.layer.root.appendChild(element);
    }
}

export default DamageText;
