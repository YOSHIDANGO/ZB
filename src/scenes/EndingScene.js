import { DIALOGUE, BACKGROUND_DATA } from '../GameData.js';
import { playBgm, sfxSelect } from '../Audio.js';

const W = 960;
const H = 540;
const TOP_H = 286;
const BOTTOM_H = H - TOP_H;
const ENDING_ACTOR_SCALE = 1.42;

const ENDING_BG_KEYS = [
    BACKGROUND_DATA.school_corridor.key,
    BACKGROUND_DATA.school_hall.key,
    BACKGROUND_DATA.school_gate.key,
    BACKGROUND_DATA.residential.key,
    BACKGROUND_DATA.shopping_street.key,
    BACKGROUND_DATA.station_front.key,
    BACKGROUND_DATA.station_inside.key,
    BACKGROUND_DATA.station_platform.key,
    BACKGROUND_DATA.train_inside.key,
    BACKGROUND_DATA.city_station_front.key,
    BACKGROUND_DATA.city_office_street.key,
    BACKGROUND_DATA.city_downtown.key,
];

const ENDING_ENEMY_POOL = [
    { sheet: 'highschool_girl_sheet', anim: 'e_highschool_girl_walk' },
    { sheet: 'office_lady_sheet', anim: 'e_office_lady_walk' },
    { sheet: 'security_guard_sheet', anim: 'e_security_guard_walk' },
    { sheet: 'girl_uniform_sheet', anim: 'e_girl_uniform_walk' },
    { sheet: 'boy_student_sheet', anim: 'e_boy_student_walk' },
    { sheet: 'girl_gym_sheet', anim: 'e_girl_gym_walk' },
    { sheet: 'yankee_boy_sheet', anim: 'e_yankee_boy_walk' },
    { sheet: 'yankee_girl_sheet', anim: 'e_yankee_girl_walk' },
    { sheet: 'housewife_sheet', anim: 'e_housewife_walk' },
    { sheet: 'shopper_sheet', anim: 'e_shopper_walk' },
    { sheet: 'clerk_sheet', anim: 'e_clerk_walk' },
    { sheet: 'college_girl_sheet', anim: 'e_college_girl_walk' },
    { sheet: 'courier_sheet', anim: 'e_courier_walk' },
    { sheet: 'salaryman_sheet', anim: 'e_salaryman_walk' },
    { sheet: 'station_staff_sheet', anim: 'e_station_staff_walk' },
    { sheet: 'passenger_sheet', anim: 'e_passenger_walk' },
    { sheet: 'model_sheet', anim: 'e_model_walk' },
    { sheet: 'influencer_sheet', anim: 'e_influencer_walk' },
    { sheet: 'secretary_sheet', anim: 'e_secretary_walk' },
    { sheet: 'receptionist_sheet', anim: 'e_receptionist_walk' },
    { sheet: 'hostess_sheet', anim: 'e_hostess_walk' },
    { sheet: 'cabaret_girl_sheet', anim: 'e_cabaret_girl_walk' },
    { sheet: 'gal_sheet', anim: 'e_gal_walk' },
];

export default class EndingScene extends Phaser.Scene {
    constructor() {
        super({ key: 'EndingScene' });
    }

    init(data) {
        this._score = data.score || 0;
        this._lives = data.lives || 0;
        this._stageName = data.stageName || '';
        this._endingEnemies = [];
        this._enemyTweens = [];
    }

    create() {
        this._finished = false;
        playBgm(this, 'ending_bgm', { volume: 0.74 });

        this.add.rectangle(W / 2, H / 2, W, H, 0x000000, 1);

        const topMaskShape = this.make.graphics({ x: 0, y: 0, add: false });
        topMaskShape.fillRect(0, 0, W, TOP_H);
        const topMask = topMaskShape.createGeometryMask();

        const bottomMaskShape = this.make.graphics({ x: 0, y: 0, add: false });
        bottomMaskShape.fillRect(0, TOP_H + 6, W, BOTTOM_H - 6);
        const bottomMask = bottomMaskShape.createGeometryMask();

        this._bgIndex = 0;
        this._bg = this.add.image(W / 2, TOP_H / 2 + 22, ENDING_BG_KEYS[this._bgIndex])
            .setDisplaySize(W, TOP_H + 64)
            .setAlpha(0.74);
        this._bg.setMask(topMask);

        this.time.addEvent({
            delay: 3600,
            loop: true,
            callback: () => {
                this._bgIndex = (this._bgIndex + 1) % ENDING_BG_KEYS.length;
                this.cameras.main.flash(160, 0, 0, 0, false);
                this._bg.setTexture(ENDING_BG_KEYS[this._bgIndex]);
                this._rerollEndingEnemies(topMask);
            },
        });

        const tint = this.add.rectangle(W / 2, TOP_H / 2, W, TOP_H, 0x0d0018, 0.36);
        tint.setMask(topMask);

        const hero = this.add.sprite(668, TOP_H - 16, 'player_sheet', 0)
            .setScale(ENDING_ACTOR_SCALE)
            .setOrigin(0.5, 1);
        hero.play('p_walk');
        hero.setMask(topMask);
        this.tweens.add({
            targets: hero,
            y: hero.y - 4,
            duration: 220,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut',
        });
        this.tweens.add({
            targets: hero,
            x: hero.x + 7,
            duration: 760,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut',
        });

        const speedLines = this.add.graphics();
        speedLines.setMask(topMask);
        this.time.addEvent({
            delay: 90,
            loop: true,
            callback: () => {
                speedLines.clear();
                speedLines.lineStyle(2, 0xffffff, 0.10);
                for (let i = 0; i < 9; i++) {
                    const y = 50 + (i * 24) + Phaser.Math.Between(-6, 6);
                    const x1 = Phaser.Math.Between(16, W - 160);
                    const x2 = x1 + Phaser.Math.Between(42, 110);
                    speedLines.beginPath();
                    speedLines.moveTo(x1, y);
                    speedLines.lineTo(x2, y);
                    speedLines.strokePath();
                }
            },
        });

        this._rerollEndingEnemies(topMask);

        const stageText = this.add.text(W - 28, 24, this._stageName || 'FINAL STAGE CLEAR', {
            fontSize: '16px',
            fontFamily: 'Arial Black, sans-serif',
            color: '#ffcc88',
            stroke: '#000000',
            strokeThickness: 4,
        }).setOrigin(1, 0);
        stageText.setMask(topMask);

        const endingLines = (DIALOGUE.ending || []).map(line => `${line.speaker}  ${line.text}`);
        const credits = [
            '',
            'ZOMBIE PANIC BELT ACTION',
            '',
            ...endingLines,
            '',
            'STAFF ROLL',
            '',
            'GAME DESIGN / DIRECTION',
            'YOU',
            '',
            'PROGRAM SUPPORT',
            'ChatGPT',
            '',
            'TITLE / NORMAL / BOSS / ENDING BGM',
            'temporary placeholders',
            '',
            'RUSH BGM',
            'William Tell Overture',
            '',
            `FINAL SCORE   ${this._score.toLocaleString()}`,
            `LIVES LEFT    ${this._lives}`,
            '',
            'THANK YOU FOR PLAYING',
            '',
        ];

        this.add.rectangle(W / 2, TOP_H + (BOTTOM_H / 2), W, BOTTOM_H, 0x050505, 0.94);
        this.add.rectangle(W / 2, TOP_H + 24, W - 40, 1, 0xffffff, 0.08);

        const creditsContainer = this.add.container(0, TOP_H + BOTTOM_H + 30);
        creditsContainer.setMask(bottomMask);

        const roll = this.add.text(W / 2, 0, credits.join('\n'), {
            fontSize: '22px',
            fontFamily: 'Arial Black, sans-serif',
            color: '#f4f4f4',
            align: 'center',
            lineSpacing: 8,
            stroke: '#000000',
            strokeThickness: 4,
            wordWrap: { width: W - 120, useAdvancedWrap: true },
        }).setOrigin(0.5, 0);
        creditsContainer.add(roll);

        this.tweens.add({
            targets: creditsContainer,
            y: TOP_H - roll.height - 24,
            duration: 32000,
            ease: 'Linear',
            onComplete: () => {
                this._finished = true;
                this._showFinishPrompt();
            },
        });

        this.time.delayedCall(2400, () => this._bindSkip());
    }

    _rerollEndingEnemies(topMask) {
        this._enemyTweens.forEach((tween) => tween.stop());
        this._enemyTweens = [];
        this._endingEnemies.forEach((enemy) => enemy.destroy());
        this._endingEnemies = [];

        const picks = Phaser.Utils.Array.Shuffle([...ENDING_ENEMY_POOL]).slice(0, 3);
        const baseX = [140, 238, 336];

        picks.forEach((cfg, idx) => {
            if (!this.textures.exists(cfg.sheet)) {
                return;
            }

            const enemy = this.add.sprite(baseX[idx], TOP_H - 16 + idx, cfg.sheet, 0)
                .setScale(ENDING_ACTOR_SCALE)
                .setOrigin(0.5, 1)
                .setTint(0xffd8d8);

            if (this.anims.exists(cfg.anim)) {
                enemy.play(cfg.anim);
            }

            enemy.setMask(topMask);
            this._endingEnemies.push(enemy);

            this._enemyTweens.push(this.tweens.add({
                targets: enemy,
                y: enemy.y - 4,
                duration: 240 + (idx * 35),
                yoyo: true,
                repeat: -1,
                ease: 'Sine.easeInOut',
            }));
            this._enemyTweens.push(this.tweens.add({
                targets: enemy,
                x: enemy.x + 10,
                duration: 700 + (idx * 80),
                yoyo: true,
                repeat: -1,
                ease: 'Sine.easeInOut',
            }));
        });
    }

    _bindSkip() {
        const go = () => this._toTitle();
        this.input.keyboard.once('keydown-Z', go);
        this.input.keyboard.once('keydown-X', go);
        this.input.keyboard.once('keydown-SPACE', go);
        this.input.once('pointerdown', go);
        document.getElementById('bp')?.addEventListener('pointerdown', go, { once: true });
        document.getElementById('bs')?.addEventListener('pointerdown', go, { once: true });
    }

    _showFinishPrompt() {
        const endText = this.add.text(W / 2, TOP_H - 56, 'THE END', {
            fontSize: '42px',
            fontFamily: 'Arial Black, sans-serif',
            color: '#ffe38a',
            stroke: '#000000',
            strokeThickness: 7,
        }).setOrigin(0.5);
        const prompt = this.add.text(W / 2, H - 24, 'PUNCH / Z でタイトルへ', {
            fontSize: '18px',
            fontFamily: 'Arial Black, sans-serif',
            color: '#ffffff',
            stroke: '#000000',
            strokeThickness: 4,
        }).setOrigin(0.5, 1);
        this.tweens.add({ targets: [endText, prompt], alpha: 0.25, yoyo: true, repeat: -1, duration: 800 });
    }

    _toTitle() {
        sfxSelect();
        this.input.keyboard.removeAllListeners();
        this.cameras.main.fade(300, 0, 0, 0);
        this.time.delayedCall(320, () => {
            this.scene.start('TitleScene');
        });
    }
}
