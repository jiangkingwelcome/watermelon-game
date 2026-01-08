/**
 * 游戏常量配置
 * 合成大西瓜3D - Constants
 */

import { Vec3 } from 'cc';

/** 游戏状态枚举 */
export enum GameState {
    /** 未开始 */
    IDLE = 'idle',
    /** 准备中（可以生成水果） */
    READY = 'ready',
    /** 水果下落中 */
    DROPPING = 'dropping',
    /** 游戏结束 */
    GAME_OVER = 'gameOver',
    /** 暂停 */
    PAUSED = 'paused'
}

/** 游戏配置 */
export const GameConfig = {
    /** 重力加速度 */
    GRAVITY: new Vec3(0, -20, 0),

    /** 水果生成高度 (Y轴) */
    SPAWN_HEIGHT: 90,

    /** 警戒线高度 - 相对于容器底部 */
    WARNING_LINE_HEIGHT: 15,

    /** 游戏容器尺寸 */
    CONTAINER: {
        WIDTH: 40,      // X轴宽度
        HEIGHT: 60,     // Y轴高度
        DEPTH: 6        // Z轴深度
    },

    /** 水果下落后等待时间(秒)，才能生成下一个 */
    DROP_COOLDOWN: 0.5,

    /** 合成延迟时间(秒)，防止多次触发 */
    MERGE_DELAY: 0.05,

    /** 游戏结束检测延迟(秒) */
    GAME_OVER_CHECK_DELAY: 2,

    /** 最大水果数量限制 */
    MAX_FRUIT_COUNT: 50
};

/** 分数配置 */
export const ScoreConfig = {
    /** 各等级水果分数 */
    FRUIT_SCORES: [1, 2, 4, 8, 16, 32, 64, 128, 256, 512],

    /** 合成西瓜额外奖励 */
    WATERMELON_BONUS: 1000,

    /** 本地存储key */
    HIGH_SCORE_KEY: 'watermelon_high_score'
};

/** 难度等级配置 */
export const DifficultyConfig = [
    {
        level: 1,
        name: '新手入门',
        scoreThreshold: 0,
        spawnRange: { min: 0, max: 3 },
        gravity: new Vec3(0, -32, 0),
        scoreMultiplier: 1.0,
        dropCooldown: 0.15,
        jitter: 10.0,            // 大散布：连点 5 次会明显散开
        maxInitialSpin: 8,
        jumpForce: 2.0           // 初始横向推力频率
    },
    {
        level: 2,
        name: '进阶挑战',
        scoreThreshold: 1000,
        spawnRange: { min: 0, max: 5 },
        gravity: new Vec3(0, -38, 0),
        scoreMultiplier: 2.0,
        dropCooldown: 0.25,
        jitter: 18.0,            // 巨量散布
        maxInitialSpin: 15,
        jumpForce: 4.0
    },
    {
        level: 3,
        name: '巅峰对决',
        scoreThreshold: 5000,
        spawnRange: { min: 1, max: 5 },
        gravity: new Vec3(0, -48, 0),
        scoreMultiplier: 4.0,
        dropCooldown: 0.4,
        jitter: 28.0,            // 全场散布
        maxInitialSpin: 25,
        jumpForce: 6.0
    }
];

/** 音频配置 */
export const AudioConfig = {
    /** 背景音乐音量 */
    BGM_VOLUME: 0.5,

    /** 音效音量 */
    SFX_VOLUME: 0.8,

    /** 音频资源路径 */
    PATHS: {
        BGM: 'audio/bgm',
        DROP: 'audio/drop',
        MERGE: 'audio/merge',
        GREAT: 'audio/great',
        CLICK: 'audio/btnClick'
    }
};

/** 物理碰撞分组 */
export const PhysicsGroup = {
    /** 默认组 */
    DEFAULT: 1 << 0,
    /** 水果组 */
    FRUIT: 1 << 1,
    /** 墙壁组 */
    WALL: 1 << 2
};

/** Bundle名称 */
export const BundleNames = {
    GAME: 'bundles/game',
    UI: 'bundles/ui',
    AUDIO: 'bundles/audio',
    FONT: 'bundles/font'
};

/** 水果预制体路径 */
export const FruitPrefabPaths = [
    'fruit0',
    'fruit1',
    'fruit2',
    'fruit3',
    'fruit4',
    'fruit5',
    'fruit6',
    'fruit7',
    'fruit8',
    'fruit9'
];

/** 事件名称 */
export const GameEvents = {
    /** 分数更新 */
    SCORE_UPDATE: 'score_update',
    /** 游戏结束 */
    GAME_OVER: 'game_over',
    /** 水果合成 */
    FRUIT_MERGE: 'fruit_merge',
    /** 生成西瓜 */
    WATERMELON_CREATED: 'watermelon_created',
    /** 游戏重新开始 */
    GAME_RESTART: 'game_restart'
};
