# Step 2: 场景搭建指南

## 📋 概述

本文档指导你在 Cocos Creator 编辑器中配置游戏场景，创建所有必要的节点和组件。

---

## 🔄 第一步：刷新项目

1. 打开 **Cocos Creator 3.8.7**
2. 打开项目 `NewProject_Hcxg`
3. 在 **Assets** 面板中右键点击 → **刷新**（或按 `Ctrl+R`）
4. 确认 `Scripts` 文件夹已显示并包含所有脚本

---

## 📷 第二步：配置摄像机

### 2.1 选择 Main Camera 节点

在 **Hierarchy** 面板中选择 `Main Camera`

### 2.2 修改 Camera 组件参数（适配720x1280竖屏）

| 属性 | 值 | 说明 |
|------|-----|------|
| **Projection** | `Ortho` (正交) | 正交投影，适合俯视角度 |
| **OrthoHeight** | `10` | 正交高度，适配竖屏 |
| **Near** | `0.1` | 近裁剪面 |
| **Far** | `100` | 远裁剪面 |
| **ClearColor** | `(100, 149, 237, 255)` | 浅蓝色背景 |

### 2.3 修改 Transform 参数（俯视角度）

| 属性 | 值 | 说明 |
|------|-----|------|
| **Position** | `(0, 40, 12)` | 摄像机位置，让容器显示在屏幕底部 |
| **Rotation** | `(-60, 0, 0)` | 俯视角度，约60度 |
| **Scale** | `(1, 1, 1)` | 保持默认 |

---

## 🎮 第三步：创建游戏管理器节点

### 3.1 创建 GameManager 节点

1. 在 **Hierarchy** 面板右键 → **Create Empty Node**
2. 命名为 `GameManager`
3. **Position**: `(0, 0, 0)`

### 3.2 添加脚本组件

选中 `GameManager` 节点，在 **Inspector** 面板中点击 **Add Component**：

1. 添加 `GameManager` 脚本
2. 添加 `ScoreManager` 脚本
3. 添加 `AudioManager` 脚本
4. 添加 `AudioSource` 组件（用于BGM）
5. 再添加一个 `AudioSource` 组件（用于音效）

### 3.3 配置 AudioManager

在 `AudioManager` 组件中：
- **Bgm Source**: 拖入第一个 AudioSource
- **Sfx Source**: 拖入第二个 AudioSource

---

## 📦 第四步：创建游戏容器 (GameContainer)

### 4.1 创建容器父节点

1. 创建空节点，命名为 `GameContainer`
2. **Position**: `(0, 0, 0)`
3. 添加 `GameContainer` 脚本组件

### 4.2 创建地面 (Floor)

1. 在 `GameContainer` 下创建 **3D Object** → **Box**
2. 命名为 `Floor`
3. 配置参数（适配竖屏容器）：

| 属性 | 值 |
|------|-----|
| **Position** | `(0, -0.5, 0)` |
| **Scale** | `(6, 1, 4)` |

4. 添加组件：
   - `RigidBody` → Type: `Static`
   - `BoxCollider` → Size: `(1, 1, 1)` (会自动适应Scale)

### 4.3 创建左墙 (LeftWall)

1. 在 `GameContainer` 下创建 **3D Object** → **Box**
2. 命名为 `LeftWall`
3. 配置参数：

| 属性 | 值 |
|------|-----|
| **Position** | `(-3, 7, 0)` |
| **Scale** | `(0.5, 16, 4)` |

4. 添加组件：
   - `RigidBody` → Type: `Static`
   - `BoxCollider`

### 4.4 创建右墙 (RightWall)

1. 在 `GameContainer` 下创建 **3D Object** → **Box**
2. 命名为 `RightWall`
3. 配置参数：

| 属性 | 值 |
|------|-----|
| **Position** | `(3, 7, 0)` |
| **Scale** | `(0.5, 16, 4)` |

4. 添加组件：
   - `RigidBody` → Type: `Static`
   - `BoxCollider`

### 4.5 创建后墙 (BackWall)

1. 在 `GameContainer` 下创建 **3D Object** → **Box**
2. 命名为 `BackWall`
3. 配置参数：

| 属性 | 值 |
|------|-----|
| **Position** | `(0, 7, -2)` |
| **Scale** | `(6, 16, 0.5)` |

4. 添加组件：
   - `RigidBody` → Type: `Static`
   - `BoxCollider`

### 4.6 创建前墙 (FrontWall) - 玻璃效果

1. 在 `GameContainer` 下创建 **3D Object** → **Box**  
2. 命名为 `FrontWall`
3. 配置参数：

| 属性 | 值 |
|------|-----|
| **Position** | `(0, 7, 2)` |
| **Scale** | `(6, 16, 0.5)` |

4. 添加组件：
   - `RigidBody` → Type: `Static`
   - `BoxCollider`
5. 设置 **玻璃材质**：`bundles/game/mat/glassfront.mtl`（浅绿色半透明）

### 🪟 4.6.1 玻璃效果材质说明

游戏容器的四面墙壁都使用玻璃效果材质，让玩家能看清内部的水果：

| 墙壁 | 材质文件 | 颜色 |
|------|---------|------|
| **LeftWall** | `glassback.mtl` | 青色半透明 (162, 255, 255, 59) |
| **RightWall** | `glassback.mtl` | 青色半透明 |
| **BackWall** | `glassback.mtl` | 青色半透明 |
| **FrontWall** | `glassfront.mtl` | 浅绿半透明 (0, 255, 203, 48) |

这些材质使用 `builtin-standard` Effect 的 `transparent` technique，具有：
- **roughness**: 0.8（略粗糙的玻璃质感）
- **metallic**: 0.6（金属感反射）
- **alpha**: 低透明度值（约 20%~25% 不透明）

### 4.7 配置 GameContainer 脚本

选中 `GameContainer` 节点，在 `GameContainer` 组件中拖入引用：
- **Floor**: Floor 节点
- **Left Wall**: LeftWall 节点
- **Right Wall**: RightWall 节点
- **Back Wall**: BackWall 节点
- **Front Wall**: FrontWall 节点

---

## 🍎 第五步：创建水果生成器 (FruitSpawner)

### 5.1 创建生成器节点

1. 创建空节点，命名为 `FruitSpawner`
2. **Position**: `(0, 12, 0)` （生成高度）
3. 添加 `FruitSpawner` 脚本组件

### 5.2 创建水果容器

1. 在 `FruitSpawner` 下创建空节点，命名为 `FruitContainer`
2. **Position**: `(0, 0, 0)`

### 5.3 配置 FruitSpawner 脚本

- **Fruit Container**: 拖入 `FruitContainer` 节点
- **Fruit Prefabs**: 需要手动添加10个预制体引用（见下方）

### 5.4 绑定水果预制体

在 `FruitSpawner` 的 `Fruit Prefabs` 数组中，按顺序添加：
1. `bundles/game/fruit0.prefab`
2. `bundles/game/fruit1.prefab`
3. `bundles/game/fruit2.prefab`
4. `bundles/game/fruit3.prefab`
5. `bundles/game/fruit4.prefab`
6. `bundles/game/fruit5.prefab`
7. `bundles/game/fruit6.prefab`
8. `bundles/game/fruit7.prefab`
9. `bundles/game/fruit8.prefab`
10. `bundles/game/fruit9.prefab`

---

## ⚠️ 第六步：创建警戒线 (WarningLine)

### 6.1 创建警戒线节点

1. 在 `GameContainer` 下创建 **3D Object** → **Box**
2. 命名为 `WarningLine`
3. 配置参数：

| 属性 | 值 |
|------|-----|
| **Position** | `(0, 10, 0)` |
| **Scale** | `(6, 0.1, 4)` |

4. 设置为**红色半透明材质**（或创建新材质）
5. **不添加碰撞器**（仅做视觉提示）

### 6.2 在 GameContainer 中配置

- **Warning Line**: 拖入 WarningLine 节点
- **Warning Line Height**: `10`

---

## 🎯 第七步：创建掉落指示器 (DropIndicator)

### 7.1 创建指示器节点

1. 在 `FruitSpawner` 下创建空节点，命名为 `DropIndicator`
2. **Position**: `(0, 12, 0)`
3. 默认设置为 **不激活** (Active: false)

### 7.2 创建可视化元素（可选）

1. 在 `DropIndicator` 下创建 **3D Object** → **Cylinder** 或 **Sphere**
2. **Scale**: `(0.3, 0.1, 0.3)` （小圆形指示器）
3. 设置为**半透明蓝色材质**

### 7.3 设置半透明材质的方法

**方法一：使用内置透明材质**
1. 在 **Assets** 面板右键 → **Create** → **Material**
2. 命名为 `DropIndicatorMat`
3. 选中材质，在 **Inspector** 面板中：
   - **Effect**: 选择 `builtin-standard`
   - **Technique**: 选择 `transparent`（透明技术）
   - **Albedo**: 设置颜色如 `(100, 150, 255, 128)`（蓝色半透明，Alpha=128 约 50% 透明度）

**方法二：直接修改现有材质**
1. 选中 3D 对象节点
2. 在 **MeshRenderer** 组件中点击材质
3. 修改 **Technique** 为 `transparent`
4. 调整 **Albedo** 的 Alpha 值（0-255，值越小越透明）

**常用颜色参考：**
| 用途 | 颜色 (RGBA) |
|------|-------------|
| 半透明蓝色（指示器） | `(100, 150, 255, 128)` |
| 半透明红色（警戒线） | `(255, 100, 100, 150)` |
| 半透明绿色 | `(100, 255, 150, 128)` |

---

## 🔗 第八步：配置 GameManager 引用

选中 `GameManager` 节点，在 `GameManager` 组件中配置：

| 属性 | 值 |
|------|-----|
| **Main Camera** | Main Camera 节点 |
| **Spawner Node** | FruitSpawner 节点 |
| **Container Node** | GameContainer 节点 |
| **Drop Indicator** | DropIndicator 节点 |

---

## 🍇 第九步：为水果预制体添加 Fruit 脚本

需要为每个水果预制体添加 `Fruit` 脚本组件：

1. 双击打开 `bundles/game/fruit0.prefab`
2. 选择根节点
3. **Add Component** → 添加 `Fruit` 脚本
4. **保存预制体**
5. 对 `fruit1` ~ `fruit9` 重复以上步骤

**注意**: 预制体已有 `RigidBody` 和 `SphereCollider`，只需添加 `Fruit` 脚本。

---

## 🌳 最终节点层级结构

```
Game1 (Scene)
├── Main Light
├── Main Camera (Camera, Transform调整)
├── GameManager (GameManager, ScoreManager, AudioManager, AudioSource x2)
├── FruitSpawner (FruitSpawner)
│   ├── FruitContainer (空节点，存放生成的水果)
│   └── DropIndicator (默认隐藏，指示掉落位置)
└── GameContainer (GameContainer)
    ├── Floor (Box, RigidBody-Static, BoxCollider)
    ├── LeftWall (Box, RigidBody-Static, BoxCollider)
    ├── RightWall (Box, RigidBody-Static, BoxCollider)
    ├── BackWall (Box, RigidBody-Static, BoxCollider)
    ├── FrontWall (Box, RigidBody-Static, BoxCollider, Active: false)
    └── WarningLine (Box, 红色半透明)
```

---

## ⚙️ 第十步：配置物理系统

### 10.1 打开项目设置

菜单 → **Project** → **Project Settings**

### 10.2 配置 Physics 3D

| 设置 | 值 |
|------|-----|
| **Gravity** | `(0, -20, 0)` |
| **Allow Sleep** | `true` |
| **Default Material** - Friction | `0.5` |
| **Default Material** - Restitution | `0.3` |

---

## ✅ 验证清单

完成以上步骤后，检查以下内容：

- [x] Main Camera 位置和投影模式正确
- [x] GameManager 节点包含所有管理器脚本
- [x] GameContainer 包含 Floor 和四面墙壁
- [x] 所有墙壁和地面都有 Static RigidBody 和 BoxCollider
- [x] FruitSpawner 绑定了 10 个水果预制体
- [x] 每个水果预制体都添加了 Fruit 脚本
- [x] GameManager 的所有引用都已配置
- [x] 物理系统重力设置为 (0, -20, 0)
- [x] 警戒线红色半透明材质已应用

**✅ Step 2 场景搭建完成！** (2025-12-28)

---

## 🚀 测试运行

1. 保存场景 (`Ctrl+S`)
2. 点击编辑器顶部的 **▶️ Play** 按钮
3. 在预览窗口中点击屏幕，观察水果是否正确掉落
4. 检查控制台是否有错误信息

---

## 下一步

完成场景搭建后，继续 **Step 3: UI界面**
