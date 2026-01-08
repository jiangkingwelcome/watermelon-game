/**
 * 游戏管理器
 * 合成大西瓜3D - GameManager
 * 游戏主控制器，管理游戏状态、水果合成、输入处理
 */

import { _decorator, Component, Node, Vec3, Camera, EventTouch, input, Input, geometry, PhysicsSystem, director, Prefab, view, UITransform, Color } from 'cc';
import { GameState, GameConfig, GameEvents, DifficultyConfig } from '../utils/Constants';
import { Fruit } from '../game/Fruit';
import { FruitSpawner } from '../game/FruitSpawner';
import { GameContainer } from '../game/GameContainer';
import { ScoreManager } from './ScoreManager';
import { AudioManager } from './AudioManager';
import { UIManager } from './UIManager';
import { getNextFruitLevel, MAX_FRUIT_LEVEL, FruitDataList, getFruitConfig } from '../game/FruitData';
import { MergeEffect } from '../effects/MergeEffect';

const { ccclass, property } = _decorator;

@ccclass('GameManager')
export class GameManager extends Component {

    @property({ type: Camera, tooltip: '主摄像机' })
    public mainCamera: Camera | null = null;

    @property({ type: Node, tooltip: '水果生成器节点' })
    public spawnerNode: Node | null = null;

    @property({ type: Node, tooltip: '游戏容器节点' })
    public containerNode: Node | null = null;

    @property({ type: Node, tooltip: '特效预制体' })
    public mergeEffectPrefab: Prefab | null = null;

    @property({ type: Node, tooltip: '指示器节点（显示水果将要掉落的位置）' })
    public dropIndicator: Node | null = null;

    /** 水果生成器 */
    private _spawner: FruitSpawner | null = null;

    /** 游戏容器 */
    private _container: GameContainer | null = null;

    /** 分数管理器 */
    private _scoreManager: ScoreManager | null = null;

    /** 音效管理器 */
    private _audioManager: AudioManager | null = null;

    /** UI管理器 */
    private _uiManager: UIManager | null = null;

    /** 获取 UI管理器 */
    public get uiManager(): UIManager | null {
        return this._uiManager;
    }

    /** 当前游戏状态 */
    private _gameState: GameState = GameState.IDLE;

    /** 射线 */
    private _ray: geometry.Ray = new geometry.Ray();

    /** 游戏结束检测计时器 */
    private _gameOverCheckTimer: number = 0;

    /** 合成次数统计 */
    private _mergeCount: number = 0;

    /** 当前难度等级索引 */
    private _currentDifficultyIdx: number = 0;

    /** 单例实例 */
    private static _instance: GameManager | null = null;

    /** 获取单例 */
    public static get instance(): GameManager | null {
        return GameManager._instance;
    }

    /** 获取当前游戏状态 */
    public get gameState(): GameState {
        return this._gameState;
    }

    /** 获取分数 */
    public get score(): number {
        return this._scoreManager?.score || 0;
    }

    /** 获取最高分 */
    public get highScore(): number {
        return this._scoreManager?.highScore || 0;
    }

    protected onLoad(): void {
        GameManager._instance = this;

        // ========== 启用物理系统 ==========
        console.log('=== 物理系统初始化 ===');
        console.log('物理系统启用前状态:', PhysicsSystem.instance.enable);

        // 启用物理系统
        PhysicsSystem.instance.enable = true;

        // 设置重力
        PhysicsSystem.instance.gravity = GameConfig.GRAVITY;

        console.log('物理系统已启用');
        console.log('重力设置:', PhysicsSystem.instance.gravity.toString());
        console.log('====================');
        // =================================
    }

    protected async start(): Promise<void> {
        await this.initGame();
    }

    protected onDestroy(): void {
        this.removeInputListeners();
        if (GameManager._instance === this) {
            GameManager._instance = null;
        }
    }

    /**
     * 初始化游戏
     */
    private async initGame(): Promise<void> {
        console.log('开始初始化游戏...');

        // 获取组件
        if (this.spawnerNode) {
            this._spawner = this.spawnerNode.getComponent(FruitSpawner);
            if (!this._spawner) {
                this._spawner = this.spawnerNode.addComponent(FruitSpawner);
            }
        }

        if (this.containerNode) {
            this._container = this.containerNode.getComponent(GameContainer);
        }

        // 获取或创建管理器
        this._scoreManager = this.node.getComponent(ScoreManager);
        if (!this._scoreManager) {
            this._scoreManager = this.node.addComponent(ScoreManager);
        }

        this._audioManager = this.node.getComponent(AudioManager);
        if (!this._audioManager) {
            this._audioManager = this.node.addComponent(AudioManager);
        }

        // 获取 UIManager（在 Canvas 节点上）
        const canvas = director.getScene()?.getChildByName('Canvas');
        if (canvas) {
            this._uiManager = canvas.getComponent(UIManager);
            console.log('UIManager 已获取:', this._uiManager ? '成功' : '失败');
        } else {
            console.warn('未找到 Canvas 节点，无法获取 UIManager');
        }

        // 初始化各个管理器
        this._scoreManager.init((score) => this.onScoreUpdate(score));
        await this._audioManager.init();

        if (this._spawner) {
            await this._spawner.init(
                (fruit1, fruit2) => this.onFruitMerge(fruit1, fruit2),
                (level) => this._uiManager?.updateNextFruitPreview(level)
            );
        }

        // 添加输入监听
        this.addInputListeners();

        console.log('游戏初始化完成');
    }

    private addInputListeners(): void {
        input.on(Input.EventType.TOUCH_START, this.onTouchStart, this);
        input.on(Input.EventType.TOUCH_MOVE, this.onTouchMove, this);
        input.on(Input.EventType.TOUCH_END, this.onTouchEnd, this);
    }

    private removeInputListeners(): void {
        input.off(Input.EventType.TOUCH_START, this.onTouchStart, this);
        input.off(Input.EventType.TOUCH_MOVE, this.onTouchMove, this);
        input.off(Input.EventType.TOUCH_END, this.onTouchEnd, this);
    }

    /**
     * 触摸开始
     */
    private onTouchStart(event: EventTouch): void {
        // 检查是否点击在UI区域（屏幕上方20%区域视为UI区域）
        if (this.isTouchOnUI(event)) {
            return;
        }

        if (this._gameState !== GameState.READY) {
            return;
        }

        this.updateDropIndicator(event);
    }

    /**
     * 触摸移动
     */
    private onTouchMove(event: EventTouch): void {
        if (this.isTouchOnUI(event)) {
            return;
        }

        if (this._gameState !== GameState.READY) {
            return;
        }

        this.updateDropIndicator(event);
    }

    /**
     * 检测触摸是否在UI区域
     */
    private isTouchOnUI(event: EventTouch): boolean {
        const touch = event.touch;
        if (!touch) return false;

        const screenSize = view.getVisibleSize();
        const touchY = touch.getLocationY();

        // 屏幕上方15%区域视为UI区域（分数和暂停按钮区域）
        const uiAreaHeight = screenSize.height * 0.15;
        if (touchY > screenSize.height - uiAreaHeight) {
            return true;
        }

        return false;
    }

    /**
     * 触摸结束 - 生成水果
     */
    private onTouchEnd(event: EventTouch): void {
        console.log('🔴🔴🔴 onTouchEnd 被调用了！');

        // 检查是否点击在UI区域
        if (this.isTouchOnUI(event)) {
            console.log('点击在UI区域，忽略');
            return;
        }

        console.log('触摸结束，当前状态:', this._gameState, '可生成:', this._spawner?.canSpawn);

        if (this._gameState !== GameState.READY) {
            console.log('游戏状态不是READY，无法生成水果');
            return;
        }

        if (!this._spawner?.canSpawn) {
            console.log('Spawner无法生成水果');
            return;
        }

        // 获取触摸位置对应的世界坐标
        const worldPos = this.screenToWorldPosition(event);
        console.log('计算的世界坐标:', worldPos);
        if (!worldPos) {
            console.log('无法计算世界坐标');
            return;
        }

        // 生成水果
        const fruitNode = this._spawner.spawnFruit(worldPos.x, worldPos.z);
        console.log('生成的水果节点:', fruitNode);
        if (fruitNode) {
            this._audioManager?.playDropSound();
            this._gameState = GameState.DROPPING;

            // 隐藏指示器
            if (this.dropIndicator) {
                this.dropIndicator.active = false;
            }

            // 延迟后恢复READY状态
            let cooldown = GameConfig.DROP_COOLDOWN;
            if (DifficultyConfig[this._currentDifficultyIdx]) {
                cooldown = DifficultyConfig[this._currentDifficultyIdx].dropCooldown;
            }

            this.scheduleOnce(() => {
                if (this._gameState === GameState.DROPPING) {
                    this._gameState = GameState.READY;
                }
            }, cooldown);
        }
    }

    /**
     * 更新掉落指示器位置
     */
    /**
     * 更新掉落指示器位置
     */
    private updateDropIndicator(event: EventTouch): void {
        if (!this.dropIndicator) {
            return;
        }

        const worldPos = this.screenToWorldPosition(event);
        if (worldPos && this._spawner) {
            this.dropIndicator.active = true;
            this.dropIndicator.setWorldPosition(worldPos.x, GameConfig.SPAWN_HEIGHT, worldPos.z);

            // 让指示器粗细与当前水果匹配
            const config = getFruitConfig(this._spawner.currentLevel);
            if (config) {
                const indicatorScale = config.scale * 0.05;
                this.dropIndicator.setScale(new Vec3(indicatorScale, 1, indicatorScale));
            }
        }
    }

    /**
     * 屏幕坐标转世界坐标 (简化版 - 直接映射X轴)
     */
    private screenToWorldPosition(event: EventTouch): Vec3 | null {
        if (!this.mainCamera) {
            console.warn('[输入映射] 摄像机未找到');
            return null;
        }

        const touch = event.touch;
        if (!touch) return null;

        const touchX = touch.getLocationX();
        const touchY = touch.getLocationY();

        // 使用摄像机的射线投射
        this.mainCamera.screenPointToRay(touchX, touchY, this._ray);

        const origin = this._ray.o;
        const direction = this._ray.d;

        if (Math.abs(direction.y) < 0.0001) {
            console.warn('[输入映射] 射线与平面平行');
            return null;
        }

        // 计算射线与容器底部（Y=0附近）的交点，获取目标Z坐标
        // 这样水果会从高处掉落，经过点击位置
        const targetY = -10; // 容器底部附近
        const t_bottom = (targetY - origin.y) / direction.y;

        if (t_bottom < 0) {
            console.warn('[输入映射] 交点在摄像机后方');
            return null;
        }

        const targetX = origin.x + t_bottom * direction.x;
        const targetZ = origin.z + t_bottom * direction.z;

        // 限制X在容器范围内
        const limitX = GameConfig.CONTAINER.WIDTH / 2 - 2.0;
        const clampedX = Math.max(-limitX, Math.min(limitX, targetX));

        // 限制Z在容器深度范围内
        const limitZ = GameConfig.CONTAINER.DEPTH / 2 - 1.0;
        const clampedZ = Math.max(-limitZ, Math.min(limitZ, targetZ));

        // 🔍 调试日志
        console.log(`[输入映射] 屏幕(${touchX.toFixed(0)},${touchY.toFixed(0)}) -> 目标X=${targetX.toFixed(2)},Z=${targetZ.toFixed(2)} -> 限制后X=${clampedX.toFixed(2)},Z=${clampedZ.toFixed(2)}`);

        // 返回：X和Z使用计算出的目标位置，Y固定在SPAWN_HEIGHT
        // 这样水果会从高处垂直掉落到点击位置
        return new Vec3(clampedX, GameConfig.SPAWN_HEIGHT, clampedZ);
    }

    /**
     * 水果合成回调
     */
    private onFruitMerge(fruit1: Fruit, fruit2: Fruit): void {
        // 安全检查：确保水果和节点都有效
        if (!fruit1 || !fruit2) {
            return;
        }

        // 检查节点是否已被销毁
        if (!fruit1.node || !fruit1.node.isValid || !fruit2.node || !fruit2.node.isValid) {
            console.warn('水果节点已被销毁，跳过合成');
            return;
        }

        const currentLevel = fruit1.level;
        const nextLevel = getNextFruitLevel(currentLevel);

        // 计算合成位置（两个水果的中点）
        const pos1 = fruit1.getPosition();
        const pos2 = fruit2.getPosition();
        const mergePosition = new Vec3(
            (pos1.x + pos2.x) / 2,
            (pos1.y + pos2.y) / 2,
            (pos1.z + pos2.z) / 2
        );

        // 安全销毁两个水果（再次检查有效性）
        if (fruit1.node && fruit1.node.isValid) {
            fruit1.node.destroy();
        }
        if (fruit2.node && fruit2.node.isValid && fruit2.node !== fruit1.node) {
            fruit2.node.destroy();
        }

        // 播放合成音效
        this._audioManager?.playMergeSound();

        // 播放合成特效（如果有）
        this.playMergeEffect(mergePosition, nextLevel);

        // 如果不是西瓜，生成新水果
        if (nextLevel >= 0 && nextLevel <= MAX_FRUIT_LEVEL) {
            const newFruit = this._spawner?.spawnMergedFruit(nextLevel, mergePosition);

            // 添加分数
            const earnedScore = this._scoreManager?.addMergeScore(nextLevel) || 0;

            // 如果合成了西瓜
            if (nextLevel === MAX_FRUIT_LEVEL) {
                this._audioManager?.playGreatSound();
                console.log('恭喜合成西瓜！');
            }

            this._mergeCount++;
        }

        // 检查游戏是否结束
        this.scheduleGameOverCheck();
    }

    /**
     * 播放合成特效
     */
    private playMergeEffect(position: Vec3, fruitLevel?: number): void {
        // 预定义水果颜色（根据等级）
        const fruitColors = [
            new Color(128, 0, 128, 255),   // 0: 葡萄 - 紫色
            new Color(220, 20, 60, 255),   // 1: 樱桃 - 深红色
            new Color(255, 165, 0, 255),   // 2: 橙子 - 橙色
            new Color(255, 255, 0, 255),   // 3: 柠檬 - 黄色
            new Color(124, 252, 0, 255),   // 4: 猕猴桃 - 黄绿色
            new Color(255, 99, 71, 255),   // 5: 番茄 - 番茄红
            new Color(255, 218, 185, 255), // 6: 桃子 - 桃色
            new Color(255, 215, 0, 255),   // 7: 菠萝 - 金色
            new Color(139, 69, 19, 255),   // 8: 椰子 - 棕色
            new Color(0, 255, 127, 255),   // 9: 西瓜 - 绿色
        ];

        let effectColor: Color | undefined;
        if (fruitLevel !== undefined && fruitLevel >= 0 && fruitLevel < fruitColors.length) {
            effectColor = fruitColors[fruitLevel];
        }

        // 播放特效
        MergeEffect.playAt(position, this.node, effectColor);
    }

    /**
     * 分数更新回调
     */
    private onScoreUpdate(score: number): void {
        console.log(`当前分数: ${score}`);
        // 更新UI显示
        this._uiManager?.updateScore(score);
        this._uiManager?.updateHighScore(this.highScore);

        // 检查并更新难度等级
        this.updateDifficultyLevel(score);
    }

    /**
     * 更新难度等级
     */
    private updateDifficultyLevel(score: number): void {
        let newIdx = 0;
        for (let i = DifficultyConfig.length - 1; i >= 0; i--) {
            if (score >= DifficultyConfig[i].scoreThreshold) {
                newIdx = i;
                break;
            }
        }

        if (newIdx !== this._currentDifficultyIdx) {
            this._currentDifficultyIdx = newIdx;
            const config = DifficultyConfig[newIdx];

            console.log(`🚀 难度提升! 进入阶段: ${config.name}`);

            // ⚡ 更新物理重力
            PhysicsSystem.instance.gravity = config.gravity;

            // 🍎 更新生成器范围
            this._spawner?.setSpawnRange(config.spawnRange.min, config.spawnRange.max);

            // 🌀 更新混沌参数
            this._spawner?.setChaosParams(config.jitter, config.maxInitialSpin);

            // 💰 更新分数倍率
            this._scoreManager?.setScoreMultiplier(config.scoreMultiplier);
        }
    }

    /**
     * 安排游戏结束检测
     */
    private scheduleGameOverCheck(): void {
        this.unschedule(this.checkGameOver);
        this.scheduleOnce(this.checkGameOver, GameConfig.GAME_OVER_CHECK_DELAY);
    }

    /**
     * 检查游戏是否结束
     */
    private checkGameOver(): void {
        if (this._gameState === GameState.GAME_OVER) {
            return;
        }

        if (!this._spawner) {
            return;
        }

        const fruits = this._spawner.getAllFruits();

        for (const fruit of fruits) {
            // 检查水果是否静止且超过警戒线
            if (fruit.hasLanded && fruit.isStationary() && fruit.isAboveWarningLine()) {
                this.gameOver();
                return;
            }
        }

        // 检查水果数量是否超限
        if (fruits.length >= GameConfig.MAX_FRUIT_COUNT) {
            console.log('水果数量超限，游戏结束');
            this.gameOver();
        }
    }

    /**
     * 开始游戏
     */
    public startGame(): void {
        console.log('游戏开始！');

        this._gameState = GameState.READY;
        this._mergeCount = 0;
        this._currentDifficultyIdx = -1; // 强制触发一次难度初始化
        this.updateDifficultyLevel(0);

        this._scoreManager?.reset();
        this._spawner?.reset();
        this._audioManager?.playBGM();

        // 显示指示器
        if (this.dropIndicator) {
            this.dropIndicator.active = false;
        }
    }

    /**
     * 暂停游戏
     */
    public pauseGame(): void {
        console.log('=== GameManager.pauseGame() 被调用 ===');
        console.log('当前游戏状态:', this._gameState);

        if (this._gameState === GameState.GAME_OVER) {
            console.log('游戏已结束，跳过暂停');
            return;
        }

        this._gameState = GameState.PAUSED;
        console.log('设置游戏状态为 PAUSED');

        // 暂停游戏引擎
        director.pause();
        console.log('director.pause() 已调用');

        // 暂停物理系统
        PhysicsSystem.instance.enable = false;
        console.log('物理系统已禁用');

        this._audioManager?.pauseBGM();
        console.log('=== 暂停完成 ===');
    }

    /**
     * 恢复游戏
     */
    public resumeGame(): void {
        console.log('=== GameManager.resumeGame() 被调用 ===');

        if (this._gameState !== GameState.PAUSED) {
            console.log('游戏不在暂停状态，跳过恢复');
            return;
        }

        this._gameState = GameState.READY;
        console.log('设置游戏状态为 READY');

        // 恢复游戏引擎
        director.resume();
        console.log('director.resume() 已调用');

        // 恢复物理系统
        PhysicsSystem.instance.enable = true;
        console.log('物理系统已启用');

        this._audioManager?.resumeBGM();
        console.log('=== 恢复完成 ===');
    }

    /**
     * 游戏结束
     */
    public gameOver(): void {
        console.log('游戏结束！');

        this._gameState = GameState.GAME_OVER;

        // 保存最高分
        const isNewRecord = this._scoreManager?.saveHighScore() || false;

        // 停止背景音乐
        this._audioManager?.stopBGM();

        // 警戒线闪烁
        this._container?.setWarningLineFlash(true);

        // 显示游戏结束UI
        this._uiManager?.showGameOverPanel(this.score, this.highScore, isNewRecord);

        console.log(`最终得分: ${this.score}, 最高分: ${this.highScore}`);
        console.log(`合成次数: ${this._mergeCount}`);
    }

    /**
     * 重新开始游戏
     */
    public restartGame(): void {
        console.log('=== 重新开始游戏 ===');

        // 先恢复引擎（如果之前是暂停状态）
        director.resume();
        console.log('director.resume() 已调用');

        // 恢复物理系统
        PhysicsSystem.instance.enable = true;
        console.log('物理系统已启用');

        // 停止警戒线闪烁
        this._container?.setWarningLineFlash(false);

        // 清除所有水果
        this._spawner?.clearAllFruits();

        // 重新开始
        this.startGame();
        console.log('=== 游戏重新开始完成 ===');
    }





    /**
     * 返回主页
     */
    public goToHome(): void {
        console.log('返回主页');

        this._gameState = GameState.IDLE;

        // 清理游戏场景
        this._spawner?.clearAllFruits();

        // 隐藏其他面板
        this._uiManager?.hideGameOverPanel();
        this._uiManager?.hidePausePanel();

        // 显示开始面板
        this._uiManager?.showStartPanel();
    }
}
