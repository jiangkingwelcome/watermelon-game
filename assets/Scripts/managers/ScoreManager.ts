/**
 * 分数管理器
 * 合成大西瓜3D - ScoreManager
 * 负责分数计算、存储和排行
 */

import { _decorator, Component, sys } from 'cc';
import { ScoreConfig, GameEvents } from '../utils/Constants';
import { getFruitConfig, MAX_FRUIT_LEVEL } from '../game/FruitData';

const { ccclass, property } = _decorator;

@ccclass('ScoreManager')
export class ScoreManager extends Component {

    /** 当前分数 */
    private _score: number = 0;

    /** 最高分 */
    private _highScore: number = 0;

    /** 分数更新回调 */
    private _onScoreUpdate: ((score: number) => void) | null = null;

    /** 分数倍率（随难度等级提升） */
    private _scoreMultiplier: number = 1.0;

    /**
     * 设置分数倍率
     */
    public setScoreMultiplier(multiplier: number): void {
        this._scoreMultiplier = multiplier;
        console.log(`[Score] 难度更新: 分数倍率 x${multiplier}`);
    }

    /** 获取当前分数 */
    public get score(): number {
        return this._score;
    }

    /** 获取最高分 */
    public get highScore(): number {
        return this._highScore;
    }

    /** 是否破纪录 */
    public get isNewRecord(): boolean {
        return this._score > this._highScore;
    }

    /**
     * 初始化分数管理器
     * @param onScoreUpdate 分数更新回调
     */
    public init(onScoreUpdate?: (score: number) => void): void {
        this._onScoreUpdate = onScoreUpdate || null;
        this.loadHighScore();
        this.reset();
    }

    /**
     * 重置分数
     */
    public reset(): void {
        this._score = 0;
        this.notifyScoreUpdate();
    }

    /**
     * 添加合成分数
     * @param fruitLevel 合成后的水果等级
     * @returns 获得的分数
     */
    public addMergeScore(fruitLevel: number): number {
        const config = getFruitConfig(fruitLevel);
        if (!config) {
            return 0;
        }

        let earnedScore = config.score;

        // 如果合成了西瓜，额外奖励
        if (fruitLevel === MAX_FRUIT_LEVEL) {
            earnedScore += ScoreConfig.WATERMELON_BONUS;
        }

        // 应用难度倍率
        earnedScore = Math.floor(earnedScore * this._scoreMultiplier);

        this._score += earnedScore;
        this.notifyScoreUpdate();

        return earnedScore;
    }

    /**
     * 直接添加分数
     * @param points 分数
     */
    public addScore(points: number): void {
        this._score += points;
        this.notifyScoreUpdate();
    }

    /**
     * 通知分数更新
     */
    private notifyScoreUpdate(): void {
        if (this._onScoreUpdate) {
            this._onScoreUpdate(this._score);
        }
    }

    /**
     * 加载最高分
     */
    private loadHighScore(): void {
        const saved = sys.localStorage.getItem(ScoreConfig.HIGH_SCORE_KEY);
        if (saved) {
            this._highScore = parseInt(saved, 10) || 0;
        } else {
            this._highScore = 0;
        }
    }

    /**
     * 保存最高分
     * @returns 是否创造新记录
     */
    public saveHighScore(): boolean {
        if (this._score > this._highScore) {
            this._highScore = this._score;
            sys.localStorage.setItem(ScoreConfig.HIGH_SCORE_KEY, this._highScore.toString());
            return true;
        }
        return false;
    }

    /**
     * 获取格式化的分数字符串
     */
    public getFormattedScore(): string {
        return this._score.toLocaleString();
    }

    /**
     * 获取格式化的最高分字符串
     */
    public getFormattedHighScore(): string {
        return this._highScore.toLocaleString();
    }

    /**
     * 计算某等级水果的分数
     * @param level 水果等级
     */
    public static getFruitScore(level: number): number {
        if (level < 0 || level >= ScoreConfig.FRUIT_SCORES.length) {
            return 0;
        }
        return ScoreConfig.FRUIT_SCORES[level];
    }
}
