import { playSfx, playLoopedSfx, stopLoopedSfx } from '../Audio.js';

const W = 960;
const H = 540;

export const RANDOM_EVENT_CONFIG = {
    blackout: {
        key: 'blackout',
        label: '停電',
        chance: 0.09,
        durationMin: 9000,
        durationMax: 9000,
        overlayAlpha: 0.90,
        fadeIn: 260,
        fadeOut: 520,
        lightScaleX: 1.35,
        lightScaleY: 1.24,
        offsetY: -6,
        soundNearRadius: 320,
        footstepIntervalMin: 550,
        footstepIntervalMax: 1050,
        moanIntervalMin: 1900,
        moanIntervalMax: 3400,
    },
    bloodRain: {
        key: 'bloodRain',
        label: '血の雨',
        chance: 0.15,
        durationMin: 12000,
        durationMax: 12000,
        speedMultiplier: 2.0,
        damageMultiplier: 1.25,
        tintAlpha: 0.10,
        fadeIn: 220,
        fadeOut: 420,
        dropCount: 72,
        rainVolume: 0.24,
        dropSpeedMin: 620,
        dropSpeedMax: 900,
        dropLengthMin: 18,
        dropLengthMax: 34,
        sway: 28,
        slant: 0.32,
    },
};

function pickDuration(cfg) {
    return Phaser.Math.Between(cfg.durationMin, cfg.durationMax);
}

function pickEventKey() {
    const total = RANDOM_EVENT_CONFIG.blackout.chance + RANDOM_EVENT_CONFIG.bloodRain.chance;
    const roll = Math.random() * total;
    return roll < RANDOM_EVENT_CONFIG.blackout.chance ? 'blackout' : 'bloodRain';
}

export class RandomEventController {
    constructor(scene) {
        this.scene = scene;
        this.activeKey = null;
        this._timer = null;
        this._rainDrops = [];
        this._nextFootstepAt = 0;
        this._nextMoanAt = 0;

        this._ensureSpotlightTexture();
        this._buildLayers();
    }

    _ensureSpotlightTexture() {
        const key = 'fx_blackout_spotlight';
        if (this.scene.textures.exists(key)) return;

        const g = this.scene.make.graphics({ x: 0, y: 0, add: false });
        const size = 256;
        const cx = size / 2;
        const cy = size / 2;
        for (let i = 12; i >= 1; i--) {
            const t = i / 12;
            const alpha = Math.pow(t, 1.6) * 0.22;
            g.fillStyle(0xffffff, alpha);
            g.fillEllipse(cx, cy, size * t * 0.88, size * t * 0.66);
        }
        g.generateTexture(key, size, size);
        g.destroy();
    }

    _buildLayers() {
        const depthBase = 99970;

        this._blackoutRt = this.scene.add.renderTexture(0, 0, W, H)
            .setOrigin(0, 0)
            .setScrollFactor(0)
            .setDepth(depthBase)
            .setAlpha(0)
            .setVisible(false);

        this._bloodTint = this.scene.add.rectangle(W / 2, H / 2, W, H, 0x660000, 0)
            .setScrollFactor(0)
            .setDepth(depthBase + 1)
            .setVisible(false);

        this._rainGraphics = this.scene.add.graphics()
            .setScrollFactor(0)
            .setDepth(depthBase + 2)
            .setAlpha(0)
            .setVisible(false);

        this._eventLabel = this.scene.add.text(W / 2, 96, '', {
            fontSize: '30px',
            fontFamily: 'Arial Black,sans-serif',
            color: '#ffe7e7',
            stroke: '#000000',
            strokeThickness: 6,
        }).setOrigin(0.5).setScrollFactor(0).setDepth(depthBase + 3).setAlpha(0);
    }

    destroy() {
        this.endImmediate();
        this._timer?.remove();
        this._blackoutRt?.destroy();
        this._bloodTint?.destroy();
        this._rainGraphics?.destroy();
        this._eventLabel?.destroy();
    }

    hasActiveEvent() {
        return !!this.activeKey;
    }

    getEnemySpeedMultiplier() {
        if (this.activeKey !== 'bloodRain') return 1;
        return RANDOM_EVENT_CONFIG.bloodRain.speedMultiplier;
    }

    getEnemyDamageMultiplier() {
        if (this.activeKey !== 'bloodRain') return 1;
        return RANDOM_EVENT_CONFIG.bloodRain.damageMultiplier;
    }

    maybeTriggerWaveEvent(options = {}) {
        const { bossActive = false, midBossActive = false } = options;
        if (this.activeKey || bossActive || midBossActive) return false;

        const totalChance = RANDOM_EVENT_CONFIG.blackout.chance + RANDOM_EVENT_CONFIG.bloodRain.chance;
        if (Math.random() >= totalChance) return false;

        this.start(pickEventKey());
        return true;
    }

    start(eventKey) {
        const cfg = RANDOM_EVENT_CONFIG[eventKey];
        if (!cfg) return;

        this.endImmediate();
        this.activeKey = eventKey;

        if (eventKey === 'blackout') {
            this._startBlackout(cfg);
        } else if (eventKey === 'bloodRain') {
            this._startBloodRain(cfg);
        }

        const duration = pickDuration(cfg);
        this._timer = this.scene.time.delayedCall(duration, () => this.stop());
    }

    stop() {
        if (!this.activeKey) return;
        const key = this.activeKey;
        const cfg = RANDOM_EVENT_CONFIG[key];
        this.activeKey = null;
        this._timer?.remove();
        this._timer = null;

        if (key === 'blackout') {
            this.scene.tweens.add({
                targets: this._blackoutRt,
                alpha: 0,
                duration: cfg.fadeOut,
                onComplete: () => {
                    if (!this.activeKey) {
                        this._blackoutRt.setVisible(false);
                        this._blackoutRt.clear();
                    }
                },
            });
        } else if (key === 'bloodRain') {
            this.scene.tweens.add({
                targets: [this._bloodTint, this._rainGraphics],
                alpha: 0,
                duration: cfg.fadeOut,
                onComplete: () => {
                    if (!this.activeKey) {
                        this._bloodTint.setVisible(false).setFillStyle(0x660000, 0);
                        this._rainGraphics.setVisible(false).clear();
                        stopLoopedSfx('event_rain_loop');
                    }
                },
            });
        }
    }

    endImmediate() {
        this._timer?.remove();
        this._timer = null;
        this.activeKey = null;

        this.scene.tweens.killTweensOf(this._blackoutRt);
        this.scene.tweens.killTweensOf(this._bloodTint);
        this.scene.tweens.killTweensOf(this._rainGraphics);
        this.scene.tweens.killTweensOf(this._eventLabel);

        stopLoopedSfx('event_rain_loop');
        this._blackoutRt.setAlpha(0).setVisible(false).clear();
        this._bloodTint.setAlpha(0).setVisible(false).setFillStyle(0x660000, 0);
        this._rainGraphics.setAlpha(0).setVisible(false).clear();
        this._eventLabel.setAlpha(0).setText('');
        this._rainDrops.length = 0;
        this._nextFootstepAt = 0;
        this._nextMoanAt = 0;
    }

    _showLabel(text) {
        this._eventLabel.setText(text).setAlpha(0).setScale(0.96).setVisible(true);
        this.scene.tweens.add({ targets: this._eventLabel, alpha: 1, scale: 1, duration: 180 });
        this.scene.tweens.add({ targets: this._eventLabel, alpha: 0, duration: 700, delay: 900 });
    }

    _startBlackout(cfg) {
        this._nextFootstepAt = this.scene.time.now + 500;
        this._nextMoanAt = this.scene.time.now + 900;
        this._blackoutRt.setVisible(true).setAlpha(0);
        this.scene.tweens.add({ targets: this._blackoutRt, alpha: 1, duration: cfg.fadeIn });
    }

    _startBloodRain(cfg) {
        playLoopedSfx('event_rain_loop', 'rain_loop', { volume: cfg.rainVolume });
        this._bloodTint.setVisible(true).setAlpha(0).setFillStyle(0x660000, cfg.tintAlpha);
        this._rainGraphics.setVisible(true).setAlpha(0).clear();
        this._rainDrops = Array.from({ length: cfg.dropCount }, () => ({
            x: Phaser.Math.Between(-40, W + 40),
            y: Phaser.Math.Between(-H, H),
            speed: Phaser.Math.Between(cfg.dropSpeedMin, cfg.dropSpeedMax),
            len: Phaser.Math.Between(cfg.dropLengthMin, cfg.dropLengthMax),
            sway: Phaser.Math.FloatBetween(0.75, 1.25),
        }));
        this.scene.tweens.add({ targets: [this._bloodTint, this._rainGraphics], alpha: 1, duration: cfg.fadeIn });
    }

    update(time, delta, player) {
        if (this.activeKey === 'blackout') {
            this._updateBlackout(player, time);
        } else if (this.activeKey === 'bloodRain') {
            this._updateBloodRain(time, delta);
        }
    }

    _updateBlackout(player, time) {
        if (!player) return;
        const cfg = RANDOM_EVENT_CONFIG.blackout;
        const rt = this._blackoutRt;
        const cam = this.scene.cam || this.scene.cameras.main;
        const spriteHeight = player.spr?.displayHeight || 140;
        const spriteWidth = player.spr?.displayWidth || 80;
        const screenX = player.x - cam.scrollX + (spriteWidth * 0.18);
        const screenY = player.y - cam.scrollY - (spriteHeight * 0.26) + cfg.offsetY;

        const tex = this.scene.textures.get('fx_blackout_spotlight');
        const src = tex?.getSourceImage?.();
        const spotW = (src?.width || 256) * cfg.lightScaleX;
        const spotH = (src?.height || 256) * cfg.lightScaleY;
        const eraseX = screenX - (spotW * 0.5);
        const eraseY = screenY - (spotH * 0.5);

        rt.clear();
        rt.fill(0x000000, cfg.overlayAlpha);
        rt.erase('fx_blackout_spotlight', eraseX, eraseY, cfg.lightScaleX, cfg.lightScaleY);
        this._updateBlackoutAudio(player, time);
    }

    _getBlackoutTargets() {
        const foes = [];
        if (Array.isArray(this.scene._enemies)) foes.push(...this.scene._enemies.filter((e) => e && !e.dead && e.active));
        if (this.scene._boss && !this.scene._boss.dead && this.scene._boss.active) foes.push(this.scene._boss);
        if (this.scene._midBoss && !this.scene._midBoss.dead && this.scene._midBoss.active) foes.push(this.scene._midBoss);
        return foes;
    }

    _updateBlackoutAudio(player, time) {
        const cfg = RANDOM_EVENT_CONFIG.blackout;
        const foes = this._getBlackoutTargets();
        if (!foes.length) return;

        let nearest = null;
        let nearestDist = Infinity;
        for (const foe of foes) {
            const dx = foe.x - player.x;
            const dy = foe.y - player.y;
            const dist = Math.hypot(dx, dy);
            if (dist < nearestDist) {
                nearestDist = dist;
                nearest = foe;
            }
        }

        if (nearest && time >= this._nextFootstepAt && nearestDist <= cfg.soundNearRadius) {
            const proximity = 1 - Phaser.Math.Clamp((nearestDist - 70) / (cfg.soundNearRadius - 70), 0, 1);
            const volume = 0.10 + proximity * 0.22;
            const footstepKey = nearestDist <= 150
                ? Phaser.Utils.Array.GetRandom(['blackout_footstep_walk', 'blackout_footstep_run'])
                : 'blackout_footstep_walk';
            playSfx(footstepKey, { volume });
            this._nextFootstepAt = time + Phaser.Math.Between(cfg.footstepIntervalMin, cfg.footstepIntervalMax);
        }

        if (time >= this._nextMoanAt) {
            const moanRadius = cfg.soundNearRadius + 170;
            if (nearestDist <= moanRadius) {
                const proximity = 1 - Phaser.Math.Clamp((nearestDist - 100) / (moanRadius - 100), 0, 1);
                const volume = 0.12 + proximity * 0.26;
                const moanKey = Phaser.Utils.Array.GetRandom(['blackout_moan_1', 'blackout_moan_2']);
                playSfx(moanKey, { volume });
            }
            this._nextMoanAt = time + Phaser.Math.Between(cfg.moanIntervalMin, cfg.moanIntervalMax);
        }
    }

    _updateBloodRain(time, delta) {
        const cfg = RANDOM_EVENT_CONFIG.bloodRain;
        const dt = delta / 1000;
        const g = this._rainGraphics;
        g.clear();
        g.lineStyle(2, 0xff3c3c, 0.34);

        for (const drop of this._rainDrops) {
            drop.y += drop.speed * dt;
            drop.x += drop.speed * cfg.slant * dt * drop.sway;
            if (drop.y > H + 30 || drop.x > W + 60) {
                drop.x = Phaser.Math.Between(-90, W + 20);
                drop.y = Phaser.Math.Between(-140, -10);
                drop.speed = Phaser.Math.Between(cfg.dropSpeedMin, cfg.dropSpeedMax);
                drop.len = Phaser.Math.Between(cfg.dropLengthMin, cfg.dropLengthMax);
                drop.sway = Phaser.Math.FloatBetween(0.75, 1.25);
            }
            const wiggle = Math.sin((time * 0.0045) + drop.y * 0.02) * cfg.sway;
            g.beginPath();
            g.moveTo(drop.x + wiggle, drop.y);
            g.lineTo(drop.x - drop.len * cfg.slant + wiggle, drop.y - drop.len);
            g.strokePath();
        }
    }
}
