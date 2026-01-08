# 🎨 Blender创建多模型FBX文件详细指南

本文档详细介绍如何在Blender中创建一个包含10个水果模型的FBX文件，供Cocos Creator使用。

---

## 📋 目标

创建一个 `fruit.fbx` 文件，包含10个独立的水果模型：

| 索引 | 对象名称 | 水果类型 |
|------|----------|----------|
| 0 | fruit_0 / inner0 | 葡萄 |
| 1 | fruit_1 / inner1 | 樱桃 |
| 2 | fruit_2 / inner2 | 橙子 |
| 3 | fruit_3 / inner3 | 柠檬 |
| 4 | fruit_4 / inner4 | 猕猴桃 |
| 5 | fruit_5 / inner5 | 番茄 |
| 6 | fruit_6 / inner6 | 桃子 |
| 7 | fruit_7 / inner7 | 菠萝 |
| 8 | fruit_8 / inner8 | 椰子 |
| 9 | fruit_9 / inner9 | 西瓜 |

---

## 🚀 Step 1: 打开Blender并设置场景

### 1.1 启动Blender
1. 打开 Blender（推荐版本 3.0+）
2. 选择 **General** 工作区模板

### 1.2 清空默认场景
1. 按 `A` 全选所有对象
2. 按 `X` 删除，确认删除
3. 现在场景应该是完全空的

### 1.3 设置单位（可选但推荐）
1. 按 `N` 打开侧边栏
2. 点击右侧 **Scene Properties**（场景属性）图标
3. 在 **Units** 部分：
   - Unit System: **Metric**
   - Length: **Meters**
   - Unit Scale: **1.0**

---

## 🍇 Step 2: 创建第一个水果模型 (fruit_0 - 葡萄)

### 2.1 创建基础形状
1. 按 `Shift + A` → **Mesh** → **UV Sphere**
2. 在左下角弹出的面板中设置：
   - Segments: **16**
   - Rings: **8**
   - Radius: **0.05** (5厘米，游戏中会放大)

### 2.2 重命名对象
1. 在右侧 **Outliner**（大纲视图）中找到新创建的 "Sphere"
2. 双击名称，改为 **`inner0`**
   
   > ⚠️ **重要**: 命名必须是 `inner0`、`inner1`...`inner9`，这样Cocos Creator解析后会生成对应的mesh名称

### 2.3 创建材质
1. 选中 `inner0` 对象
2. 在右侧属性面板找到 **Material Properties**（材质属性）
3. 点击 **+ New** 创建新材质
4. 将材质重命名为 **`fruit_0_mat`**
5. 设置材质颜色：
   - 点击 **Base Color** 旁边的颜色块
   - 设置为紫色：RGB(128, 0, 128) 或 Hex `#800080`
   - 或者直接拖入贴图

### 2.4 添加贴图（可选，推荐）
1. 在 **Base Color** 旁点击黄色小圆点
2. 选择 **Image Texture**
3. 点击 **Open** 加载准备好的 `fruit_0.png` 贴图
4. 确保模型有正确的UV映射（球体默认有）

---

## 🍒 Step 3: 创建其他9个水果模型

### 方法A: 复制并修改（推荐新手）

#### 3.1 复制第一个模型
1. 选中 `inner0`
2. 按 `Shift + D` 复制
3. 按 `Esc` 取消移动（保持在原位）
4. 将新对象重命名为 **`inner1`**
5. 移动到旁边位置，便于区分：按 `G` → `X` → 输入 `0.2` → `Enter`

#### 3.2 创建独立材质
1. 选中 `inner1`
2. 在 **Material Properties** 中
3. 点击材质名称旁边的 **数字**（如显示 "2"），选择 **Make Single User**
   
   > 或者点击材质名称旁的 `x` 移除，然后 `+ New` 创建新材质

4. 重命名材质为 **`fruit_1_mat`**
5. 设置颜色为樱桃红：RGB(220, 20, 60) Hex `#DC143C`

#### 3.3 重复以上步骤创建 inner2 到 inner9

| 对象名 | 材质名 | 颜色 (Hex) | 颜色说明 |
|--------|--------|------------|----------|
| inner0 | fruit_0_mat | #800080 | 紫色（葡萄）|
| inner1 | fruit_1_mat | #DC143C | 深红（樱桃）|
| inner2 | fruit_2_mat | #FFA500 | 橙色（橙子）|
| inner3 | fruit_3_mat | #a4a416ff | 黄色（柠檬）|
| inner4 | fruit_4_mat | #7CFC00 | 黄绿（猕猴桃）|
| inner5 | fruit_5_mat | #FF6347 | 番茄红 |
| inner6 | fruit_6_mat | #FFDAB9 | 桃色 |
| inner7 | fruit_7_mat | #FFD700 | 金色（菠萝）|
| inner8 | fruit_8_mat | #8B4513 | 棕色（椰子）|
| inner9 | fruit_9_mat | #00FF7F | 绿色（西瓜）|

### 方法B: 使用Python脚本批量创建

1. 切换到 **Scripting** 工作区
2. 点击 **+ New** 创建新脚本
3. 粘贴以下代码：

```python
import bpy
import math

# 定义10种水果的颜色 (RGBA, 0-1范围)
fruit_colors = [
    (0.5, 0.0, 0.5, 1.0),    # 0: 葡萄 - 紫色
    (0.86, 0.08, 0.24, 1.0), # 1: 樱桃 - 深红
    (1.0, 0.65, 0.0, 1.0),   # 2: 橙子 - 橙色
    (1.0, 1.0, 0.0, 1.0),    # 3: 柠檬 - 黄色
    (0.49, 0.99, 0.0, 1.0),  # 4: 猕猴桃 - 黄绿
    (1.0, 0.39, 0.28, 1.0),  # 5: 番茄 - 番茄红
    (1.0, 0.85, 0.73, 1.0),  # 6: 桃子 - 桃色
    (1.0, 0.84, 0.0, 1.0),   # 7: 菠萝 - 金色
    (0.55, 0.27, 0.07, 1.0), # 8: 椰子 - 棕色
    (0.0, 1.0, 0.5, 1.0),    # 9: 西瓜 - 绿色
]

# 清空场景中的所有mesh对象
bpy.ops.object.select_all(action='SELECT')
bpy.ops.object.delete(use_global=False)

# 创建10个水果模型
for i in range(10):
    # 创建UV球体
    bpy.ops.mesh.primitive_uv_sphere_add(
        segments=16, 
        ring_count=8, 
        radius=0.05,
        location=(i * 0.15, 0, 0)  # 排列在一行
    )
    
    # 获取当前对象并重命名
    obj = bpy.context.active_object
    obj.name = f"inner{i}"
    
    # 创建新材质
    mat = bpy.data.materials.new(name=f"fruit_{i}_mat")
    mat.use_nodes = True
    
    # 设置材质颜色
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    if bsdf:
        bsdf.inputs["Base Color"].default_value = fruit_colors[i]
    
    # 应用材质到对象
    if obj.data.materials:
        obj.data.materials[0] = mat
    else:
        obj.data.materials.append(mat)
    
    print(f"Created: inner{i} with material fruit_{i}_mat")

print("✅ 10个水果模型创建完成！")
```

4. 点击 **Run Script** (▶️) 执行

---

## 📐 Step 4: 调整模型（可选）

### 4.1 为不同水果设置不同形状

如果希望每种水果有不同的外形：

```python
# 不同水果的形状参数
fruit_shapes = [
    {"type": "sphere", "size": 0.04},   # 葡萄 - 小球
    {"type": "sphere", "size": 0.05},   # 樱桃 - 小球
    {"type": "sphere", "size": 0.06},   # 橙子
    {"type": "sphere", "size": 0.06, "scale_z": 0.7},  # 柠檬 - 扁椭圆
    {"type": "sphere", "size": 0.05},   # 猕猴桃
    {"type": "sphere", "size": 0.06},   # 番茄
    {"type": "sphere", "size": 0.07, "scale_z": 0.85}, # 桃子
    {"type": "cone", "size": 0.08},     # 菠萝 - 锥形
    {"type": "sphere", "size": 0.08},   # 椰子
    {"type": "sphere", "size": 0.1, "scale_z": 0.7},   # 西瓜 - 大扁球
]
```

### 4.2 应用变换

在导出前，对每个对象应用变换：
1. 选中对象
2. 按 `Ctrl + A`
3. 选择 **All Transforms**

---

## 🎨 Step 5: UV贴图与纹理（进阶）

### 5.1 添加贴图

如果你有准备好的水果贴图（fruit_0.png ~ fruit_9.png）：

1. 选中对象（如 `inner0`）
2. 进入 **Edit Mode** (按 `Tab`)
3. 按 `U` → 选择 **Sphere Projection** 或 **Smart UV Project**
4. 回到 **Object Mode** (按 `Tab`)
5. 在材质节点中添加 **Image Texture** 节点
6. 连接到 **Base Color**

### 5.2 嵌入贴图

FBX可以嵌入贴图，在导出时勾选相关选项。

---

## 📤 Step 6: 导出为FBX文件

### 6.1 选择所有要导出的对象
1. 按 `A` 全选（或在Outliner中选择所有 inner0~inner9）

### 6.2 导出设置
1. 菜单栏 **File** → **Export** → **FBX (.fbx)**
2. 在左侧导出设置面板中配置：

#### Include（包含）选项：
```
☑ Selected Objects          ← 只导出选中的对象
☐ Active Collection
```

#### Transform（变换）选项：
```
Scale: 1.00
☑ Apply Scalings: FBX All
Forward: -Z Forward         ← 重要！Cocos使用-Z作为前方
Up: Y Up                    ← 重要！Cocos使用Y轴向上
☑ Apply Unit
☑ Apply Transform
```

#### Geometry（几何）选项：
```
☑ Apply Modifiers
☐ Loose Edges
☐ Tangent Space
```

#### Armature（骨骼）选项：
```
☐ Add Leaf Bones           ← 水果不需要骨骼
```

#### Bake Animation（烘焙动画）选项：
```
☐ Baked Animation          ← 水果不需要动画
```

### 6.3 命名并保存
1. 导航到你的项目目录：`F:\cocosXiangMu\NewProject_Hcxg\assets\res\`
2. 文件名输入：**`fruit.fbx`**
3. 点击 **Export FBX**

---

## ✅ Step 7: 验证导出结果

### 7.1 检查文件
- 文件大小应该在 100KB ~ 2MB 之间
- 如果嵌入了贴图，文件会更大

### 7.2 在Cocos Creator中验证
1. 打开 Cocos Creator
2. 刷新资源管理器（右键 → Refresh）
3. 在 `assets/res/` 中找到 `fruit.fbx`
4. 展开 FBX 文件，应该能看到：
   ```
   fruit.fbx
   ├── inner0 (prefab)
   ├── inner1 (prefab)
   ├── ...
   ├── inner9 (prefab)
   ├── fruit_0.mesh
   ├── fruit_1.mesh
   ├── ...
   └── fruit_9.mesh
   ```

### 7.3 检查meta文件
打开 `fruit.fbx.meta`，确认 `subMetas` 中包含10个 mesh 和对应的材质。

---

## 🔧 常见问题排查

### 问题1: 导入后模型太大或太小
**解决**: 在Blender中调整模型大小，或在Cocos中调整prefab的scale

### 问题2: 材质颜色不对
**解决**: 
- 确保使用 **Principled BSDF** 着色器
- 检查材质导出设置中是否勾选了嵌入材质

### 问题3: 贴图没有导入
**解决**:
- 在FBX导出时勾选 **Path Mode: Copy** 和 **Embed Textures**
- 或者单独导入贴图到Cocos，手动关联材质

### 问题4: Cocos中mesh名称不对
**解决**: 确保Blender中对象命名为 `inner0`, `inner1` 等，而不是 `fruit_0`

### 问题5: 导入后只有一个mesh
**解决**: 
- 确保在Blender中每个水果是**独立的对象**，而不是一个对象的多个部分
- 检查导出时勾选了 **Selected Objects**

---

## 📊 完整项目结构

导出后，你的项目资源结构应该是：

```
assets/
├── res/
│   ├── fruit.fbx              # 主FBX文件
│   ├── fruit.fbx.meta         # 包含10个子资源的元数据
│   └── fbx/
│       ├── fruit_0.mtl        # 自动生成的材质文件
│       ├── fruit_1.mtl
│       ├── ...
│       └── fruit_9.mtl
│
└── bundles/game/
    ├── fruit0.prefab          # 你需要手动创建的预制体
    ├── fruit1.prefab
    └── ...
```

---

## 🎯 下一步

1. 在Cocos Creator中基于导入的mesh创建预制体
2. 为每个预制体添加 `RigidBody`、`SphereCollider` 和 `Fruit` 组件
3. 将预制体放入 `bundles/game/` 目录

详细步骤请参考 **fruit_implementation_guide.md** 中的 Step 3 部分。

---

## 💡 进阶技巧

### 使用Blender插件
- **Simple Asset Manager**: 管理多个对象的导出
- **Batch Export**: 批量导出多个对象为单独文件

### 优化模型面数
- 葡萄等小水果: 200-400 三角面
- 西瓜等大水果: 400-600 三角面
- 使用 **Decimate** 修改器减少面数

### 使用LOD (Level of Detail)
为远距离显示创建低面数版本，提升性能。

---

*文档创建时间: 2026-01-02*
