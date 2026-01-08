/**
 * UI背景设置器
 * 在运行时为UI组件动态添加美观的背景效果
 */

import { _decorator, Component, Node, Sprite, Color, UITransform, SpriteFrame, resources, assetManager, UIOpacity, Graphics, Size, Vec3 } from 'cc';

const { ccclass, property, executeInEditMode } = _decorator;

@ccclass('UIBackgroundSetup')
export class UIBackgroundSetup extends Component {

    @property({ type: Node, tooltip: '分数面板节点' })
    public scorePanel: Node | null = null;

    @property({ type: Node, tooltip: '暂停面板内容区域' })
    public pausePanelContent: Node | null = null;

    @property({ type: Node, tooltip: '游戏结束面板内容区域' })
    public gameOverPanelContent: Node | null = null;

    // 背景颜色配置
    @property({ tooltip: '分数面板背景颜色' })
    public scorePanelBgColor: Color = new Color(0, 30, 60, 180);

    @property({ tooltip: '暂停面板背景颜色' })
    public pausePanelBgColor: Color = new Color(20, 10, 40, 220);

    @property({ tooltip: '边框发光颜色' })
    public borderGlowColor: Color = new Color(0, 200, 255, 150);

    protected start(): void {
        this.setupBackgrounds();
    }

    /**
     * 设置所有背景
     */
    private setupBackgrounds(): void {
        // 为分数面板添加背景
        if (this.scorePanel) {
            this.addBackgroundToNode(this.scorePanel, this.scorePanelBgColor, new Size(220, 140));
        }

        // 为暂停面板内容区域添加装饰背景
        if (this.pausePanelContent) {
            this.addPanelDecoration(this.pausePanelContent, this.pausePanelBgColor, new Size(400, 350));
        }

        // 为游戏结束面板添加装饰背景
        if (this.gameOverPanelContent) {
            this.addPanelDecoration(this.gameOverPanelContent, this.pausePanelBgColor, new Size(400, 400));
        }
    }

    /**
     * 为节点添加背景
     */
    private addBackgroundToNode(targetNode: Node, bgColor: Color, size: Size): void {
        // 检查是否已经存在背景
        let bgNode = targetNode.getChildByName('DynamicBackground');
        if (!bgNode) {
            bgNode = new Node('DynamicBackground');
            // 插入到第一个位置，确保在其他子节点之下
            targetNode.insertChild(bgNode, 0);

            // 添加 UITransform
            const uiTransform = bgNode.addComponent(UITransform);
            uiTransform.setContentSize(size);

            // 添加 Graphics 组件绘制圆角矩形
            const graphics = bgNode.addComponent(Graphics);
            this.drawRoundedRect(graphics, size, 15, bgColor, this.borderGlowColor);

            // 添加透明度组件
            const opacity = bgNode.addComponent(UIOpacity);
            opacity.opacity = 255;

            // 调整位置使其居中于内容
            bgNode.setPosition(0, 0, 0);
        }
    }

    /**
     * 为面板添加装饰背景
     */
    private addPanelDecoration(targetNode: Node, bgColor: Color, size: Size): void {
        // 检查是否已经存在装饰背景
        let decorNode = targetNode.getChildByName('PanelDecoration');
        if (!decorNode) {
            decorNode = new Node('PanelDecoration');
            // 插入到第一个位置
            targetNode.insertChild(decorNode, 0);

            // 添加 UITransform
            const uiTransform = decorNode.addComponent(UITransform);
            uiTransform.setContentSize(size);

            // 添加 Graphics 组件绘制装饰背景
            const graphics = decorNode.addComponent(Graphics);
            this.drawPanelBackground(graphics, size, 20, bgColor, this.borderGlowColor);

            // 添加透明度组件
            const opacity = decorNode.addComponent(UIOpacity);
            opacity.opacity = 255;

            // 调整位置
            decorNode.setPosition(0, 50, 0);
        }
    }

    /**
     * 绘制圆角矩形背景
     */
    private drawRoundedRect(graphics: Graphics, size: Size, radius: number, fillColor: Color, strokeColor: Color): void {
        const halfWidth = size.width / 2;
        const halfHeight = size.height / 2;

        graphics.clear();

        // 设置填充颜色
        graphics.fillColor = fillColor;
        graphics.strokeColor = strokeColor;
        graphics.lineWidth = 2;

        // 绘制圆角矩形路径
        graphics.moveTo(-halfWidth + radius, -halfHeight);
        graphics.lineTo(halfWidth - radius, -halfHeight);
        graphics.arc(halfWidth - radius, -halfHeight + radius, radius, -Math.PI / 2, 0, false);
        graphics.lineTo(halfWidth, halfHeight - radius);
        graphics.arc(halfWidth - radius, halfHeight - radius, radius, 0, Math.PI / 2, false);
        graphics.lineTo(-halfWidth + radius, halfHeight);
        graphics.arc(-halfWidth + radius, halfHeight - radius, radius, Math.PI / 2, Math.PI, false);
        graphics.lineTo(-halfWidth, -halfHeight + radius);
        graphics.arc(-halfWidth + radius, -halfHeight + radius, radius, Math.PI, Math.PI * 1.5, false);
        graphics.close();

        graphics.fill();
        graphics.stroke();
    }

    /**
     * 绘制面板装饰背景（带渐变效果）
     */
    private drawPanelBackground(graphics: Graphics, size: Size, radius: number, fillColor: Color, strokeColor: Color): void {
        const halfWidth = size.width / 2;
        const halfHeight = size.height / 2;

        graphics.clear();

        // 绘制主背景
        graphics.fillColor = fillColor;
        graphics.strokeColor = strokeColor;
        graphics.lineWidth = 3;

        // 绘制圆角矩形路径
        graphics.moveTo(-halfWidth + radius, -halfHeight);
        graphics.lineTo(halfWidth - radius, -halfHeight);
        graphics.arc(halfWidth - radius, -halfHeight + radius, radius, -Math.PI / 2, 0, false);
        graphics.lineTo(halfWidth, halfHeight - radius);
        graphics.arc(halfWidth - radius, halfHeight - radius, radius, 0, Math.PI / 2, false);
        graphics.lineTo(-halfWidth + radius, halfHeight);
        graphics.arc(-halfWidth + radius, halfHeight - radius, radius, Math.PI / 2, Math.PI, false);
        graphics.lineTo(-halfWidth, -halfHeight + radius);
        graphics.arc(-halfWidth + radius, -halfHeight + radius, radius, Math.PI, Math.PI * 1.5, false);
        graphics.close();

        graphics.fill();
        graphics.stroke();

        // 绘制内部装饰线条
        const innerStrokeColor = new Color(strokeColor.r, strokeColor.g, strokeColor.b, 50);
        graphics.strokeColor = innerStrokeColor;
        graphics.lineWidth = 1;

        // 绘制内部边框
        const innerRadius = radius - 5;
        const innerHalfWidth = halfWidth - 8;
        const innerHalfHeight = halfHeight - 8;

        graphics.moveTo(-innerHalfWidth + innerRadius, -innerHalfHeight);
        graphics.lineTo(innerHalfWidth - innerRadius, -innerHalfHeight);
        graphics.arc(innerHalfWidth - innerRadius, -innerHalfHeight + innerRadius, innerRadius, -Math.PI / 2, 0, false);
        graphics.lineTo(innerHalfWidth, innerHalfHeight - innerRadius);
        graphics.arc(innerHalfWidth - innerRadius, innerHalfHeight - innerRadius, innerRadius, 0, Math.PI / 2, false);
        graphics.lineTo(-innerHalfWidth + innerRadius, innerHalfHeight);
        graphics.arc(-innerHalfWidth + innerRadius, innerHalfHeight - innerRadius, innerRadius, Math.PI / 2, Math.PI, false);
        graphics.lineTo(-innerHalfWidth, -innerHalfHeight + innerRadius);
        graphics.arc(-innerHalfWidth + innerRadius, -innerHalfHeight + innerRadius, innerRadius, Math.PI, Math.PI * 1.5, false);
        graphics.close();

        graphics.stroke();
    }
}
