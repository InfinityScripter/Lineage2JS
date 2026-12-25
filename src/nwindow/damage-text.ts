import "../../style/damage.scss";
import type NDomLayer from "./ndom";
import SystemMessage_T from "./system-message";

type Place_T = "target" | "self";

const LANES = [0, -46, 46, -23, 23]; // neighbours in time stand side by side instead of one over another
const PROFESSION_LEVELS = [20, 40, 76];

function formatCount(value: string) { return Number(value).toLocaleString("ru"); }

export class DamageText { // Our own addition: the numbers of a fight rise over the heads, the chat keeps the same lines.
    public readonly anchors: Record<Place_T, [number, number]> = { target: null, self: null }; // the names of the target and the hero, null while they are off the screen
    protected critical = "";
    protected lane = 0;

    public constructor(protected readonly layer: NDomLayer) {}

    public onSystemMessage(id: SystemMessage_T, params: string[]) {
        const critical = this.critical;

        this.critical = id === SystemMessage_T.CriticalHit ? " critical" : id === SystemMessage_T.MagicCriticalHit ? " critical magic" : ""; // comes right before the damage
        switch (id) {
            case SystemMessage_T.YouHitForDamage: this.show("target", critical ? `${params[0]}!` : params[0], critical); break;
            case SystemMessage_T.YouHaveMissed: this.show("target", "Miss", " miss"); break;
            case SystemMessage_T.PetHitForDamage: case SystemMessage_T.SummonHitForDamage: this.show("target", params[0], " pet"); break;
            case SystemMessage_T.HitYouForDamage: this.show("self", `−${params[1]}`, " received"); break;
            case SystemMessage_T.AttackAvoided: this.show("self", "Dodge", " miss"); break;
            case SystemMessage_T.HpRestored: this.show("self", `+${params[0]}`, " heal"); break;
            case SystemMessage_T.HpRestoredBy: this.show("self", `+${params[1]}`, " heal"); break;
            case SystemMessage_T.EarnedExperience: case SystemMessage_T.EarnedExperienceAndSp: this.show("self", `+${formatCount(params[0])} EXP`, " exp", 0, -34); break;
            case SystemMessage_T.EarnedAdena: this.show("self", `+${formatCount(params[0])} adena`, " adena", 0, -14); break;
        }
    }

    public showLevel(level: number) {
        const element = this.append(`Level ${level}`, "level-text", 5000);

        if (PROFESSION_LEVELS.includes(level)) element.appendChild(document.createElement("div")).textContent = "Доступна новая профессия: Class Master стоит в городе рядом с баффером";
    }

    protected show(place: Place_T, text: string, kind: string, x = LANES[this.lane++ % LANES.length], y = 0) {
        const { width, height } = this.layer.getManager().canvas;
        const anchor = this.anchors[place] ?? (place === "self" ? [width / 2, height / 2] : null); // the own name is off the screen when the camera is close

        if (!anchor || document.hidden || text === "+0") return; // a hidden page slows the timer below down
        const element = this.append(text, `damage-text${kind}`, 2300);

        element.style.setProperty("--drift", `${x / 2}px`);
        this.layer.place(element, anchor[0] + x, anchor[1] - 44 + y);
    }

    protected append(text: string, className: string, time: number) {
        const element = document.createElement("div");

        element.className = className;
        element.textContent = text;
        this.layer.root.prepend(element); // under the windows
        setTimeout(() => element.remove(), time); // the animation never ends while Alt+H hides the interface

        return element;
    }
}

export default DamageText;
