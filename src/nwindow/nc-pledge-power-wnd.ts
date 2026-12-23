import type NDomLayer from "./ndom";
import NCFrameCtrl from "./nc-frame-ctrl";
import { NCSelectCtrl } from "./nc-pawn-create-wnd";
import { FontType_T } from "./nwindow-canvas";
import { SKIN_SLOTS } from "./skin-textures";
import SysString_T from "./sys-string";
import NWindowStyle from "./nwindow-style";

const TEX_BACK = "L2UI_ch3.NpcWnd.Npc1_back";
const WIDTH = 288;
const TEX_BUTTON = SKIN_SLOTS.button;
const TEX_BUTTON_DOWN = SKIN_SLOTS.buttonDown;
const arrChecks = ["L2UI.Control.CheckBox", "L2UI.ActionWnd.CheckBox_checked", "L2UI.Control.CheckBox_unable", "L2UI.ActionWnd.CheckBox_checked_unable"];
const arrGrades = [1406, 1407, 1408, 1409, 1410, 1411, 1412, 1413, 1414]; // GetStringByGradeID in ClanDrawerWnd.uc, grades 1..9
const arrControls = [ // ClanAuthEditWnd in interface.xdat: system string, x, y, bit of the rights mask
    [1377, 16, 41, -1], [330, 30, 59, 1], [1344, 30, 79, 2], [1346, 30, 99, 3], [1348, 30, 119, 4], [1210, 30, 139, 5], [338, 150, 59, 6], [1326, 150, 79, 7], [1347, 150, 99, 8], [1349, 150, 119, 9],
    [1351, 16, 165, -1], [1352, 30, 185, 10], [1354, 30, 205, 11], [1356, 30, 225, 12], [1353, 150, 185, 13], [1355, 150, 205, 14],
    [1357, 16, 252, -1], [1352, 30, 269, 15], [1358, 30, 289, 16], [1360, 30, 309, 17], [1354, 30, 329, 18], [1353, 150, 269, 19], [1359, 150, 289, 20], [1361, 150, 309, 21], [1355, 150, 329, 22]
];
const arrGroups = [[0, 1, 2, 3, 4, 5, 6, 7, 8, 9], [10, 11, 12, 13, 14, 15], [16, 17, 18, 19, 20, 21, 22, 23, 24]];

export enum PledgePowerMode_T { None = 0, ReadOnly = 1, Edit = 2 }

export class NCPledgePowerWnd {
    public static getTextures(): string[] { return [TEX_BACK, TEX_BUTTON, TEX_BUTTON_DOWN, ...arrChecks, ...NCFrameCtrl.getTextures()]; }
    public readonly element: HTMLDivElement;
    public onSave: (memberName: string, grade: number, power: Uint8Array) => void = null;
    public onGrade: (grade: number) => void = null;
    protected readonly name: HTMLDivElement;
    protected readonly controls: HTMLDivElement[] = [];
    protected readonly faces: HTMLDivElement[] = [];
    protected readonly labels: HTMLDivElement[] = [];
    protected readonly checked = arrControls.map(() => false);
    protected readonly power = new Uint8Array(32);
    protected readonly gradeCtrl: NCSelectCtrl;
    protected memberName = "";
    protected grade = 0;
    protected mode = PledgePowerMode_T.None;

    public constructor(protected readonly layer: NDomLayer) {
        const manager = layer.getManager();

        this.element = layer.createWindow(0, Math.trunc(layer.root.clientHeight * 0.5 - 252), WIDTH, 401);
        this.element.hidden = true;
        this.element.tabIndex = -1;
        this.element.dataset.window = "pledge-power";
        NCFrameCtrl.createDOM(layer, this.element, WIDTH, manager.getSysString(SysString_T.PrivilegeSettings), false, () => this.setVisible(false));
        layer.tile(this.element, 0, 20, WIDTH, 381, 0, 0, WIDTH, 381, TEX_BACK);
        this.name = layer.createWindow(0, 0, 140, 50, this.element);
        this.name.style.pointerEvents = "none";
        this.gradeCtrl = new NCSelectCtrl(layer, this.element, 146, 28, 130, 17);
        this.gradeCtrl.setOptions(arrGrades);
        this.gradeCtrl.onChange = index => {
            this.grade = index + 1;
            if (this.onGrade) this.onGrade(this.grade);
        };
        arrControls.forEach(([label, x, y], index) => {
            const control = layer.createWindow(x, y + 14, 120, 12, this.element);

            control.setAttribute("role", "checkbox");
            control.setAttribute("aria-label", manager.getSysString(label));
            this.controls.push(control);
            this.faces.push(layer.tile(control, 0, 0, 12, 12, 0, 0, 12, 12, arrChecks[0]));
            this.labels.push(layer.text(control, manager.getSysString(label), NWindowStyle.DEFAULT_COLOR, FontType_T.SMALL, 16, 0));
            control.addEventListener("mousedown", event => {
                if (event.button !== 0 || event.detail === 2 || this.mode === PledgePowerMode_T.ReadOnly) return;

                event.preventDefault();
                this.checked[index] = !this.checked[index];
                const group = arrGroups.find(values => values[0] === index);

                if (group)
                    for (let child = 1; child < group.length; child++) this.checked[group[child]] = this.checked[index];
                this.paintChecks();
            });
        });
        layer.button(this.element, 60, 372, 76, 23, TEX_BUTTON, TEX_BUTTON_DOWN, null, manager.getSysString(SysString_T.OK), () => {
            if (this.grade > 0 && this.mode === PledgePowerMode_T.Edit) {
                const power = new Uint8Array(32);

                arrControls.forEach((control, index) => {
                    const bit = control[3];

                    if (bit >= 0 && this.checked[index]) power[bit >> 3] |= 1 << (bit & 7);
                });
                if (this.onSave) this.onSave(this.memberName, this.grade, power);
            }
            this.setVisible(false);
        });
        layer.button(this.element, 152, 372, 76, 23, TEX_BUTTON, TEX_BUTTON_DOWN, null, manager.getSysString(SysString_T.Cancel), () => this.setVisible(false));
        this.paintChecks();
    }

    public placeOnScreen(_width: number, height: number) { this.layer.place(this.element, 0, Math.trunc(height * 0.5 - 252)); }

    public setVisible(visible: boolean) {
        this.element.hidden = !visible;
        if (!visible) {
            this.memberName = "";
            this.setGrade(0);
            this.mode = PledgePowerMode_T.None;
            this.power.fill(0);
            this.checked.fill(false);
            this.name.replaceChildren();
        }
        this.paintChecks();
    }

    public showFor(memberName: string, mode: PledgePowerMode_T) { // an empty name edits the ranks themselves
        const manager = this.layer.getManager();

        this.setVisible(false);
        this.memberName = memberName;
        this.mode = mode;
        this.layer.text(this.name, memberName || manager.getSysString(SysString_T.ManageRanks), NWindowStyle.YELLOW_COLOR, FontType_T.SMALL, 16, 30);
        this.gradeCtrl.setEnabled(mode === PledgePowerMode_T.Edit);
        this.setVisible(true);
        this.layer.activate(this.element);
        this.element.focus();
    }

    public setGrade(grade: number) {
        this.grade = grade;
        this.gradeCtrl.setIndex(grade - 1);
    }

    public setPower(power: Uint8Array) {
        if (power.length !== 32) throw new Error(`Invalid pledge privilege length: ${power.length}`);

        this.power.set(power);
        this.checked.fill(false);
        arrControls.forEach((control, index) => {
            const bit = control[3];

            if (bit >= 0) this.checked[index] = !!(power[bit >> 3] & (1 << (bit & 7)));
        });
        arrGroups.forEach(group => { this.checked[group[0]] = group.slice(1).every(index => this.checked[index]); });
        this.paintChecks();
    }

    protected paintChecks() {
        const readonly = this.mode === PledgePowerMode_T.ReadOnly;

        this.controls.forEach((control, index) => {
            this.layer.setTile(this.faces[index], 12, 12, 0, 0, 12, 12, arrChecks[(readonly ? 2 : 0) + (this.checked[index] ? 1 : 0)]);
            this.layer.renderText(this.labels[index], this.layer.getManager().getSysString(arrControls[index][0]), readonly ? NWindowStyle.GRAY_COLOR : NWindowStyle.DEFAULT_COLOR, FontType_T.SMALL);
            control.setAttribute("aria-checked", String(this.checked[index]));
            control.setAttribute("aria-readonly", String(readonly));
        });
    }
}

export default NCPledgePowerWnd;
