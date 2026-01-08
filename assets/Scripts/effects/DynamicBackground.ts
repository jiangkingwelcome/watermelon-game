/**
 * 动态背景效果
 * 合成大西瓜3D - DynamicBackground
 * 提供渐变色动画和粒子装饰效果
 */

import { _decorator, Component, Node, Camera, Color, tween, Vec3, Prefab, instantiate, MeshRenderer, Material } from 'cc';

const { ccclass, property } = _decorator;

/** 预设背景主题 */
enum BackgroundTheme {
    SUNSET = 0,      // 日落橙紫
    OCEAN = 1,       // 海洋蓝绿
    AURORA = 2,      // 极光紫粉
    FOREST = 3,      // 森林绿
    CANDY = 4,       // 糖果粉蓝
}

@ccclass('DynamicBackground')
export class DynamicBackground extends Component {

    @property({ type: Camera, tooltip: '主摄像机' })
    public mainCamera: Camera | null = null;

    @property({ tooltip: '颜色渐变周期（秒）' })
    public colorCycleDuration: number = 10;

    @property({ tooltip: '是否启用颜色渐变' })
    public enableColorTransition: boolean = true;

    @property({ tooltip: '是否启用粒子装饰' })
    public enableParticles: boolean = true;

    @property({ type: Node, tooltip: '粒子容器' })
    public particleContainer: Node | null = null;

    @property({ type: Prefab, tooltip: '装饰粒子预制体' })
    public particlePrefab: Prefab | null = null;

    @property({ tooltip: '粒子数量' })
    public particleCount: number = 15;

    @property({ tooltip: '粒子飘动速度' })
    public particleSpeed: number = 0.5;

    /** 背景颜色组 - 渐变序列 */
    private _colorPalettes: Color[][] = [
        // 日落主题 - 橙色到紫色
        [
            new Color(255, 140, 100, 255),  // 橙色
            new Color(255, 100, 150, 255),  // 粉红
            new Color(180, 100, 200, 255),  // 紫色
            new Color(100, 120, 200, 255),  // 蓝紫
        ],
        // 蓝黄主题 - 蓝色到浅黄色（默认）
        [
            new Color(70, 130, 200, 255),   // 天蓝色
            new Color(100, 180, 220, 255),  // 浅蓝色
            new Color(180, 210, 180, 255),  // 淡青绿
            new Color(240, 230, 150, 255),  // 浅黄色
            new Color(255, 245, 180, 255),  // 奶油黄
            new Color(200, 220, 200, 255),  // 淡绿
            new Color(130, 180, 220, 255),  // 回到蓝色
        ],
        // 极光主题 - 紫色到粉色
        [
            new Color(80, 60, 150, 255),    // 深紫
            new Color(150, 80, 180, 255),   // 紫色
            new Color(200, 100, 180, 255),  // 粉紫
            new Color(180, 120, 200, 255),  // 淡紫
        ],
        // 森林主题 - 绿色系
        [
            new Color(40, 80, 60, 255),     // 深绿
            new Color(60, 120, 80, 255),    // 森林绿
            new Color(80, 150, 100, 255),   // 草绿
            new Color(100, 180, 120, 255),  // 浅绿
        ],
        // 糖果主题 - 粉蓝色
        [
            new Color(255, 180, 200, 255),  // 粉色
            new Color(200, 180, 255, 255),  // 淡紫
            new Color(180, 200, 255, 255),  // 淡蓝
            new Color(180, 255, 230, 255),  // 薄荷
        ],
    ];

    /** 当前主题索引 */
    private _currentTheme: BackgroundTheme = BackgroundTheme.OCEAN;

    /** 当前颜色索引 */
    private _currentColorIndex: number = 0;

    /** 粒子节点数组 */
    private _particles: Node[] = [];

    /** 粒子运动方向 */
    private _particleDirections: Vec3[] = [];

    protected onLoad(): void {
        // 自动查找摄像机
        if (!this.mainCamera) {
            this.mainCamera = this.node.scene?.getComponentInChildren(Camera) ?? null;
        }
    }

    protected start(): void {
        // 设置初始背景色
        if (this.mainCamera) {
            const palette = this._colorPalettes[this._currentTheme];
            this.mainCamera.clearColor = palette[0];
        }

        // 启动颜色渐变
        if (this.enableColorTransition) {
            this.startColorTransition();
        }

        // 创建装饰粒子
        if (this.enableParticles) {
            this.createParticles();
        }
    }

    protected update(dt: number): void {
        // 更新粒子位置
        if (this.enableParticles) {
            this.updateParticles(dt);
        }
    }

    /**
     * 设置背景主题
     */
    public setTheme(theme: BackgroundTheme): void {
        this._currentTheme = theme;
        this._currentColorIndex = 0;

        // 重新开始颜色渐变
        if (this.enableColorTransition) {
            tween(this.node).stop();
            this.startColorTransition();
        }
    }

    /**
     * 开始颜色渐变动画
     */
    private startColorTransition(): void {
        if (!this.mainCamera) return;

        const palette = this._colorPalettes[this._currentTheme];
        const singleDuration = this.colorCycleDuration / palette.length;

        const transitionToNext = () => {
            const fromColor = palette[this._currentColorIndex];
            this._currentColorIndex = (this._currentColorIndex + 1) % palette.length;
            const toColor = palette[this._currentColorIndex];

            // 创建颜色插值对象
            const colorObj = { r: fromColor.r, g: fromColor.g, b: fromColor.b };

            tween(colorObj)
                .to(singleDuration, {
                    r: toColor.r,
                    g: toColor.g,
                    b: toColor.b
                }, {
                    onUpdate: () => {
                        if (this.mainCamera) {
                            this.mainCamera.clearColor = new Color(
                                Math.round(colorObj.r),
                                Math.round(colorObj.g),
                                Math.round(colorObj.b),
                                255
                            );
                        }
                    }
                })
                .call(() => {
                    transitionToNext();
                })
                .start();
        };

        transitionToNext();
    }

    /**
     * 创建装饰粒子（简单的浮动球体）
     */
    private createParticles(): void {
        if (!this.particleContainer) {
            // 创建粒子容器
            this.particleContainer = new Node('ParticleContainer');
            this.particleContainer.parent = this.node;
        }

        // 如果没有预制体，创建简单的球体粒子
        for (let i = 0; i < this.particleCount; i++) {
            const particle = this.createSimpleParticle();
            if (particle) {
                // 随机位置
                const x = (Math.random() - 0.5) * 20;
                const y = Math.random() * 30 - 5;
                const z = -10 - Math.random() * 10; // 放在背景层
                particle.setPosition(x, y, z);

                // 随机大小
                const scale = 0.2 + Math.random() * 0.5;
                particle.setScale(scale, scale, scale);

                particle.parent = this.particleContainer;
                this._particles.push(particle);

                // 随机运动方向
                this._particleDirections.push(new Vec3(
                    (Math.random() - 0.5) * 0.3,
                    0.2 + Math.random() * 0.3,  // 主要向上飘动
                    0
                ));
            }
        }
    }

    /**
     * 创建简单的粒子节点
     */
    private createSimpleParticle(): Node | null {
        const particle = new Node('Particle');

        // 尝试添加 MeshRenderer，如果失败则返回空节点
        try {
            const meshRenderer = particle.addComponent(MeshRenderer);
            if (meshRenderer) {
                // 使用内置球体网格
                meshRenderer.mesh = null; // 需要在编辑器中设置
            }
        } catch (e) {
            // 如果组件添加失败，仍返回节点用于标记位置
        }

        return particle;
    }

    /**
     * 更新粒子位置
     */
    private updateParticles(dt: number): void {
        for (let i = 0; i < this._particles.length; i++) {
            const particle = this._particles[i];
            const direction = this._particleDirections[i];

            // 移动粒子
            const pos = particle.position;
            particle.setPosition(
                pos.x + direction.x * this.particleSpeed * dt,
                pos.y + direction.y * this.particleSpeed * dt,
                pos.z
            );

            // 如果超出范围，重置到底部
            if (pos.y > 25) {
                particle.setPosition(
                    (Math.random() - 0.5) * 20,
                    -5,
                    pos.z
                );
            }

            // 轻微的左右摆动
            direction.x += (Math.random() - 0.5) * 0.01;
            direction.x = Math.max(-0.5, Math.min(0.5, direction.x));
        }
    }

    /**
     * 切换到下一个主题
     */
    public nextTheme(): void {
        this._currentTheme = (this._currentTheme + 1) % this._colorPalettes.length;
        this.setTheme(this._currentTheme);
    }

    protected onDestroy(): void {
        // 停止所有动画
        tween(this.node).stop();

        // 清理粒子
        for (const particle of this._particles) {
            particle.destroy();
        }
        this._particles = [];
    }
}
