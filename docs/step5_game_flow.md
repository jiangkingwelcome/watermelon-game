# Step 5: 完善游戏流程与开始界面

## 🎯 目标
当前游戏一进入就开始，缺乏完整的游戏流程。本步骤将添加**开始界面 (Start Panel)**，并完善从"开始 -> 游戏 -> 结束 -> 返回/重来"的完整循环。

## 📋 任务清单

### 1. 创建开始界面 (StartPanel)
在 Canvas 下创建一个新的 UI 面板，包含：
- **Logo/标题**: "合成大西瓜 3D"
- **开始游戏按钮**: 点击进入游戏
- **最高分显示**: 展示历史最高分

### 2. 修改 UIManager
- 添加 `startPanel` 属性引用
- 添加 `showStartPanel()` 和 `hideStartPanel()` 方法
- 绑定开始按钮事件

### 3. 修改 GameManager
- 初始状态改为 `IDLE` (而不是直接 READY)
- `initGame` 后显示开始界面，而不是直接 `startGame`
- 实现 `goToHome()` 方法：重置游戏并显示开始界面

---

## 🛠️ 具体实施步骤

### 1. 场景编辑 (Game.scene)

#### 1.1 创建 StartPanel 节点
1. 在 **Canvas** 下创建空节点 `StartPanel`
2. 添加 **Widget** 组件，设为全屏 (Top/Bottom/Left/Right = 0)
3. 确保 `StartPanel` 在 Hierarchy 中位于 `GameHUD` 之上（遮挡游戏界面）

#### 1.2 StartPanel 子节点结构
```
StartPanel
├── Background (Sprite, 全屏, 纯色或背景图)
├── Title (Label, "合成大西瓜 3D", FontSize: 80, Y: 200)
├── StartButton (Button, Y: -50)
│   └── Label ("开始游戏")
└── HighScoreLabel (Label, "最高分: 999", Y: -200)
```

### 2. 代码修改

#### 2.1 修改 `UIManager.ts`
添加 StartPanel 的引用和控制逻辑。

#### 2.2 修改 `GameManager.ts`
调整游戏启动流程，从 StartPanel 开始。

---

## ✅ 验收标准
- [ ] 运行游戏后，默认显示开始界面
- [ ] 点击"开始游戏"后，开始界面消失，水果出现
- [ ] 游戏结束后点击"返回主页"能回到开始界面
- [ ] 开始界面能正确显示最高分
