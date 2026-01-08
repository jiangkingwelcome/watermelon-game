/**
 * 水果组件
 * 合成大西瓜3D - Fruit
 * 附加到每个水果预制体上，管理水果的状态和合成逻辑
 */

import { _decorator, Component, Node, RigidBody, Collider, ICollisionEvent, Vec3 } from 'cc';
import { FruitConfig, getFruitConfig, getNextFruitLevel, MAX_FRUIT_LEVEL } from './FruitData';
import { GameConfig } from '../utils/Constants';

const { ccclass, property } = _decorator;

@ccclass('Fruit')
export class Fruit extends Component {

    /** 水果等级 */
    private _level: number = 0;

    /** 水果配置 */
    private _config: FruitConfig | null = null;

    /** 刚体组件 */
    private _rigidBody: RigidBody | null = null;

    /** 碰撞器组件 */
    private _collider: Collider | null = null;

    /** 是否已经在合成中（防止重复触发） */
    private _isMerging: boolean = false;

    /** 是否已落地 */
    private _hasLanded: boolean = false;

    /** 合成回调函数 */
    private _onMergeCallback: ((fruit1: Fruit, fruit2: Fruit) => void) | null = null;

    /** 获取水果等级 */
    public get level(): number {
        return this._level;
    }

    /** 获取水果配置 */
    public get config(): FruitConfig | null {
        return this._config;
    }

    /** 是否正在合成 */
    public get isMerging(): boolean {
        return this._isMerging;
    }

    /** 是否已落地 */
    public get hasLanded(): boolean {
        return this._hasLanded;
    }

    /** 是否是西瓜（最大等级） */
    public get isWatermelon(): boolean {
        return this._level === MAX_FRUIT_LEVEL;
    }

    /**
     * 初始化水果
     * @param level 水果等级
     * @param onMergeCallback 合成回调
     */
    public init(level: number, onMergeCallback: (fruit1: Fruit, fruit2: Fruit) => void): void {
        this._level = level;
        this._config = getFruitConfig(level);
        this._onMergeCallback = onMergeCallback;
        this._isMerging = false;
        this._hasLanded = false;

        // 获取组件
        this._rigidBody = this.node.getComponent(RigidBody);
        this._collider = this.node.getComponent(Collider);

        // 设置刚体质量
        if (this._rigidBody && this._config) {
            this._rigidBody.mass = this._config.mass;
        }

        // 注册碰撞事件
        if (this._collider) {
            this._collider.on('onCollisionEnter', this.onCollisionEnter, this);
        }
    }

    /**
     * 碰撞开始回调
     */
    private onCollisionEnter(event: ICollisionEvent): void {
        // 如果正在合成中，忽略
        if (this._isMerging) {
            return;
        }

        const otherCollider = event.otherCollider;
        const otherNode = otherCollider.node;

        // 检查是否碰撞到地面或墙壁（用于判断落地）
        if (otherNode.name.includes('Wall') || otherNode.name.includes('Floor')) {
            this._hasLanded = true;
            return;
        }

        // 检查是否碰撞到其他水果
        const otherFruit = otherNode.getComponent(Fruit);
        if (!otherFruit) {
            return;
        }

        // 标记落地
        this._hasLanded = true;

        console.log(`[Fruit] 碰撞检测: 我的等级=${this._level}, 对方等级=${otherFruit.level}, 我在合成=${this._isMerging}, 对方在合成=${otherFruit.isMerging}`);

        // 检查是否是相同等级的水果
        if (otherFruit.level === this._level && !otherFruit.isMerging) {
            // 只让一方触发合成（通过比较节点ID）
            if (this.node.uuid < otherNode.uuid) {
                console.log(`[Fruit] 触发合成! 等级=${this._level}`);
                this.triggerMerge(otherFruit);
            }
        }
    }

    /**
     * 触发合成
     */
    private triggerMerge(otherFruit: Fruit): void {
        console.log(`[Fruit] triggerMerge 开始, isWatermelon=${this.isWatermelon}`);

        // 如果已经是西瓜，不能再合成
        if (this.isWatermelon) {
            console.log('[Fruit] 是西瓜，无法合成');
            return;
        }

        // 再次检查是否已在合成中
        if (this._isMerging || otherFruit._isMerging) {
            console.log('[Fruit] 已在合成中，跳过');
            return;
        }

        // 标记两个水果都在合成中
        this._isMerging = true;
        otherFruit._isMerging = true;

        console.log(`[Fruit] 已标记合成中, callback存在=${!!this._onMergeCallback}`);

        // 调用合成回调
        if (this._onMergeCallback) {
            // 延迟一帧执行，确保物理稳定
            this.scheduleOnce(() => {
                console.log('[Fruit] 延迟回调执行');
                // 在回调前再次检查节点有效性
                if (this.node && this.node.isValid &&
                    otherFruit.node && otherFruit.node.isValid &&
                    this._onMergeCallback) {
                    console.log('[Fruit] 调用 _onMergeCallback');
                    this._onMergeCallback(this, otherFruit);
                } else {
                    console.log('[Fruit] 节点已无效，跳过回调');
                }
            }, GameConfig.MERGE_DELAY);
        } else {
            console.log('[Fruit] _onMergeCallback 为 null!');
        }
    }

    /**
     * 获取当前位置
     */
    public getPosition(): Vec3 {
        return this.node.worldPosition.clone();
    }

    /**
     * 检查是否超过警戒线
     */
    public isAboveWarningLine(): boolean {
        return this.node.worldPosition.y > GameConfig.WARNING_LINE_HEIGHT;
    }

    /**
     * 检查水果是否静止
     */
    public isStationary(): boolean {
        if (!this._rigidBody) {
            return true;
        }

        const velocity = new Vec3();
        this._rigidBody.getLinearVelocity(velocity);
        const speed = velocity.length();

        // 速度小于阈值视为静止
        return speed < 0.1;
    }

    /**
     * 销毁前清理
     */
    protected onDestroy(): void {
        // 移除碰撞事件
        if (this._collider) {
            this._collider.off('onCollisionEnter', this.onCollisionEnter, this);
        }

        this._onMergeCallback = null;
    }
}
