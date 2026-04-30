import { STAGES, DIALOGUE, STAGE_ENEMY_POOLS, ENEMY_CONFIG } from '../GameData.js';
import { sfxBossRoar } from '../Audio.js';
import { Enemy } from '../entities/Enemy.js';
import { Boss } from '../entities/Boss.js';

const W = 960, H = 540;
const WALK_AREA = { minY: 350, maxY: 500 };
const SURROUND_SPAWN_CONFIG = { chance: 0.22, maxPerWave: 2, minPlayerDistanceX: 130, bottomSpawnY: H + 90 };

function clamp(v, mn, mx) { return Math.max(mn, Math.min(mx, v)); }
function chooseRandom(arr) { return arr[Math.floor(Math.random() * arr.length)]; }

function getBossSpawnY() {
    return Math.round(WALK_AREA.minY + ((WALK_AREA.maxY - WALK_AREA.minY) * 0.52));
}

// ─────────────────────────────────────────────────────────────
//  RUSH CONFIG  ─ ステージ × ウェーブ番号で決まるパラメータ
// ─────────────────────────────────────────────────────────────
function getRushConfig(stageIdx, waveIdx, totalWaves) {
    // ウェーブ進行率（0〜1）
    const waveRatio = totalWaves > 1 ? (waveIdx - 1) / (totalWaves - 1) : 0;

    // 発生確率: 序盤ステージは低め、後半ほど高め、最終ウェーブ前は高め
    let chance;
    if      (stageIdx <= 2) chance = 0.30 + waveRatio * 0.15;  // 30〜45%
    else if (stageIdx <= 6) chance = 0.45 + waveRatio * 0.20;  // 45〜65%
    else                    chance = 0.60 + waveRatio * 0.25;  // 60〜85%

    // 最終ウェーブはボス直前なので確率を底上げ
    if (waveIdx >= totalWaves) chance = Math.min(chance + 0.20, 0.95);

    // 湧き数: ステージ後半ほど多い
    let count;
    if      (stageIdx <= 2) count = Phaser.Math.Between(5, 7);
    else if (stageIdx <= 6) count = Phaser.Math.Between(7, 10);
    else                    count = Phaser.Math.Between(10, 14);

    return {
        chance,
        count,
        warningDur : 1600,  // WARNING表示時間(ms)
        spawnDelay : 1800,  // WARNING→スポーンまでの遅延(ms)
    };
}

// ─────────────────────────────────────────────────────────────
//  WAVE CONTROLLER
// ─────────────────────────────────────────────────────────────
export class WaveController {
    constructor(scene, stage, section, stageIdx, sectionIdx) {
        this.scene = scene;
        this._stage = stage;
        this._section = section;
        this._stageIdx = stageIdx;
        this._sectionIdx = sectionIdx;

        this._waves = section.waves.slice();
        this._waveIdx = 0;
        this._waveActive = false;
        this._flowLocked = false;
        this._sectionDone = false;
        this._pendingWaveSpawns = 0;

        this._boss = null;
        this._midBoss = null;
        this._midBossDone = false;
        this._bossDone = false;
        this._lockX = null;

        // ── WARNING RUSH ────────────────────────────────────
        this._rushActive = false;   // WARNING演出・スポーン中はtrue
        this._recentSpawnTypes = [];
        this._recentSpawnAiTypes = [];
    }

    // ── ウェーブ定義展開 ─────────────────────────────────────
    _countActiveEnemiesByType() {
        const counts = {};
        for (const enemy of this.scene._enemies || []) {
            if (!enemy || enemy.dead || !enemy.active) continue;
            const type = enemy.type || enemy.cfg?.type;
            if (!type) continue;
            counts[type] = (counts[type] || 0) + 1;
        }
        return counts;
    }

    _countActiveEnemiesByAi() {
        const counts = {};
        for (const enemy of this.scene._enemies || []) {
            if (!enemy || enemy.dead || !enemy.active) continue;
            const aiType = enemy.aiType || enemy.cfg?.aiType;
            if (!aiType) continue;
            counts[aiType] = (counts[aiType] || 0) + 1;
        }
        return counts;
    }

    _selectSpawnType(pool, opts = {}) {
        if (!Array.isArray(pool) || pool.length === 0) return 'boy_student';

        const activeTypeCounts = this._countActiveEnemiesByType();
        const activeAiCounts   = this._countActiveEnemiesByAi();
        const recentTypes      = this._recentSpawnTypes.slice(-3);
        const recentAiTypes    = this._recentSpawnAiTypes.slice(-3);
        const preferRush       = !!opts.preferRush;
        const maxAcid          = opts.maxAcid != null ? opts.maxAcid : Infinity;
        const maxTank          = opts.maxTank != null ? opts.maxTank : Infinity;

        const weighted = [];
        for (const type of pool) {
            const cfg = ENEMY_CONFIG[type] || ENEMY_CONFIG.boy_student;
            const aiType = cfg.aiType || 'walk';
            let weight = 1;

            const sameTypeActive = activeTypeCounts[type] || 0;
            const sameAiActive   = activeAiCounts[aiType] || 0;
            if (sameTypeActive >= 3) weight *= 0.08;
            else if (sameTypeActive >= 2) weight *= 0.22;
            else if (sameTypeActive >= 1) weight *= 0.55;

            if (sameAiActive >= 4) weight *= 0.45;
            else if (sameAiActive >= 3) weight *= 0.7;

            if (recentTypes[recentTypes.length - 1] === type) weight *= 0.05;
            else if (recentTypes.includes(type)) weight *= 0.4;

            if (recentAiTypes[recentAiTypes.length - 1] === aiType) weight *= 0.45;
            else if (recentAiTypes.filter(v => v === aiType).length >= 2) weight *= 0.7;

            if (preferRush) {
                if (aiType === 'rush' || aiType === 'swarm') weight *= 2.2;
                else if (aiType === 'walk') weight *= 1.05;
                else if (aiType === 'range') weight *= 0.82;
                else if (aiType === 'tank') weight *= 0.45;
                else if (aiType === 'acid') weight *= 0.38;
            }

            if (aiType === 'acid' && sameAiActive >= maxAcid) weight = 0;
            if (aiType === 'tank' && sameAiActive >= maxTank) weight = 0;

            if (weight > 0) weighted.push({ type, aiType, weight });
        }

        const poolToUse = weighted.length ? weighted : pool.map(type => ({
            type,
            aiType: (ENEMY_CONFIG[type] || ENEMY_CONFIG.boy_student).aiType || 'walk',
            weight: 1,
        }));

        const total = poolToUse.reduce((sum, item) => sum + item.weight, 0);
        let roll = Math.random() * total;
        let picked = poolToUse[poolToUse.length - 1];
        for (const item of poolToUse) {
            roll -= item.weight;
            if (roll <= 0) {
                picked = item;
                break;
            }
        }

        this._recentSpawnTypes.push(picked.type);
        this._recentSpawnAiTypes.push(picked.aiType);
        if (this._recentSpawnTypes.length > 8) this._recentSpawnTypes.shift();
        if (this._recentSpawnAiTypes.length > 8) this._recentSpawnAiTypes.shift();
        return picked.type;
    }

    _expandWaveEnemyDefs(wave) {
        const defs = [];
        for (const def of wave.enemies || []) {
            if (def.pool && def.count) {
                const oyPool = Array.isArray(def.oyPool) && def.oyPool.length ? def.oyPool : [def.oy || 0];
                for (let i = 0; i < def.count; i++) {
                    defs.push({
                        type: this._selectSpawnType(def.pool, { maxAcid: 1, maxTank: 2 }),
                        oy: oyPool[i % oyPool.length],
                        side: def.side,
                    });
                }
            } else {
                defs.push(def);
            }
        }
        return defs;
    }

    // ── ウェーブ開始 ─────────────────────────────────────────
    spawnWave(cam) {
        if (this._waveIdx >= this._waves.length) { this._onAllWavesDone(); return; }
        const wave = this._waves[this._waveIdx++];
        this._waveActive = true;
        this._pendingWaveSpawns = 0;

        const camLeft  = cam.scrollX;
        const camRight = camLeft + W;
        const spawnDefs = Phaser.Utils.Array.Shuffle(this._expandWaveEnemyDefs(wave).slice());
        const primarySide   = Math.random() < 0.5 ? 'left' : 'right';
        const secondarySide = primarySide === 'left' ? 'right' : 'left';
        const sideDelay = { left: Phaser.Math.Between(0, 120), right: Phaser.Math.Between(80, 220) };
        let bottomSpawnCount = 0;

        // ── Y座標管理 ────────────────────────────────────────────────
        // WALK_AREA(minY=350, maxY=500) を5分割したバケツ
        // 各バケツ中心: 365, 387, 410, 432, 455, 477 など30px刻み
        const areaH      = WALK_AREA.maxY - WALK_AREA.minY; // 150
        const bucketSize = Math.floor(areaH / 5);           // 30px
        // バケツ中心Y（WALK_AREA 内の絶対座標）
        const buckets = [0, 1, 2, 3, 4].map(i =>
            WALK_AREA.minY + bucketSize * i + Math.floor(bucketSize / 2)
        ); // [365, 395, 425, 455, 485]

        // 左右それぞれ「前回使ったバケツ」を追跡して隣接を防ぐ
        const sideLastBucket = { left: -1, right: -1 };

        // バケツをシャッフルして順番に割り当てる（全体で散らばりを保証）
        const bucketQueue = { left: [], right: [] };
        const _refillQueue = (side) => {
            const arr = [...buckets];
            // Fisher-Yates
            for (let i = arr.length - 1; i > 0; i--) {
                const j = Math.floor(Math.random() * (i + 1));
                [arr[i], arr[j]] = [arr[j], arr[i]];
            }
            bucketQueue[side] = arr;
        };
        _refillQueue('left');
        _refillQueue('right');

        const _pickY = (side, defOy) => {
            // GameDataに明示的oy指定がある場合はそれを WALK_AREA 内に変換して使う
            // （旧: H/2+oy の計算を廃止し、WALK_AREA の中央を基準に）
            if (defOy != null) {
                // defOy は WALK_AREA 内の相対オフセット（中央=0基準）
                const midY = Math.floor((WALK_AREA.minY + WALK_AREA.maxY) / 2); // 425
                return clamp(midY + defOy, WALK_AREA.minY + 8, WALK_AREA.maxY - 8);
            }
            // キューが空なら詰め直し
            if (bucketQueue[side].length === 0) _refillQueue(side);
            let y = bucketQueue[side].pop();
            // 直前と同じバケツになったら次を使う
            if (Math.abs(y - sideLastBucket[side]) < bucketSize * 1.2) {
                if (bucketQueue[side].length === 0) _refillQueue(side);
                y = bucketQueue[side].pop();
            }
            sideLastBucket[side] = y;
            // バケツ内でさらにランダム揺らぎ（±10px）
            return clamp(y + Phaser.Math.Between(-10, 10), WALK_AREA.minY + 8, WALK_AREA.maxY - 8);
        };
        // ────────────────────────────────────────────────────────────

        spawnDefs.forEach((def) => {
            const forcedSide = def.side;
            let side = forcedSide || (Math.random() < 0.62 ? primarySide : secondarySide);
            const allowBottomSpawn = !forcedSide
                && bottomSpawnCount < SURROUND_SPAWN_CONFIG.maxPerWave
                && Math.random() < SURROUND_SPAWN_CONFIG.chance;
            if (allowBottomSpawn) {
                side = 'bottom';
                bottomSpawnCount++;
            }

            const defOy = (def.oy != null) ? def.oy : null;
            const targetY = _pickY(side === 'bottom' ? (Math.random() < 0.5 ? 'left' : 'right') : side, defOy);
            let ey = targetY;
            let ex;
            let spawnDelay;
            let spawnDir;

            if (side === 'bottom') {
                const p = this.scene._player;
                const visibleMinX = camLeft + 120;
                const visibleMaxX = camRight - 120;
                let candidateX = Phaser.Math.Between(visibleMinX, visibleMaxX);
                if (p && Math.abs(candidateX - p.x) < SURROUND_SPAWN_CONFIG.minPlayerDistanceX) {
                    candidateX = candidateX < p.x
                        ? Math.max(visibleMinX, p.x - Phaser.Math.Between(SURROUND_SPAWN_CONFIG.minPlayerDistanceX, 220))
                        : Math.min(visibleMaxX, p.x + Phaser.Math.Between(SURROUND_SPAWN_CONFIG.minPlayerDistanceX, 220));
                }
                ex = clamp(candidateX, visibleMinX, visibleMaxX);
                ey = SURROUND_SPAWN_CONFIG.bottomSpawnY + Phaser.Math.Between(0, 34);
                spawnDelay = Phaser.Math.Between(60, 280);
                spawnDir = (p ? (p.x >= ex ? 1 : -1) : (Math.random() < 0.5 ? 1 : -1));
            } else {
                spawnDelay = sideDelay[side] + Phaser.Math.Between(0, 110);
                sideDelay[side] += Phaser.Math.Between(220, 420);
                const spawnOffset = Phaser.Math.Between(220, 420) + Math.floor(sideDelay[side] * 0.12);
                ex = side === 'left' ? camLeft - spawnOffset : camRight + spawnOffset;
                spawnDir = side === 'left' ? 1 : -1;
            }

            this._pendingWaveSpawns++;
            this.scene.time.delayedCall(spawnDelay, () => {
                const enemy = new Enemy(this.scene, ex, ey, def.type, 0);
                enemy._spawnEnterUntil = this.scene.time.now + 620 + Phaser.Math.Between(0, 260);
                enemy._spawnDir = spawnDir;
                enemy._spawnTargetY = targetY;
                this.scene._enemies.push(enemy);
                this._pendingWaveSpawns = Math.max(0, this._pendingWaveSpawns - 1);
            });
        });
        this.scene.showBanner(`WAVE ${this._waveIdx}`, '#b6ffcf', 700);

        // ── WAVE移行時にRUSH確率判定 ────────────────────────
        // ボス戦中・RUSH演出中・セクション終了後は発火しない
        const bossActive = (this._boss && !this._boss.dead)
                        || (this._midBoss && !this._midBoss.dead);
        if (!this._rushActive && !bossActive && !this._sectionDone) {
            const cfg = getRushConfig(
                this._stageIdx,
                this._waveIdx,          // 今始まったウェーブ番号（1〜）
                this._waves.length + 1  // 総ウェーブ数
            );
            if (Math.random() < cfg.chance) {
                // 通常WAVEバナーと被らないよう少し遅らせてから発火
                this.scene.time.delayedCall(900, () => {
                    if (!this._sectionDone) this._triggerRush(cfg);
                });
            }
        }

        if (!this._sectionDone) {
            this.scene.time.delayedCall(720, () => {
                if (this._sectionDone) return;
                this.scene._fxEvent?.maybeTriggerWaveEvent({
                    bossActive: !!(this._boss && !this._boss.dead),
                    midBossActive: !!(this._midBoss && !this._midBoss.dead),
                });
            });
        }
    }

    _onAllWavesDone() {
        const bossDef = this._section.boss || this._section.midBoss;
        if (bossDef) {
            const isMidBossStage = bossDef.type === 'midboss' || !!this._section.midBoss;
            if (isMidBossStage) {
                if (!this._midBossDone) { this._spawnMidBoss(); return; }
            } else if (!this._bossDone) {
                this._spawnBoss(); return;
            }
        }
        this.scene._sectionClear();
    }

    _spawnMidBoss() {
        this.scene._fxEvent?.endImmediate();
        const def = this._section.midBoss || this._section.boss;
        const cx = this.scene.cam.scrollX + W - 36;
        this._lockX = null;
        this._midBoss = new Boss(this.scene, cx, getBossSpawnY(), true, def.bossId);
        this.scene.cam.shake(250, .010); sfxBossRoar();
        const dlgKey = def.bossDialogue;
        if (dlgKey && DIALOGUE[dlgKey]) {
            this.scene._showBossIntroText(DIALOGUE[dlgKey][0]?.text || '');
        }
        this.scene.showBanner('⚠ 中ボス登場 ⚠', '#ff8844', 1800);
        this.scene.playBossBgm?.();
    }

    _spawnBoss() {
        this.scene._fxEvent?.endImmediate();
        const def = this._section.boss || this._section.midBoss;
        const cx = this.scene.cam.scrollX + W - 42;
        this._lockX = null;
        this._boss = new Boss(this.scene, cx, getBossSpawnY(), false, def.bossId);
        this.scene.cam.shake(350, .013); sfxBossRoar();
        const dlgKey = def.bossDialogue;
        if (dlgKey && DIALOGUE[dlgKey]) {
            this.scene._showBossIntroText(DIALOGUE[dlgKey].map(l => l.text).join('\n'));
        }
        this.scene.showBanner(`⚠ BOSS ⚠\n${this._boss.name}`, '#ff4466', 2000);
        this.scene.playBossBgm?.();
    }

    spawnSupportEnemies(x, y) {
        const count = arguments[2] || 1;
        const supportPool = ['passenger', 'girl_uniform', 'office_lady', 'gal'];
        const activeCount = this.scene._enemies.filter(e => !e.dead).length
            + ((this._boss && !this._boss.dead) ? 1 : 0)
            + ((this._midBoss && !this._midBoss.dead) ? 1 : 0);
        const allow = Math.max(0, 15 - activeCount);
        const summonCount = Math.min(count, allow);
        for (let i = 0; i < summonCount; i++) {
            const type = supportPool[(this._stageIdx + i) % supportPool.length];
            const sx = x + Phaser.Math.Between(-120, 120);
            const sy = clamp(y + Phaser.Math.Between(-50, 50), WALK_AREA.minY, WALK_AREA.maxY);
            this.scene._enemies.push(new Enemy(this.scene, sx, sy, type, 0));
        }
        if (summonCount > 0) this.scene.showBanner('増援出現', '#ff99dd', 700);
    }

    // ── フロー確認（毎フレーム呼び出す） ────────────────────
    checkFlow(player) {
        if (player.dead || this._sectionDone) return;

        // 全滅したら次のウェーブへ
        if (this._waveActive && !this._flowLocked) {
            const alive = this.scene._enemies.filter(e => !e.dead).length;
            if (alive === 0 && this._pendingWaveSpawns === 0) {
                this._waveActive = false;
                this._flowLocked = true;
                this.scene.time.delayedCall(220, () => {
                    this._flowLocked = false;
                    this.spawnWave(this.scene.cam);
                });
            }
        }

        // ミッドボス撃破
        if (this._midBoss && this._midBoss.dead && !this._midBossDone) {
            this._midBossDone = true;
            const pts = this._midBoss.pts;
            player.score += pts;
            this.scene._dropItem(this._midBoss.x, this._midBoss.y);
            this.scene._dropItem(this._midBoss.x + 60, this._midBoss.y);
            this.scene.cam.shake(350, .012); sfxBossRoar();
            this.scene.showBanner(`中ボス撃破! +${pts.toLocaleString()}pts`, '#ffdd44', 1200);
            this.scene.time.delayedCall(1800, () => this._onAllWavesDone());
        }

        // ボス撃破
        if (this._boss && this._boss.dead && !this._bossDone) {
            this._bossDone = true;
            const pts = this._boss.pts;
            player.score += pts;
            for (let i = 0; i < 3; i++) this.scene._dropItem(this._boss.x + i * 50 - 50, this._boss.y);
            this.scene.cam.shake(500, .015); sfxBossRoar();
            this.scene.showBanner(`BOSS DOWN! +${pts.toLocaleString()}pts`, '#ffdd44', 1200);
            const fl = this.scene.add.rectangle(W / 2, H / 2, W, H, 0xffffff, .3).setScrollFactor(0).setDepth(99993);
            this.scene.tweens.add({ targets: fl, alpha: 0, duration: 350, onComplete: () => fl.destroy() });
            this.scene.time.delayedCall(2000, () => this.scene._sectionClear());
        }
    }

    // ── WARNING RUSH トリガー ─────────────────────────────────
    _triggerRush(cfg) {
        this._rushActive = true;
        this.scene.startRushMode?.(1);

        // WARNING 演出
        this._showWarning(cfg.warningDur);

        // WARNING終了後にスポーン
        this.scene.time.delayedCall(cfg.spawnDelay, () => {
            this._spawnRushEnemies(cfg.count);
            this._rushActive = false;
        });
    }

    // ── WARNING 演出 ─────────────────────────────────────────
    _showWarning(dur) {
        const scene = this.scene;

        const flash = scene.add.rectangle(W / 2, H / 2, W, H, 0xff0000, 0.26)
            .setScrollFactor(0).setDepth(99990);
        scene.cameraRushPulse?.();

        const warn = scene.add.text(W / 2, H / 2 - 20, '!! WARNING !!', {
            fontSize       : '52px',
            fontFamily     : 'Arial Black, sans-serif',
            color          : '#ff2222',
            stroke         : '#000000',
            strokeThickness: 8,
            align          : 'center',
        }).setOrigin(0.5).setScrollFactor(0).setDepth(99998).setAlpha(1).setScale(1.06);

        const sub = scene.add.text(W / 2, H / 2 + 42, 'ZOMBIE RUSH INCOMING', {
            fontSize       : '22px',
            fontFamily     : 'Arial Black, sans-serif',
            color          : '#ffcc00',
            stroke         : '#000000',
            strokeThickness: 5,
        }).setOrigin(0.5).setScrollFactor(0).setDepth(99998).setAlpha(1);

        scene.tweens.add({ targets: [warn, sub], scale: 1.06, yoyo: true, repeat: Math.max(0, Math.floor(dur / 180) - 1), duration: 90 });

        scene.time.delayedCall(220, () => {
            if (flash.active) flash.setAlpha(0);
        });

        scene.time.delayedCall(dur, () => {
            if (flash.active) flash.destroy();
            if (warn.active) warn.destroy();
            if (sub.active) sub.destroy();
            scene.cam.shake(220, 0.006);
        });
    }

    // ── RUSH スポーン ─────────────────────────────────────────
    _spawnRushEnemies(count) {
        const scene    = this.scene;
        scene.startRushMode?.(2);
        const cam      = scene.cam;
        const camLeft  = cam.scrollX;
        const camRight = camLeft + W;

        const poolData = STAGE_ENEMY_POOLS[this._section.id];
        const rushPool = poolData
            ? [...(poolData.common || []), ...(poolData.unique || [])]
            : ['girl_uniform', 'yankee_girl', 'boy_student'];

        const areaH  = WALK_AREA.maxY - WALK_AREA.minY;
        const step   = areaH / (count + 1);
        const ySlots = Array.from({ length: count }, (_, i) =>
            WALK_AREA.minY + step * (i + 1) + Phaser.Math.Between(-10, 10)
        );
        for (let i = ySlots.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [ySlots[i], ySlots[j]] = [ySlots[j], ySlots[i]];
        }

        // ★ RUSH敵をSetで管理し、全滅で報酬ドロップ
        const rushEnemySet = new Set();
        let spawnedAll = false;

        for (let i = 0; i < count; i++) {
            const side   = i % 2 === 0 ? 'left' : 'right';
            const offset = Phaser.Math.Between(60, 200) + i * 30;
            const ex     = side === 'left' ? camLeft - offset : camRight + offset;
            const ey     = clamp(ySlots[i], WALK_AREA.minY + 8, WALK_AREA.maxY - 8);
            const type   = this._selectSpawnType(rushPool, { preferRush: true, maxAcid: 1, maxTank: 1 });
            const delay  = i * Phaser.Math.Between(60, 120);

            scene.time.delayedCall(delay, () => {
                if (this._sectionDone) return;
                const e = new Enemy(scene, ex, ey, type, 0);
                e._spawnEnterUntil = scene.time.now + 500 + Phaser.Math.Between(0, 200);
                e._spawnDir        = side === 'left' ? 1 : -1;
                e._spawnTargetY    = ey;
                e._isRushEnemy     = true;
                scene._enemies.push(e);
                rushEnemySet.add(e);
                if (rushEnemySet.size >= count) spawnedAll = true;
            });
        }

        // 全RUSH敵撃破を監視 → 報酬ドロップ
        const checkRushClear = scene.time.addEvent({
            delay   : 300,
            repeat  : 80,   // 最大24秒監視
            callback: () => {
                if (this._sectionDone) { checkRushClear.remove(); return; }
                if (!spawnedAll) return;
                const allDead = [...rushEnemySet].every(e => e.dead || !e.active);
                if (allDead) {
                    checkRushClear.remove();
                    const dropX = cam.scrollX + W / 2 + Phaser.Math.Between(-80, 80);
                    const dropY = Math.floor((WALK_AREA.minY + WALK_AREA.maxY) / 2);
                    scene.dropRushReward(dropX, dropY);
                    scene.endRushMode?.();
                    scene.showBanner('RUSH CLEAR！アイテムをゲットしろ！', '#ffee44', 2200);
                    scene.cam.shake(180, 0.007);
                }
            },
        });

        scene.showBanner('ZOMBIE RUSH!!', '#ff4444', 1200);
        scene.cam.shake(220, 0.006);
    }
}
