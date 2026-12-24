import EXPERIENCE_TABLE from "../game/experience";
import SystemMessage_T from "./system-message";

const PAUSE = 120000; // a longer wait between two rewards is a break, not a hunt

function formatTime(time: number) {
    const minutes = Math.max(1, Math.round(time / 60000));

    return minutes < 60 ? `${minutes} мин` : `${Math.floor(minutes / 60)} ч ${minutes % 60} мин`;
}

export class HuntStats { // Our own addition: what the hunt has brought and when the next level comes.
    protected exp = 0;
    protected adena = 0;
    protected time = 0;
    protected lastTime = 0;

    public reset() { this.exp = this.adena = this.time = this.lastTime = 0; }

    public onSystemMessage(id: SystemMessage_T, params: string[]) {
        const isExp = id === SystemMessage_T.EarnedExperience || id === SystemMessage_T.EarnedExperienceAndSp;

        if (!isExp && id !== SystemMessage_T.EarnedAdena) return;
        const now = performance.now();

        if (this.lastTime) this.time += Math.min(now - this.lastTime, PAUSE);
        this.lastTime = now;
        if (isExp) this.exp += Number(params[0]);
        else this.adena += Number(params[0]);
    }

    public getText(level: number, exp: number) {
        if (this.time < 30000) return "Счёт добычи появится через полминуты охоты";
        const perHour = (value: number) => Math.round(value * 3600000 / this.time).toLocaleString("ru"), left = EXPERIENCE_TABLE[level + 1] - exp;
        const next = this.exp && left > 0 ? ` До ${level + 1} уровня примерно ${formatTime(left * this.time / this.exp)}` : "";

        return `Охота ${formatTime(this.time)}. В час: ${perHour(this.exp)} опыта, ${perHour(this.adena)} адены.${next}`;
    }
}

export default HuntStats;
