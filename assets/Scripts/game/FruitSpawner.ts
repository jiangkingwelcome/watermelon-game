/**
 * 水果生成器
 * 合成大西瓜3D - FruitSpawner
 * 负责生成水果和控制下一个水果预览
 */

import { _decorator, Component, Node, Prefab, instantiate, Vec3, resources, AssetManager, assetManager, RigidBody, Collider, SphereCollider, ERigidBodyType } from 'cc';
import { Fruit } from './Fruit';
import { FruitDataList, getRandomSpawnLevel, getFruitConfig, SPAWN_MAX_LEVEL } from './FruitData';
import { GameConfig, BundleNames } from '../utils/Constants';

const { ccclass, property } = _decorator;

@ccclass('FruitSpawner')
export class FruitSpawner extends Component {

    @property({ type: [Prefab], tooltip: '水果预制体数组，按等级0-9顺序' })
    public fruitPrefabs: Prefab[] = [];

    @property({ type: Node, tooltip: '水果生成的父节点' })
    public fruitContainer: Node | null = null;

    /** 当前准备生成的水果等级 */
    private _currentLevel: number = 0;

    /** 下一个水果等级 */
    private _nextLevel: number = 0;

    /** 生成等级范围控制 */
    private _minSpawnLevel: number = 0;
    private _maxSpawnLevel: number = SPAWN_MAX_LEVEL;

    /** 记录上一次生成的水果，用于防止连发 */
    private _lastLevel: number = -1;

    /** 混沌系统参数 */
    private _jitter: number = 2.0;
    private _maxInitialSpin: number = 8;
    private _jumpForce: number = 2.0;

    /** 是否可以生成水果 */
    private _canSpawn: boolean = true;

    /** 合成回调函数 */
    private _onMergeCallback: ((fruit1: Fruit, fruit2: Fruit) => void) | null = null;

    /** 下一个水果更新回调 */
    private _onNextFruitCallback: ((level: number) => void) | null = null;

    /** 预制体加载完成 */
    private _prefabsLoaded: boolean = false;

    /** Bundle引用 */
    private _gameBundle: AssetManager.Bundle | null = null;

    /** 获取是否可以生成 */
    public get canSpawn(): boolean {
        return this._canSpawn && this._prefabsLoaded;
    }

    /** 获取当前水果等级 */
    public get currentLevel(): number {
        return this._currentLevel;
    }

    /** 获取下一个水果等级 */
    public get nextLevel(): number {
        return this._nextLevel;
    }

    /**
     * 初始化生成器
     */
    public async init(onMergeCallback: (fruit1: Fruit, fruit2: Fruit) => void, onNextFruitCallback?: (level: number) => void): Promise<void> {
        this._onMergeCallback = onMergeCallback;
        if (onNextFruitCallback) {
            this._onNextFruitCallback = onNextFruitCallback;
        }

        this.fruitPrefabs = new Array(11).fill(null);
        this._prefabsLoaded = false;
        await this.loadFruitPrefabs();

        this._currentLevel = this.getSmartRandomLevel();
        this._nextLevel = this.getSmartRandomLevel();
        this._canSpawn = true;

        this.updatePreview();
    }

    /**
     * 加载水果预制体
     */
    private async loadFruitPrefabs(): Promise<void> {
        return new Promise((resolve, reject) => {
            assetManager.loadBundle(BundleNames.GAME, (err, bundle) => {
                if (err) {
                    reject(err);
                    return;
                }
                this._gameBundle = bundle;
                const loadPromises: Promise<void>[] = [];
                for (let i = 0; i <= 9; i++) {
                    const prefabName = `fruit${i}`;
                    loadPromises.push(new Promise((res, rej) => {
                        bundle.load(prefabName, Prefab, (err, prefab) => {
                            if (err) {
                                rej(err);
                                return;
                            }
                            this.fruitPrefabs[i] = prefab;
                            res();
                        });
                    }));
                }
                Promise.all(loadPromises).then(() => {
                    this._prefabsLoaded = true;
                    resolve();
                }).catch(reject);
            });
        });
    }

    /**
     * 在指定位置生成水果
     */
    public spawnFruit(worldX: number, worldZ: number = 0): Node | null {
        if (!this._canSpawn || !this._prefabsLoaded) return null;

        const prefab = this.fruitPrefabs[this._currentLevel];
        if (!prefab) return null;

        // 应用超强抖动 (Jitter)
        const jitterX = (Math.random() - 0.5) * this._jitter * 2;
        const jitterZ = (Math.random() - 0.5) * 5.0; // Z轴也给一定波动
        const finalX = worldX + jitterX;
        const finalZ = worldZ + jitterZ;

        const halfWidth = GameConfig.CONTAINER.WIDTH / 2 - 0.5;
        const limitedX = Math.max(-halfWidth, Math.min(halfWidth, finalX));

        const fruitNode = instantiate(prefab);

        if (this.fruitContainer) {
            this.fruitContainer.addChild(fruitNode);
        } else {
            this.node.addChild(fruitNode);
        }

        fruitNode.setWorldPosition(new Vec3(limitedX, GameConfig.SPAWN_HEIGHT, finalZ));

        const config = getFruitConfig(this._currentLevel);
        if (config) {
            fruitNode.setScale(new Vec3(config.scale, config.scale, config.scale));
        }

        this._configurePhysics(fruitNode, config);

        // 物理随机性
        const rb = fruitNode.getComponent(RigidBody);
        if (rb) {
            const randomSpin = new Vec3(
                (Math.random() - 0.5) * this._maxInitialSpin,
                (Math.random() - 0.5) * this._maxInitialSpin,
                (Math.random() - 0.5) * this._maxInitialSpin
            );
            rb.setAngularVelocity(randomSpin);

            const randomV = new Vec3((Math.random() - 0.5) * this._jumpForce, 0, (Math.random() - 0.5) * this._jumpForce);
            rb.setLinearVelocity(randomV);
        }

        let fruit = fruitNode.getComponent(Fruit);
        if (!fruit) {
            fruit = fruitNode.addComponent(Fruit);
        }
        fruit.init(this._currentLevel, this._onMergeCallback!);

        this._canSpawn = false;
        this.scheduleOnce(() => {
            this._currentLevel = this._nextLevel;
            this._nextLevel = this.getSmartRandomLevel();
            this.updatePreview();
            this._canSpawn = true;
        }, 0.05);

        return fruitNode;
    }

    public spawnMergedFruit(level: number, position: Vec3): Node | null {
        if (level < 0 || level > 9) return null;
        const prefab = this.fruitPrefabs[level];
        if (!prefab) return null;
        const fruitNode = instantiate(prefab);
        if (this.fruitContainer) this.fruitContainer.addChild(fruitNode);
        else this.node.addChild(fruitNode);
        fruitNode.setWorldPosition(position);
        const config = getFruitConfig(level);
        if (config) fruitNode.setScale(new Vec3(config.scale, config.scale, config.scale));
        this._configurePhysics(fruitNode, config);
        let fruit = fruitNode.getComponent(Fruit);
        if (!fruit) fruit = fruitNode.addComponent(Fruit);
        fruit.init(level, this._onMergeCallback!);
        return fruitNode;
    }

    private _configurePhysics(node: Node, config: any): void {
        let rb = node.getComponent(RigidBody);
        if (!rb) rb = node.addComponent(RigidBody);
        rb.type = ERigidBodyType.DYNAMIC;
        rb.mass = config?.mass || 1;
        rb.useCCD = true;
        let collider = node.getComponent(SphereCollider);
        if (!collider) collider = node.addComponent(SphereCollider);
        collider.radius = config?.radius || 0.05;
    }

    private getSmartRandomLevel(): number {
        const min = this._minSpawnLevel;
        const max = this._maxSpawnLevel;
        const weights: number[] = [];
        let totalWeight = 0;
        for (let l = min; l <= max; l++) {
            const w = Math.max(10, 100 - (l - min) * 30);
            weights.push(w);
            totalWeight += w;
        }
        const doRandom = () => {
            let rnd = Math.random() * totalWeight;
            for (let i = 0; i < weights.length; i++) {
                if (rnd < weights[i]) return min + i;
                rnd -= weights[i];
            }
            return max;
        };
        let randomLevel = doRandom();
        if (randomLevel === this._lastLevel && (max > min)) randomLevel = doRandom();
        this._lastLevel = randomLevel;
        return randomLevel;
    }

    public setChaosParams(jitter: number, spin: number, jump: number = 2.0): void {
        this._jitter = jitter;
        this._maxInitialSpin = spin;
        this._jumpForce = jump;
    }

    public setSpawnRange(min: number, max: number): void {
        this._minSpawnLevel = min;
        this._maxSpawnLevel = max;
    }

    private updatePreview(): void {
        if (this._onNextFruitCallback) this._onNextFruitCallback(this._currentLevel);
    }

    public getAllFruits(): Fruit[] {
        const fruits: Fruit[] = [];
        const container = this.fruitContainer || this.node;
        container.children.forEach(child => {
            const fruit = child.getComponent(Fruit);
            if (fruit) fruits.push(fruit);
        });
        return fruits;
    }

    public clearAllFruits(): void {
        const container = this.fruitContainer || this.node;
        for (let i = container.children.length - 1; i >= 0; i--) {
            const child = container.children[i];
            if (child.getComponent(Fruit)) child.destroy();
        }
    }

    public reset(): void {
        this._lastLevel = -1;
        this._currentLevel = this.getSmartRandomLevel();
        this._nextLevel = this.getSmartRandomLevel();
        this._canSpawn = true;
        this.updatePreview();
    }
}
