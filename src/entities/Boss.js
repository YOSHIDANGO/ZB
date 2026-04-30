import { BOSS_CONFIG, MIDBOSS_CONFIG } from '../GameData.js';
import { sfxBossRoar } from '../Audio.js';
import { Actor } from './Player.js';
import { playEnemyAnimSafe } from './Enemy.js';

function clamp(v, mn, mx) { return Math.max(mn, Math.min(mx, v)); }

export function bossAnimPrefixForSheet(sheetKey) {
    if (sheetKey === 'enemy_tank_sheet') return 'b_default';
    if (sheetKey === 'enemy_default_sheet') return 'b_default';
    return `b_${sheetKey.replace(/_sheet$/, '')}`;
}

// ─────────────────────────────────────────────────────────────
//  BOSS (mid-boss & main boss)
// ─────────────────────────────────────────────────────────────
export class Boss extends Actor {
    constructor(scene, x, y, isMid, bossId) {
        super(scene, x, y);
        this.isMid = isMid;
        this.bossId = bossId;
        this.dead = false; this.dying = false; this.fade = 1;
        this._hurtUntil = 0; this._invUntil = 0; this._atkCd = 0;
        this._summonCd = 0;
        this.phase = 1;
        this._skillState = 'idle';
        this._skillKind = null;
        this._skillUntil = 0;
        this._skillCd = 0;
        this._skillDir = 1;
        this._skillHitDone = false;
        this._trailAt = 0;

        const cfg = isMid
            ? (MIDBOSS_CONFIG[bossId] || Object.values(MIDBOSS_CONFIG)[0])
            : (BOSS_CONFIG[bossId] || Object.values(BOSS_CONFIG)[0]);
        this.cfg = cfg;
        this.hp = cfg.hp; this.maxHp = cfg.hp;
        this.spx = cfg.spx; this.spy = cfg.spy;
        this.dmg = cfg.dmg; this.pts = cfg.pts;
        this.kb = isMid ? 0.48 : 0.4;
        this.aiType = cfg.aiType || (isMid ? 'rush' : 'boss');
        this.name = cfg.name || (isMid ? '中ボス' : 'BOSS');
        this.nameColor = cfg.color || '#ff4466';
        this.skillColor = this.nameColor || '#ff8844';
        this.sizeRatio = 1.11;
        this.baseScale = 1.5 * this.sizeRatio;
        this.shadowBaseScaleX = 1.22;
        this.shadowBaseScaleY = 1.14;
        this.hitboxScaleX = 1.24;
        this.hitboxScaleY = 1.20;
        this.attackRangeScale = 1.24;
        this.contactRangeScale = 1.18;
        this.spawnYOffset = 34;

        const requestedSheet = cfg.sheet || 'enemy_tank_sheet';
        const fallbackSheet = scene.textures.exists('enemy_tank_sheet') ? 'enemy_tank_sheet' : 'enemy_default_sheet';
        const sheet = scene.textures.exists(requestedSheet) ? requestedSheet : fallbackSheet;
        this._pre = cfg.animPrefix || bossAnimPrefixForSheet(sheet);
        this.spr = scene.add.sprite(0, 0, sheet, 0).setOrigin(.5, 1);
        this.add(this.spr);
        this.y += this.spawnYOffset;
        playEnemyAnimSafe(this.spr, `${this._pre}_idle`, 'boss_idle');
    }

    _phaseCheck() {
        const ratio = this.hp / this.maxHp;
        const nextPhase = ratio < 0.35 ? 3 : ratio < 0.7 ? 2 : 1;
        if (nextPhase !== this.phase) {
            this.phase = nextPhase;
            this.scene.cam.shake(220, .01);
            sfxBossRoar();
            this.scene.showBanner(`PHASE ${this.phase}`, '#ff8844', 900);
        }
    }

    _skillCooldownBase() {
        if (this.aiType === 'summon') return 3600 - (this.phase - 1) * 220;
        if (this.aiType === 'rush' || this.aiType === 'tank' || this.aiType === 'boss') return 2500 - (this.phase - 1) * 180;
        if (this.aiType === 'grab') return 2200 - (this.phase - 1) * 120;
        if (this.aiType === 'range') return 2300 - (this.phase - 1) * 150;
        return 2600;
    }

    _startTelegraph(kind, time, dir = 1) {
        this._skillState = 'telegraph';
        this._skillKind = kind;
        this._skillDir = dir;
        this._skillHitDone = false;
        this._trailAt = time;
        const telegraphDur = kind === 'summon' ? 700 : kind === 'shockwave' ? 450 : kind === 'slam' ? 380 : 320;
        this._skillUntil = time + telegraphDur;
        this._skillCd = time + Math.max(1100, this._skillCooldownBase());
        this.vx = 0;
        this.vy = 0;
        this.spr.setTint(Phaser.Display.Color.HexStringToColor(this.skillColor).color);
        this.scene._spawnBossChargeFx(this.x, this.y, this.skillColor);
        if (kind === 'summon') {
            this.scene._spawnSummonMarker(this.x + this._skillDir * 90, this.y + 8, this.skillColor);
            this.scene._spawnSummonMarker(this.x - this._skillDir * 90, this.y - 8, this.skillColor);
        } else if (kind === 'shockwave' || kind === 'slam') {
            this.scene._spawnBossShockwave(this.x, this.y, this.skillColor);
        }
        this.scene.cam.shake(kind === 'summon' ? 80 : 110, 0.003);
        sfxBossRoar();
    }

    _updateSkill(time, dt, player) {
        if (this._skillState === 'idle') return false;

        if (this._skillState === 'telegraph') {
            this.vx = 0; this.vy = 0;
            this.setDir(this._skillDir < 0 ? 'left' : 'right');
            playEnemyAnimSafe(this.spr, `${this._pre}_idle`, 'boss_idle');
            if (time >= this._skillUntil) {
                this.spr.clearTint();
                if (this._skillKind === 'dash') {
                    this._skillState = 'dash';
                    this._skillUntil = time + 460;
                    this.scene._spawnBossDashTrail(this.x, this.y, this._skillDir, this.skillColor);
                    this.scene.cam.shake(120, 0.004);
                } else if (this._skillKind === 'slam' || this._skillKind === 'shockwave') {
                    this._skillState = 'recover';
                    this._skillUntil = time + 260;
                    const frontX = this.x + this._skillDir * (this._skillKind === 'slam' ? 150 : 120);
                    if (!player.dead && Math.abs(player.x - frontX) < (this._skillKind === 'slam' ? 130 : 150) * this.attackRangeScale && Math.abs(player.y - this.y) < 78 * this.hitboxScaleY) {
                        const push = this._skillKind === 'slam' ? 260 : 220;
                        player.takeHit(this.dmg + (this.phase - 1) * 3, this._skillDir * push, -18, time);
                    }
                    this.scene._spawnBossShockwave(this.x + this._skillDir * 40, this.y, this.skillColor);
                    this.scene.cam.shake(170, 0.006);
                } else if (this._skillKind === 'summon') {
                    this._skillState = 'recover';
                    this._skillUntil = time + 260;
                    const summonCount = this.phase >= 3 ? 3 : this.phase >= 2 ? 2 : 1;
                    this.scene.spawnSupportEnemies(this.x, this.y, summonCount);
                    this.scene.cam.shake(130, 0.004);
                }
            }
            this.move(dt); this.pseudo3D();
            return true;
        }

        if (this._skillState === 'dash') {
            this.setDir(this._skillDir < 0 ? 'left' : 'right');
            const dashSpeed = this.spx * (this.aiType === 'boss' ? 6.0 : this.aiType === 'tank' ? 4.4 : 5.0);
            this.vx = this._skillDir * dashSpeed;
            this.vy = 0;
            playEnemyAnimSafe(this.spr, `${this._pre}_walk`, 'boss_walk');
            if (time >= this._trailAt) {
                this._trailAt = time + 70;
                this.scene._spawnBossDashTrail(this.x, this.y, this._skillDir, this.skillColor);
            }
            if (!this._skillHitDone && !player.dead && Math.abs(player.x - this.x) < 82 * this.contactRangeScale && Math.abs(player.y - this.y) < 46 * this.hitboxScaleY) {
                this._skillHitDone = true;
                player.takeHit(this.dmg + 6 + (this.phase - 1) * 2, this._skillDir * 310, -10, time);
                this.scene.cam.shake(180, 0.006);
            }
            if (time >= this._skillUntil) {
                this._skillState = 'recover';
                this._skillUntil = time + 280;
                this.vx = 0;
                this.scene._spawnBossShockwave(this.x, this.y, this.skillColor);
            }
            this.move(dt); this.pseudo3D();
            return true;
        }

        if (this._skillState === 'recover') {
            this.vx = 0; this.vy = 0;
            playEnemyAnimSafe(this.spr, `${this._pre}_idle`, 'boss_idle');
            if (time >= this._skillUntil) {
                this._skillState = 'idle';
                this._skillKind = null;
                this._skillHitDone = false;
            }
            this.move(dt); this.pseudo3D();
            return true;
        }
        return false;
    }

    _trySpecial(time, player, dx, dy, adx, ady) {
        if (time < this._skillCd) return;
        const dir = dx < 0 ? -1 : 1;

        if (this.aiType === 'summon') {
            if (adx < 260 * this.attackRangeScale && ady < 70 * this.hitboxScaleY) this._startTelegraph('summon', time, dir);
            return;
        }
        if (this.aiType === 'rush' || this.aiType === 'tank') {
            if (adx > 90 && adx < 300 * this.attackRangeScale && ady < 48 * this.hitboxScaleY) this._startTelegraph('dash', time, dir);
            return;
        }
        if (this.aiType === 'grab') {
            if (adx < 170 * this.attackRangeScale && ady < 56 * this.hitboxScaleY) this._startTelegraph('slam', time, dir);
            return;
        }
        if (this.aiType === 'range') {
            if (adx < 220 * this.attackRangeScale && ady < 70 * this.hitboxScaleY) this._startTelegraph('shockwave', time, dir);
            return;
        }
        if (this.aiType === 'boss') {
            if (this.phase >= 2 && time >= this._summonCd) {
                this._summonCd = time + 4200 - (this.phase - 1) * 380;
                this._startTelegraph('summon', time, dir);
            } else if (adx < 220 * this.attackRangeScale && ady < 70 * this.hitboxScaleY) {
                this._startTelegraph(this.phase >= 2 ? 'dash' : 'shockwave', time, dir);
            }
        }
    }

    step(time, dt, player) {
        if (this.dying) {
            this.fade = Math.max(0, this.fade - dt * .55);
            this.alpha = this.fade;
            this.pseudo3D(); return;
        }

        this._phaseCheck();

        if (time < this._hurtUntil) {
            this.vx *= .82; this.vy *= .82;
            this.move(dt); this.pseudo3D(); return;
        }

        const dx = player.x - this.x, dy = player.y - this.y;
        const adx = Math.abs(dx), ady = Math.abs(dy);
        this._trySpecial(time, player, dx, dy, adx, ady);
        if (this._updateSkill(time, dt, player)) return;

        const range = (this.aiType === 'range' ? 92 : this.aiType === 'grab' ? 78 : this.isMid ? 58 : 70) * this.contactRangeScale;
        const cdBase = this.isMid ? 1300 : 1450;
        const cd = Math.max(650, cdBase - (this.phase - 1) * 180 - (this.aiType === 'rush' ? 130 : 0));
        const chargeScale = this.aiType === 'rush' ? 1.85 : this.aiType === 'tank' ? 1.08 : this.aiType === 'range' ? 0.95 : 1.18;

        if (adx < range && ady < 38 * this.hitboxScaleY) {
            this.vx = 0; this.vy = 0;
            this.setDir(dx < 0 ? 'left' : 'right');
            playEnemyAnimSafe(this.spr, `${this._pre}_idle`, 'boss_idle');
            if (time >= this._atkCd) {
                this._atkCd = time + cd;
                const push = this.aiType === 'grab' ? 240 : this.aiType === 'tank' ? 210 : 190;
                player.takeHit(this.dmg + (this.phase - 1) * 2, (dx < 0 ? -push : push), 0, time);
                this.scene.cam.shake(90, .003);
            }
        } else {
            this.setDir(dx < 0 ? 'left' : 'right');
            if (this.aiType === 'range' && adx < 130) {
                this.vx = -clamp(dx, -1, 1) * this.spx * 0.65;
            } else {
                this.vx = clamp(dx, -1, 1) * this.spx * chargeScale * (adx > 500 ? 1.3 : 1);
            }
            this.vy = ady > 34 * this.hitboxScaleY ? clamp(dy, -1, 1) * this.spy * (this.phase >= 2 ? 1.15 : 1) : 0;
            playEnemyAnimSafe(this.spr, `${this._pre}_walk`, 'boss_walk');
        }
        this.move(dt); this.pseudo3D();
    }

    takeHit(dmg, fx, fy, time) {
        if (this.dying || this.dead || time < this._invUntil) return false;
        this.hp = Math.max(0, this.hp - dmg);
        this._invUntil = time + 75;
        this.vx = fx * this.kb; this.vy = fy * this.kb;
        this._skillState = 'idle';
        this._skillKind = null;
        this.spr.clearTint();
        if (this.hp <= 0) {
            this.hp = 0; this.dead = true; this.dying = true;
            playEnemyAnimSafe(this.spr, `${this._pre}_dead`, 'boss_dead');
            return true;
        }
        this._hurtUntil = time + 130;
        playEnemyAnimSafe(this.spr, `${this._pre}_hurt`, 'boss_hurt');
        return true;
    }
}
