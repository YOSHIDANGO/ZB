import { ENEMY_CONFIG } from '../GameData.js';
import { Actor } from './Player.js';

const WALK_AREA = { minY: 350, maxY: 500 };

function clamp(v, mn, mx) { return Math.max(mn, Math.min(mx, v)); }

const CUSTOM_ENEMY_PREFIX = {
    girl_uniform_sheet: 'e_gu',
    girl_gym_sheet: 'e_gg',
    boy_student_sheet: 'e_bs',
    female_teacher_sheet: 'e_ft',
    yankee_girl_sheet: 'e_yg',
    yankee_boy_sheet: 'e_yb',
};

export function enemyAnimPrefixForSheet(sheetKey) {
    if (CUSTOM_ENEMY_PREFIX[sheetKey]) return CUSTOM_ENEMY_PREFIX[sheetKey];
    if (sheetKey === 'enemy_normal_sheet') return 'e_default';
    if (sheetKey === 'enemy_fast_sheet')   return 'e_default';
    if (sheetKey === 'enemy_tank_sheet')   return 'e_default';
    if (sheetKey === 'enemy_default_sheet') return 'e_default';
    return `e_${sheetKey.replace(/_sheet$/, '')}`;
}

export function playEnemyAnimSafe(sprite, primaryKey, fallbackKey = null) {
    if (primaryKey && sprite.scene.anims.exists(primaryKey)) {
        sprite.play(primaryKey, true);
        return;
    }
    if (fallbackKey && sprite.scene.anims.exists(fallbackKey)) {
        sprite.play(fallbackKey, true);
    }
}

// ─────────────────────────────────────────────────────────────
//  ACID BULLET  ─ 酸液弾（放物線 + 重力）
// ─────────────────────────────────────────────────────────────
export class AcidBullet extends Phaser.GameObjects.Container {
    /**
     * 発射点(x,y) → 着弾点(tx,ty) を必ず通る放物線を解析的に算出。
     * 弧の高さ h を固定することで山なり軌道を保証する。
     *
     * 物理:  y_rel(t) = vy0·t + ½g·t²   (下が正)
     *        x_rel(t) = vx0·t
     *
     * vy0 = -√(2gh)  （上方向なので負）
     * T   = (-vy0 + √(vy0² + 2g·Δy)) / g   ← 二次方程式の正の根
     * vx0 = Δx / T
     */
    constructor(scene, x, y, tx, ty, dmg) {
        super(scene, x, y);
        this.dead = false;
        this.dmg  = dmg;

        const g  = 480;            // 重力加速度 px/s²（画面スケールに合わせた値）
        const h  = 70;             // 弧の高さ px（発射点より上方向）
        this._g  = g;

        const dx = tx - x;        // 水平変位（符号付き）
        const dy = ty - y;        // 垂直変位（下が正、通常プラス）

        // vy0 を弧高さから逆算
        const vy0 = -Math.sqrt(2 * g * h);

        // 着弾時刻 T （二次方程式の正の根）
        // 0.5g·T² + vy0·T - dy = 0
        const disc = vy0 * vy0 + 2 * g * dy;
        // disc < 0 なら着弾不可（発射点より高い位置）→ 安全弁として単純落下
        const T = disc >= 0
            ? (-vy0 + Math.sqrt(disc)) / g
            : 1.0;

        this.vx = dx / T;
        this.vy = vy0;

        // 着弾判定ライン（プレイヤー足元Y、ただし発射点より必ず下）
        this._floor  = Math.max(ty, y + 10);
        this._expiry = scene.time.now + (T + 0.4) * 1000;

        // ── ビジュアル ──────────────────────────────────────
        this._glow = scene.add.circle(0, 0, 9,  0x44ff44, 0.22);
        this._core = scene.add.circle(0, 0, 5,  0x22cc22, 0.95);
        this._hl   = scene.add.circle(-2, -2, 2, 0xaaffaa, 0.80);
        this._tail = scene.add.ellipse(0, 0, 14, 5, 0x33bb33, 0.45);

        this.add(this._glow);
        this.add(this._tail);
        this.add(this._core);
        this.add(this._hl);

        scene.add.existing(this);
        this.setDepth(y + 3);
    }

    step(time, dt) {
        if (this.dead || time >= this._expiry) { this._splat(); return; }

        this.vy += this._g * dt;
        this.x  += this.vx * dt;
        this.y  += this.vy * dt;
        this.setDepth(this.y + 3);

        this._tail.setRotation(Math.atan2(this.vy, this.vx));

        // 落下中かつ着弾Yを超えたら爆発
        if (this.vy > 0 && this.y >= this._floor) { this._splat(); return; }

        // 脈動
        this._glow.setScale(0.88 + Math.sin(time * 0.022) * 0.14);
    }

    _splat() {
        if (this.dead) return;
        this.dead = true;
        const sx = this.x, sy = this.y;
        const sc = this.scene;
        this.destroy();
        _spawnAcidSplash(sc, sx, sy);
    }

    kill() { this._splat(); }
}

// ── 着弾スプラッシュFX（GameScene の _spawnBossShockwave 等と同スタイル）──
export function _spawnAcidSplash(scene, x, y) {
    if (!scene) return;

    // 中心ポッド
    const pod = scene.add.circle(x, y, 14, 0x22cc22, 0.55).setDepth(y + 6);
    scene.tweens.add({
        targets: pod, scaleX: 2.8, scaleY: 0.9, alpha: 0,
        duration: 280, onComplete: () => pod.destroy(),
    });

    // 飛沫パーティクル 8発
    for (let i = 0; i < 8; i++) {
        const ang   = (i / 8) * Math.PI * 2 + Math.random() * 0.4;
        const speed = Phaser.Math.Between(36, 90);
        const size  = Phaser.Math.Between(2, 5);
        const dot   = scene.add.circle(x, y, size, 0x33dd33, 0.85).setDepth(y + 5);
        scene.tweens.add({
            targets : dot,
            x       : x + Math.cos(ang) * speed,
            y       : y + Math.sin(ang) * speed * 0.45,
            alpha   : 0,
            scaleX  : 0.2,
            scaleY  : 0.2,
            duration: 300 + Phaser.Math.Between(0, 140),
            ease    : 'Power2',
            onComplete: () => dot.destroy(),
        });
    }

    // 着弾リング
    const ring = scene.add.circle(x, y, 8, 0x88ff88, 0.12).setDepth(y + 4);
    scene.tweens.add({ targets: ring, scale: 3.4, alpha: 0, duration: 260, onComplete: () => ring.destroy() });
}

// ─────────────────────────────────────────────────────────────
//  ENEMY (regular)
// ─────────────────────────────────────────────────────────────
export class Enemy extends Actor {
    constructor(scene, x, y, type, lane = 0) {
        super(scene, x, y);
        this.type = type; this.lane = lane;
        this.dead = false; this.dying = false; this.fade = 1;
        this._hurtUntil = 0; this._invUntil = 0; this._atkCd = 0;

        const cfg = ENEMY_CONFIG[type] || ENEMY_CONFIG.boy_student;
        this.cfg = cfg;
        this.hp = cfg.hp; this.maxHp = cfg.hp;
        this.spx = cfg.spx; this.spy = cfg.spy;
        this.dmg = cfg.dmg; this.atkCd = cfg.cd;
        this.kb  = cfg.kb;  this.pts  = cfg.pts;
        this.aiType      = cfg.aiType      || 'walk';
        this.attackRange = cfg.attackRange || 48;
        this.detectRange = cfg.detectRange || 220;
        this.personalSpace = cfg.personalSpace || (
            this.aiType === 'swarm' ? 6  :
            this.aiType === 'tank'  ? 20 : 12
        );
        this.rangeBias = (cfg.aiType === 'range') ? 68 : 0;
        this.behaviorSeed  = ((x * 0.013) + (y * 0.017)) % 1;
        this.behaviorFlip  = this.behaviorSeed > 0.5 ? 1 : -1;
        this.preferredSide = this.behaviorFlip;
        this.strafeAmp = cfg.strafeAmp || (
            this.aiType === 'swarm' ? 34 :
            this.aiType === 'range' ? 24 :
            this.aiType === 'acid'  ? 20 :
            this.aiType === 'grab'  ? 18 :
            this.aiType === 'rush'  ? 10 : 8
        );
        this.retreatRange = cfg.retreatRange || (
            this.aiType === 'range' ? this.attackRange + 46 :
            this.aiType === 'acid'  ? this.attackRange + 60 :
            this.aiType === 'grab'  ? this.attackRange + 8  : 0
        );
        this.burstDuration = cfg.burstDuration || (this.aiType === 'rush' ? 520 : this.aiType === 'grab' ? 340 : 0);
        this.pauseDuration = cfg.pauseDuration || (this.aiType === 'rush' ? 260 : this.aiType === 'grab' ? 300 : 0);

        // ── acid 固有 ────────────────────────────────────────
        this._acidShotCd      = cfg.acidShotCd   || 2200;  // 連射間隔 ms
        this._acidRange       = cfg.acidRange     || 340;   // 最大射程
        this._acidMinRange    = cfg.acidMinRange  || 90;    // 近接切替距離
        this._acidWindup      = cfg.acidWindup    || 420;   // 溜め時間 ms
        this._acidNextShot    = 0;
        this._acidCharging    = false;
        this._acidChargeUntil = 0;
        // ────────────────────────────────────────────────────

        this._burstUntil        = 0;
        this._telegraphUntil    = 0;
        this._sidestepUntil     = 0;
        this._decisionAt        = 0;
        this._backstepUntil     = 0;
        this._attackWindupUntil = 0;
        this._pendingHit        = null;
        this._telegraphTint     = false;

        const requestedSheet = cfg.sheet || 'enemy_default_sheet';
        const fallbackSheet  = scene.textures.exists('enemy_default_sheet') ? 'enemy_default_sheet' : 'enemy_normal_sheet';
        const sheet = scene.textures.exists(requestedSheet) ? requestedSheet : fallbackSheet;
        this._pre = cfg.animPrefix || enemyAnimPrefixForSheet(sheet);

        this.baseScale = 1.5;
        this.spr = scene.add.sprite(0, 0, sheet, 0).setOrigin(.5, 1);
        this.add(this.spr);
        playEnemyAnimSafe(this.spr, `${this._pre}_idle`, 'e_n_idle');
    }

    // ── acid AI 専用ステップ ──────────────────────────────
    _stepAcid(time, dt, player) {
        const speedMul = this.scene.getEnemySpeedMultiplier ? this.scene.getEnemySpeedMultiplier() : 1;
        const dmgMul   = this.scene.getEnemyDamageMultiplier ? this.scene.getEnemyDamageMultiplier() : 1;
        const spx      = this.spx * speedMul;
        const spy      = this.spy * speedMul;
        const dmg      = Math.ceil(this.dmg * dmgMul);

        const rawDx = player.x - this.x;
        const rawDy = player.y - this.y;
        const adx   = Math.abs(rawDx);
        const ady   = Math.abs(rawDy);
        const dist  = Math.sqrt(rawDx * rawDx + rawDy * rawDy);
        const nowFacing = rawDx < 0 ? 'left' : 'right';
        this.setDir(nowFacing);

        // 溜め中はその場で緑チカチカ
        if (this._acidCharging) {
            if (time < this._acidChargeUntil) {
                const pulse = Math.sin(time * 0.025) > 0;
                this.spr.setTint(pulse ? 0x66ff66 : 0x22bb22);
                playEnemyAnimSafe(this.spr, `${this._pre}_attack`, 'e_n_attack');
                this.vx = 0; this.vy = 0;
                this.move(dt); this.pseudo3D(); return;
            }
            // 発射：溜め完了時点のプレイヤー位置に向かって撃つ
            this._acidCharging = false;
            this.spr.clearTint();
            this._acidNextShot = time + this._acidShotCd;
            const fireX = this.x;
            const fireY = this.y - 50;                 // 敵の胴体中央あたりから発射
            const tx    = player.x;
            // ★ 着弾Yをプレイヤー胴体中央（足元より上）に設定
            // player.y は足元なので -80 で胸あたりを狙う
            const ty    = player.y - 80;
            this.scene._spawnAcidBullet(fireX, fireY, tx, ty, dmg);
            playEnemyAnimSafe(this.spr, `${this._pre}_idle`, 'e_n_idle');
        }

        // 至近距離 → 近接攻撃に切り替え
        if (adx < this._acidMinRange && ady < 40) {
            this.vx = 0; this.vy = 0;
            this.setDir(nowFacing);
            playEnemyAnimSafe(this.spr, `${this._pre}_attack`, 'e_n_attack');
            if (time >= this._atkCd) {
                this._atkCd = time + this.atkCd;
                const push = 120;
                if (!player.dead) player.takeHit(Math.ceil(dmg * 0.7), rawDx < 0 ? -push : push, 0, time);
            }
            this.move(dt); this.pseudo3D(); return;
        }

        // 射程外 → 近づく
        if (dist > this._acidRange || ady > 80) {
            this.vx = clamp(rawDx, -1, 1) * spx * 0.82;
            this.vy = ady > this.personalSpace ? clamp(rawDy, -1, 1) * spy * 0.60 : 0;
            playEnemyAnimSafe(this.spr, `${this._pre}_walk`, 'e_n_walk');
            this.move(dt); this.pseudo3D(); return;
        }

        // 射程内 ── 後退 or 横ストレイフ
        if (adx < this.retreatRange) {
            // 後退
            this.vx = -clamp(rawDx, -1, 1) * spx * 1.1;
            this.vy  = clamp(rawDy + this.preferredSide * 38, -1, 1) * spy * 0.7;
        } else {
            // 横ストレイフ（銃弾を躱しにくくする）
            const strafe = Math.sin(time * 0.0028 + this.behaviorSeed * 6.28);
            this.vx = clamp(rawDx, -1, 1) * spx * 0.18;
            this.vy = strafe * spy * 0.9;
        }

        // 溜め開始
        if (time >= this._acidNextShot && !this._acidCharging) {
            this._acidCharging    = true;
            this._acidChargeUntil = time + this._acidWindup;
        }

        const mv = Math.abs(this.vx) > 1 || Math.abs(this.vy) > 1;
        playEnemyAnimSafe(this.spr, mv ? `${this._pre}_walk` : `${this._pre}_idle`, mv ? 'e_n_walk' : 'e_n_idle');
        this.move(dt); this.pseudo3D();
    }

    // ─────────────────────────────────────────────────────
    step(time, dt, player) {
        if (this.dying) {
            this.fade = Math.max(0, this.fade - dt * 1.1);
            this.alpha = this.fade;
            this.pseudo3D(); return;
        }
        if (time < this._hurtUntil) {
            this.vx *= .87; this.vy *= .87;
            this.move(dt); this.pseudo3D(); return;
        }

        const speedMul  = this.scene.getEnemySpeedMultiplier ? this.scene.getEnemySpeedMultiplier() : 1;
        const dmgMul    = this.scene.getEnemyDamageMultiplier ? this.scene.getEnemyDamageMultiplier() : 1;
        const spx       = this.spx * speedMul;
        const spy       = this.spy * speedMul;
        const dmg       = Math.ceil(this.dmg * dmgMul);

        if (this._spawnEnterUntil && time < this._spawnEnterUntil) {
            this.vx = (this._spawnDir || 1) * spx * 0.72;
            this.vy = (this._spawnTargetY != null ? clamp(this._spawnTargetY - this.y, -1, 1) : 0) * spy * 0.22;
            this.setDir((this._spawnDir || 1) < 0 ? 'left' : 'right');
            playEnemyAnimSafe(this.spr, `${this._pre}_walk`, 'e_n_walk');
            this.move(dt); this.pseudo3D(); return;
        }

        if (this._telegraphTint && time > this._telegraphTint) {
            this.spr.clearTint();
            this._telegraphTint = false;
        }

        if (this._pendingHit && time >= this._pendingHit.at) {
            const pending = this._pendingHit;
            this._pendingHit = null;
            this._attackWindupUntil = 0;
            if (!player.dead) player.takeHit(pending.dmg, pending.fx, pending.fy, time);
        }

        // acid AI は専用ルーティン
        if (this.aiType === 'acid') {
            this._stepAcid(time, dt, player);
            return;
        }

        const wave      = this.scene._waveIdx || 0;
        const orbitBias = Math.sin((time * 0.0032) + this.behaviorSeed * 6.28);
        const rawDx     = player.x - this.x;
        const rawDy     = player.y - this.y;
        const adx       = Math.abs(rawDx);
        const ady       = Math.abs(rawDy);
        const nowFacing = rawDx < 0 ? 'left' : 'right';

        // ── aiType ごとのY軸目標オフセット ───────────────────────────────
        // 各敵が「プレイヤーのY + yBias」を目指すことで
        // Y軸が重ならず、回り込み・直進・ずらしの個性が生まれる
        let yBias = 0;
        switch (this.aiType) {
            case 'walk':
                // ★ 直進型：Y軸差を少し残して向かう（密着しすぎない）
                // behaviorSeed で個体ごとに上下どちら寄りか決まる
                yBias = this.behaviorFlip * 24 * (1 - clamp(adx / 300, 0, 1));
                break;
            case 'tank':
                // ★ 強引型：ほぼ直進するが、接近時にわずかにずれる
                yBias = this.behaviorFlip * 14;
                break;
            case 'swarm':
                // ★ 群れ型：大きく回り込む。decisionAt でサイドを切替
                yBias = this.preferredSide * (52 + 8 * wave) + orbitBias * 22;
                break;
            case 'rush':
                // ★ 突進型：バースト前は軸を合わせに行き、バースト中は直進
                yBias = (time < this._burstUntil) ? 0 : orbitBias * 10;
                break;
            case 'range':
                // ★ 遠距離型：横にストレイフしながら距離を保つ
                yBias = this.preferredSide * 34 + orbitBias * 18;
                break;
            case 'grab':
                // ★ 掴み型：突進前は少しずれて構え、突進中は直進
                yBias = (time < this._burstUntil) ? 0 : this.preferredSide * 20;
                break;
        }

        // Y目標（プレイヤーY + バイアス）
        const targetY = player.y + yBias;
        const dy      = targetY - this.y;

        const closeY      = Math.abs(rawDy) < 30 + (this.aiType === 'tank' ? 14 : this.aiType === 'grab' ? 8 : 0);
        const attackRange = this.attackRange + (this.aiType === 'grab' ? 16 : this.aiType === 'range' ? 8 : 0);
        const slotBias = this.scene.getEnemyAttackSlotBias ? this.scene.getEnemyAttackSlotBias(this) : 0;

        let moveScale  = 1;
        let desiredVx  = 0;
        let desiredVy  = 0;

        // ── 定期的な意思決定 ─────────────────────────────────────────────
        if (time >= this._decisionAt) {
            this._decisionAt = time + 520 + Math.floor(this.behaviorSeed * 280);
            if (this.aiType === 'swarm') {
                if (Math.random() < 0.72) this.preferredSide *= -1;
            } else if (this.aiType === 'grab') {
                if (Math.random() < 0.38) this.preferredSide *= -1;
            }
        }

        // ── aiType 別の速度計算 ──────────────────────────────────────────
        if (this.aiType === 'rush') {
            const canBurst = time > this._burstUntil && time > this._telegraphUntil;
            if (adx < this.detectRange && adx > 110 && canBurst) {
                this._telegraphUntil = time + this.pauseDuration + 60;
                this._burstUntil     = this._telegraphUntil + this.burstDuration + 120;
                this.spr.setTint(0xff6f6f);
                this._telegraphTint  = this._telegraphUntil;
            }
            if (time < this._telegraphUntil) {
                // 溜め中：その場でY軸を合わせる
                desiredVx = 0;
                desiredVy = clamp(rawDy, -1, 1) * spy * 0.22;
                this.setDir(nowFacing);
                playEnemyAnimSafe(this.spr, `${this._pre}_idle`, 'e_n_idle');
                this.move(dt); this.pseudo3D(); return;
            }
            if (time < this._burstUntil) {
                // 突進中：X方向全速、Yはプレイヤーに合わせる
                moveScale  = 3.1;
                desiredVx  = clamp(rawDx, -1, 1) * spx * moveScale;
                desiredVy  = clamp(rawDy, -1, 1) * spy * 0.15;
            } else {
                moveScale  = adx > 160 ? 1.12 : 0.78;
                // バースト後はyBiasに向かう
                desiredVy  = clamp(dy, -1, 1) * spy * (adx > 150 ? 0.5 : 0.28);
            }

        } else if (this.aiType === 'swarm') {
            // 群れ：回り込みながら接近
            moveScale  = adx > 150 ? 1.05 : 0.66;
            desiredVy  = clamp(dy, -1, 1) * spy * (adx > 130 ? 1.08 : 1.32);
            desiredVx  = clamp(rawDx, -1, 1) * spx * (adx > 110 ? 0.74 : 0.48);
            if (adx < 110) {
                // 至近では回り込みを強調
                desiredVy  = clamp(dy, -1, 1) * spy * 1.4;
                desiredVx *= 0.7;
            }

        } else if (this.aiType === 'tank') {
            // 強引：X方向を優先、Y はゆっくり合わせる
            moveScale  = adx > 150 ? 0.95 : 0.72;
            desiredVx  = clamp(rawDx, -1, 1) * spx * moveScale;
            // Yは直接rawDyではなくbiasY目標に向かう（わずかにずれたまま接近）
            desiredVy  = clamp(dy, -1, 1) * spy * 0.45;

        } else if (this.aiType === 'range') {
            // 遠距離：後退しながら横ストレイフ
            moveScale  = adx > 170 ? 0.88 : 0.5;
            if (adx < this.retreatRange && time > this._backstepUntil) {
                this._backstepUntil  = time + 520;
                this.preferredSide  *= -1;
            }
            if (time < this._backstepUntil) {
                desiredVx = -clamp(rawDx, -1, 1) * spx * 1.32;
                desiredVy =  clamp(dy, -1, 1) * spy * 0.9;
            } else {
                desiredVx = clamp(rawDx, -1, 1) * spx * moveScale;
                desiredVy = clamp(dy, -1, 1) * spy * 0.86;
                if (adx < this.attackRange + 96) desiredVx *= 0.24;
            }

        } else if (this.aiType === 'grab') {
            // 掴み：ランジ突進
            moveScale  = adx > 130 ? 1.05 : 0.76;
            const canLunge = time > this._burstUntil && time > this._telegraphUntil;
            if (adx < this.detectRange && adx > 76 && adx < 158 && canLunge) {
                this._telegraphUntil = time + this.pauseDuration + 80;
                this._burstUntil     = this._telegraphUntil + this.burstDuration + 120;
                this.spr.setTint(0xffd36b);
                this._telegraphTint  = this._telegraphUntil;
            }
            if (time < this._telegraphUntil) {
                desiredVx = 0;
                desiredVy = clamp(rawDy, -1, 1) * spy * 0.42;
            } else if (time < this._burstUntil) {
                moveScale  = 2.35;
                desiredVx  = clamp(rawDx, -1, 1) * spx * moveScale;
                desiredVy  = clamp(rawDy, -1, 1) * spy * 0.2;
            } else {
                desiredVy = clamp(dy, -1, 1) * spy * 0.72;
            }

        } else {
            // walk（デフォルト）：直進するが yBias 分ずれたまま向かう
            moveScale = 1.0;
        }

        // ── windup 中は停止 ─────────────────────────────────────────────
        if (this._attackWindupUntil && time < this._attackWindupUntil) {
            this.vx = 0; this.vy = 0;
            this.setDir(nowFacing);
            this.spr.setTint(
                this.aiType === 'grab'  ? 0xffe08a :
                this.aiType === 'range' ? 0xaad8ff :
                this.aiType === 'rush'  ? 0xff9a9a : 0xffffff
            );
            this._telegraphTint = this._attackWindupUntil;
            playEnemyAnimSafe(this.spr, `${this._pre}_attack`, 'e_n_attack');
            this.move(dt); this.pseudo3D(); return;
        }

        // ── 攻撃判定（X距離＋Y近さ） ────────────────────────────────────
        if (adx < attackRange && closeY) {
            const canAttack = this.scene.requestEnemyAttackSlot
                ? this.scene.requestEnemyAttackSlot(this, time, adx + Math.abs(rawDy) * 0.35)
                : true;
            if (!canAttack) {
                this.setDir(nowFacing);
                this.vx = clamp(rawDx, -1, 1) * spx * 0.34;
                this.vy = ((slotBias === 0 ? this.preferredSide : slotBias) || 1) * spy * 0.90;
                playEnemyAnimSafe(this.spr, `${this._pre}_walk`, 'e_n_walk');
                this.move(dt); this.pseudo3D(); return;
            }

            this.vx = 0; this.vy = 0;
            this.setDir(nowFacing);
            playEnemyAnimSafe(this.spr, `${this._pre}_attack`, 'e_n_attack');
            if (time >= this._atkCd) {
                const windup = this.aiType === 'grab'  ? 200 :
                               this.aiType === 'tank'  ? 130 :
                               this.aiType === 'range' ? 165 :
                               this.aiType === 'rush'  ? 80  : 95;
                this._atkCd             = time + this.atkCd;
                this._attackWindupUntil = time + windup;
                const push = this.aiType === 'tank'  ? 180 :
                             this.aiType === 'grab'  ? 210 :
                             this.aiType === 'range' ? 120 :
                             this.aiType === 'rush'  ? 155 : 130;
                const fy   = this.aiType === 'grab'
                    ? (player.y - this.y) * .26
                    : (player.y - this.y) * .18;
                this._pendingHit = {
                    at : time + windup,
                    dmg,
                    fx : rawDx < 0 ? -push : push,
                    fy,
                };
            }
        } else {
            this.scene.releaseEnemyAttackSlot?.(this);
            // ── 移動 ──────────────────────────────────────────────────────
            this.setDir(nowFacing);
            if (desiredVx === 0 && desiredVy === 0) {
                // walk などデフォルト：X直進 + yBias 目標に向かうY
                desiredVx = clamp(rawDx, -1, 1) * spx * moveScale;
                desiredVy = Math.abs(dy) > this.personalSpace
                    ? clamp(dy, -1, 1) * spy * moveScale
                    : 0;
                if (adx < 120 && ady < 80) desiredVy *= .45;
            }
            this.vx = desiredVx;
            this.vy = desiredVy;
            const mv = Math.abs(this.vx) > 1 || Math.abs(this.vy) > 1;
            playEnemyAnimSafe(this.spr,
                mv ? `${this._pre}_walk` : `${this._pre}_idle`,
                mv ? 'e_n_walk' : 'e_n_idle');
        }
        this.move(dt); this.pseudo3D();
    }

    takeHit(dmg, fx, fy, time) {
        if (this.dying || this.dead || time < this._invUntil) return false;
        // acid 敵：ヒット時に溜めをキャンセル
        if (this.aiType === 'acid' && this._acidCharging) {
            this._acidCharging = false;
            this.spr.clearTint();
        }
        this.hp = Math.max(0, this.hp - dmg);
        this._invUntil = time + 110;
        this.vx = fx * this.kb; this.vy = fy * this.kb;
        if (this.hp <= 0) {
            this.scene.releaseEnemyAttackSlot?.(this);
            this.hp = 0; this.dead = true; this.dying = true;
            playEnemyAnimSafe(this.spr, `${this._pre}_dead`, 'e_n_dead');
            return true;
        }
        this.scene.releaseEnemyAttackSlot?.(this);
        this._hurtUntil = time + 190;
        playEnemyAnimSafe(this.spr, `${this._pre}_hurt`, 'e_n_hurt');
        return true;
    }
}
