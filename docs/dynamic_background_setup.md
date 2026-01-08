# 动态背景配置指南

## 📋 概述

动态背景系统为游戏提供渐变色动画效果，让背景更加生动有趣。

---

## 🎨 背景主题

系统内置5种渐变色主题：

| 主题 | 名称 | 色调 |
|------|------|------|
| 0 | **SUNSET** (日落) | 橙色 → 粉红 → 紫色 → 蓝紫 |
| 1 | **OCEAN** (海洋) | 深蓝 → 天蓝 → 青色 → 青绿 |
| 2 | **AURORA** (极光) | 深紫 → 紫色 → 粉紫 → 淡紫 |
| 3 | **FOREST** (森林) | 深绿 → 森林绿 → 草绿 → 浅绿 |
| 4 | **CANDY** (糖果) | 粉色 → 淡紫 → 淡蓝 → 薄荷 |

---

## 🔧 配置步骤

### 步骤 1: 创建 DynamicBackground 节点

1. 在 **Hierarchy** 面板右键 → **Create Empty Node**
2. 命名为 `DynamicBackground`
3. **Position**: `(0, 0, 0)`

### 步骤 2: 添加脚本组件

1. 选中 `DynamicBackground` 节点
2. **Add Component** → 搜索 `DynamicBackground`
3. 添加脚本

### 步骤 3: 配置组件属性

在 **Inspector** 面板中配置：

| 属性 | 推荐值 | 说明 |
|------|--------|------|
| **Main Camera** | 拖入 Main Camera | 自动获取如果为空 |
| **Color Cycle Duration** | `10` | 完整渐变周期（秒） |
| **Enable Color Transition** | ✅ | 启用颜色渐变 |
| **Enable Particles** | ❌ | 暂时禁用粒子（可选） |

---

## 🎮 在代码中切换主题

```typescript
// 获取组件
const bg = this.node.scene.getComponentInChildren(DynamicBackground);

// 设置为日落主题
bg.setTheme(0); // SUNSET

// 设置为海洋主题
bg.setTheme(1); // OCEAN

// 设置为极光主题
bg.setTheme(2); // AURORA

// 切换到下一个主题
bg.nextTheme();
```

---

## 🌊 效果预览

配置完成后，运行游戏：
- 背景颜色会在主题色之间平滑渐变
- 默认使用 **OCEAN（海洋）** 主题
- 每 10 秒完成一个完整的颜色循环

---

## ⚙️ 高级配置

### 调整渐变速度

- **更快**: 将 `Color Cycle Duration` 设为 `5`
- **更慢**: 将 `Color Cycle Duration` 设为 `20`

### 自定义颜色

修改 `DynamicBackground.ts` 中的 `_colorPalettes` 数组来自定义颜色：

```typescript
// 添加自定义主题
[
    new Color(255, 0, 100, 255),   // 颜色1
    new Color(200, 50, 150, 255),  // 颜色2
    new Color(150, 100, 200, 255), // 颜色3
    new Color(100, 150, 255, 255), // 颜色4
],
```

---

## ✅ 完成检查

- [ ] 创建了 `DynamicBackground` 节点
- [ ] 添加了 `DynamicBackground` 脚本
- [ ] 绑定了 `Main Camera` 引用
- [ ] 运行后背景颜色开始渐变

---

**创建日期**: 2025-12-29
