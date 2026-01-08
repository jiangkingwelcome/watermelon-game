/**
 * UI管理器
 * 合成大西瓜3D - UIManager
 * 管理所有UI元素的显示和交互
 */

import { _decorator, Component, Node, Label, Button, Sprite, Color, tween, Vec3, UIOpacity, assetManager, SpriteFrame, UITransform } from 'cc';
import { GameManager } from './GameManager';
import { ScoreManager } from './ScoreManager';
import { AudioManager } from './AudioManager';
import { BundleNames } from '../utils/Constants';
import { getFruitConfig } from '../game/FruitData';

const { ccclass, property } = _decorator;

@ccclass('UIManager')
export class UIManager extends Component {

    // ============ 游戏 HUD ============
    @property({ type: Label, tooltip: '当前分数标签' })
    public scoreLabel: Label | null = null;

    @property({ type: Label, tooltip: '最高分标签' })
    public highScoreLabel: Label | null = null;

    @property({ type: Button, tooltip: '暂停按钮' })
    public pauseButton: Button | null = null;

    @property({ type: Node, tooltip: '下一个水果预览节点' })
    public nextFruitPreview: Node | null = null;

    // ============ 暂停面板 ============
    @property({ type: Node, tooltip: '暂停面板' })
    public pausePanel: Node | null = null;

    @property({ type: Button, tooltip: '继续游戏按钮' })
    public resumeButton: Button | null = null;

    @property({ type: Button, tooltip: '暂停界面重新开始按钮' })
    public pauseRestartButton: Button | null = null;

    // ============ 游戏结束面板 ============
    @property({ type: Node, tooltip: '游戏结束面板' })
    public gameOverPanel: Node | null = null;

    @property({ type: Label, tooltip: '最终得分标签' })
    public finalScoreLabel: Label | null = null;

    @property({ type: Label, tooltip: '游戏结束最高分标签' })
    public bestScoreLabel: Label | null = null;

    @property({ type: Button, tooltip: '游戏结束重新开始按钮' })
    public gameOverRestartButton: Button | null = null;

    // ============ 开始面板 ============
    @property({ type: Node, tooltip: '开始面板' })
    public startPanel: Node | null = null;

    @property({ type: Button, tooltip: '开始游戏按钮' })
    public startButton: Button | null = null;

    /** GameManager 引用 */
    private _gameManager: GameManager | null = null;

    /** ScoreManager 引用 */
    private _scoreManager: ScoreManager | null = null;

    protected onLoad(): void {
        // 初始隐藏游戏内面板，显示开始面板(如果存在)
        this.hidePausePanel();
        this.hideGameOverPanel();

        // 确保 StartPanel 在最上层或根据需要显示
        if (this.startPanel) {
            this.startPanel.active = true;
        }
    }

    protected start(): void {
        this._gameManager = GameManager.instance;

        // 获取 ScoreManager
        if (this._gameManager) {
            this._scoreManager = this._gameManager.node.getComponent(ScoreManager);
        }

        // 绑定按钮事件
        this.bindButtonEvents();

        // 初始化分数显示
        this.updateScore(0);
        this.updateHighScore(this._scoreManager?.highScore || 0);

        // 显示开始面板
        this.showStartPanel();
    }

    /**
     * 绑定按钮事件
     */
    private bindButtonEvents(): void {
        console.log('=== 开始绑定按钮事件 ===');

        // 暂停按钮
        if (this.pauseButton) {
            this.pauseButton.node.on(Button.EventType.CLICK, this.onPauseClick, this);
        } else {
            console.warn('pauseButton 未绑定！');
        }

        // 继续游戏按钮
        if (this.resumeButton) {
            this.resumeButton.node.on(Button.EventType.CLICK, this.onResumeClick, this);
        }

        // 暂停界面重新开始按钮
        if (this.pauseRestartButton) {
            this.pauseRestartButton.node.on(Button.EventType.CLICK, this.onRestartClick, this);
        }

        // 游戏结束重新开始按钮
        if (this.gameOverRestartButton) {
            this.gameOverRestartButton.node.on(Button.EventType.CLICK, this.onRestartClick, this);
        }

        // 开始游戏按钮
        if (this.startButton) {
            this.startButton.node.on(Button.EventType.CLICK, this.onStartClick, this);
        }

        console.log('=== 按钮事件绑定完成 ===');
    }

    /**
     * 更新分数显示
     */
    public updateScore(score: number): void {
        if (this.scoreLabel) {
            this.scoreLabel.string = `分数: ${score}`;

            // 分数变化动画
            this.playScoreAnimation(this.scoreLabel.node);
        }
    }

    /**
     * 更新最高分显示
     */
    public updateHighScore(highScore: number): void {
        if (this.highScoreLabel) {
            this.highScoreLabel.string = `最高分: ${highScore}`;
        }
    }

    /**
     * 播放分数变化动画
     */
    private playScoreAnimation(node: Node): void {
        tween(node)
            .to(0.1, { scale: new Vec3(1.2, 1.2, 1) })
            .to(0.1, { scale: new Vec3(1, 1, 1) })
            .start();
    }

    /**
     * 暂停按钮点击 (供编辑器 clickEvents 调用)
     */
    public onPauseButtonClick(): void {
        this.onPauseClick();
    }

    /**
     * 继续游戏按钮点击 (供编辑器 clickEvents 调用)
     */
    public onResumeButtonClick(): void {
        this.onResumeClick();
    }

    /**
     * 重新开始按钮点击 (供编辑器 clickEvents 调用)
     */
    public onRestartButtonClick(): void {
        this.onRestartClick();
    }

    /**
     * 开始按钮点击 (供编辑器 clickEvents 调用)
     */
    public onStartButtonClick(): void {
        this.onStartClick();
    }

    /**
     * 暂停按钮点击
     */
    public onPauseClick(): void {
        console.log('暂停按钮被点击');

        // 播放按钮点击音效
        AudioManager.instance?.playClickSound();

        // 每次点击时重新获取 GameManager 实例，避免初始化顺序问题
        if (!this._gameManager) {
            this._gameManager = GameManager.instance;
        }

        // 先显示暂停面板，再暂停游戏（确保UI更新不被暂停阻塞）
        this.showPausePanel();

        if (this._gameManager) {
            this._gameManager.pauseGame();
        }
    }

    /**
     * 继续游戏按钮点击
     */
    public onResumeClick(): void {
        console.log('继续游戏按钮被点击');

        // 播放按钮点击音效
        AudioManager.instance?.playClickSound();

        // 确保获取 GameManager 实例
        if (!this._gameManager) {
            this._gameManager = GameManager.instance;
        }

        if (this._gameManager) {
            this._gameManager.resumeGame();
        }

        // 无论如何都隐藏暂停面板
        this.hidePausePanel();
    }

    /**
     * 重新开始按钮点击
     */
    public onRestartClick(): void {
        console.log('重新开始按钮被点击');

        // 播放按钮点击音效
        AudioManager.instance?.playClickSound();

        this.hidePausePanel();
        this.hideGameOverPanel();

        if (!this._gameManager) {
            this._gameManager = GameManager.instance;
        }

        if (this._gameManager) {
            this._gameManager.restartGame();
        }
    }

    /**
     * 开始游戏按钮点击
     */
    public onStartClick(): void {
        console.log('开始按钮被点击');

        // 播放按钮点击音效
        AudioManager.instance?.playClickSound();

        if (!this._gameManager) {
            this._gameManager = GameManager.instance;
        }

        if (this._gameManager) {
            this._gameManager.startGame();
        }

        this.hideStartPanel();
    }

    /**
     * 显示开始面板
     */
    public showStartPanel(): void {
        if (this.startPanel) {
            this.startPanel.active = true;
            this.animatePanelIn(this.startPanel);
        }
    }

    /**
     * 隐藏开始面板
     */
    public hideStartPanel(): void {
        if (this.startPanel) {
            this.startPanel.active = false;
        }
    }

    /**
     * 显示暂停面板
     */
    public showPausePanel(): void {
        if (this.pausePanel) {
            this.pausePanel.active = true;
            // 使用直接显示（无动画），因为 director.pause() 会阻止 tween 动画
            this.showPanelImmediately(this.pausePanel);
        } else {
            console.warn('pausePanel 引用为空！请检查场景中是否正确绑定');
        }
    }

    /**
     * 隐藏暂停面板
     */
    public hidePausePanel(): void {
        if (this.pausePanel) {
            this.pausePanel.active = false;
        }
    }

    /**
     * 显示游戏结束面板
     */
    public showGameOverPanel(score: number, highScore: number, isNewRecord: boolean = false): void {
        if (this.gameOverPanel) {
            this.gameOverPanel.active = true;

            // 更新分数显示
            if (this.finalScoreLabel) {
                this.finalScoreLabel.string = `得分: ${score}`;
            }

            if (this.bestScoreLabel) {
                this.bestScoreLabel.string = isNewRecord ?
                    `🎉 新纪录: ${highScore}` :
                    `最高分: ${highScore}`;

                // 新纪录高亮
                if (isNewRecord) {
                    this.bestScoreLabel.color = new Color(255, 215, 0, 255); // 金色
                }
            }

            this.animatePanelIn(this.gameOverPanel);
        }
    }

    /**
     * 隐藏游戏结束面板
     */
    public hideGameOverPanel(): void {
        if (this.gameOverPanel) {
            this.gameOverPanel.active = false;
        }
    }

    /**
     * 面板进入动画（用于非暂停状态的面板）
     */
    private animatePanelIn(panel: Node): void {
        panel.setScale(new Vec3(0.8, 0.8, 1));

        let opacity = panel.getComponent(UIOpacity);
        if (!opacity) {
            opacity = panel.addComponent(UIOpacity);
        }
        opacity.opacity = 0;

        tween(panel)
            .to(0.3, { scale: new Vec3(1, 1, 1) }, { easing: 'backOut' })
            .start();

        tween(opacity)
            .to(0.3, { opacity: 255 })
            .start();
    }

    /**
     * 直接显示面板（无动画，用于暂停面板）
     */
    private showPanelImmediately(panel: Node): void {
        panel.setScale(new Vec3(1, 1, 1));

        let opacity = panel.getComponent(UIOpacity);
        if (opacity) {
            opacity.opacity = 255;
        }
    }

    /**
     * 更新下一个水果预览
     */
    public updateNextFruitPreview(level: number): void {
        const config = getFruitConfig(level);
        if (!config) {
            console.warn(`[UIManager] 找不到等级 ${level} 的水果配置`);
            return;
        }

        // 查找 Sprite 组件
        let sprite: Sprite | null = null;
        if (this.nextFruitPreview) {
            sprite = this.nextFruitPreview.getComponent(Sprite);
            if (!sprite) {
                const child = this.nextFruitPreview.getChildByName('NextFruitSprite');
                if (child) {
                    sprite = child.getComponent(Sprite);
                }
            }
        }

        if (!sprite) {
            return;
        }

        const path = `${config.iconPath}/spriteFrame`;

        // 定义加载逻辑
        const loadAsset = (bundle: any) => {
            bundle.load(path, SpriteFrame, (err: Error | null, spriteFrame: SpriteFrame) => {
                if (err) {
                    console.error(`[UIManager] 加载水果图标失败: ${path}`, err);
                    return;
                }
                if (sprite && sprite.isValid) {
                    sprite.spriteFrame = spriteFrame;
                    // 强制设置固定尺寸，防止大图片撑开界面
                    sprite.sizeMode = Sprite.SizeMode.CUSTOM;
                    const uiTransform = sprite.node.getComponent(UITransform);
                    if (uiTransform) {
                        uiTransform.setContentSize(40, 40);
                    }
                }
            });
        };

        // 获取或加载 Bundle
        const bundleName = 'ui';
        let bundle = assetManager.getBundle(bundleName);

        if (bundle) {
            loadAsset(bundle);
        } else {
            const bundleUrl = BundleNames.UI || 'bundles/ui';
            assetManager.loadBundle(bundleUrl, (err, loadedBundle) => {
                if (err) {
                    console.error(`[UIManager] 加载 Bundle '${bundleUrl}' 失败:`, err);
                    return;
                }
                loadAsset(loadedBundle);
            });
        }
    }
}
