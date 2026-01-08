/**
 * 合成特效
 * 水果合成时播放的粒子和缩放动画效果
 */

import { _decorator, Component, Node, Vec3, tween, Sprite, Color, UITransform, instantiate, MeshRenderer } from 'cc';

const { ccclass, property } = _decorator;

@ccclass('MergeEffect')
export class MergeEffect extends Component {

    @property({ tooltip: '特效持续时间' })
    public duration: number = 0.5;

    @property({ tooltip: '最大缩放倍数' })
    public maxScale: number = 2.0;

    @property({ tooltip: '粒子数量' })
    public particleCount: number = 8;

    /** 特效正在播放 */
    private _isPlaying: boolean = false;

    /**
     * 播放合成特效
     * @param color 特效颜色（可选，默认白色）
     */
    public play(color?: Color): void {
        if (this._isPlaying) return;
        this._isPlaying = true;

        // 创建中心闪光效果
        this.playFlashEffect();

        // 创建扩散粒子效果
        this.playParticleEffect(color);

        // 特效结束后销毁
        this.scheduleOnce(() => {
            this.node.destroy();
        }, this.duration + 0.1);
    }

    /**
     * 中心闪光效果
     */
    private playFlashEffect(): void {
        // 缩放动画
        this.node.setScale(new Vec3(0.1, 0.1, 0.1));

        tween(this.node)
            .to(this.duration * 0.3, { scale: new Vec3(this.maxScale, this.maxScale, this.maxScale) }, { easing: 'quadOut' })
            .to(this.duration * 0.7, { scale: new Vec3(0, 0, 0) }, { easing: 'quadIn' })
            .start();
    }

    /**
     * 扩散粒子效果
     */
    private playParticleEffect(color?: Color): void {
        const effectColor = color || new Color(255, 255, 100, 255);

        for (let i = 0; i < this.particleCount; i++) {
            const angle = (i / this.particleCount) * Math.PI * 2;
            const delay = i * 0.02;

            this.scheduleOnce(() => {
                this.createParticle(angle, effectColor);
            }, delay);
        }
    }

    /**
     * 创建单个粒子
     */
    private createParticle(angle: number, color: Color): void {
        const particle = new Node('Particle');
        this.node.addChild(particle);

        // 设置初始位置
        particle.setPosition(0, 0, 0);
        particle.setScale(new Vec3(0.3, 0.3, 0.3));

        // 计算目标位置
        const distance = 1.5;
        const targetX = Math.cos(angle) * distance;
        const targetY = Math.sin(angle) * distance * 0.5 + 0.3; // 略微向上偏移
        const targetZ = Math.sin(angle) * distance * 0.3;

        // 粒子动画
        tween(particle)
            .to(this.duration * 0.6, {
                position: new Vec3(targetX, targetY, targetZ),
                scale: new Vec3(0.1, 0.1, 0.1)
            }, { easing: 'quadOut' })
            .call(() => {
                particle.destroy();
            })
            .start();
    }

    /**
     * 静态方法：在指定位置创建并播放特效
     */
    public static playAt(position: Vec3, parent: Node, color?: Color): void {
        const effectNode = new Node('MergeEffect');
        parent.addChild(effectNode);
        effectNode.setWorldPosition(position);

        const effect = effectNode.addComponent(MergeEffect);
        effect.play(color);
    }
}
