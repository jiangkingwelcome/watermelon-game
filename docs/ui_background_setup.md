# UI组件背景设置指南

## 概述

本文档描述如何为游戏中的UI组件添加美观的背景，提升视觉效果。

---

## 方法一：使用 UIBackgroundSetup 组件（推荐）

我创建了一个 `UIBackgroundSetup` 组件，可以在运行时自动为UI组件添加美观的背景效果。

### 步骤1：在场景中添加组件

1. 打开 Cocos Creator 编辑器
2. 在层级管理器中选择 `UICanvas` 节点
3. 在属性检查器中点击 **添加组件 > 自定义脚本 > UIBackgroundSetup**

### 步骤2：绑定UI节点

在 UIBackgroundSetup 组件的属性面板中：

| 属性 | 绑定节点 |
|-----|---------|
| Score Panel | `UICanvas > GameHUD > ScorePanel` |
| Pause Panel Content | `UICanvas > PausePanel` |
| Game Over Panel Content | `UICanvas > GameOverPanel` |

### 步骤3：自定义颜色（可选）

- **Score Panel Bg Color**: 分数面板背景颜色（默认深蓝半透明）
- **Pause Panel Bg Color**: 暂停面板背景颜色（默认深紫半透明）
- **Border Glow Color**: 边框发光颜色（默认青色）

---

## 方法二：使用新生成的UI资源

### 新增的UI背景资源

以下资源已放置在 `assets/bundles/ui/image/` 目录下：

1. **score_panel_bg.png** - 分数面板背景（深蓝色渐变，半透明玻璃效果）
2. **button_bg_primary.png** - 按钮背景（青蓝色渐变，圆角矩形）
3. **pause_panel_bg.png** - 暂停面板背景（深色半透明，紫蓝渐变）

### 手动配置步骤

#### 1. 刷新资源

1. 在资源管理器中右键点击 `assets/bundles/ui/image` 文件夹
2. 选择 **刷新** 或 **Reimport**

#### 2. 为 ScorePanel 添加背景

1. 找到: `UICanvas > GameHUD > ScorePanel`
2. 右键创建 **2D对象 > Sprite**，命名为 `Background`
3. 将 `Background` 拖动为 ScorePanel 的第一个子节点
4. 配置属性：
   - **UITransform > ContentSize**: `200 x 120`
   - **Sprite > SpriteFrame**: 拖入 `score_panel_bg.png`
   - **Sprite > Type**: `SLICED`

---

## 已完成的修改

### 按钮样式更新 ✅

已将暂停面板中的按钮更新为更美观的样式：

- **ResumeButton** (继续游戏) - 使用 `ui_ui_btncom01.png`
- **RestartButton** (重新开始) - 使用 `ui_ui_btncom01.png`
- 按下状态使用 `ui_ui_btncom02.png`

### 现有资源参考

项目中的UI资源：
- `ui_ui_btncom01.png` - 按钮背景 (295x111) ✅ 已应用
- `ui_ui_btncom02.png` - 按钮按下状态背景 ✅ 已应用
- `ui_ui_btncom03.png` - 圆形按钮背景 (暂停按钮)
- `ui_ui_titlepanelcom01.png` - 标题面板装饰

---

## 效果预览

完成配置后，UI将具有：
- ✅ 按钮有精美的渐变背景和按压反馈
- ✅ 分数面板有圆角玻璃效果背景
- ✅ 暂停面板有层次感的装饰背景
- ✅ 边框发光效果增加科技感
