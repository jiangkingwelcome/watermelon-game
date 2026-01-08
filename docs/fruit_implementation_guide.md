# 🍉 水果系统实现指南

本文档详细说明了如何从两个FBX文件产生10种不同水果的完整实现过程。

---

## 📋 实现步骤总览

```
┌─────────────────────────────────────────────────────────────────┐
│  Step 1: 3D建模师创建包含10个水果模型的FBX文件                   │
│     ↓                                                            │
│  Step 2: 导入Cocos Creator，自动解析出独立的Mesh和材质           │
│     ↓                                                            │
│  Step 3: 为每种水果创建独立的Prefab预制体                        │
│     ↓                                                            │
│  Step 4: 编写FruitData.ts配置每种水果的属性                      │
│     ↓                                                            │
│  Step 5: FruitSpawner动态加载预制体并实例化水果                  │
│     ↓                                                            │
│  Step 6: Fruit脚本处理碰撞检测和合成逻辑                         │
│     ↓                                                            │
│  Step 7: GameManager协调整个游戏流程                             │
└─────────────────────────────────────────────────────────────────┘
```

---

## Step 1: 准备3D模型资源

### 1.1 FBX文件结构

美术设计师使用3D建模软件(如Blender、Maya、3ds Max)创建一个包含多个子模型的FBX文件：

```
fruit.fbx (1.5MB)
├── fruit_0 (葡萄模型)
├── fruit_1 (樱桃模型)
├── fruit_2 (橙子模型)
├── fruit_3 (柠檬模型)
├── fruit_4 (猕猴桃模型)
├── fruit_5 (番茄模型)
├── fruit_6 (桃子模型)
├── fruit_7 (菠萝模型)
├── fruit_8 (椰子模型)
└── fruit_9 (西瓜模型)
```

每个子模型包含：
- **Mesh（网格）**: 3D几何形状
- **Texture（贴图）**: 表面颜色/纹理
- **Material（材质）**: 渲染属性

### 1.2 在Blender中的操作示例

```python
# Blender中创建多个独立对象，命名为 fruit_0, fruit_1, ... fruit_9
# 每个对象使用独立的材质和贴图
# 导出时选择"FBX"格式，勾选"Include -> Selected Objects"
```

---

## Step 2: 导入Cocos Creator

### 2.1 导入FBX文件

1. 将 `fruit.fbx` 拖入 `assets/res/` 目录
2. Cocos Creator 自动解析FBX，生成 `.meta` 文件

### 2.2 自动生成的子资源

查看 `fruit.fbx.meta` 可以看到解析出的资源：

```json
{
  "subMetas": {
    "0bed8": {
      "name": "fruit_0.mesh",       // 葡萄网格
      "uuid": "cf6d5b21-40cc-4a76-9145-b9ca7d8b3600@0bed8"
    },
    "c01cf": {
      "name": "fruit_1.mesh",       // 樱桃网格
      "uuid": "cf6d5b21-40cc-4a76-9145-b9ca7d8b3600@c01cf"
    },
    // ... 其他8个mesh
  }
}
```

每个UUID对应一个独立的子资源，可以被单独引用。

---

## Step 3: 创建预制体(Prefab)

### 3.1 预制体结构

为每种水果创建独立的预制体文件：

```
assets/bundles/game/
├── fruit0.prefab   → 引用 fruit_0.mesh
├── fruit1.prefab   → 引用 fruit_1.mesh
├── fruit2.prefab   → 引用 fruit_2.mesh
...
└── fruit9.prefab   → 引用 fruit_9.mesh
```

### 3.2 预制体内容 (fruit0.prefab 示例)

```json
[
  {
    "__type__": "cc.Prefab",
    "_name": "fruit0"
  },
  {
    "__type__": "cc.Node",
    "_name": "fruit0",
    "_components": [
      { "__id__": 7 },   // RigidBody 刚体组件
      { "__id__": 9 },   // SphereCollider 碰撞器
      { "__id__": 11 }   // Fruit 脚本组件
    ],
    "_children": [
      { "__id__": 2 }    // 子节点：inner0 (包含MeshRenderer)
    ]
  },
  {
    "__type__": "cc.Node",
    "_name": "inner0",
    "_components": [
      {
        "__type__": "cc.MeshRenderer",
        "_mesh": {
          "__uuid__": "cf6d5b21-40cc-4a76-9145-b9ca7d8b3600@0bed8"
          // ↑ 这里引用fruit.fbx中的fruit_0.mesh
        },
        "_materials": [
          { "__uuid__": "a359cb0f-90c6-44de-bc7c-ea349074f06e" }
        ]
      }
    ],
    "_lscale": { "x": 100, "y": 100, "z": 100 }
  },
  {
    "__type__": "cc.RigidBody",
    "_mass": 2,
    "_useGravity": true
  },
  {
    "__type__": "cc.SphereCollider",
    "_radius": 0.5
  }
]
```

### 3.3 创建预制体的步骤

1. **在Cocos Creator编辑器中**:
   - 展开 `fruit.fbx`，找到 `inner0` (fruit_0的子节点)
   - 拖入场景作为新节点
   - 添加 `RigidBody` 组件
   - 添加 `SphereCollider` 组件
   - 添加 `Fruit` 脚本组件
   - 将节点拖入 `assets/bundles/game/` 创建预制体

---

## Step 4: 配置水果数据

### 4.1 FruitData.ts

```typescript
/** 单个水果的配置信息 */
export interface FruitConfig {
    level: number;      // 水果等级 (0-9)
    name: string;       // 水果名称
    prefabName: string; // 预制体名称
    radius: number;     // 碰撞半径
    scale: number;      // 缩放比例
    score: number;      // 合成得分
    mass: number;       // 刚体质量
    iconPath: string;   // UI图标路径
}

/** 所有水果配置数据 */
export const FruitDataList: FruitConfig[] = [
    {
        level: 0,
        name: '葡萄',
        prefabName: 'fruit0',
        radius: 0.5,
        scale: 0.6,      // 最小的水果
        score: 1,
        mass: 1,
        iconPath: 'image/icon_fruit_0'
    },
    {
        level: 1,
        name: '樱桃',
        prefabName: 'fruit1',
        radius: 0.5,
        scale: 0.8,
        score: 2,
        mass: 2,
        iconPath: 'image/icon_fruit_1'
    },
    // ... 其他水果配置
    {
        level: 9,
        name: '西瓜',
        prefabName: 'fruit9',
        radius: 0.5,
        scale: 3.0,      // 最大的水果
        score: 512,
        mass: 10,
        iconPath: 'image/icon_fruit_9'
    }
];

/** 最大水果等级 (西瓜) */
export const MAX_FRUIT_LEVEL = 9;

/** 随机生成时的最大等级 (只随机前5种小水果) */
export const SPAWN_MAX_LEVEL = 4;
```

---

## Step 5: 动态加载预制体

### 5.1 FruitSpawner.ts 核心逻辑

```typescript
@ccclass('FruitSpawner')
export class FruitSpawner extends Component {

    // 预制体数组，按等级0-9顺序存储
    public fruitPrefabs: Prefab[] = [];

    // Bundle引用
    private _gameBundle: AssetManager.Bundle | null = null;

    /**
     * 初始化：加载所有预制体
     */
    public async init(onMergeCallback, onNextFruitCallback): Promise<void> {
        // 动态加载预制体，确保顺序正确
        this.fruitPrefabs = new Array(11).fill(null);
        await this.loadFruitPrefabs();

        // 初始化水果等级
        this._currentLevel = getRandomSpawnLevel();  // 0-4的随机数
        this._nextLevel = getRandomSpawnLevel();
    }

    /**
     * 从Bundle加载所有水果预制体
     */
    private async loadFruitPrefabs(): Promise<void> {
        return new Promise((resolve, reject) => {
            // 加载游戏Bundle
            assetManager.loadBundle('bundles/game', (err, bundle) => {
                if (err) {
                    console.error('加载Bundle失败:', err);
                    reject(err);
                    return;
                }

                this._gameBundle = bundle;

                // 按顺序加载 fruit0 到 fruit9
                const loadPromises: Promise<void>[] = [];
                for (let i = 0; i <= 9; i++) {
                    const prefabName = `fruit${i}`;
                    loadPromises.push(new Promise((res, rej) => {
                        bundle.load(prefabName, Prefab, (err, prefab) => {
                            if (err) {
                                rej(err);
                                return;
                            }
                            // 按索引存储，确保 fruitPrefabs[0] = fruit0
                            this.fruitPrefabs[i] = prefab;
                            res();
                        });
                    }));
                }

                Promise.all(loadPromises).then(() => {
                    console.log('所有水果预制体加载完成');
                    resolve();
                }).catch(reject);
            });
        });
    }
}
```

---

## Step 6: 生成水果实例

### 6.1 玩家点击生成水果

```typescript
/**
 * 在指定位置生成水果（玩家点击触发）
 */
public spawnFruit(worldX: number, worldZ: number = 0): Node | null {
    // 1. 获取当前等级的预制体
    const prefab = this.fruitPrefabs[this._currentLevel];
    if (!prefab) {
        console.error(`找不到等级 ${this._currentLevel} 的预制体`);
        return null;
    }

    // 2. 实例化预制体
    const fruitNode = instantiate(prefab);

    // 3. 设置生成位置（屏幕顶部）
    fruitNode.setWorldPosition(new Vec3(worldX, 25, worldZ));

    // 4. 根据配置设置缩放
    const config = getFruitConfig(this._currentLevel);
    if (config) {
        fruitNode.setScale(config.scale, config.scale, config.scale);
    }

    // 5. 添加到游戏容器节点
    this.fruitContainer.addChild(fruitNode);

    // 6. 初始化Fruit组件（传入合成回调）
    let fruit = fruitNode.getComponent(Fruit);
    if (!fruit) {
        fruit = fruitNode.addComponent(Fruit);
    }
    fruit.init(this._currentLevel, this._onMergeCallback);

    // 7. 更新水果队列
    this._currentLevel = this._nextLevel;
    this._nextLevel = getRandomSpawnLevel();

    return fruitNode;
}
```

### 6.2 合成时生成新水果

```typescript
/**
 * 在指定位置生成合成后的水果
 */
public spawnMergedFruit(level: number, position: Vec3): Node | null {
    // 1. 获取新等级的预制体
    const prefab = this.fruitPrefabs[level];
    if (!prefab) return null;

    // 2. 实例化
    const fruitNode = instantiate(prefab);

    // 3. 先添加到容器，再设置位置（重要！）
    this.fruitContainer.addChild(fruitNode);
    fruitNode.setWorldPosition(position);

    // 4. 设置缩放
    const config = getFruitConfig(level);
    fruitNode.setScale(config.scale, config.scale, config.scale);

    // 5. 初始化组件
    let fruit = fruitNode.getComponent(Fruit);
    fruit.init(level, this._onMergeCallback);

    return fruitNode;
}
```

---

## Step 7: 碰撞检测与合成

### 7.1 Fruit.ts 碰撞处理

```typescript
@ccclass('Fruit')
export class Fruit extends Component {

    private _level: number = 0;
    private _isMerging: boolean = false;

    /**
     * 碰撞开始回调
     */
    private onCollisionEnter(event: ICollisionEvent): void {
        // 跳过正在合成的水果
        if (this._isMerging) return;

        const otherNode = event.otherCollider.node;

        // 检查是否碰到墙壁/地板
        if (otherNode.name.includes('Wall') || 
            otherNode.name.includes('Floor')) {
            this._hasLanded = true;
            return;
        }

        // 检查是否碰到其他水果
        const otherFruit = otherNode.getComponent(Fruit);
        if (!otherFruit) return;

        // 检查等级是否相同
        if (otherFruit.level === this._level && !otherFruit.isMerging) {
            // 只让一方触发合成（通过UUID比较，避免重复）
            if (this.node.uuid < otherNode.uuid) {
                this.triggerMerge(otherFruit);
            }
        }
    }

    /**
     * 触发合成
     */
    private triggerMerge(otherFruit: Fruit): void {
        // 西瓜无法再合成
        if (this._level >= 9) return;

        // 标记两个水果都在合成中
        this._isMerging = true;
        otherFruit._isMerging = true;

        // 延迟一帧执行回调（确保物理稳定）
        this.scheduleOnce(() => {
            if (this._onMergeCallback) {
                this._onMergeCallback(this, otherFruit);
            }
        }, 0.05);
    }
}
```

### 7.2 GameManager处理合成

```typescript
/**
 * 水果合成回调
 */
private onFruitMerge(fruit1: Fruit, fruit2: Fruit): void {
    const currentLevel = fruit1.level;
    const nextLevel = currentLevel + 1;  // 合成后等级+1

    // 计算合成位置（两个水果的中点）
    const pos1 = fruit1.getPosition();
    const pos2 = fruit2.getPosition();
    const mergePosition = new Vec3(
        (pos1.x + pos2.x) / 2,
        (pos1.y + pos2.y) / 2,
        (pos1.z + pos2.z) / 2
    );

    // 销毁原来的两个水果
    fruit1.node.destroy();
    fruit2.node.destroy();

    // 播放合成音效和特效
    this._audioManager?.playMergeSound();
    this.playMergeEffect(mergePosition, nextLevel);

    // 生成新水果（如果不超过最大等级）
    if (nextLevel <= 9) {
        this._spawner.spawnMergedFruit(nextLevel, mergePosition);

        // 添加分数
        this._scoreManager.addMergeScore(nextLevel);

        // 如果合成了西瓜
        if (nextLevel === 9) {
            console.log('🍉 恭喜合成西瓜！');
            this._audioManager?.playGreatSound();
        }
    }
}
```

---

## 📊 完整数据流程图

```
                    ┌──────────────────┐
                    │    fruit.fbx     │
                    │  (1个文件10模型)  │
                    └────────┬─────────┘
                             │
                    ┌────────▼─────────┐
                    │  Cocos Creator   │
                    │   自动解析       │
                    └────────┬─────────┘
                             │
        ┌────────────────────┼────────────────────┐
        │                    │                    │
┌───────▼───────┐   ┌────────▼───────┐   ┌────────▼───────┐
│ fruit_0.mesh  │   │ fruit_1.mesh   │   │ fruit_9.mesh   │
│ + material    │   │ + material     │   │ + material     │
└───────┬───────┘   └────────┬───────┘   └────────┬───────┘
        │                    │                    │
        │  ┌─────────────────┘                    │
        │  │  ┌───────────────────────────────────┘
        │  │  │
┌───────▼──▼──▼───────┐
│   10个 Prefab 预制体 │
│  fruit0 ~ fruit9    │
│  (各自引用对应mesh)  │
└─────────┬───────────┘
          │
┌─────────▼───────────┐
│   FruitSpawner      │
│  动态加载到数组      │
│  fruitPrefabs[0-9]  │
└─────────┬───────────┘
          │
          │  玩家点击
┌─────────▼───────────┐
│   instantiate()     │
│   实例化预制体       │
│   设置位置/缩放      │
└─────────┬───────────┘
          │
          │  碰撞检测
┌─────────▼───────────┐
│   Fruit.ts          │
│   相同等级触发合成   │
└─────────┬───────────┘
          │
┌─────────▼───────────┐
│   GameManager       │
│   销毁旧水果         │
│   生成新水果(等级+1) │
└─────────────────────┘
```

---

## 🔑 关键技术点

### 1. 一个FBX多个模型
- 3D软件中创建多个独立对象
- 导出时全部包含在一个FBX中
- Cocos自动解析为多个子资源

### 2. UUID引用机制
- 每个子资源有唯一的UUID
- 预制体通过UUID引用特定的mesh
- 格式: `主UUID@子资源ID` (如 `cf6d5b21-xxx@0bed8`)

### 3. 预制体实例化
- `instantiate(prefab)` 创建节点副本
- 每次实例化都是独立的游戏对象
- 可以有无限多个同类型水果

### 4. 等级与缩放
- 同一个mesh，通过不同scale显示不同大小
- scale从0.6(葡萄)到3.0(西瓜)线性增长
- 质量(mass)同步增加，影响物理效果

### 5. 合成逻辑
- 碰撞检测 → 等级比较 → 合成回调
- 用UUID比较避免重复触发
- 销毁旧水果 → 生成新水果

---

## 📁 相关文件结构

```
assets/
├── res/
│   ├── fruit.fbx              # 主水果模型(10种)
│   ├── fruit.fbx.meta         # 资源元数据
│   └── fbx/
│       ├── fruit_0.mtl        # 导出的材质文件
│       ├── fruit_1.mtl
│       └── ...
│
├── bundles/game/
│   ├── fruit0.prefab          # 预制体(引用fruit_0.mesh)
│   ├── fruit1.prefab
│   ├── ...
│   └── fruit9.prefab
│
└── Scripts/
    ├── game/
    │   ├── FruitData.ts       # 水果配置数据
    │   ├── Fruit.ts           # 水果组件(碰撞/合成)
    │   └── FruitSpawner.ts    # 水果生成器
    │
    └── managers/
        └── GameManager.ts     # 游戏主控制器
```

---

*文档生成时间: 2026-01-02*
