import { STAGES, DIALOGUE } from '../GameData.js';
import { playBgm, sfxPunch1, sfxPunch2, sfxPunch3, sfxShot, sfxDie, sfxItem, sfxBossRoar } from '../Audio.js';
import { Player, Bullet, ItemDrop } from '../entities/Player.js';
import { Enemy, AcidBullet, _spawnAcidSplash } from '../entities/Enemy.js';
import { Boss } from '../entities/Boss.js';
import { HudController } from '../systems/HudController.js';
import { WaveController } from '../systems/WaveController.js';
import { FxController } from '../systems/FxController.js';
import { RandomEventController } from '../systems/RandomEventController.js';
import { RushRewardItem, RocketBullet, SlashWave, TransformSystem, _spawnExplosion } from '../entities/RushReward.js';

const W = 960, H = 540;
const WALK_AREA = { minY: 350, maxY: 500 };
const WORLD_W = 2400;

function clamp(v, mn, mx) { return Math.max(mn, Math.min(mx, v)); }

// ─────────────────────────────────────────────────────────────
//  GAME SCENE  ─ 各システムを呼ぶ司令塔
// ─────────────────────────────────────────────────────────────
export default class GameScene extends Phaser.Scene {
    constructor() { super({ key: 'GameScene' }); }

    init(data) {
        this._stageIdx   = data.stageIdx   || 0;
        this._sectionIdx = data.sectionIdx || 0;
        this._carryScore = data.score  || 0;
        this._carryLives = data.lives  != null ? data.lives : 3;
    }

    create() {
        // ── セクションデータ ──────────────────────────────────
        this._stage   = STAGES[this._stageIdx];
        this._section = this._stage.sections[this._sectionIdx];

        // ── 状態 ─────────────────────────────────────────────
        this._enemies     = [];
        this._bullets     = [];
        this._acidBullets = [];   // ★ 酸液弾リスト
        this._items       = [];
        this._rushRewards = [];   // ★ Rush報酬アイテムリスト
        this._rockets     = [];   // ★ ロケット弾リスト
        this._slashes     = [];   // ★ 斬撃波リスト
        this._boss        = null;
        this._midBoss     = null;
        this._sectionDone = false;
        this._combatTime  = 0;
        this._hitStopMs   = 0;
        this._enemyAttackSlots = [];
        this._rushMode = false;
        this._rushIntensity = 1;

        this._playNormalBgm();

        // ── ワールド構築 ──────────────────────────────────────
        this._buildWorld();

        // ── 入力 ─────────────────────────────────────────────
        this.cursors = this.input.keyboard.createCursorKeys();
        this.keys    = this.input.keyboard.addKeys({
            z: Phaser.Input.Keyboard.KeyCodes.Z,
            x: Phaser.Input.Keyboard.KeyCodes.X,
            c: Phaser.Input.Keyboard.KeyCodes.C,
        });
        this._touch = this.registry.get('touchController');

        // ── プレイヤー ────────────────────────────────────────
        const startX = W * 0.5;
        const startY = Math.round((WALK_AREA.minY + WALK_AREA.maxY) * 0.5);
        this._player = new Player(this, startX, startY);
        this._player.score = this._carryScore;
        this._player.lives = this._carryLives;

        // ── カメラ ────────────────────────────────────────────
        this.cam = this.cameras.main;
        this.cam.setBounds(0, 0, WORLD_W, H);
        this.cam.startFollow(this._player, true, .07, .07);
        this.cam.setDeadzone(100, 50);

        this._rushOverlay = this.add.rectangle(W / 2, H / 2, W, H, 0xff2222, 0)
            .setScrollFactor(0).setDepth(99989).setVisible(false);

        // ── サブシステム初期化 ─────────────────────────────────
        this._hud       = new HudController(this);
        this._fx        = new FxController(this);
        this._wave      = new WaveController(
            this, this._stage, this._section,
            this._stageIdx, this._sectionIdx
        );
        this._fxEvent    = new RandomEventController(this);
        this._transform = new TransformSystem(this);  // ★ 変身システム

        // WaveController の boss/midBoss 参照をミラー
        const wc = this._wave;
        Object.defineProperty(this, '_boss',    { get: () => wc._boss,    set: v => { wc._boss = v; } });
        Object.defineProperty(this, '_midBoss', { get: () => wc._midBoss, set: v => { wc._midBoss = v; } });

        // ── 最初のウェーブ ────────────────────────────────────
        this._wave.spawnWave(this.cam);

        // フェードイン & ステージイントロ
        this.cam.fadeIn(400);
        this._showStageIntro();
    }

    // ═══════════════════════════════════════════════════════
    //  WORLD BUILD
    // ═══════════════════════════════════════════════════════
    _buildWorld() {
        const bgKey = this._section.bgKey;
        for (let i = 0; i < 3; i++) {
            this.add.image(i * 960, 0, bgKey).setOrigin(0, 0).setDisplaySize(960, H);
        }
    }

    // ═══════════════════════════════════════════════════════
    //  STAGE INTRO
    // ═══════════════════════════════════════════════════════
    _showStageIntro() {
        const title    = `STAGE ${this._stageIdx + 1}`;
        const subtitle = this._stage?.name || this._section?.name || '';
        const panel = this.add.rectangle(W / 2, H * 0.26, 420, 92, 0x000000, 0.0)
            .setScrollFactor(0).setDepth(99994);
        const t1 = this.add.text(W / 2, H * 0.26 - 18, title, {
            fontSize: '34px', fontFamily: 'Arial Black,sans-serif', color: '#ffe27a',
            stroke: '#000', strokeThickness: 6,
        }).setOrigin(.5).setScrollFactor(0).setDepth(99995).setAlpha(0);
        const t2 = this.add.text(W / 2, H * 0.26 + 18, subtitle, {
            fontSize: '18px', fontFamily: 'Arial Black,sans-serif', color: '#ffffff',
            stroke: '#000', strokeThickness: 4,
        }).setOrigin(.5).setScrollFactor(0).setDepth(99995).setAlpha(0);
        panel.setScale(0.92);
        this.tweens.add({ targets: [panel, t1, t2], alpha: 1, scale: 1, duration: 220, ease: 'Quad.out' });
        this.time.delayedCall(1150, () => {
            this.tweens.add({
                targets: [panel, t1, t2], alpha: 0, y: '-=18', duration: 420, ease: 'Quad.in',
                onComplete: () => { panel.destroy(); t1.destroy(); t2.destroy(); },
            });
        });
    }

    // ═══════════════════════════════════════════════════════
    //  BANNER / OVERLAY
    // ═══════════════════════════════════════════════════════
    showBanner(text, color = '#ffffff', dur = 1400) {
        this._hud.showBanner(text, color, dur);
    }

    getEnemySpeedMultiplier() {
        const base = this._fxEvent ? this._fxEvent.getEnemySpeedMultiplier() : 1;
        return base * (this._rushMode ? (1.14 + (this._rushIntensity - 1) * 0.06) : 1);
    }

    getEnemyDamageMultiplier() {
        const base = this._fxEvent ? this._fxEvent.getEnemyDamageMultiplier() : 1;
        return base * (this._rushMode ? (1.08 + (this._rushIntensity - 1) * 0.04) : 1);
    }
    _showOverlay(main, sub, prompt, mainColor = '#ffffff') {
        this._hud.showOverlay(main, sub, prompt, mainColor);
    }

    getPlayerAnimKey(baseKey) {
        if (!this._transform?.active || !this._transform._costume) return baseKey;
        const prefix = `${this._transform._costume}_`;
        if (!baseKey.startsWith('p_')) return baseKey;
        const transformedKey = `${prefix}${baseKey.slice(2)}`;
        return this.anims.exists(transformedKey) ? transformedKey : baseKey;
    }

    syncPlayerTransformVisual(player, fallbackToIdle = false) {
        if (!player?.spr) return;
        const currentKey = player.spr.anims.currentAnim?.key || 'p_idle';
        let baseKey = currentKey;

        const activeCostume = this._transform?._costume;
        if (activeCostume && currentKey.startsWith(`${activeCostume}_`)) {
            baseKey = `p_${currentKey.slice(activeCostume.length + 1)}`;
        }
        if (currentKey.startsWith('costume_rush_1_') || currentKey.startsWith('costume_rush_2_') || currentKey.startsWith('costume_rush_3_')) {
            const idx = currentKey.indexOf('_', 'costume_rush_'.length);
            baseKey = `p_${currentKey.slice(idx + 1)}`;
        }
        if (fallbackToIdle) baseKey = 'p_idle';

        const nextKey = this.getPlayerAnimKey(baseKey);
        const currentFrameIndex = player.spr.frame?.name;
        player.spr.play(nextKey, true);
        if (typeof currentFrameIndex === 'number' && player.spr.anims.currentAnim) {
            const frames = player.spr.anims.currentAnim.frames;
            const clamped = Phaser.Math.Clamp(currentFrameIndex, 0, frames.length - 1);
            player.spr.setFrame(frames[clamped].frame.name);
        }
    }


    // ═══════════════════════════════════════════════════════
    //  FX 委譲
    // ═══════════════════════════════════════════════════════
    spawnHitFx(x, y, big = false)            { this._fx.spawnHitFx(x, y, big); }
    spawnBlood(x, y, type = 'hit', dir = 0) { this._fx.spawnBlood(x, y, type, dir); }
    _spawnDmgNum(x, y, n, col)              { this._fx.spawnDmgNum(x, y, n, col); }
    _spawnCritText(x, y)                     { this._fx.spawnCritText(x, y); }
    _spawnSpecialText()                      { this._fx.spawnSpecialText(); }
    _spawnBossChargeFx(x, y, color)          { this._fx.spawnBossChargeFx(x, y, color); }
    _spawnBossDashTrail(x, y, dir, color)    { this._fx.spawnBossDashTrail(x, y, dir, color); }
    _spawnBossShockwave(x, y, color)         { this._fx.spawnBossShockwave(x, y, color); }
    _spawnSummonMarker(x, y, color)          { this._fx.spawnSummonMarker(x, y, color); }


    cameraImpact(level = 'light') {
        const presets = {
            light:   { duration: 70,  intensity: 0.0018, alpha: 0.06, color: 0xffffff },
            medium:  { duration: 110, intensity: 0.0032, alpha: 0.08, color: 0xfff0d6 },
            heavy:   { duration: 150, intensity: 0.0052, alpha: 0.11, color: 0xffd0a0 },
            danger:  { duration: 180, intensity: 0.0060, alpha: 0.13, color: 0xff4444 },
        };
        const cfg = presets[level] || presets.light;
        this.cam.shake(cfg.duration, cfg.intensity);
        const flash = this.add.rectangle(W / 2, H / 2, W, H, cfg.color, cfg.alpha).setScrollFactor(0).setDepth(99992);
        this.tweens.add({ targets: flash, alpha: 0, duration: cfg.duration, onComplete: () => flash.destroy() });
    }

    cameraRushPulse() {
        this.cameraImpact('danger');
        if (this._rushPulseTimer) {
            this._rushPulseTimer.remove(false);
            this._rushPulseTimer = null;
        }
        this.cam.setZoom(1.04);
        this.cam.shake(120, 0.003);
        this._rushPulseTimer = this.time.delayedCall(120, () => {
            this.cam.setZoom(1);
            this._rushPulseTimer = null;
        });
    }

    getCombatTime() {
        return this._combatTime || 0;
    }

    applyHitStop(ms = 60) {
        this._hitStopMs = Math.max(this._hitStopMs || 0, ms);
    }

    startRushMode(intensity = 1) {
        this._rushMode = true;
        this._rushIntensity = intensity;
        if (this._rushOverlay) this._rushOverlay.setVisible(true);
        this.playRushBgm();
    }

    endRushMode() {
        this._rushMode = false;
        this._rushIntensity = 1;
        if (this._rushOverlay) this._rushOverlay.setAlpha(0).setVisible(false);
        if (!((this._boss && !this._boss.dead) || (this._midBoss && !this._midBoss.dead))) {
            this._playNormalBgm();
        }
    }

    isRushModeActive() {
        return !!this._rushMode;
    }

    requestEnemyAttackSlot(enemy, time, priority = 9999) {
        const limit = this._rushMode ? 3 : 2;
        this._enemyAttackSlots = (this._enemyAttackSlots || []).filter(slot => slot.enemy?.active && !slot.enemy?.dead && slot.expires > time);
        const held = this._enemyAttackSlots.find(slot => slot.enemy === enemy);
        if (held) {
            held.expires = time + 220;
            held.priority = priority;
            return true;
        }
        if (this._enemyAttackSlots.length < limit) {
            this._enemyAttackSlots.push({ enemy, expires: time + 220, priority });
            return true;
        }
        return false;
    }

    releaseEnemyAttackSlot(enemy) {
        if (!this._enemyAttackSlots) return;
        this._enemyAttackSlots = this._enemyAttackSlots.filter(slot => slot.enemy !== enemy);
    }

    getEnemyAttackSlotBias(enemy) {
        if (!this._enemyAttackSlots?.length) return 0;
        const idx = this._enemyAttackSlots.findIndex(slot => slot.enemy === enemy);
        if (idx < 0) return 0;
        const patterns = this._enemyAttackSlots.length >= 3 ? [-1, 1, 0] : [-1, 1];
        return patterns[idx] || 0;
    }

    _updateRushVisuals(time) {
        if (!this._rushOverlay) return;
        if (!this._rushMode) {
            this._rushOverlay.setAlpha(0);
            return;
        }
        const alpha = 0.05 + Math.max(0, Math.sin(time * 0.018)) * (0.05 + this._rushIntensity * 0.015);
        this._rushOverlay.setVisible(true).setAlpha(alpha);
    }

    // ═══════════════════════════════════════════════════════
    //  ACID BULLET 生成  ★ Enemy._stepAcid から呼ばれる
    // ═══════════════════════════════════════════════════════
    _spawnAcidBullet(x, y, tx, ty, dmg) {
        const ab = new AcidBullet(this, x, y, tx, ty, dmg);
        this._acidBullets.push(ab);
    }

    // ═══════════════════════════════════════════════════════
    //  ACID BULLET 更新 & 当たり判定
    // ═══════════════════════════════════════════════════════
    _updateAcidBullets(time, dt) {
        const p = this._player;

        for (const ab of this._acidBullets) {
            if (!ab.active || ab.dead) continue;
            ab.step(time, dt);

            // ── 飛行中も含めてプレイヤーに当たり判定 ──────────────────
            // 着弾点だけでなく放物線上どこでも当たるようにする
            if (p.dead) continue;

            // プレイヤーの当たり矩形（胴体中央を基準）
            // player.y は足元なので、頭〜腰あたりをカバーする縦長ボックス
            const pCX = p.x;
            const pCY = p.y - 80;   // 胴体中央Y（足元 - 80 ≈ 胸あたり）
            const hitW = 36;        // 横半径
            const hitH = 72;        // 縦半径（頭〜腰をカバー）

            const dx = Math.abs(ab.x - pCX);
            const dy = Math.abs(ab.y - pCY);

            if (dx < hitW && dy < hitH) {
                _spawnAcidSplash(this, ab.x, ab.y);
                const acidFlash = this.add.rectangle(W / 2, H / 2, W, H, 0x00ff44, 0.10)
                    .setScrollFactor(0).setDepth(99993);
                this.tweens.add({ targets: acidFlash, alpha: 0, duration: 220, onComplete: () => acidFlash.destroy() });
                this._spawnAcidHitText(p.x, p.y - 100);
                p.takeHit(ab.dmg, 0, -40, time);
                ab.kill();
            }
        }

        this._acidBullets = this._acidBullets.filter(ab => ab.active && !ab.dead);
    }

    // 酸ヒット時のテキスト演出
    _spawnAcidHitText(x, y) {
        const t = this.add.text(x, y, 'ACID!', {
            fontSize: '26px', fontFamily: 'Arial Black,sans-serif',
            color: '#44ff44', stroke: '#004400', strokeThickness: 5,
        }).setOrigin(.5).setDepth(y + 14);
        t.setScale(0.75);
        this.tweens.add({
            targets: t, y: y - 44, alpha: 0, scale: 1.1, duration: 680,
            ease: 'Cubic.easeOut', onComplete: () => t.destroy(),
        });
    }

    // ═══════════════════════════════════════════════════════
    //  WaveController 委譲
    // ═══════════════════════════════════════════════════════
    spawnSupportEnemies(x, y, count = 1) {
        this._wave.spawnSupportEnemies(x, y, count);
    }

    // ═══════════════════════════════════════════════════════
    //  SPECIAL
    // ═══════════════════════════════════════════════════════
    performSpecial(player) {
        this._spawnSpecialText();
        this.applyHitStop(145);
        this.cameraImpact('heavy');
        sfxShot();
        this.showBanner('SPECIAL', '#ffe27a', 520);
        const flash = this.add.rectangle(W / 2, H / 2, W, H, 0xfff1a8, .24).setScrollFactor(0).setDepth(99994);
        this.tweens.add({ targets: flash, alpha: 0, duration: 220, onComplete: () => flash.destroy() });
        this.time.delayedCall(70, () => {
            const afterFlash = this.add.rectangle(W / 2, H / 2, W, H, 0xff8844, 0.10).setScrollFactor(0).setDepth(99994);
            this.tweens.add({ targets: afterFlash, alpha: 0, duration: 160, onComplete: () => afterFlash.destroy() });
        });
        const ring = this.add.circle(player.x, player.y - 70, 34, 0xffcf55, .18).setDepth(player.y + 8);
        ring.setScale(0.4);
        this.tweens.add({ targets: ring, scale: 6.4, alpha: 0, duration: 280, onComplete: () => ring.destroy() });
        const ring2 = this.add.circle(player.x, player.y - 70, 26, 0xff8844, .14).setDepth(player.y + 7);
        ring2.setScale(0.5);
        this.tweens.add({ targets: ring2, scale: 4.6, alpha: 0, duration: 220, delay: 60, onComplete: () => ring2.destroy() });

        const foes = [...this._enemies];
        if (this._boss    && !this._boss.dead)    foes.push(this._boss);
        if (this._midBoss && !this._midBoss.dead) foes.push(this._midBoss);

        // スペシャル範囲内の酸液弾も消す（爽快感）
        for (const ab of this._acidBullets) {
            if (!ab.active || ab.dead) continue;
            const dx = ab.x - player.x, dy = ab.y - player.y;
            if (Math.sqrt(dx * dx + dy * dy) <= 190) ab.kill();
        }

        let hitCount = 0;
        for (const f of foes) {
            if (f.dead || !f.active) continue;
            const dx = f.x - player.x, dy = f.y - player.y;
            const dist = Math.sqrt(dx * dx + dy * dy);
            if (dist <= 190) {
                const power = dist < 120 ? 70 : 48;
                const kb    = (dx >= 0 ? 1 : -1) * (dist < 120 ? 420 : 320);
                const hit   = f.takeHit(power, kb, -36, this.getCombatTime());
                if (hit) {
                    hitCount++;
                    player.addCombo();
                    player.addScore(Math.floor((f.pts || 150) * 0.2));
                    player.addSpecial(8);
                    this.applyHitStop(dist < 120 ? 135 : 95);
                    this.spawnHitFx(f.x, f.y - 88, true);
                    this.spawnBlood(f.x, f.y - 60, 'critical', 0);
                    this._spawnDmgNum(f.x, f.y - 90, power, '#ffe27a');
                }
            }
        }
        if (hitCount === 0) player.addSpecial(18);
    }

    // ═══════════════════════════════════════════════════════
    //  BULLET
    // ═══════════════════════════════════════════════════════
    // ═══════════════════════════════════════════════════════
    //  RUSH REWARD  ─ WaveController から呼ばれる
    // ═══════════════════════════════════════════════════════
    dropRushReward(x, y) {
        const ry  = clamp(y, WALK_AREA.minY + 10, WALK_AREA.maxY - 10);
        const item = new RushRewardItem(this, x, ry);
        this._rushRewards.push(item);
    }

    _updateRushRewards(time) {
        const p = this._player;
        for (const it of this._rushRewards) {
            if (it.taken) continue;
            it.step(time);
            // 拾得判定
            if (Math.abs(p.x - it.x) < 48 && Math.abs(p.y - it.y) < 56) {
                it.taken = true;
                sfxItem();
                // 拾得演出：アイテム消去
                this.tweens.add({
                    targets : it._container,
                    scale   : 2.8,
                    alpha   : 0,
                    duration: 300,
                    onComplete: () => it.destroy(),
                });
                // 変身起動
                this._transform.activate(p);
            }
        }
        this._rushRewards = this._rushRewards.filter(it => !it.taken);
    }

    // ═══════════════════════════════════════════════════════
    //  TRANSFORM-AWARE fireBullet
    //  変身中 → ロケット / 通常 → 既存バレット
    // ═══════════════════════════════════════════════════════
    fireBullet(player) {
        if (this._transform.active) {
            this._fireRocket(player);
        } else {
            this._fireNormalBullet(player);
        }
    }

    _fireNormalBullet(player) {
        const d = player.dir === 'right' ? 1 : -1;
        const dispW = player.spr ? player.spr.displayWidth  : 160;
        const dispH = player.spr ? player.spr.displayHeight : 220;
        const extraDownScale = Math.max(0, dispH - 184) * 0.45;
        const muzzleX = player.x + d * Math.max(52, dispW * 0.34);
        const muzzleY = player.y - (140 + extraDownScale);
        const flashX  = player.x + d * Math.max(62, dispW * 0.40);
        const flashY  = muzzleY - 2;
        const b = new Bullet(this, muzzleX, muzzleY, d);
        this._bullets.push(b);
        const mx = this.add.circle(flashX, flashY, 10, 0xffcc66, .9).setDepth(player.y + 5);
        this.tweens.add({ targets: mx, scale: 2.8, alpha: 0, duration: 90, onComplete: () => mx.destroy() });
    }

    _fireRocket(player) {
        const d      = player.dir === 'right' ? 1 : -1;
        const dispW  = player.spr ? player.spr.displayWidth  : 160;
        const dispH  = player.spr ? player.spr.displayHeight : 220;
        const muzzleX = player.x + d * Math.max(60, dispW * 0.40);
        const muzzleY = player.y - (130 + Math.max(0, dispH - 184) * 0.45);
        const r = new RocketBullet(this, muzzleX, muzzleY, d);
        this._rockets.push(r);
        sfxShot(); // 発射音は共用
    }

    // ── ロケット弾更新 & 当たり判定 ──────────────────────────
    _updateRockets(time, dt) {
        for (const r of this._rockets) {
            if (!r.active || r.dead) continue;
            r.step(time, dt);
        }

        for (const r of this._rockets) {
            if (!r.active || r.dead) continue;
            const foes = [...this._enemies];
            if (this._boss    && !this._boss.dead)    foes.push(this._boss);
            if (this._midBoss && !this._midBoss.dead) foes.push(this._midBoss);

            for (const f of foes) {
                if (f.dead || !f.active) continue;
                const dispH    = f.spr ? f.spr.displayHeight : 180;
                const hitHalfW = Math.max(40, (f.spr ? f.spr.displayWidth : 96) * 0.30);
                const hitTopY  = f.y - dispH * 0.92;
                const hitBotY  = f.y - dispH * 0.08;
                if (Math.abs(f.x - r.x) <= hitHalfW && r.y >= hitTopY && r.y <= hitBotY) {
                    this._rocketExplode(r.x, r.y, r.bdir, f);
                    r.dead = true; r.destroy(); break;
                }
            }
        }
        this._rockets = this._rockets.filter(r => r.active && !r.dead);
    }

    // ── 爆発ダメージ処理 ─────────────────────────────────────
    _rocketExplode(ex, ey, dir, directTarget = null) {
        _spawnExplosion(this, ex, ey);
        const blastRadius = 170;
        const foes = [...this._enemies];
        if (this._boss    && !this._boss.dead)    foes.push(this._boss);
        if (this._midBoss && !this._midBoss.dead) foes.push(this._midBoss);

        for (const f of foes) {
            if (f.dead || !f.active) continue;

            const dispH = f.spr ? f.spr.displayHeight : 180;
            const dispW = f.spr ? f.spr.displayWidth  : 96;
            const hitHalfW = Math.max(40, dispW * 0.30);
            const hitTopY = f.y - dispH * 0.92;
            const hitBottomY = f.y - dispH * 0.08;
            const closestX = Phaser.Math.Clamp(ex, f.x - hitHalfW, f.x + hitHalfW);
            const closestY = Phaser.Math.Clamp(ey, hitTopY, hitBottomY);
            const dx = closestX - ex;
            const dy = closestY - ey;
            const dist = Math.sqrt(dx * dx + dy * dy);
            const isDirectHit = f === directTarget;

            if (!isDirectHit && dist >= blastRadius) continue;

            const dmg = isDirectHit
                ? 72
                : Math.floor(34 + 42 * (1 - dist / blastRadius));
            const knockDir = (f.x >= ex ? 1 : -1) || dir || 1;
            const kb = isDirectHit
                ? knockDir * 180
                : knockDir * Math.max(60, 150 - dist * 0.45);
            const hit = f.takeHit(dmg, kb, -28, this.getCombatTime());
            if (hit) {
                this._player.addCombo();
                this._player.addSpecial(14);
                this._player.addScore(Math.floor((f.pts || 150) * 0.16));
                this.spawnHitFx(f.x, f.y - 80, true);
                this.spawnBlood(f.x, f.y - 60, 'critical', knockDir > 0 ? 1 : -1);
                this._spawnDmgNum(f.x, f.y - 90, dmg, '#ff8800');
            }
        }
        this.cameraImpact('heavy');
    }

    // ═══════════════════════════════════════════════════════
    //  TRANSFORM-AWARE checkMelee
    //  変身中 → 斬撃波 / 通常 → 既存パンチ
    // ═══════════════════════════════════════════════════════
    checkMelee(player, phase) {
        if (this._transform.active) {
            this._checkSlash(player, phase);
        } else {
            this._checkNormalMelee(player, phase);
        }
    }

    _checkNormalMelee(player, phase) {
        const d     = player.dir === 'right' ? 1 : -1;
        const reach = phase === 3 ? 204 : 168;
        const dmg   = phase === 1 ? 14 : phase === 2 ? 19 : 30;
        let hitAny  = false;

        const foes = [...this._enemies];
        if (this._boss    && !this._boss.dead)    foes.push(this._boss);
        if (this._midBoss && !this._midBoss.dead) foes.push(this._midBoss);

        for (const f of foes) {
            if (f.dead || !f.active) continue;
            const dx = f.x - player.x, dy = Math.abs(f.y - player.y);
            if (dx * d > 0 && Math.abs(dx) < reach && dy < 104) {
                const base = f.pts || 150;
                const hit  = f.takeHit(dmg, d * (phase === 3 ? 320 : 220), phase === 3 ? -48 : -8, this.getCombatTime());
                if (hit) {
                    hitAny = true; player.addCombo(); player.addSpecial(12);
                    player.addScore(Math.floor(base * .12));
                    this.spawnHitFx(f.x, f.y - 88, phase !== 1);
                    const bdir = d > 0 ? 1 : -1;
                    this.spawnBlood(f.x, f.y - 60, phase === 3 ? 'critical' : 'hit', bdir);
                    this._spawnDmgNum(f.x, f.y - 90, dmg, phase === 3 ? '#ff6644' : '#ffdd44');
                    if      (phase === 1) sfxPunch1();
                    else if (phase === 2) sfxPunch2();
                    else { sfxPunch3(); this.cam.shake(65, .004); }
                    this.applyHitStop(phase === 3 ? 90 : 55);
                    this.cam.shake(phase === 3 ? 60 : 25, phase === 3 ? .004 : .0018);
                }
            }
        }
        if (hitAny && phase === 3) {
            const fl = this.add.rectangle(W / 2, H / 2, W, H, 0xffffff, .14).setScrollFactor(0).setDepth(99993);
            this.tweens.add({ targets: fl, alpha: 0, duration: 130, onComplete: () => fl.destroy() });
        }
    }

    // ── 斬撃波発射 ───────────────────────────────────────────
    _checkSlash(player, phase) {
        const d   = player.dir === 'right' ? 1 : -1;
        // 斬撃波を生成（phaseごとに速度・ダメージが上がる）
        const spawnX = player.x + d * 40;
        const spawnY = player.y - 90;
        const sw = new SlashWave(this, spawnX, spawnY, d);
        sw._dmg    = phase === 1 ? 22 : phase === 2 ? 32 : 48;
        sw._phase  = phase;
        sw._owner  = player;
        this._slashes.push(sw);

        if      (phase === 1) sfxPunch1();
        else if (phase === 2) sfxPunch2();
        else { sfxPunch3(); this.cam.shake(50, .003); }
    }

    // ── 斬撃波更新 & 当たり判定 ──────────────────────────────
    _updateSlashes(time, dt) {
        for (const sw of this._slashes) {
            if (!sw.active || sw.dead) continue;
            sw.step(time, dt);
        }

        for (const sw of this._slashes) {
            if (!sw.active || sw.dead) continue;
            const foes = [...this._enemies];
            if (this._boss    && !this._boss.dead)    foes.push(this._boss);
            if (this._midBoss && !this._midBoss.dead) foes.push(this._midBoss);

            for (const f of foes) {
                if (f.dead || !f.active || sw._hitSet?.has(f)) continue;
                // 斬撃波は広い判定（横240px × 縦120px）
                if (Math.abs(f.x - sw.x) < 240 && Math.abs(f.y - sw.y) < 120) {
                    if (!sw._hitSet) sw._hitSet = new Set();
                    sw._hitSet.add(f);   // 同一敵に二度当たらないよう記録
                    const hit = f.takeHit(sw._dmg, sw.bdir * 260, -20, time);
                    if (hit) {
                        const p = sw._owner;
                        p.addCombo(); p.addSpecial(15);
                        p.addScore(Math.floor((f.pts || 150) * 0.18));
                        this.spawnHitFx(f.x, f.y - 88, true);
                        this.spawnBlood(f.x, f.y - 60, 'critical', sw.bdir > 0 ? 1 : -1);
                        this._spawnDmgNum(f.x, f.y - 90, sw._dmg, '#eeffff');
                        this.applyHitStop(sw._phase === 3 ? 80 : 55);
                        this.cam.shake(30, 0.002);
                    }
                }
            }
        }
        this._slashes = this._slashes.filter(sw => sw.active && !sw.dead);
    }

    // ═══════════════════════════════════════════════════════
    //  BULLET UPDATE（プレイヤー弾）
    // ═══════════════════════════════════════════════════════
    _updateBullets(time, dt) {
        for (const b of this._bullets) b.step(time, dt);

        for (const b of this._bullets) {
            if (!b.active || b.dead) continue;
            const foes = [...this._enemies];
            if (this._boss    && !this._boss.dead)    foes.push(this._boss);
            if (this._midBoss && !this._midBoss.dead) foes.push(this._midBoss);
            for (const f of foes) {
                if (f.dead || !f.active) continue;
                const dispH    = f.spr ? f.spr.displayHeight : 180;
                const dispW    = f.spr ? f.spr.displayWidth  : 96;
                const bodyScaleX = f.hitboxScaleX || 1;
                const bodyScaleY = f.hitboxScaleY || 1;
                const hitHalfW = Math.max(34, dispW * 0.26 * bodyScaleX);
                const hitTopY  = f.y - dispH * (0.92 * bodyScaleY);
                const hitBottomY = f.y - dispH * Math.max(0.03, 0.08 / bodyScaleY);
                if (Math.abs(f.x - b.x) <= hitHalfW && b.y >= hitTopY && b.y <= hitBottomY) {
                    const headBottomY = hitTopY + dispH * 0.24;
                    const isBossTarget = (f instanceof Boss);
                    const isCritical   = b.y <= headBottomY;
                    const dmg = isCritical ? (isBossTarget ? 42 : 999) : 18;
                    const hit = f.takeHit(dmg, b.bdir * (isCritical ? 280 : 200), isCritical ? -30 : -8, time);
                    if (hit) {
                        const fxY = f.y - dispH * 0.56;
                        this.spawnHitFx(f.x, fxY, isCritical);
                        const bdir = b.bdir > 0 ? 1 : -1;
                        if (isCritical) {
                            this.spawnBlood(f.x, fxY, 'critical', bdir);
                            this._spawnCritText(f.x, f.y - dispH * 0.78);
                            this._spawnDmgNum(f.x, f.y - dispH * 0.60, 'CRIT!', '#ff6688');
                            this.applyHitStop(95);
                            this.cameraImpact('medium');
                        } else {
                            this.spawnBlood(f.x, fxY, 'hit', bdir);
                            this._spawnDmgNum(f.x, f.y - dispH * 0.56, 18, '#88ddff');
                            this.applyHitStop(45);
                        }
                        this._player.addCombo();
                        this._player.addSpecial(isCritical ? 18 : 10);
                        this._player.addScore(Math.floor((f.pts || 150) * (isCritical ? 0.14 : 0.09)));
                        this.cam.shake(isCritical ? 52 : 28, isCritical ? .0032 : .0015);
                    }
                    b.kill(); break;
                }
            }
        }
        this._bullets = this._bullets.filter(b => b.active);
    }

    // ═══════════════════════════════════════════════════════
    //  ITEM DROPS
    // ═══════════════════════════════════════════════════════
    _dropItem(x, y) {
        if (Math.random() > .38) return;
        const kind = Math.random() < .55 ? 'hp' : 'score';
        const it   = new ItemDrop(this, x, clamp(y, WALK_AREA.minY, WALK_AREA.maxY), kind);
        this._items.push(it);
    }

    _updateItems(time) {
        const p = this._player;
        for (const it of this._items) {
            if (it.taken) continue;
            it.step(time);
            if (Math.abs(p.x - it.x) < 40 && Math.abs(p.y - it.y) < 42) {
                it.taken = true; sfxItem();
                if (it.kind === 'hp') {
                    p.hp = Math.min(p.maxHp, p.hp + 30);
                    this._spawnDmgNum(it.x, it.y - 30, '+30HP', '#88ff88');
                } else {
                    const g = 500; p.score += g; p.addSpecial(8);
                    this._spawnDmgNum(it.x, it.y - 30, `+${g}`, '#ffdd44');
                }
                this.tweens.add({ targets: it, scale: 2.5, alpha: 0, duration: 250, onComplete: () => it.destroy() });
            }
        }
        this._items = this._items.filter(it => !it.taken || it.active);
    }

    // ═══════════════════════════════════════════════════════
    //  SECTION / STAGE 遷移
    // ═══════════════════════════════════════════════════════
    _sectionClear() {
        if (this._sectionDone) return;
        this._sectionDone = true;
        this._fxEvent?.endImmediate();
        this.endRushMode();
        this.cam.shake(300, .010);
        this.showBanner('SECTION CLEAR!', '#ffdd44', 1200);
        this.time.delayedCall(1600, () => this._nextSection());
    }

    _nextSection() {
        const nextSec = this._sectionIdx + 1;
        if (nextSec < this._stage.sections.length) {
            this.cam.fade(400, 0, 0, 0);
            this.time.delayedCall(420, () => {
                this.input.keyboard.removeAllListeners();
                this.scene.start('GameScene', {
                    stageIdx: this._stageIdx, sectionIdx: nextSec,
                    score: this._player.score, lives: this._player.lives,
                });
            });
        } else {
            this._stageComplete();
        }
    }

    _stageComplete() {
        this._fxEvent?.endImmediate();
        this.endRushMode();
        const p     = this._player;
        const bonus = p.lives * 1000;
        p.score += bonus;
        localStorage.setItem('zp_hi', String(Math.max(p.score, parseInt(localStorage.getItem('zp_hi') || '0'))));
        const nextStageIdx = this._stageIdx + 1;
        const clearKey     = this._stage.clearDialogue;

        this.time.delayedCall(800, () => {
            this._showOverlay(
                `STAGE ${this._stageIdx + 1} CLEAR!`,
                `SCORE: ${p.score.toLocaleString()}\nLIFE BONUS: +${bonus.toLocaleString()}`,
                'PUNCH / Z で次のステージへ',
                '#ffff44'
            );
            let done = false;
            const go = () => {
                if (done) return; done = true;
                this.cam.fade(400, 0, 0, 0);
                this.time.delayedCall(420, () => {
                    this.input.keyboard.removeAllListeners();
                    if (nextStageIdx < STAGES.length) {
                        if (clearKey) {
                            this.scene.start('DialogueScene', {
                                dialogueKey: clearKey, nextScene: 'GameScene',
                                nextData: { stageIdx: nextStageIdx, sectionIdx: 0, score: p.score, lives: p.lives },
                            });
                        } else {
                            this.scene.start('GameScene', { stageIdx: nextStageIdx, sectionIdx: 0, score: p.score, lives: p.lives });
                        }
                    } else {
                        this.scene.start('EndingScene', { score: p.score, lives: p.lives, stageName: this._stage?.name || '' });
                    }
                });
            };
            this.input.keyboard.once('keydown-Z', go);
            this.input.keyboard.once('keydown-X', go);
            document.getElementById('bp')?.addEventListener('pointerdown', go, { once: true });
        });
    }

    onPlayerDead() {
        this._player.lives--;
        if (this._player.lives <= 0) {
            this.time.delayedCall(1200, () => this._gameOver());
        } else {
            this.time.delayedCall(1400, () => this._respawn());
        }
    }

    _respawn() {
        const p = this._player;
        p.hp = p.maxHp; p.dead = false;
        p.x  = this.cam.scrollX + 130; p.y = 360;
        p._invUntil = this.getCombatTime() + 2000;
        this.syncPlayerTransformVisual(p, true);
        this.showBanner(`残機 ${'♥'.repeat(p.lives)}`, '#ffaaaa');
        this.tweens.add({ targets: p.spr, alpha: 0, yoyo: true, repeat: 9, duration: 110, onComplete: () => p.spr.setAlpha(1) });
    }

    _gameOver() {
        this._fxEvent?.endImmediate();
        this.endRushMode();
        const p = this._player;
        localStorage.setItem('zp_hi', String(Math.max(p.score, parseInt(localStorage.getItem('zp_hi') || '0'))));
        this._showOverlay('GAME OVER', `SCORE: ${p.score.toLocaleString()}`, 'PUNCH / Z でリトライ', '#ff2244');
        let done = false;
        const retry = () => {
            if (done) return; done = true;
            this.cam.fade(400, 0, 0, 0);
            this.time.delayedCall(420, () => {
                this.input.keyboard.removeAllListeners();
                this.scene.start('GameScene', { stageIdx: this._stageIdx, sectionIdx: this._sectionIdx });
            });
        };
        this.time.delayedCall(800, () => {
            this.input.keyboard.once('keydown-Z', retry);
            this.input.keyboard.once('keydown-X', retry);
            document.getElementById('bp')?.addEventListener('pointerdown', retry, { once: true });
        });
    }

    _showBossIntroText(text) {
        const box = this.add.rectangle(W / 2, H - 100, W - 40, 80, 0x0a0018, .9).setScrollFactor(0).setDepth(99994);
        const t   = this.add.text(W / 2, H - 100, text, {
            fontSize: '17px', color: '#fff', stroke: '#000', strokeThickness: 3,
            align: 'center', wordWrap: { width: 880 },
        }).setOrigin(.5).setScrollFactor(0).setDepth(99995);
        this.time.delayedCall(2200, () => { box.destroy(); t.destroy(); });
    }

    // ═══════════════════════════════════════════════════════
    //  MAIN UPDATE
    // ═══════════════════════════════════════════════════════

    _playNormalBgm() {
        playBgm(this, 'normal_bgm', { volume: 0.76 });
    }

    playRushBgm() {
        if ((this._boss && !this._boss.dead) || (this._midBoss && !this._midBoss.dead)) return;
        playBgm(this, 'rush_bgm', { volume: 0.84 });
    }

    playBossBgm() {
        playBgm(this, 'boss_bgm', { volume: 0.80 });
    }

    update(time, delta) {
        if (!this._combatTime) this._combatTime = time;
        const p = this._player;

        this._updateRushVisuals(time);
        this._fxEvent?.update(time, delta, p);

        const stopActive = this._hitStopMs > 0;
        if (stopActive) this._hitStopMs = Math.max(0, this._hitStopMs - delta);
        const dt = stopActive ? 0 : delta / 1000;
        if (!stopActive) this._combatTime += delta;
        const combatTime = this._combatTime;


        // プレイヤー更新
        p.step(combatTime, dt, this.cursors, this.keys, this._touch);
        const maxX = (this._wave._lockX === null) ? WORLD_W - 60 : this._wave._lockX;
        p.clamp(50, maxX, WALK_AREA.minY + 8, WALK_AREA.maxY);

        // 無敵点滅
        p.spr.setAlpha(combatTime < p._invUntil ? (Math.sin(time * .028) > 0 ? 1 : .3) : 1);

        if (stopActive) {
            this._hud.update(p, this._boss, this._midBoss);
            return;
        }

        // 敵更新
        for (const e of this._enemies) {
            e.step(combatTime, dt, p);
            e.clamp(this.cam.scrollX + 72, WORLD_W - 72, WALK_AREA.minY + 8, WALK_AREA.maxY);
        }

        // ミッドボス・ボス更新
        if (this._midBoss && !this._midBoss.dying) {
            this._midBoss.step(combatTime, dt, p);
            this._midBoss.clamp(80, WORLD_W - 80, WALK_AREA.minY + 8, WALK_AREA.maxY);
        }
        if (this._boss && !this._boss.dying) {
            this._boss.step(combatTime, dt, p);
            this._boss.clamp(80, WORLD_W - 80, WALK_AREA.minY + 8, WALK_AREA.maxY);
        }

        // プレイヤー弾更新
        this._updateBullets(combatTime, dt);

        // ★ 酸液弾更新
        this._updateAcidBullets(combatTime, dt);

        // ★ ロケット弾更新
        this._updateRockets(combatTime, dt);

        // ★ 斬撃波更新
        this._updateSlashes(combatTime, dt);

        // アイテム更新
        this._updateItems(combatTime);

        // ★ Rush報酬アイテム更新
        this._updateRushRewards(combatTime);

        // ★ 変身タイマー更新
        this._transform.update(p, combatTime);

        // 死んだ敵からドロップ & 撃破血飛沫
        for (const e of this._enemies) {
            if (e.dead && !e._dropped && e.fade < 0.88) {
                sfxDie();
                e._dropped = true;
                this._player.score += e.pts;
                this._spawnDmgNum(e.x, e.y - 20, `+${e.pts}`, '#ffdd44');
                this._dropItem(e.x, e.y);
                const killDir = e.vx > 0 ? 1 : e.vx < 0 ? -1 : 0;
                this.spawnBlood(e.x, e.y - 50, 'kill', killDir);
                if (this._player.combo >= 4) this.cameraImpact('light');
            }
        }

        // 完全消滅した敵を除去
        this._enemies = this._enemies.filter(e => e.alpha > 0.04);

        // フロー確認
        this._wave.checkFlow(p);

        // HUD更新
        this._hud.update(p, this._boss, this._midBoss);
    }
}
