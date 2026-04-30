// ═══════════════════════════════════════════════════════════════
//  RushReward.js
//  RUSHクリア報酬アイテム・ロケット弾・斬撃波・変身システム
// ═══════════════════════════════════════════════════════════════

const WALK_AREA = { minY: 350, maxY: 500 };
const TRANSFORM_DURATION = 20000; // 変身時間 ms
const COSTUMES = ['costume_rush_1', 'costume_rush_2', 'costume_rush_3'];

function clamp(v, mn, mx) { return Math.max(mn, Math.min(mx, v)); }

// ─────────────────────────────────────────────────────────────
//  RUSH REWARD ITEM  ─ 床に落ちる報酬アイテム
// ─────────────────────────────────────────────────────────────
export class RushRewardItem {
    constructor(scene, x, y) {
        this.scene  = scene;
        this.taken  = false;
        this._baseY = y;

        // ── ビジュアル：輝くソード＋オーラ ──────────────────
        this._container = scene.add.container(x, y).setDepth(y + 10);

        // 外周オーラ
        this._aura = scene.add.circle(0, -30, 28, 0xffaa00, 0.18);
        // 輝き
        this._glow = scene.add.circle(0, -30, 18, 0xffffff, 0.55);
        // アイコン文字（刀シンボル）
        this._icon = scene.add.text(0, -30, '⚔', {
            fontSize: '28px', color: '#fff',
            stroke: '#ff6600', strokeThickness: 4,
        }).setOrigin(0.5);
        // ラベル
        this._label = scene.add.text(0, -6, 'RUSH\nREWARD', {
            fontSize: '9px', fontFamily: 'Arial Black,sans-serif',
            color: '#ffee44', stroke: '#000', strokeThickness: 3,
            align: 'center',
        }).setOrigin(0.5, 0);

        this._container.add([this._aura, this._glow, this._icon, this._label]);

        // 浮遊アニメ
        scene.tweens.add({
            targets : this._container,
            y       : y - 8,
            duration: 700,
            yoyo    : true,
            repeat  : -1,
            ease    : 'Sine.inOut',
        });
        // オーラ回転
        scene.tweens.add({
            targets  : this._aura,
            angle    : 360,
            duration : 2000,
            repeat   : -1,
            ease     : 'Linear',
        });
        // オーラパルス
        scene.tweens.add({
            targets  : this._aura,
            scaleX   : 1.4,
            scaleY   : 1.4,
            alpha    : 0.35,
            duration : 600,
            yoyo     : true,
            repeat   : -1,
        });
    }

    get x() { return this._container.x; }
    get y() { return this._container.y; }

    step(time) {
        if (this.taken) return;
        // 点滅
        this._glow.alpha = 0.4 + Math.sin(time * 0.008) * 0.25;
    }

    destroy() { this._container.destroy(); }
}

// ─────────────────────────────────────────────────────────────
//  ROCKET BULLET  ─ ロケットランチャー弾
// ─────────────────────────────────────────────────────────────
export class RocketBullet extends Phaser.GameObjects.Container {
    constructor(scene, x, y, dir) {
        super(scene, x, y);
        this.bdir  = dir;
        this.speed = 420;
        this.expiry = (scene.getCombatTime ? scene.getCombatTime() : scene.time.now) + 1200;
        this.dead  = false;

        // 弾頭
        const body  = scene.add.rectangle(0, 0, 36, 14, 0xff6600);
        const tip   = scene.add.triangle(22, 0, 0, -7, 0, 7, 14, 0, 0xff2200);
        // 煙エフェクト用の後部
        const tail  = scene.add.rectangle(-20, 0, 12, 8, 0xff9900);
        // グロー
        const glow  = scene.add.circle(0, 0, 18, 0xff4400, 0.22);

        this.add(glow); this.add(tail); this.add(body); this.add(tip);

        if (dir < 0) this.scaleX = -1;

        scene.add.existing(this);
        this.setDepth(y + 2);

        // 発射炎
        const flash = scene.add.circle(x + dir * 28, y, 14, 0xffcc44, 0.9).setDepth(y + 4);
        scene.tweens.add({ targets: flash, scale: 2.2, alpha: 0, duration: 100, onComplete: () => flash.destroy() });

        this._smokeAt = scene.getCombatTime ? scene.getCombatTime() : scene.time.now;
    }

    step(time, dt) {
        if (this.dead || time >= this.expiry) { this.kill(); return; }
        this.x += this.speed * dt * this.bdir;

        // 煙トレイル
        if (time > this._smokeAt) {
            this._smokeAt = time + 60;
            const sx = this.x - this.bdir * 22;
            const sy = this.y + Phaser.Math.Between(-4, 4);
            const sm = this.scene.add.circle(sx, sy, Phaser.Math.Between(4, 9), 0x888888, 0.5).setDepth(this.y + 1);
            this.scene.tweens.add({ targets: sm, scale: 2.4, alpha: 0, duration: 280, onComplete: () => sm.destroy() });
        }
    }

    kill() {
        if (this.dead) return;
        this.dead = true;
        const ex = this.x, ey = this.y;
        const sc = this.scene;
        this.destroy();
        _spawnExplosion(sc, ex, ey);
    }
}

// ─────────────────────────────────────────────────────────────
//  SLASH WAVE  ─ 刀の斬撃波
// ─────────────────────────────────────────────────────────────
export class SlashWave extends Phaser.GameObjects.Container {
    constructor(scene, x, y, dir) {
        super(scene, x, y);
        this.bdir  = dir;
        this.speed = 680;
        this.expiry = (scene.getCombatTime ? scene.getCombatTime() : scene.time.now) + 380;
        this.dead  = false;

        // 三日月型を複数の細長い矩形で表現
        const col = 0xeeffff;
        for (let i = 0; i < 5; i++) {
            const w = 52 - i * 6;
            const h = 6 - i;
            const ox = i * 8 * dir;
            const oy = (i % 2 === 0 ? 1 : -1) * i * 3;
            const r = scene.add.rectangle(ox, oy, w, h, col, 1.0 - i * 0.12);
            this.add(r);
        }
        // 白いコア
        const core = scene.add.ellipse(0, 0, 58, 18, 0xffffff, 0.7);
        this.add(core);
        // 青白いグロー
        const glow = scene.add.ellipse(0, 0, 80, 30, 0x88ffff, 0.20);
        this.add(glow);

        scene.add.existing(this);
        this.setDepth(y + 6);

        // 出現スケールアニメ
        this.setScale(0.5, 1.4);
        scene.tweens.add({
            targets: this, scaleX: 1.2, scaleY: 0.8,
            duration: 80, ease: 'Back.out',
        });
    }

    step(time, dt) {
        if (this.dead || time >= this.expiry) { this.kill(); return; }
        this.x += this.speed * dt * this.bdir;
        // フェード
        const ratio = (this.expiry - time) / 380;
        this.alpha  = clamp(ratio * 1.4, 0, 1);
    }

    kill() {
        if (this.dead) return;
        this.dead = true;
        this.destroy();
    }
}

// ─────────────────────────────────────────────────────────────
//  EXPLOSION FX  ─ 爆発エフェクト（独立関数）
// ─────────────────────────────────────────────────────────────
export function _spawnExplosion(scene, x, y) {
    // 外周リング
    const ring1 = scene.add.circle(x, y, 20, 0xff4400, 0.9).setDepth(y + 12);
    const ring2 = scene.add.circle(x, y, 10, 0xffcc44, 1.0).setDepth(y + 13);
    scene.tweens.add({ targets: ring1, scale: 4.5, alpha: 0, duration: 320, ease: 'Power2', onComplete: () => ring1.destroy() });
    scene.tweens.add({ targets: ring2, scale: 3.0, alpha: 0, duration: 240, ease: 'Power3', onComplete: () => ring2.destroy() });

    // 閃光
    const flash = scene.add.circle(x, y, 52, 0xffffff, 0.6).setDepth(y + 14);
    scene.tweens.add({ targets: flash, scale: 0.3, alpha: 0, duration: 140, onComplete: () => flash.destroy() });

    // 火花パーティクル
    for (let i = 0; i < 12; i++) {
        const ang   = (i / 12) * Math.PI * 2;
        const speed = Phaser.Math.Between(90, 180);
        const size  = Phaser.Math.Between(3, 8);
        const col   = [0xff4400, 0xff8800, 0xffcc00, 0xffffff][Math.floor(Math.random() * 4)];
        const dot   = scene.add.circle(x, y, size, col, 0.95).setDepth(y + 11);
        scene.tweens.add({
            targets : dot,
            x       : x + Math.cos(ang) * speed,
            y       : y + Math.sin(ang) * speed * 0.5,
            alpha   : 0, scaleX: 0.2, scaleY: 0.2,
            duration: 350 + Phaser.Math.Between(0, 150),
            ease    : 'Power2',
            onComplete: () => dot.destroy(),
        });
    }

    // 煙
    for (let i = 0; i < 5; i++) {
        const sx  = x + Phaser.Math.Between(-30, 30);
        const sy  = y + Phaser.Math.Between(-30, 10);
        const sm  = scene.add.circle(sx, sy, Phaser.Math.Between(8, 18), 0x555555, 0.5).setDepth(y + 10);
        scene.tweens.add({ targets: sm, scale: 2.8, alpha: 0, y: sy - 30, duration: 500 + i * 60, onComplete: () => sm.destroy() });
    }

    // 地面の焦げ（楕円）
    const scorch = scene.add.ellipse(x, y + 10, 60, 20, 0x220000, 0.45).setDepth(y - 1);
    scene.tweens.add({ targets: scorch, alpha: 0, duration: 1200, onComplete: () => scorch.destroy() });

    scene.cam.shake(120, 0.006);
}

// ─────────────────────────────────────────────────────────────
//  TRANSFORM SYSTEM  ─ 変身の管理
// ─────────────────────────────────────────────────────────────
export class TransformSystem {
    constructor(scene) {
        this.scene       = scene;
        this.active      = false;
        this._endAt      = 0;
        this._costume    = null;
        this._timerBar   = null;  // HUDに表示するタイマーバー
        this._timerBg    = null;
        this._timerLabel = null;
        this._timerIcon  = null;
    }

    // ── 変身開始 ─────────────────────────────────────────────
    activate(player) {
        this.active   = true;
        this._endAt   = (this.scene.getCombatTime ? this.scene.getCombatTime() : this.scene.time.now) + TRANSFORM_DURATION;
        this._costume = COSTUMES[Math.floor(Math.random() * COSTUMES.length)];

        // 見た目切替
        if (this.scene.textures.exists(this._costume)) {
            player.spr.clearTint();
            if (this.scene.syncPlayerTransformVisual) this.scene.syncPlayerTransformVisual(player);
        } else {
            // コスチュームがない場合は色で代用（開発中フォールバック）
            player.spr.setTint(0xff8800);
        }

        // 変身演出
        this._spawnTransformFx(player);

        // HUDタイマーバー構築
        this._buildTimerHud();
    }

    // ── 毎フレーム更新 ───────────────────────────────────────
    update(player, time) {
        if (!this.active) return;

        if (time >= this._endAt) {
            this.deactivate(player);
            return;
        }

        // タイマーバー更新
        const ratio = (this._endAt - time) / TRANSFORM_DURATION;
        if (this._timerBar) {
            this._timerBar.width  = Math.max(0, Math.floor(180 * ratio));
            const col = ratio > 0.5 ? 0xff8800
                      : ratio > 0.25 ? 0xffcc00
                      : 0xff2200;
            this._timerBar.setFillStyle(col);
            // 残り5秒から点滅
            if (ratio < 0.25) {
                this._timerBar.alpha = Math.sin(time * 0.018) > 0 ? 1 : 0.3;
            }
        }
        if (this._timerLabel) {
            const sec = Math.ceil((this._endAt - time) / 1000);
            this._timerLabel.setText(`${sec}s`);
        }
    }

    // ── 変身解除 ─────────────────────────────────────────────
    deactivate(player) {
        this.active = false;

        // スプライト元に戻す
        player.spr.clearTint();
        if (this.scene.syncPlayerTransformVisual) this.scene.syncPlayerTransformVisual(player, true);
        else player.spr.play('p_idle', true);

        // 解除演出
        this._spawnUntransformFx(player);

        // HUDタイマーバー削除
        this._destroyTimerHud();
    }

    // ── 変身エフェクト ────────────────────────────────────────
    _spawnTransformFx(player) {
        const scene = this.scene;
        const x = player.x, y = player.y - 80;

        // 白い閃光
        const flash = scene.add.rectangle(480, 270, 960, 540, 0xffffff, 0)
            .setScrollFactor(0).setDepth(99995);
        scene.tweens.add({
            targets: flash, fillAlpha: 0.65,
            duration: 80, yoyo: true, repeat: 1,
            onComplete: () => flash.destroy(),
        });

        // 上昇リング
        for (let i = 0; i < 4; i++) {
            scene.time.delayedCall(i * 80, () => {
                const ring = scene.add.circle(x, y + 40, 20 + i * 18, 0xffaa00, 0.30).setDepth(y + 20 + i);
                scene.tweens.add({
                    targets: ring, scale: 2.8, alpha: 0, y: y - 30,
                    duration: 400, ease: 'Power2', onComplete: () => ring.destroy(),
                });
            });
        }

        // 光柱
        const pillar = scene.add.rectangle(x, y, 8, 200, 0xffffff, 0.7).setDepth(y + 25);
        scene.tweens.add({
            targets: pillar, scaleX: 8, alpha: 0, duration: 450,
            ease: 'Power3', onComplete: () => pillar.destroy(),
        });

        // 変身テキスト
        const t = scene.add.text(480, 220, 'TRANSFORM!!', {
            fontSize: '42px', fontFamily: 'Arial Black,sans-serif',
            color: '#ffee44', stroke: '#ff4400', strokeThickness: 8,
        }).setOrigin(0.5).setScrollFactor(0).setDepth(99996).setAlpha(0);
        scene.tweens.add({
            targets: t, alpha: 1, scale: 1.1, duration: 180, ease: 'Back.out',
            onComplete: () => {
                scene.tweens.add({ targets: t, alpha: 0, y: 190, duration: 500, delay: 600, onComplete: () => t.destroy() });
            },
        });

        scene.cam.shake(200, 0.010);
    }

    _spawnUntransformFx(player) {
        const scene = this.scene;
        const x = player.x, y = player.y - 80;

        const flash = scene.add.rectangle(480, 270, 960, 540, 0x8888ff, 0)
            .setScrollFactor(0).setDepth(99995);
        scene.tweens.add({
            targets: flash, fillAlpha: 0.35,
            duration: 100, yoyo: true,
            onComplete: () => flash.destroy(),
        });

        const t = scene.add.text(480, 220, 'TIME\'S UP...', {
            fontSize: '32px', fontFamily: 'Arial Black,sans-serif',
            color: '#aaddff', stroke: '#000033', strokeThickness: 6,
        }).setOrigin(0.5).setScrollFactor(0).setDepth(99996).setAlpha(0);
        scene.tweens.add({
            targets: t, alpha: 1, duration: 200,
            onComplete: () => {
                scene.tweens.add({ targets: t, alpha: 0, duration: 500, delay: 800, onComplete: () => t.destroy() });
            },
        });
    }

    // ── タイマーHUD ──────────────────────────────────────────
    _buildTimerHud() {
        const scene = this.scene;
        const sf = 0;
        const bx = 480, by = 520;   // 画面下中央

        this._timerBg = scene.add.rectangle(bx, by, 200, 20, 0x000000, 0.7)
            .setScrollFactor(sf).setDepth(99989);
        this._timerBar = scene.add.rectangle(bx - 89, by, 180, 12, 0xff8800, 1)
            .setOrigin(0, 0.5).setScrollFactor(sf).setDepth(99990);
        this._timerIcon = scene.add.text(bx - 102, by, '⚔', {
            fontSize: '14px', color: '#ffee44',
        }).setOrigin(0.5).setScrollFactor(sf).setDepth(99991);
        this._timerLabel = scene.add.text(bx + 96, by, '20s', {
            fontSize: '13px', fontFamily: 'Arial Black,sans-serif',
            color: '#ffee44', stroke: '#000', strokeThickness: 3,
        }).setOrigin(0, 0.5).setScrollFactor(sf).setDepth(99991);

        // 出現アニメ
        [this._timerBg, this._timerBar, this._timerIcon, this._timerLabel].forEach(o => {
            o.setAlpha(0);
            scene.tweens.add({ targets: o, alpha: 1, duration: 300 });
        });
    }

    _destroyTimerHud() {
        const targets = [this._timerBg, this._timerBar, this._timerIcon, this._timerLabel].filter(Boolean);
        this.scene.tweens.add({
            targets, alpha: 0, duration: 400,
            onComplete: () => targets.forEach(o => o.destroy()),
        });
        this._timerBg = this._timerBar = this._timerIcon = this._timerLabel = null;
    }
}
