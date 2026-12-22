if (!("finalizeConstruction" in ViewPU.prototype)) {
    Reflect.set(ViewPU.prototype, "finalizeConstruction", () => { });
}
interface AppIcon_Params {
    name?: string;
    iconSize?: number;
    color?: string;
    filled?: boolean;
    sw?: number;
}
export class AppIcon extends ViewPU {
    constructor(parent, params, __localStorage, elmtId = -1, paramsLambda = undefined, extraInfo) {
        super(parent, __localStorage, elmtId, extraInfo);
        if (typeof paramsLambda === "function") {
            this.paramsGenerator_ = paramsLambda;
        }
        this.__name = new SynchedPropertySimpleOneWayPU(params.name, this, "name");
        this.__iconSize = new SynchedPropertySimpleOneWayPU(params.iconSize, this, "iconSize");
        this.__color = new SynchedPropertySimpleOneWayPU(params.color, this, "color");
        this.__filled = new SynchedPropertySimpleOneWayPU(params.filled, this, "filled");
        this.__sw = new SynchedPropertySimpleOneWayPU(params.sw, this, "sw");
        this.setInitiallyProvidedValue(params);
        this.finalizeConstruction();
    }
    setInitiallyProvidedValue(params: AppIcon_Params) {
        if (params.name === undefined) {
            this.__name.set('home');
        }
        if (params.iconSize === undefined) {
            this.__iconSize.set(22);
        }
        if (params.color === undefined) {
            this.__color.set('#9CA3AF');
        }
        if (params.filled === undefined) {
            this.__filled.set(false);
        }
        if (params.sw === undefined) {
            this.__sw.set(2);
        }
    }
    updateStateVars(params: AppIcon_Params) {
        this.__name.reset(params.name);
        this.__iconSize.reset(params.iconSize);
        this.__color.reset(params.color);
        this.__filled.reset(params.filled);
        this.__sw.reset(params.sw);
    }
    purgeVariableDependenciesOnElmtId(rmElmtId) {
        this.__name.purgeDependencyOnElmtId(rmElmtId);
        this.__iconSize.purgeDependencyOnElmtId(rmElmtId);
        this.__color.purgeDependencyOnElmtId(rmElmtId);
        this.__filled.purgeDependencyOnElmtId(rmElmtId);
        this.__sw.purgeDependencyOnElmtId(rmElmtId);
    }
    aboutToBeDeleted() {
        this.__name.aboutToBeDeleted();
        this.__iconSize.aboutToBeDeleted();
        this.__color.aboutToBeDeleted();
        this.__filled.aboutToBeDeleted();
        this.__sw.aboutToBeDeleted();
        SubscriberManager.Get().delete(this.id__());
        this.aboutToBeDeletedInternal();
    }
    private __name: SynchedPropertySimpleOneWayPU<string>;
    get name() {
        return this.__name.get();
    }
    set name(newValue: string) {
        this.__name.set(newValue);
    }
    private __iconSize: SynchedPropertySimpleOneWayPU<number>;
    get iconSize() {
        return this.__iconSize.get();
    }
    set iconSize(newValue: number) {
        this.__iconSize.set(newValue);
    }
    private __color: SynchedPropertySimpleOneWayPU<string>;
    get color() {
        return this.__color.get();
    }
    set color(newValue: string) {
        this.__color.set(newValue);
    }
    private __filled: SynchedPropertySimpleOneWayPU<boolean>;
    get filled() {
        return this.__filled.get();
    }
    set filled(newValue: boolean) {
        this.__filled.set(newValue);
    }
    private __sw: SynchedPropertySimpleOneWayPU<number>;
    get sw() {
        return this.__sw.get();
    }
    set sw(newValue: number) {
        this.__sw.set(newValue);
    }
    // 统一放大：极小图标至少 15vp，其余在调用尺寸上 +2vp，兼顾清晰度与容器协调
    private renderSize(): number {
        return Math.max(15, this.iconSize + 2);
    }
    // Path.commands 的坐标按像素绘制，不随组件宽高缩放；按 24x24 基准换算到目标像素，
    // 否则图标只会占据容器左上角一小块（视觉上始终约 6vp，与 iconSize 无关）。
    private scaleCommands(src: string, k: number): string {
        // 按 token 逐段解析：Z 没有参数，不能按「命令 + 参数」固定成对切分，
        // 否则 Z 后的 M 会被当成参数，导致整条路径失效（如 method 图标消失）。
        const tokens: string[] = src.match(/[A-Za-z]|-?\d+(?:\.\d+)?/g) || [];
        let out: string = '';
        let cmd: string = '';
        let i: number = 0;
        while (i < tokens.length) {
            if (/^[A-Za-z]$/.test(tokens[i])) {
                cmd = tokens[i];
                out += cmd + ' ';
                i++;
                continue;
            }
            const upper: string = cmd.toUpperCase();
            const group: number = upper === 'A' ? 7 : (upper === 'C' ? 6 : 2);
            const g: number[] = [];
            for (let j = 0; j < group && i < tokens.length; j++) {
                if (/^[A-Za-z]$/.test(tokens[i])) {
                    break;
                }
                g.push(Number(tokens[i]));
                i++;
            }
            if (upper === 'A' && g.length === 7) {
                // 弧线：rx/ry 与终点缩放，旋转角与两个标志位保持不变
                out += String(g[0] * k) + ' ' + String(g[1] * k) + ' ' + String(g[2]) + ' ' +
                    String(g[3]) + ' ' + String(g[4]) + ' ' + String(g[5] * k) + ' ' + String(g[6] * k) + ' ';
            }
            else {
                for (const v of g) {
                    out += String(v * k) + ' ';
                }
            }
        }
        return out.trim();
    }
    // 24x24 viewBox 下的图标路径集合
    private pathOf(n: string): string {
        switch (n) {
            case 'home':
                return 'M3 10.8 L12 3.6 L21 10.8 M5.6 9.4 L5.6 20 L18.4 20 L18.4 9.4 M9.8 20 L9.8 14.4 L14.2 14.4 L14.2 20';
            case 'suggest':
                return 'M4 20 L4.6 16.2 L15.8 5 a2 2 0 0 1 2.8 2.8 L7.4 19 L4 20 Z M13.8 7 L17 10.2';
            case 'star':
                return 'M12 3 L14.9 8.9 L21.5 9.8 L16.7 14.4 L17.9 21 L12 17.8 L6.1 21 L7.3 14.4 L2.5 9.8 L9.1 8.9 Z';
            case 'method':
                return 'M4 4.5 C7 3.6 9.6 3.6 12 5.1 C14.4 3.6 17 3.6 20 4.5 L20 19.5 C17 18.6 14.4 18.6 12 20.1 C9.6 18.6 7 18.6 4 19.5 Z M12 5.1 L12 20.1';
            case 'settings':
                return 'M4 7 L20 7 M4 17 L20 17 M9 4.5 L9 9.5 M15 14.5 L15 19.5';
            case 'search':
                return 'M10.5 3.5 A7 7 0 1 0 10.5 17.5 A7 7 0 1 0 10.5 3.5 M15.6 15.6 L21 21';
            case 'close':
                return 'M6 6 L18 18 M18 6 L6 18';
            case 'mic':
                return 'M12 3 A3 3 0 0 1 15 6 L15 12 A3 3 0 0 1 9 12 L9 6 A3 3 0 0 1 12 3 Z M5.5 11 A6.5 6.5 0 0 0 18.5 11 M12 17.5 L12 21 M8.5 21 L15.5 21';
            case 'camera':
                return 'M3 7.5 L7.5 7.5 L9.5 5 L14.5 5 L16.5 7.5 L21 7.5 L21 19 L3 19 Z M12 10.2 A3.4 3.4 0 1 0 12 17 A3.4 3.4 0 1 0 12 10.2';
            case 'share':
                return 'M12 16 L12 3 M8 7 L12 3 L16 7 M5 13 L5 20 L19 20 L19 13';
            case 'back':
                return 'M15 5 L8 12 L15 19';
            case 'chevronRight':
                return 'M9 5 L16 12 L9 19';
            case 'chevronLeft':
                return 'M15 5 L8 12 L15 19';
            case 'chevronUp':
                return 'M5 15 L12 8 L19 15';
            case 'chevronDown':
                return 'M5 9 L12 16 L19 9';
            case 'clock':
                return 'M12 3 A9 9 0 1 0 12 21 A9 9 0 1 0 12 3 M12 7 L12 12 L15.5 14';
            case 'doc':
                return 'M6 3 L14 3 L18 7 L18 21 L6 21 Z M14 3 L14 7 L18 7 M9 12 L15 12 M9 16 L15 16';
            case 'warn':
                return 'M12 3 L22 20 L2 20 Z M12 9 L12 14 M12 17 L12.1 17';
            case 'sparkle':
                return 'M12 3 L13.5 9 L19.5 10.5 L13.5 12 L12 18 L10.5 12 L4.5 10.5 L10.5 9 Z';
            case 'volume':
                return 'M4 9 L8 9 L13 5 L13 19 L8 15 L4 15 Z M16 9 A4 4 0 0 1 16 15 M18.5 6.5 A7.5 7.5 0 0 1 18.5 17.5';
            case 'check':
                return 'M5 12 L10 17 L19 7';
            case 'circle':
                return 'M12 4 A8 8 0 1 0 12 20 A8 8 0 1 0 12 4';
            case 'refresh':
                return 'M20 12 A8 8 0 1 1 17 6 M20 3.5 L20 9 L14.5 9';
            case 'image':
                return 'M3 5 L21 5 L21 19 L3 19 Z M3 16 L9 10 L13 14 M16 11 L18 9 L21 12 M15.5 9 A1.5 1.5 0 1 0 15.5 6 A1.5 1.5 0 1 0 15.5 9';
            case 'trash':
                return 'M4 6 L20 6 M9 6 L9 4 L15 4 L15 6 M6.5 6 L7.5 20 L16.5 20 L17.5 6 M10 10 L10 16 M14 10 L14 16';
            case 'user':
                return 'M12 4 A4 4 0 1 0 12 12 A4 4 0 1 0 12 4 M4.5 21 A7.5 7.5 0 0 1 19.5 21';
            case 'list':
                return 'M8 6 L20 6 M8 12 L20 12 M8 18 L20 18 M4 6 L4.1 6 M4 12 L4.1 12 M4 18 L4.1 18';
            case 'info':
                return 'M12 3 A9 9 0 1 0 12 21 A9 9 0 1 0 12 3 M12 11 L12 16 M12 7.5 L12.1 7.5';
            case 'grid':
                return 'M4 4 L10 4 L10 10 L4 10 Z M14 4 L20 4 L20 10 L14 10 Z M4 14 L10 14 L10 20 L4 20 Z M14 14 L20 14 L20 20 L14 20 Z';
            case 'key':
                return 'M9 3 A6 6 0 1 0 9 15 A6 6 0 1 0 9 3 M13 11 L21 19 M17 15 L20 12';
            case 'quote':
                return 'M4 5 L20 5 L20 16 L10 16 L5 20 L5 16 L4 16 Z M8 9 L9 9 M13 9 L14 9';
            case 'sun':
                return 'M12 7 A5 5 0 1 0 12 17 A5 5 0 1 0 12 7 M12 2 L12 4 M12 20 L12 22 M2 12 L4 12 M20 12 L22 12 M4.9 4.9 L6.4 6.4 M17.6 17.6 L19.1 19.1 M19.1 4.9 L17.6 6.4 M6.4 17.6 L4.9 19.1';
            case 'moon':
                return 'M20 14 A8.5 8.5 0 0 1 10 4 A8.5 8.5 0 1 0 20 14 Z';
            case 'palette':
                return 'M12 3 A9 9 0 1 0 12 21 C13.4 21 14 20.2 14 19.2 C14 18.4 13.4 17.8 13.4 17 C13.4 16 14.2 15.4 15.2 15.4 L17 15.4 A5 5 0 0 0 22 10.4 C22 6.2 17.5 3 12 3 Z M7 10.5 L7.1 10.5 M9.5 7.5 L9.6 7.5 M14 7.5 L14.1 7.5';
            case 'harmony':
                return 'M12 3 L20 7.5 L20 16.5 L12 21 L4 16.5 L4 7.5 Z M12 9 A3 3 0 1 0 12 15 A3 3 0 1 0 12 9';
            case 'plus':
                return 'M12 5 L12 19 M5 12 L19 12';
            case 'logout':
                return 'M10 4 L5 4 L5 20 L10 20 M14 8 L18 12 L14 16 M18 12 L9 12';
            case 'lock':
                return 'M5.5 10.5 L18.5 10.5 L18.5 20 L5.5 20 Z M8.5 10.5 L8.5 7.5 A3.5 3.5 0 0 1 15.5 7.5 L15.5 10.5 M12 14 L12 16.6';
            case 'send':
                return 'M20.5 3.5 L3 10.5 L10 13.8 L13.2 20.8 Z M10 13.8 L20.5 3.5';
            case 'stats':
                return 'M4 20 L4 12 M10 20 L10 5 M16 20 L16 14 M22 20 L22 8 M2 20 L22 20';
            default:
                return 'M12 3 A9 9 0 1 0 12 21 A9 9 0 1 0 12 3';
        }
    }
    initialRender() {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Stack.create();
            Stack.width(this.renderSize());
            Stack.height(this.renderSize());
        }, Stack);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Path.create();
            Path.commands(this.scaleCommands(this.pathOf(this.name), vp2px(this.renderSize()) / 24));
            Path.width(this.renderSize());
            Path.height(this.renderSize());
            Path.fill(this.filled ? this.color : Color.Transparent);
            Path.stroke(this.color);
            Path.strokeWidth(this.sw);
            Path.strokeLineCap(LineCapStyle.Round);
            Path.strokeLineJoin(LineJoinStyle.Round);
        }, Path);
        Stack.pop();
    }
    rerender() {
        this.updateDirtyElements();
    }
    public __resetStateVarsOnReuse__Internal(params: Object): void {
    }
}
