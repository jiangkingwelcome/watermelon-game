# 合成大西瓜3D - 实现方案

## 📋 项目概述

**游戏名称**: 合成大西瓜3D  
**引擎版本**: Cocos Creator 3.8.7  
**目标平台**: 微信小游戏  
**游戏类型**: 3D物理合成类休闲游戏  

---

## 🎮 游戏玩法

1. 玩家点击屏幕位置，水果从顶部掉落
2. 相同水果碰撞会合成为下一级更大的水果
3. 合成顺序: 葡萄→樱桃→橙子→柠檬→猕猴桃→番茄→桃子→菠萝→椰子→西瓜
4. 合成西瓜得高分，水果堆积超过警戒线则游戏结束
5. 目标：获得尽可能高的分数

---

## 📦 已有资源清单

| 类别 | 资源 | 位置 |
|------|------|------|
| 水果预制体 | fruit0~fruit9 (带刚体+碰撞器) | assets/bundles/game/ |
| 水果贴图 | fruit_0~fruit_9.png | assets/bundles/game/texture/ |
| 水果图标 | icon_fruit_0~icon_fruit_9.png | assets/bundles/ui/image/ |
| 音效 | bgm, btnClick, drop, merge, great | assets/bundles/audio/ |
| 字体 | score.fnt, title.fnt | assets/bundles/font/ |
| UI资源 | 按钮、面板、图标等 | assets/bundles/ui/image/ |
| 背景图 | BG.png ~ BG7.png | assets/resources/ |
| 特效 | smoke.prefab | assets/bundles/game/ |
| 3D模型 | fruit.fbx, watermelon.fbx | assets/res/ |

---

## 🏗️ 系统架构设计

```
GameManager (游戏主控制器)
    ├── FruitSpawner (水果生成器)
    ├── FruitController (水果控制脚本)
    ├── PhysicsManager (物理碰撞管理)
    ├── ScoreManager (分数管理)
    ├── AudioManager (音效管理)
    └── UIManager (界面管理)
```

---

## 📁 脚本文件结构

```
assets/
└── Scripts/
    ├── managers/
    │   ├── GameManager.ts       # 游戏主逻辑
    │   ├── AudioManager.ts      # 音效管理
    │   └── ScoreManager.ts      # 分数管理
    ├── game/
    │   ├── Fruit.ts             # 水果组件
    │   ├── FruitSpawner.ts      # 水果生成器
    │   ├── FruitData.ts         # 水果数据配置
    │   └── GameContainer.ts     # 游戏容器边界
    ├── ui/
    │   ├── GameUI.ts            # 游戏界面
    │   ├── StartUI.ts           # 开始界面
    │   └── GameOverUI.ts        # 结束界面
    └── utils/
        └── Constants.ts         # 常量定义
```

---

## 🔧 实现步骤

### 阶段一：基础框架搭建 (Day 1)

#### Step 1.1: 创建脚本目录结构
- 创建 `assets/Scripts/` 目录及子目录
- 创建常量配置文件 `Constants.ts`

#### Step 1.2: 创建水果数据配置
- 定义10种水果的属性（大小、分数、预制体路径）
- 创建 `FruitData.ts` 配置文件

#### Step 1.3: 创建水果组件脚本
- 编写 `Fruit.ts` 脚本
- 包含水果类型、合成逻辑接口

---

### 阶段二：核心游戏逻辑 (Day 1-2)

#### Step 2.1: 游戏管理器
- 创建 `GameManager.ts`
- 实现游戏状态管理（开始、进行中、结束）
- 管理水果生成和合成

#### Step 2.2: 水果生成器
- 创建 `FruitSpawner.ts`
- 实现点击位置生成水果
- 控制下一个水果预览

#### Step 2.3: 物理碰撞检测
- 配置3D物理系统
- 实现水果碰撞检测
- 触发合成逻辑

#### Step 2.4: 水果合成系统
- 相同水果碰撞 → 销毁两个 → 生成更大水果
- 播放合成特效和音效
- 计算得分

---

### 阶段三：场景搭建 (Day 2)

#### Step 3.1: 创建游戏场景
- 设置3D摄像机（正交或透视）
- 创建游戏容器（玻璃盒子效果）
- 添加地面和边界墙

#### Step 3.2: 添加游戏节点
```
Game.scene
├── Main Camera (正交摄像机)
├── Main Light (方向光)
├── GameContainer (游戏容器)
│   ├── Floor (地面)
│   ├── LeftWall (左墙)
│   ├── RightWall (右墙)
│   ├── BackWall (后墙)
│   └── FrontWall (前墙-透明)
├── FruitSpawner (水果生成点)
├── WarningLine (警戒线)
├── Canvas (UI画布)
│   ├── ScoreLabel
│   ├── NextFruitPreview
│   └── Buttons
└── AudioSource (音效)
```

#### Step 3.3: 配置物理边界
- 为墙壁添加刚体和碰撞器
- 设置为静态刚体

---

### 阶段四：UI界面 (Day 2-3)

#### Step 4.1: 游戏内UI
- 分数显示
- 下一个水果预览
- 暂停按钮

#### Step 4.2: 开始界面
- 游戏标题
- 开始按钮
- 最高分显示

#### Step 4.3: 游戏结束界面
- 本次得分
- 最高分
- 重新开始按钮
- 分享按钮（微信）

---

### 阶段五：音效与特效 (Day 3)

#### Step 5.1: 音效管理器
- 创建 `AudioManager.ts`
- 背景音乐循环播放
- 合成音效、掉落音效

#### Step 5.2: 合成特效
- 使用 smoke.prefab 特效
- 合成时播放粒子效果
- 屏幕震动反馈

---

### 阶段六：微信小游戏适配 (Day 3-4)

#### Step 6.1: 微信SDK集成
- 配置微信小游戏构建设置
- 添加微信分享功能
- 排行榜接入

#### Step 6.2: 性能优化
- 对象池管理水果
- 纹理压缩
- 包体大小优化

#### Step 6.3: 测试与发布
- 微信开发者工具测试
- 真机测试
- 提交审核

---

## 📊 水果配置表

| 等级 | 名称 | 预制体 | 半径 | 分数 |
|------|------|--------|------|------|
| 0 | 葡萄 | fruit0 | 0.3 | 1 |
| 1 | 樱桃 | fruit1 | 0.4 | 2 |
| 2 | 橙子 | fruit2 | 0.5 | 4 |
| 3 | 柠檬 | fruit3 | 0.6 | 8 |
| 4 | 猕猴桃 | fruit4 | 0.7 | 16 |
| 5 | 番茄 | fruit5 | 0.8 | 32 |
| 6 | 桃子 | fruit6 | 0.9 | 64 |
| 7 | 菠萝 | fruit7 | 1.0 | 128 |
| 8 | 椰子 | fruit8 | 1.1 | 256 |
| 9 | 西瓜 | fruit9 | 1.2 | 512 |

---

## ⚙️ 物理系统配置

```typescript
// 物理世界设置
Physics.gravity = new Vec3(0, -20, 0);  // 重力

// 水果刚体设置
RigidBody.type = RigidBody.Type.DYNAMIC;
RigidBody.mass = 水果等级 + 1;
RigidBody.linearDamping = 0.5;
RigidBody.angularDamping = 0.5;

// 碰撞分组
Group 1: 水果
Group 2: 边界墙壁
```

---

## 🎯 关键技术点

1. **碰撞检测优化**: 使用碰撞事件回调，避免每帧检测
2. **水果合成时机**: 碰撞后延迟判断，避免多次触发
3. **对象池**: 复用水果节点，减少GC
4. **触摸位置转换**: 屏幕坐标 → 3D世界坐标
5. **游戏结束判定**: 水果静止后检测是否超过警戒线

---

## 📱 微信小游戏适配要点

1. **包体大小**: 首包 < 4MB，分包加载资源
2. **Bundle配置**: 游戏资源配置为远程加载
3. **分享功能**: 使用 wx.shareAppMessage
4. **排行榜**: 开放数据域实现好友排行
5. **广告**: 激励视频广告复活机会

---

## ✅ 验收标准

- [ ] 水果可以正常掉落和堆叠
- [ ] 相同水果碰撞可以合成
- [ ] 分数正确计算和显示
- [ ] 游戏结束判定正确
- [ ] 音效正常播放
- [ ] 微信小游戏可以正常运行
- [ ] 分享功能正常
- [ ] 无明显卡顿和bug

---

## 🚀 下一步行动

**立即开始 Step 1.1**: 创建脚本目录和常量配置文件

确认后我将开始编写代码！
