/**
 * 音效管理器
 * 合成大西瓜3D - AudioManager
 * 负责背景音乐和音效播放
 */

import { _decorator, Component, AudioSource, AudioClip, resources, assetManager, sys } from 'cc';
import { AudioConfig, BundleNames } from '../utils/Constants';

const { ccclass, property } = _decorator;

@ccclass('AudioManager')
export class AudioManager extends Component {

    @property({ type: AudioSource, tooltip: '背景音乐AudioSource' })
    public bgmSource: AudioSource | null = null;

    @property({ type: AudioSource, tooltip: '音效AudioSource' })
    public sfxSource: AudioSource | null = null;

    /** 音频资源缓存 */
    private _audioClips: Map<string, AudioClip> = new Map();

    /** 是否静音 */
    private _isMuted: boolean = false;

    /** BGM音量 */
    private _bgmVolume: number = AudioConfig.BGM_VOLUME;

    /** SFX音量 */
    private _sfxVolume: number = AudioConfig.SFX_VOLUME;

    /** 单例实例 */
    private static _instance: AudioManager | null = null;

    /** 获取单例 */
    public static get instance(): AudioManager | null {
        return AudioManager._instance;
    }

    /** 是否静音 */
    public get isMuted(): boolean {
        return this._isMuted;
    }

    protected onLoad(): void {
        AudioManager._instance = this;
        this.loadAudioSettings();
    }

    protected onDestroy(): void {
        if (AudioManager._instance === this) {
            AudioManager._instance = null;
        }
    }

    /**
     * 初始化音效管理器
     */
    public async init(): Promise<void> {
        // 确保有AudioSource组件
        if (!this.bgmSource) {
            this.bgmSource = this.node.addComponent(AudioSource);
        }
        if (!this.sfxSource) {
            this.sfxSource = this.node.addComponent(AudioSource);
        }

        // 预加载常用音效
        await this.preloadAudioClips();
    }

    /**
     * 预加载音频资源
     */
    private async preloadAudioClips(): Promise<void> {
        return new Promise((resolve) => {
            assetManager.loadBundle(BundleNames.AUDIO, (err, bundle) => {
                if (err) {
                    console.error('加载音频Bundle失败:', err);
                    resolve();
                    return;
                }

                // 加载所有音频
                const audioNames = ['bgm', 'drop', 'merge', 'great', 'btnClick'];
                let loadedCount = 0;

                audioNames.forEach(name => {
                    bundle.load(name, AudioClip, (err, clip) => {
                        if (!err && clip) {
                            this._audioClips.set(name, clip);
                        }
                        loadedCount++;
                        if (loadedCount >= audioNames.length) {
                            console.log('音频资源加载完成');
                            resolve();
                        }
                    });
                });
            });
        });
    }

    /**
     * 播放背景音乐
     */
    public playBGM(): void {
        if (!this.bgmSource || this._isMuted) {
            return;
        }

        const clip = this._audioClips.get('bgm');
        if (clip) {
            this.bgmSource.clip = clip;
            this.bgmSource.loop = true;
            this.bgmSource.volume = this._bgmVolume;
            this.bgmSource.play();
        }
    }

    /**
     * 停止背景音乐
     */
    public stopBGM(): void {
        if (this.bgmSource) {
            this.bgmSource.stop();
        }
    }

    /**
     * 暂停背景音乐
     */
    public pauseBGM(): void {
        if (this.bgmSource) {
            this.bgmSource.pause();
        }
    }

    /**
     * 恢复背景音乐
     */
    public resumeBGM(): void {
        if (this.bgmSource && !this._isMuted) {
            this.bgmSource.play();
        }
    }

    /**
     * 播放掉落音效
     */
    public playDropSound(): void {
        this.playSFX('drop');
    }

    /**
     * 播放合成音效
     */
    public playMergeSound(): void {
        this.playSFX('merge');
    }

    /**
     * 播放成功音效（合成西瓜）
     */
    public playGreatSound(): void {
        this.playSFX('great');
    }

    /**
     * 播放按钮点击音效
     */
    public playClickSound(): void {
        this.playSFX('btnClick');
    }

    /**
     * 播放音效
     * @param name 音效名称
     */
    public playSFX(name: string): void {
        if (!this.sfxSource || this._isMuted) {
            return;
        }

        const clip = this._audioClips.get(name);
        if (clip) {
            this.sfxSource.playOneShot(clip, this._sfxVolume);
        }
    }

    /**
     * 设置静音
     * @param muted 是否静音
     */
    public setMuted(muted: boolean): void {
        this._isMuted = muted;

        if (muted) {
            this.stopBGM();
        } else {
            this.playBGM();
        }

        this.saveAudioSettings();
    }

    /**
     * 切换静音状态
     */
    public toggleMute(): void {
        this.setMuted(!this._isMuted);
    }

    /**
     * 设置背景音乐音量
     * @param volume 音量 (0-1)
     */
    public setBGMVolume(volume: number): void {
        this._bgmVolume = Math.max(0, Math.min(1, volume));
        if (this.bgmSource) {
            this.bgmSource.volume = this._bgmVolume;
        }
        this.saveAudioSettings();
    }

    /**
     * 设置音效音量
     * @param volume 音量 (0-1)
     */
    public setSFXVolume(volume: number): void {
        this._sfxVolume = Math.max(0, Math.min(1, volume));
        this.saveAudioSettings();
    }

    /**
     * 加载音频设置
     */
    private loadAudioSettings(): void {
        const settings = sys.localStorage.getItem('audio_settings');
        if (settings) {
            try {
                const data = JSON.parse(settings);
                this._isMuted = data.muted || false;
                this._bgmVolume = data.bgmVolume ?? AudioConfig.BGM_VOLUME;
                this._sfxVolume = data.sfxVolume ?? AudioConfig.SFX_VOLUME;
            } catch (e) {
                console.warn('加载音频设置失败');
            }
        }
    }

    /**
     * 保存音频设置
     */
    private saveAudioSettings(): void {
        const settings = {
            muted: this._isMuted,
            bgmVolume: this._bgmVolume,
            sfxVolume: this._sfxVolume
        };
        sys.localStorage.setItem('audio_settings', JSON.stringify(settings));
    }
}
