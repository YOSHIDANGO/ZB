import { playBgm, sfxSelect } from '../Audio.js';

export default class TitleScene extends Phaser.Scene {
    constructor() {
        super({ key: 'TitleScene' });
    }

    preload() {
        this.load.image('title_visual', './assets/title_visual.png');
    }

    create() {
        this._started = false;
        const W = 960;
        const H = 540;

        this.add.image(W / 2, H / 2, 'title_visual')
            .setDisplaySize(W, H);

        playBgm(this, 'title_bgm', { volume: 0.78 });


        this.add.text(12, 12, 'BUILD v5', {
            fontSize: '12px',
            fontFamily: 'Arial Black, Impact, sans-serif',
            color: '#ffffff',
            stroke: '#000000',
            strokeThickness: 4,
        }).setOrigin(0, 0);

        const startText = this.add.text(W / 2, 485, 'GAME START', {
            fontSize: '28px',
            fontFamily: 'Arial Black, Impact, sans-serif',
            color: '#ffffff',
            stroke: '#000000',
            strokeThickness: 5,
        }).setOrigin(0.5);

        this.tweens.add({
            targets: startText,
            alpha: 0.25,
            yoyo: true,
            repeat: -1,
            duration: 700,
        });

        // ===== DEBUG ENDING LINK START =====
        // 最終調整が終わったら、このブロックごとコメントアウトまたは削除すればOK。
        const endingCheckText = this.add.text(W - 18, H - 16, 'ENDING CHECK', {
            fontSize: '16px',
            fontFamily: 'Arial Black, Impact, sans-serif',
            color: '#8fd3ff',
            stroke: '#000000',
            strokeThickness: 4,
            backgroundColor: 'rgba(0,0,0,0.0)',
            padding: { x: 6, y: 4 },
        }).setOrigin(1, 1).setInteractive({ useHandCursor: true });

        this.tweens.add({
            targets: endingCheckText,
            alpha: 0.35,
            yoyo: true,
            repeat: -1,
            duration: 900,
        });

        endingCheckText.on('pointerdown', (pointer) => {
            if (this._started) return;
            this._started = true;
            pointer?.event?.stopPropagation?.();
            this.input.keyboard.removeAllListeners();
            this.input.removeAllListeners();
            sfxSelect();
            this.cameras.main.fade(240, 0, 0, 0);
            this.time.delayedCall(260, () => {
                this.scene.start('EndingScene', {
                    score: 123456,
                    lives: 2,
                    stageName: 'ENDING CHECK',
                });
            });
        });
        // ===== DEBUG ENDING LINK END =====

        this.input.keyboard.once('keydown-Z', () => this._start());
        this.input.keyboard.once('keydown-X', () => this._start());
        this.input.keyboard.once('keydown-SPACE', () => this._start());
        this.input.on('pointerdown', (pointer, currentlyOver) => {
            if (this._started) return;
            if (currentlyOver && currentlyOver.length > 0) return;
            this._start();
        });

        const onBtn = () => this._start();
        document.getElementById('bp')?.addEventListener('pointerdown', onBtn, { once: true });
        document.getElementById('bs')?.addEventListener('pointerdown', onBtn, { once: true });
    }

    async _start() {
        if (this._started) return;
        this._started = true;

        try {
            const el = document.documentElement;
            if (el.requestFullscreen && !document.fullscreenElement) {
                await el.requestFullscreen();
            }
        } catch (e) {}

        try {
            if (screen.orientation && screen.orientation.lock) {
                await screen.orientation.lock('landscape');
            }
        } catch (e) {}

        try {
            if (window.game?.scale) {
                window.game.scale.refresh();
            }
        } catch (e) {}

        sfxSelect();
        this.cameras.main.fade(400, 0, 0, 0);
        this.time.delayedCall(420, () => {
            this.input.keyboard.removeAllListeners();
            this.scene.start('DialogueScene', {
                dialogueKey: 'intro',
                nextScene: 'GameScene',
                nextData: { stageIdx: 0, sectionIdx: 0 },
            });
        });
    }
}
