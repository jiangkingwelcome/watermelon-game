/**
 * 水果数据配置
 * 合成大西瓜3D - FruitData
 */

/** 单个水果的配置信息 */
export interface FruitConfig {
    /** 水果等级 (0-9) */
    level: number;
    /** 水果名称 */
    name: string;
    /** 预制体名称 */
    prefabName: string;
    /** 水果半径 */
    radius: number;
    /** 缩放比例 */
    scale: number;
    /** 合成得分 */
    score: number;
    /** 刚体质量 */
    mass: number;
    /** 图标路径 */
    iconPath: string;
}

/** 所有水果配置数据 */
export const FruitDataList: FruitConfig[] = [
    {
        level: 0,
        name: '葡萄',
        prefabName: 'fruit0',
        radius: 0.05,
        scale: 25.0,
        score: 1,
        mass: 1,
        iconPath: 'image/icon_fruit_0'
    },
    {
        level: 1,
        name: '樱桃',
        prefabName: 'fruit1',
        radius: 0.05,
        scale: 32.0,
        score: 2,
        mass: 2,
        iconPath: 'image/icon_fruit_1'
    },
    {
        level: 2,
        name: '橘子',
        prefabName: 'fruit2',
        radius: 0.05,
        scale: 40.0,
        score: 4,
        mass: 3,
        iconPath: 'image/icon_fruit_2'
    },
    {
        level: 3,
        name: '柠檬',
        prefabName: 'fruit3',
        radius: 0.05,
        scale: 48.0,
        score: 8,
        mass: 4,
        iconPath: 'image/icon_fruit_3'
    },
    {
        level: 4,
        name: '猕猴桃',
        prefabName: 'fruit4',
        radius: 0.05,
        scale: 58.0,
        score: 16,
        mass: 5,
        iconPath: 'image/icon_fruit_4'
    },
    {
        level: 5,
        name: '西红柿',
        prefabName: 'fruit5',
        radius: 0.05,
        scale: 70.0,
        score: 32,
        mass: 6,
        iconPath: 'image/icon_fruit_5'
    },
    {
        level: 6,
        name: '桃子',
        prefabName: 'fruit6',
        radius: 0.05,
        scale: 84.0,
        score: 64,
        mass: 7,
        iconPath: 'image/icon_fruit_6'
    },
    {
        level: 7,
        name: '菠萝',
        prefabName: 'fruit7',
        radius: 0.05,
        scale: 100.0,
        score: 128,
        mass: 8,
        iconPath: 'image/icon_fruit_7'
    },
    {
        level: 8,
        name: '椰子',
        prefabName: 'fruit8',
        radius: 0.05,
        scale: 120.0,
        score: 256,
        mass: 9,
        iconPath: 'image/icon_fruit_8'
    },
    {
        level: 9,
        name: '西瓜',
        prefabName: 'fruit9',
        radius: 0.05,
        scale: 150.0,
        score: 512,
        mass: 10,
        iconPath: 'image/icon_fruit_9'
    }
];

/** 最大水果等级 (西瓜) */
export const MAX_FRUIT_LEVEL = 9;

/** 初始可生成的最大水果等级 (只能随机生成前5种小水果) */
export const SPAWN_MAX_LEVEL = 4;

/**
 * 根据等级获取水果配置
 * @param level 水果等级 (0-9)
 * @returns 水果配置信息
 */
export function getFruitConfig(level: number): FruitConfig | null {
    if (level < 0 || level > MAX_FRUIT_LEVEL) {
        return null;
    }
    return FruitDataList[level];
}

/**
 * 获取合成后的水果等级
 * @param currentLevel 当前水果等级
 * @returns 合成后的水果等级，如果已经是西瓜则返回-1
 */
export function getNextFruitLevel(currentLevel: number): number {
    if (currentLevel >= MAX_FRUIT_LEVEL) {
        return -1; // 西瓜无法再合成
    }
    return currentLevel + 1;
}

/**
 * 获取随机初始水果等级
 * @param min 最小等级
 * @param max 最大等级
 * @returns 随机水果等级
 */
export function getRandomSpawnLevel(min: number = 0, max: number = SPAWN_MAX_LEVEL): number {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}
