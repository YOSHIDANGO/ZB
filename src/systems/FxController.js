// ─────────────────────────────────────────────────────────────
//  FX CONTROLLER
// ─────────────────────────────────────────────────────────────
const W = 960, H = 540;

export class FxController {
    constructor(scene) {
        this.scene = scene;
    }

    spawnHitFx(x, y, big = false) {
        const fx = this.scene.add.image(x, y, 'hit_fx').setScale(big ? 0.60 : 0.28).setDepth(y + 4);
        this.scene.tweens.add({ targets: fx, scale: big ? 1.18 : 0.74, alpha: 0, duration: big ? 240 : 170, onComplete: () => fx.destroy() });
    }

    spawnBlood(x, y, type = 'hit', dir = 0) {
        const configs = {
            hit:      { count: 5,  radius: 22, upBias: 0.15, speedMult: 1.0, life: 250 },
            critical: { count: 11, radius: 34, upBias: 0.45, speedMult: 1.4, life: 300 },
            kill:     { count: 18, radius: 48, upBias: 0.25, speedMult: 1.7, life: 380 },
        };
        const cfg = configs[type] || configs.hit;
        const depth = y + 5;

        for (let i = 0; i < cfg.count; i++) {
            const baseAngle = dir === 0 ? -Math.PI / 2
                : dir > 0  ? Phaser.Math.Between(-40, 40) * Math.PI / 180
                           : (180 + Phaser.Math.Between(-40, 40)) * Math.PI / 180;
            const spread = (type === 'kill' ? 160 : type === 'critical' ? 120 : 80) * Math.PI / 180;
            const angle = baseAngle + (Math.random() - 0.5) * spread;
            const upAngle = -Math.PI / 2 + (Math.random() - 0.5) * (Math.PI / 3);
            const finalAngle = Math.random() < cfg.upBias ? upAngle : angle;
            const speed = (Phaser.Math.Between(60, 160) + cfg.radius) * cfg.speedMult;
            const size = Phaser.Math.Between(2, type === 'kill' ? 6 : type === 'critical' ? 5 : 4);
            const colors = [0xcc0011, 0xee1122, 0xaa0008, 0xff2233, 0x880008];
            const col = colors[Math.floor(Math.random() * colors.length)];
            const px = x + Math.cos(finalAngle) * Phaser.Math.Between(2, 10);
            const py = y + Math.sin(finalAngle) * Phaser.Math.Between(2, 10);
            const dot = this.scene.add.circle(px, py, size, col, 0.92).setDepth(depth);
            const targetX = px + Math.cos(finalAngle) * speed * (cfg.life / 1000);
            const targetY = py + Math.sin(finalAngle) * speed * (cfg.life / 1000);
            this.scene.tweens.add({
                targets: dot, x: targetX, y: targetY, alpha: 0, scaleX: 0.3, scaleY: 0.3,
                duration: cfg.life + Phaser.Math.Between(-50, 50),
                ease: 'Power2', onComplete: () => dot.destroy(),
            });
        }
    }

    spawnDmgNum(x, y, n, col = '#ffdd44') {
        const t = this.scene.add.text(x, y, String(n), { fontSize: '20px', color: col, stroke: '#000', strokeThickness: 4 }).setOrigin(.5).setDepth(y + 10);
        this.scene.tweens.add({ targets: t, y: y - 55, alpha: 0, duration: 700, onComplete: () => t.destroy() });
    }

    spawnCritText(x, y) {
        const t = this.scene.add.text(x, y, 'CRITICAL!', { fontSize: '30px', fontFamily: 'Arial Black,sans-serif', color: '#ff6688', stroke: '#000', strokeThickness: 6 }).setOrigin(.5).setDepth(y + 12);
        t.setScale(0.72);
        this.scene.tweens.add({ targets: t, y: y - 48, alpha: 0, scale: 1.08, duration: 760, ease: 'Cubic.easeOut', onComplete: () => t.destroy() });
    }

    spawnSpecialText() {
        const t = this.scene.add.text(W / 2, H / 2 - 34, 'SPECIAL BLAST!', { fontSize: '34px', fontFamily: 'Arial Black,sans-serif', color: '#ffe27a', stroke: '#000', strokeThickness: 7 }).setOrigin(.5).setScrollFactor(0).setDepth(99996);
        t.setScale(0.65);
        this.scene.tweens.add({ targets: t, alpha: 0, scale: 1.06, duration: 700, y: H / 2 - 74, onComplete: () => t.destroy() });
    }

    spawnBossChargeFx(x, y, color = '#ff8844') {
        const ring = this.scene.add.circle(x, y - 80, 24, Phaser.Display.Color.HexStringToColor(color).color, 0.16).setDepth(y + 12);
        ring.setScale(0.45);
        this.scene.tweens.add({ targets: ring, scale: 2.4, alpha: 0, duration: 320, onComplete: () => ring.destroy() });
        const aura = this.scene.add.circle(x, y - 80, 12, 0xffffff, 0.28).setDepth(y + 13);
        this.scene.tweens.add({ targets: aura, scale: 1.8, alpha: 0, duration: 220, onComplete: () => aura.destroy() });
    }

    spawnBossDashTrail(x, y, dir, color = '#ff8844') {
        const c = Phaser.Display.Color.HexStringToColor(color).color;
        const trail = this.scene.add.rectangle(x - dir * 26, y - 82, 52, 12, c, 0.34).setDepth(y + 2);
        this.scene.tweens.add({ targets: trail, x: x - dir * 62, alpha: 0, scaleX: 1.6, duration: 180, onComplete: () => trail.destroy() });
    }

    spawnBossShockwave(x, y, color = '#ffaa44') {
        const c = Phaser.Display.Color.HexStringToColor(color).color;
        const ring = this.scene.add.circle(x, y - 24, 42, c, 0.14).setDepth(y + 8);
        ring.setScale(0.5);
        this.scene.tweens.add({ targets: ring, scale: 3.2, alpha: 0, duration: 300, onComplete: () => ring.destroy() });
    }

    spawnSummonMarker(x, y, color = '#ff66cc') {
        const c = Phaser.Display.Color.HexStringToColor(color).color;
        const base = this.scene.add.circle(x, y - 6, 18, c, 0.18).setDepth(y + 1);
        const cross1 = this.scene.add.rectangle(x, y - 6, 34, 4, c, 0.7).setDepth(y + 2);
        const cross2 = this.scene.add.rectangle(x, y - 6, 4, 34, c, 0.7).setDepth(y + 2);
        this.scene.tweens.add({
            targets: [base, cross1, cross2], alpha: 0, scaleX: 1.6, scaleY: 1.6, duration: 520,
            onComplete: () => { base.destroy(); cross1.destroy(); cross2.destroy(); }
        });
    }
}
