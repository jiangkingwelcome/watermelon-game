# Step 3: UI界面搭建

## 📑 目录

1. [UI 结构概览](#-ui-结构概览)
2. [创建 Canvas](#-第一步创建-canvas)
3. [创建游戏 HUD](#-第二步创建游戏-hud)
4. [创建暂停面板](#-第三步创建暂停面板)
5. [创建游戏结束面板](#-第四步创建游戏结束面板)
6. [绑定 UI 脚本](#-第五步绑定-ui-脚本)
7. [验证清单](#-验证清单)

---

## 📁 UI 结构概览

```
Game1 (Scene)
├── ... (现有节点)
└── Canvas (Canvas, Widget)
    ├── GameHUD (Node)
    │   ├── ScorePanel (Node)
    │   │   ├── ScoreLabel (Label) - "分数: 0"
    │   │   └── HighScoreLabel (Label) - "最高分: 0"
    │   ├── NextFruitPreview (Node)
    │   │   └── NextFruitSprite (Sprite)
    │   └── PauseButton (Button) - "暂停"
    ├── PausePanel (Node, 默认隐藏)
    │   ├── Background (Sprite, 半透明黑色)
    │   ├── Title (Label) - "游戏暂停"
    │   ├── ResumeButton (Button) - "继续游戏"
    │   └── RestartButton (Button) - "重新开始"
    └── GameOverPanel (Node, 默认隐藏)
        ├── Background (Sprite, 半透明黑色)
        ├── Title (Label) - "游戏结束"
        ├── FinalScoreLabel (Label) - "得分: 0"
        ├── HighScoreLabel (Label) - "最高分: 0"
        └── RestartButton (Button) - "再来一局"
```

---

## 🎨 第一步：创建 Canvas

### 1.1 创建 Canvas 节点

1. 在 Hierarchy 中右键 → **Create** → **UI Component** → **Canvas**
2. 选择 Canvas 节点
3. 在 Inspector 中配置 **Canvas** 组件：

| 属性 | 值 |
|------|-----|
| **Design Resolution** | `720 x 1280` |
| **Fit Height** | ✅ |
| **Fit Width** | ☐ |

### 1.2 配置 Camera

Canvas 会自动创建一个 UICamera，确保它的配置正确：
- **Priority**: `1` (比 Main Camera 高)
- **Clear Flags**: `DEPTH_ONLY`

---

## 📊 第二步：创建游戏 HUD

### 2.1 创建 GameHUD 节点

1. 在 Canvas 下创建空节点，命名为 `GameHUD`
2. 添加 **Widget** 组件，设置：
   - **Top**: `0`
   - **Left**: `0`
   - **Right**: `0`

### 2.2 创建分数面板

1. 在 `GameHUD` 下创建空节点 `ScorePanel`
2. 添加 **Widget** 组件：
   - **Top**: `20`
   - **Left**: `20`

3. 在 `ScorePanel` 下创建 **Label** 节点 `ScoreLabel`：
   - **String**: `分数: 0`
   - **Font Size**: `40`
   - **Color**: `#FFFFFF` (白色)
   - **Horizontal Align**: `Left`
   - **Overflow**: `NONE`

4. 在 `ScorePanel` 下再创建 **Label** 节点 `HighScoreLabel`：
   - **String**: `最高分: 0`
   - **Font Size**: `28`
   - **Color**: `#FFD700` (金色)
   - **Position Y**: `-50`

### 2.3 创建暂停按钮

1. 在 `GameHUD` 下创建 **Button** 节点 `PauseButton`
2. 添加 **Widget** 组件：
   - **Top**: `20`
   - **Right**: `20`
3. 设置按钮：
   - **Transition**: `SCALE`
   - 子节点 Label 的 **String**: `⏸`
   - **Font Size**: `48`

### 2.4 创建下一个水果预览（可选）

1. 在 `GameHUD` 下创建节点 `NextFruitPreview`
2. 添加 **Widget** 组件：
   - **Top**: `100`
   - **Right**: `20`
3. 创建子节点 `NextLabel` (Label):
   - **String**: `下一个`
   - **Font Size**: `24`
4. 创建子节点 `NextFruitSprite` (Sprite):
   - 用于显示下一个水果的图片

---

## ⏸️ 第三步：创建暂停面板

### 3.1 创建 PausePanel 节点

1. 在 Canvas 下创建空节点 `PausePanel`
2. **Active**: `false` (默认隐藏)
3. 添加 **Widget** 组件，设置全屏：
   - ✅ Top, Bottom, Left, Right 都设为 `0`

### 3.2 创建背景

1. 在 `PausePanel` 下创建 **Sprite** 节点 `Background`
2. 添加 **Widget** 全屏
3. **Color**: `(0, 0, 0, 180)` (半透明黑色)
4. **Type**: `SIMPLE`
5. 使用内置的白色纹理

### 3.3 创建标题

1. 创建 **Label** 节点 `Title`
2. **String**: `游戏暂停`
3. **Font Size**: `60`
4. **Color**: `#FFFFFF`
5. **Position Y**: `200`

### 3.4 创建继续按钮

1. 创建 **Button** 节点 `ResumeButton`
2. **Position Y**: `50`
3. 子节点 Label **String**: `继续游戏`
4. **Transition**: `SCALE`

### 3.5 创建重新开始按钮

1. 创建 **Button** 节点 `RestartButton`
2. **Position Y**: `-50`
3. 子节点 Label **String**: `重新开始`

---

## 🏁 第四步：创建游戏结束面板

### 4.1 创建 GameOverPanel 节点

1. 在 Canvas 下创建空节点 `GameOverPanel`
2. **Active**: `false` (默认隐藏)
3. 添加 **Widget** 全屏

### 4.2 创建背景和标题

同暂停面板，创建：
- `Background` (Sprite, 半透明黑色)
- `Title` (Label, "游戏结束", 红色)

### 4.3 创建分数显示

1. 创建 **Label** 节点 `FinalScoreLabel`
2. **String**: `得分: 0`
3. **Font Size**: `48`
4. **Position Y**: `100`

5. 创建 **Label** 节点 `BestScoreLabel`
6. **String**: `最高分: 0`
7. **Font Size**: `36`
8. **Color**: `#FFD700`
9. **Position Y**: `30`

### 4.4 创建重新开始按钮

1. 创建 **Button** 节点 `RestartButton`
2. **Position Y**: `-100`
3. 子节点 Label **String**: `再来一局`
4. 设置醒目的按钮颜色

---

## 🔗 第五步：绑定 UI 脚本

### 5.1 UIManager 脚本概览

`UIManager.ts` 脚本已创建在 `assets/Scripts/managers/` 目录下，用于管理所有 UI 交互。

### 5.2 添加脚本到 Canvas

1. 选择 **Canvas** 节点
2. 在 Inspector 面板点击 **Add Component**
3. 搜索并添加 **UIManager**

### 5.3 绑定节点属性

将以下节点拖拽到 UIManager 组件对应的属性槽中：

| 属性名 | 类型 | 说明 | 绑定目标节点路径 |
|--------|------|------|-----------------|
| `scoreLabel` | Label | 当前分数标签 | `Canvas → GameHUD → ScorePanel → ScoreLabel` |
| `highScoreLabel` | Label | 最高分标签 | `Canvas → GameHUD → ScorePanel → HighScoreLabel` |
| `pauseButton` | Button | 暂停按钮 | `Canvas → GameHUD → PauseButton` |
| `nextFruitPreview` | Node | 下一个水果预览 | `Canvas → GameHUD → NextFruitPreview` |
| `pausePanel` | Node | 暂停面板 | `Canvas → PausePanel` |
| `resumeButton` | Button | 继续游戏按钮 | `Canvas → PausePanel → ResumeButton` |
| `pauseRestartButton` | Button | 暂停界面重新开始按钮 | `Canvas → PausePanel → RestartButton` |
| `gameOverPanel` | Node | 游戏结束面板 | `Canvas → GameOverPanel` |
| `finalScoreLabel` | Label | 最终得分标签 | `Canvas → GameOverPanel → FinalScoreLabel` |
| `bestScoreLabel` | Label | 游戏结束最高分标签 | `Canvas → GameOverPanel → BestScoreLabel` |
| `gameOverRestartButton` | Button | 游戏结束重新开始按钮 | `Canvas → GameOverPanel → RestartButton` |

### 5.4 按钮点击事件

UIManager 通过代码自动绑定了以下按钮事件（无需在编辑器中手动配置）：

#### 暂停按钮 (PauseButton)
```typescript
private onPauseClick(): void {
    if (this._gameManager) {
        this._gameManager.pauseGame();
        this.showPausePanel();
    }
}
```
**功能**: 暂停游戏 + 显示暂停面板

#### 继续游戏按钮 (ResumeButton)
```typescript
private onResumeClick(): void {
    if (this._gameManager) {
        this._gameManager.resumeGame();
        this.hidePausePanel();
    }
}
```
**功能**: 恢复游戏 + 隐藏暂停面板

#### 重新开始按钮 (RestartButton)
```typescript
private onRestartClick(): void {
    this.hidePausePanel();
    this.hideGameOverPanel();
    if (this._gameManager) {
        this._gameManager.restartGame();
    }
}
```
**功能**: 隐藏所有面板 + 重新开始游戏

> **注意**: 暂停面板和游戏结束面板的 RestartButton 使用相同的回调函数

### 5.5 UIManager 主要功能

| 方法 | 说明 |
|------|------|
| `updateScore(score)` | 更新分数显示，带缩放动画效果 |
| `updateHighScore(highScore)` | 更新最高分显示 |
| `showPausePanel()` | 显示暂停面板，带进入动画 |
| `hidePausePanel()` | 隐藏暂停面板 |
| `showGameOverPanel(score, highScore, isNewRecord)` | 显示游戏结束面板，新纪录时金色高亮 |
| `hideGameOverPanel()` | 隐藏游戏结束面板 |
| `updateNextFruitPreview(level)` | 更新下一个水果预览（可选功能） |

### 5.6 与 GameManager 的关联

`GameManager` 脚本会自动在游戏过程中调用 UIManager 的方法：
- 分数变化时调用 `updateScore()` 和 `updateHighScore()`
- 游戏结束时调用 `showGameOverPanel()`

确保 `GameManager` 节点上已正确配置所有必要的组件

---

## ✅ 验证清单

完成后检查：

- [ ] Canvas 创建并配置正确
- [ ] GameHUD 显示分数和暂停按钮
- [ ] 点击暂停按钮显示暂停面板
- [ ] 暂停面板可以继续或重新开始游戏
- [ ] 游戏结束时显示 GameOverPanel
- [ ] 重新开始按钮可以重置游戏
- [ ] 分数实时更新

---

## 📝 下一步

完成 UI 后，继续 **Step 4: 音效和特效**
