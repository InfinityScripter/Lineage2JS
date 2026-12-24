import type NDomLayer from "./ndom";
import SystemMessage_T from "./system-message";

export class DamageText { // Our own addition: the damage of the hero rises over the target, the chat keeps the same lines.
    public anchor: [number, number] = null; // the name of the target, null while it is off the screen
    protected isCritical = false;

    public constructor(protected readonly layer: NDomLayer) {}

    public onSystemMessage(id: SystemMessage_T, damage: string) {
        const isCritical = this.isCritical, isMiss = id === SystemMessage_T.YouHaveMissed;

        this.isCritical = id === SystemMessage_T.CriticalHit || id === SystemMessage_T.MagicCriticalHit; // comes right before the damage
        if (id !== SystemMessage_T.YouHitForDamage && !isMiss) return;
        if (!this.anchor || document.hidden) return; // a hidden page slows the timer below down

        const element = document.createElement("div");

        element.className = "damage-text";
        element.classList.toggle("critical", isCritical);
        element.classList.toggle("miss", isMiss);
        element.textContent = isMiss ? "Miss" : damage;
        this.layer.place(element, this.anchor[0] + Math.random() * 40 - 20, this.anchor[1] - 40);
        setTimeout(() => element.remove(), 1200); // the animation never ends while Alt+H hides the interface
        this.layer.root.appendChild(element);
    }
}

export default DamageText;
