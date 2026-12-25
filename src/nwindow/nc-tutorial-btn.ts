import NDomLayer, { type NDomButton_T } from "./ndom";

const TEX_PATH = "L2UI_ch3.ConsoleBtn.";
const BLINK_PERIOD = 500;

const places = { Tutorial: 5, Quest: 42, Mail: 79 }; // SystemMsgWnd.uc ChangeAnchorEffectButton: one row over the chat

export class NCTutorialBtn { // NConsole OnCreate 0x100624c0: ctor 0x10003c00, rect (5, H-224, 32x32); blink timer 0xf0e0f0 0x10002120
    public static getTextures(): string[] { return Object.keys(places).flatMap(name => ["Btn", "Btn_down", "Btn_light"].map(part => TEX_PATH + name + part)); }

    public readonly element: NDomButton_T;
    public onPress: (id: number) => void = null;
    protected id = 0;
    protected timer = 0;
    protected isLight = false;
    protected readonly x: number;
    protected readonly texture: string;

    public constructor(protected readonly layer: NDomLayer, name: keyof typeof places) {
        this.x = places[name];
        this.texture = `${TEX_PATH}${name}Btn`;
        this.element = layer.button(layer.root, this.x, 0, 32, 32, this.texture, `${this.texture}_down`, this.texture, null, () => { // 0x10002918: RequestTutorialQuestionMark with +0x2c4, then hide
            this.hide();
            if (this.onPress) this.onPress(this.id);
        });
        this.element.hidden = true;
    }

    public placeOnScreen(_screenWidth: number, screenHeight: number) { this.layer.place(this.element, this.x, screenHeight - 187 - 32 - 5); }

    public show(id: number, chatTop: number) { // NConsole::ShowTutorialQuestionMark 0x10068f20, reposition 0x1005cf40
        this.id = id;
        this.timer = BLINK_PERIOD;
        this.setLight(false);
        this.layer.place(this.element, this.x, chatTop - 37);
        this.element.hidden = false;
        this.layer.activate(this.element);
    }

    public tick(deltaMs: number) {
        if (this.element.hidden) return;

        this.timer -= deltaMs;
        if (this.timer > 0) return;

        while (this.timer <= 0) this.timer += BLINK_PERIOD;
        this.setLight(!this.isLight);
    }

    protected setLight(isLight: boolean) {
        this.isLight = isLight;
        const texture = isLight ? `${this.texture}_light` : this.texture;

        this.element.setTextures(texture, `${this.texture}_down`, texture);
    }

    public isVisible() { return !this.element.hidden; }
    public hide() { this.element.hidden = true; }
    public setVisible(isVisible: boolean) { this.element.hidden = !isVisible; }
}

export default NCTutorialBtn;
