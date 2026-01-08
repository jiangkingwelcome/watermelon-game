/**
 * 游戏容器
 * 合成大西瓜3D - GameContainer
 * 管理游戏边界和警戒线
 */

import { _decorator, Component, Node, Vec3, Color, MeshRenderer, Material } from 'cc';
import { GameConfig } from '../utils/Constants';

const { ccclass, property } = _decorator;

@ccclass('GameContainer')
export class GameContainer extends Component {

    @property({ type: Node, tooltip: '地面节点' })
    public floor: Node | null = null;

    @property({ type: Node, tooltip: '左墙节点' })
    public leftWall: Node | null = null;

    @property({ type: Node, tooltip: '右墙节点' })
    public rightWall: Node | null = null;

    @property({ type: Node, tooltip: '后墙节点' })
    public backWall: Node | null = null;

    @property({ type: Node, tooltip: '前墙节点（透明）' })
    public frontWall: Node | null = null;

    @property({ type: Node, tooltip: '警戒线节点' })
    public warningLine: Node | null = null;

    @property({ tooltip: '警戒线高度' })
    public warningLineHeight: number = GameConfig.WARNING_LINE_HEIGHT;

    /** 容器宽度 */
    public get width(): number {
        return GameConfig.CONTAINER.WIDTH;
    }

    /** 容器高度 */
    public get height(): number {
        return GameConfig.CONTAINER.HEIGHT;
    }

    /** 容器深度 */
    public get depth(): number {
        return GameConfig.CONTAINER.DEPTH;
    }

    protected start(): void {
        this.updateWarningLine();
    }

    /**
     * 更新警戒线位置
     */
    public updateWarningLine(): void {
        if (this.warningLine) {
            const pos = this.warningLine.position;
            this.warningLine.setPosition(pos.x, this.warningLineHeight, pos.z);
        }
    }

    /**
     * 检查位置是否在容器内
     * @param position 世界坐标位置
     * @returns 是否在容器内
     */
    public isInsideContainer(position: Vec3): boolean {
        const halfWidth = this.width / 2;
        const halfDepth = this.depth / 2;

        return position.x >= -halfWidth && position.x <= halfWidth &&
            position.y >= 0 && position.y <= this.height &&
            position.z >= -halfDepth && position.z <= halfDepth;
    }

    /**
     * 检查位置是否超过警戒线
     * @param position 世界坐标位置
     * @returns 是否超过警戒线
     */
    public isAboveWarningLine(position: Vec3): boolean {
        return position.y > this.warningLineHeight;
    }

    /**
     * 获取容器中心点
     */
    public getCenter(): Vec3 {
        return new Vec3(0, this.height / 2, 0);
    }

    /**
     * 获取生成点位置
     */
    public getSpawnPosition(): Vec3 {
        return new Vec3(0, GameConfig.SPAWN_HEIGHT, 0);
    }

    /**
     * 限制X坐标在容器范围内
     * @param x X坐标
     * @param margin 边距
     * @returns 限制后的X坐标
     */
    public clampX(x: number, margin: number = 0.5): number {
        const halfWidth = this.width / 2 - margin;
        return Math.max(-halfWidth, Math.min(halfWidth, x));
    }

    /**
     * 限制Z坐标在容器范围内
     * @param z Z坐标
     * @param margin 边距
     * @returns 限制后的Z坐标
     */
    public clampZ(z: number, margin: number = 0.5): number {
        const halfDepth = this.depth / 2 - margin;
        return Math.max(-halfDepth, Math.min(halfDepth, z));
    }

    /**
     * 设置警戒线闪烁（游戏即将结束时）
     * @param enable 是否启用闪烁
     */
    public setWarningLineFlash(enable: boolean): void {
        if (!this.warningLine) {
            return;
        }

        if (enable) {
            // 开始闪烁动画
            this.schedule(this.flashWarningLine, 0.3);
        } else {
            // 停止闪烁
            this.unschedule(this.flashWarningLine);
            // 恢复原色
            this.setWarningLineColor(new Color(255, 0, 0, 128));
        }
    }

    /**
     * 警戒线闪烁效果
     */
    private flashWarningLine(): void {
        if (!this.warningLine) {
            return;
        }

        const meshRenderer = this.warningLine.getComponent(MeshRenderer);
        if (meshRenderer && meshRenderer.material) {
            // 切换颜色
            const currentColor = meshRenderer.material.getProperty('mainColor') as Color;
            if (currentColor && currentColor.a > 100) {
                this.setWarningLineColor(new Color(255, 0, 0, 50));
            } else {
                this.setWarningLineColor(new Color(255, 0, 0, 200));
            }
        }
    }

    /**
     * 设置警戒线颜色
     */
    private setWarningLineColor(color: Color): void {
        if (!this.warningLine) {
            return;
        }

        const meshRenderer = this.warningLine.getComponent(MeshRenderer);
        if (meshRenderer && meshRenderer.material) {
            meshRenderer.material.setProperty('mainColor', color);
        }
    }
}
