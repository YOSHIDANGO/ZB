import { sfxPunch1, sfxPunch2, sfxPunch3, sfxShot, sfxHurt, sfxDie } from '../Audio.js';

const WALK_AREA = { minY: 350, maxY: 500 };

function clamp(v, mn, mx) { return Math.max(mn, Math.min(mx, v)); }

// ─────────────────────────────────────────────────────────────
//  BASE ACTOR
// ─────────────────────────────────────────────────────────────
export class Actor extends Phaser.GameObjects.Container {
    constructor(scene, x, y) {
        super(scene, x, y);
        this.scene = scene;
        this.dir = 'right';
        this.vx = 0; this.vy = 0;
        this.shadow = scene.add.ellipse(0, 6, 34, 12, 0x000000, .26);
        this.baseScale = 1.5;
        this.add(this.shadow);
        scene.add.existing(this);
    }
    setDir(d) { this.dir = d; if (this.spr) this.spr.setFlipX(d === 'left'); }
    pseudo3D() {
        const r = clamp((this.y - WALK_AREA.minY) / (WALK_AREA.maxY - WALK_AREA.minY), 0, 1);
        const sc = (0.76 + r * .20) * (this.baseScale || 1);
        const shadowMulX = this.shadowBaseScaleX || this.shadowBaseScale || 1;
        const shadowMulY = this.shadowBaseScaleY || this.shadowBaseScale || 1;
        this.spr.setScale(sc);
        this.shadow.scaleX = (0.9 + r * .3) * shadowMulX;
        this.shadow.scaleY = (0.9 + r * .3) * shadowMulY;
        this.shadow.alpha = 0.14 + r * .18;
        this.setDepth(this.y);
    }
    move(dt) { this.x += this.vx * dt; this.y += this.vy * dt; }
    clamp(x0, x1, y0, y1) {
        this.x = clamp(this.x, x0, x1);
        this.y = clamp(this.y, y0, y1);
    }
}

// ─────────────────────────────────────────────────────────────
//  PLAYER
// ─────────────────────────────────────────────────────────────
export class Player extends Actor {
    constructor(scene, x, y) {
        super(scene, x, y);
        // Stats
        this.hp = 100; this.maxHp = 100; this.lives = 3;
        this.score = 0; this.combo = 0; this._comboExpiry = 0;
        this.maxAmmo = 999; this.ammo = 999; this.isReloading = false;
        this.special = 0; this.specialMax = 100;
        this.spx = 185; this.spy = 120;
        // Attack state
        this._atkTimer = 0; this._atkPhase = 0;
        this._shotAt = 0; this._shotDone = false;
        this._zHoldStart = 0; this._zDown = false;
        // Status
        this._hurtUntil = 0; this._invUntil = 0; this.dead = false;

        this.spr = scene.add.sprite(0, 0, 'player_sheet', 0).setOrigin(.5, 1);
        this.add(this.spr);
        this._playAnim('p_idle');
    }

    _playAnim(baseKey, ignoreIfPlaying = true) {
        const key = this.scene.getPlayerAnimKey ? this.scene.getPlayerAnimKey(baseKey) : baseKey;
        if (this.spr.anims.currentAnim?.key === key && ignoreIfPlaying) return;
        this.spr.play(key, ignoreIfPlaying);
    }

    step(time, dt, cursors, keys, touch) {
        if (this.dead) { this.vx = 0; this.vy = 0; this.move(dt); this.pseudo3D(); return; }
        if (time < this._hurtUntil) { this.vx *= .84; this.vy *= .84; this.move(dt); this.pseudo3D(); return; }

        // combo expiry
        if (this.combo > 0 && time > this._comboExpiry) this.combo = 0;

        // 入力
        const kPunch = Phaser.Input.Keyboard.JustDown(keys.z);
        const kShoot = Phaser.Input.Keyboard.JustDown(keys.x);
        const kZDown = keys.z.isDown;
        const tPunch = touch && touch.punchJust();
        const kSpecial = Phaser.Input.Keyboard.JustDown(keys.c);
        const tShoot = touch && touch.shootJust();
        const tSpecial = touch && touch.specialJust();
        const doPunch = kPunch || tPunch;
        const doShoot = kShoot || tShoot || (kZDown && kPunch && (time - this._zHoldStart) > 200);
        const doSpecial = kSpecial || tSpecial;

        if (kPunch) this._zHoldStart = time;
        if (!kZDown) this._zDown = false;

        // 攻撃アニメ中
        if (time < this._atkTimer) {
            if (!this._shotDone && this._shotAt > 0 && time >= this._shotAt) {
                this._shotDone = true;
                this.scene.fireBullet(this);
            }
            this.vx = 0; this.vy = 0; this.move(dt); this.pseudo3D(); return;
        }

        // 攻撃入力
        if (doSpecial && this.special >= this.specialMax) {
            this.special = 0;
            this._atkTimer = time + 560; this._shotAt = 0; this._shotDone = true;
            this._atkPhase = 0;
            this._playAnim('p_shoot');
            this.scene.performSpecial(this);
            this.vx = 0; this.vy = 0; this.move(dt); this.pseudo3D(); return;
        }
        if (doShoot) {
            this._atkTimer = time + 300; this._shotAt = time + 100; this._shotDone = false;
            this._atkPhase = 0;
            this._playAnim('p_shoot'); sfxShot();
            this.vx = 0; this.vy = 0; this.move(dt); this.pseudo3D(); return;
        }
        if (doPunch) {
            this._atkPhase = (this._atkPhase % 3) + 1;
            const dur = this._atkPhase === 3 ? 360 : 230;
            this._atkTimer = time + dur; this._shotAt = 0;
            this._playAnim(`p_punch${this._atkPhase}`);
            this.scene.checkMelee(this, this._atkPhase);
            if (this._atkPhase === 3) this._atkPhase = 0;
            this.vx = 0; this.vy = 0; this.move(dt); this.pseudo3D(); return;
        }
        if (this._atkPhase > 0 && time > this._atkTimer + 350) this._atkPhase = 0;

        // 移動
        const L = cursors.left.isDown || (touch && touch.isDown('left'));
        const R = cursors.right.isDown || (touch && touch.isDown('right'));
        const U = cursors.up.isDown || (touch && touch.isDown('up'));
        const D = cursors.down.isDown || (touch && touch.isDown('down'));
        let vx = 0, vy = 0;
        if (L) { vx = -this.spx; this.setDir('left'); }
        else if (R) { vx = this.spx; this.setDir('right'); }
        if (U) vy = -this.spy;
        else if (D) vy = this.spy;
        this.vx = vx; this.vy = vy;
        if (vx || vy) this._playAnim('p_walk');
        else this._playAnim('p_idle');
        this.move(dt); this.pseudo3D();
    }

    takeHit(dmg, fx, fy, time) {
        if (this.dead || time < this._invUntil) return;
        this.hp = Math.max(0, this.hp - dmg);
        this._invUntil = time + 520; this._hurtUntil = time + 260;
        this.vx = fx; this.vy = fy; this.combo = 0;
        sfxHurt();
        if (this.hp <= 0) {
            this.dead = true; this._playAnim('p_dead', false); sfxDie();
            this.scene.cam.shake(180, .007);
            this.scene.onPlayerDead();
        } else {
            this._playAnim('p_hurt', false); this.scene.spawnHitFx(this.x, this.y - 70);
            this.scene.cam.shake(80, .004);
        }
    }

    addCombo() {
        this.combo++;
        this._comboExpiry = (this.scene.getCombatTime ? this.scene.getCombatTime() : this.scene.time.now) + 2200;
    }

    addSpecial(v) {
        this.special = clamp(this.special + v, 0, this.specialMax);
    }

    addScore(base) {
        const mult = 1 + Math.floor(this.combo / 3) * .5;
        const pts = Math.floor(base * mult);
        this.score += pts;
        return pts;
    }
}

// ─────────────────────────────────────────────────────────────
//  BULLET
// ─────────────────────────────────────────────────────────────
export class Bullet extends Phaser.GameObjects.Container {
    constructor(scene, x, y, dir) {
        super(scene, x, y);
        this.bdir = dir; this.speed = 560; this.expiry = (scene.getCombatTime ? scene.getCombatTime() : scene.time.now) + 700; this.dead = false;
        const core = scene.add.rectangle(0, 0, 18, 4, 0xffe08a);
        const glow = scene.add.rectangle(-3, 0, 9, 2, 0xfff6c2, .7);
        this.add(core); this.add(glow);
        scene.add.existing(this); this.setDepth(y + 2);
    }
    step(time, dt) {
        if (this.dead || time >= this.expiry) { this.destroy(); return; }
        this.x += this.speed * dt * this.bdir;
    }
    kill() { this.dead = true; this.destroy(); }
}

// ─────────────────────────────────────────────────────────────
//  ITEM DROP
// ─────────────────────────────────────────────────────────────
export class ItemDrop extends Phaser.GameObjects.Container {
    constructor(scene, x, y, kind) {
        super(scene, x, y);
        this.kind = kind; this.taken = false; this._baseY = y;
        const col = kind === 'hp' ? 0xff3355 : 0xffdd44;
        const lbl = kind === 'hp' ? '♥' : '★';
        this.orb = scene.add.circle(0, -22, 13, col, .9);
        this.lbl = scene.add.text(0, -22, lbl, { fontSize: '16px', color: '#fff', stroke: '#000', strokeThickness: 3 }).setOrigin(0.5);
        this.add(this.orb); this.add(this.lbl);
        scene.add.existing(this); this.setDepth(y + 1);
    }
    step(time) { if (!this.taken) this.y = this._baseY + Math.sin(time * .003) * 5; }
}
